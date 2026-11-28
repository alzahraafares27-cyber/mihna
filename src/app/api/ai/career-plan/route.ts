import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateCareerPlan } from "@/lib/ai/career";
import { parsedCVSchema } from "@/lib/ai/matching";

export const maxDuration = 60;

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, cvParsedJson: true },
  });
  if (!seeker || !seeker.cvParsedJson)
    return NextResponse.json(
      { error: "يجب رفع السيرة الذاتية أولاً." },
      { status: 400 }
    );

  let cvData: unknown;

try {
  cvData = JSON.parse(seeker.cvParsedJson);
} catch {
  return NextResponse.json(
    { error: "بيانات السيرة الذاتية غير صالحة. يرجى إعادة رفع السيرة." },
    { status: 422 }
  );
}

const cvValidation = parsedCVSchema.safeParse(cvData);

if (!cvValidation.success) {
  return NextResponse.json(
    { error: "بيانات السيرة الذاتية غير متوافقة. يرجى إعادة رفع السيرة." },
    { status: 422 }
  );
}

const cv = cvValidation.data;
const plan = await generateCareerPlan(cv);

return NextResponse.json({ plan });
}
