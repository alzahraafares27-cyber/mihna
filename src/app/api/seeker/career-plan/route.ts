import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  generateCareerPlan,
  careerPlanSchema,
} from "@/lib/ai/career";
import {
  parsedCVSchema,
  type ParsedCV,
} from "@/lib/ai/matching";

export const maxDuration = 60;

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const seeker = await db.seekerProfile.findUnique({
  where: { userId: user.id },
  select: {
    id: true,
    cvParsedJson: true,
    cvUploadedAt: true,
  },
});
  if (!seeker) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const latest = await db.careerPlan.findFirst({
    where: { seekerId: seeker.id },
    orderBy: { createdAt: "desc" },
  });

  if (
  latest &&
  seeker.cvUploadedAt &&
  latest.createdAt >= seeker.cvUploadedAt
) {
  try {
    const parsedPlan: unknown = JSON.parse(latest.planJson);
const validation = careerPlanSchema.safeParse(parsedPlan);

if (validation.success) {
  return NextResponse.json({
    plan: validation.data,
    generatedAt: latest.createdAt,
    cached: true,
  });
}

console.error(
  "[career-plan] Invalid saved plan structure:",
  validation.error.issues.map(({ code, path }) => ({
    code,
    path,
  }))
);
  } catch (error) {
    console.error("[career-plan] Invalid saved plan JSON:", error);
  }
}

  if (!seeker.cvParsedJson)
    return NextResponse.json(
      { error: "يجب رفع السيرة الذاتية أولاً." },
      { status: 400 }
    );

  let parsedCv: unknown;

try {
  parsedCv = JSON.parse(seeker.cvParsedJson);
} catch (error) {
  console.error("[career-plan] Invalid CV JSON:", error);

  return NextResponse.json(
    { error: "تعذر قراءة بيانات السيرة الذاتية. يرجى إعادة رفعها." },
    { status: 422 }
  );
}

const cvValidation = parsedCVSchema.safeParse(parsedCv);

if (!cvValidation.success) {
  console.error(
  "[career-plan] Invalid CV structure:",
  cvValidation.error.issues.map(({ code, path }) => ({
    code,
    path,
  }))
);

  return NextResponse.json(
    { error: "بيانات السيرة الذاتية غير مكتملة أو غير صالحة. يرجى إعادة رفعها." },
    { status: 422 }
  );
}

const cv: ParsedCV = cvValidation.data;
  const plan = await generateCareerPlan(cv);
  const created = await db.careerPlan.create({
    data: { seekerId: seeker.id, planJson: JSON.stringify(plan) },
  });
  return NextResponse.json({ plan, generatedAt: created.createdAt, cached: false });
}

export async function POST() {
  // Force regenerate
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const seeker = await db.seekerProfile.findUnique({
  where: { userId: user.id },
  select: {
    id: true,
    cvParsedJson: true,
    cvUploadedAt: true,
  },
});
  if (!seeker || !seeker.cvParsedJson)
    return NextResponse.json(
      { error: "يجب رفع السيرة الذاتية أولاً." },
      { status: 400 }
    );

  let parsedCv: unknown;

try {
  parsedCv = JSON.parse(seeker.cvParsedJson);
} catch (error) {
  console.error("[career-plan] Invalid CV JSON:", error);

  return NextResponse.json(
    { error: "تعذر قراءة بيانات السيرة الذاتية. يرجى إعادة رفعها." },
    { status: 422 }
  );
}

const cvValidation = parsedCVSchema.safeParse(parsedCv);

if (!cvValidation.success) {
  console.error(
    "[career-plan] Invalid CV structure:",
    cvValidation.error.issues.map(({ code, path }) => ({
      code,
      path,
    }))
  );

  return NextResponse.json(
    { error: "بيانات السيرة الذاتية غير مكتملة أو غير صالحة. يرجى إعادة رفعها." },
    { status: 422 }
  );
}

const cv: ParsedCV = cvValidation.data;
  const plan = await generateCareerPlan(cv);
  const created = await db.careerPlan.create({
    data: { seekerId: seeker.id, planJson: JSON.stringify(plan) },
  });
  return NextResponse.json({ plan, generatedAt: created.createdAt });
}
