import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  computeMatch,
  parsedCVSchema,
  matchingCriteriaSchema,
} from "@/lib/ai/matching";

import { buildMatchingInput } from "@/lib/ai/matching-adapter";
import { calculateMatch } from "@/lib/ai/matching-engine";

export const maxDuration = 60;

const schema = z.object({
  jobId: z.string(),
});

// Recompute and cache match for the current seeker vs a job
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "jobId مطلوب" }, { status: 400 });

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
    select: {
  id: true,
  cvParsedJson: true,
  consentShareCv: true,
},
  });
  if (!seeker || !seeker.cvParsedJson)
    return NextResponse.json(
      { error: "يجب رفع السيرة الذاتية أولاً." },
      { status: 400 }
    );

  const job = await db.job.findFirst({
  where: {
    id: parsed.data.jobId,
    status: "OPEN",
  },
});
  if (!job)
    return NextResponse.json({ error: "الوظيفة غير موجودة" }, { status: 404 });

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

let jobSkills: string[] = [];

try {
  const value: unknown = JSON.parse(job.skillsJson || "[]");

  if (
    Array.isArray(value) &&
    value.every((item): item is string => typeof item === "string")
  ) {
    jobSkills = value;
  }
} catch {
  jobSkills = [];
}

let result;

if (job.matchingCriteriaJson) {
  let criteriaData: unknown;

  try {
    criteriaData = JSON.parse(job.matchingCriteriaJson);
  } catch {
    return NextResponse.json(
      { error: "معايير الوظيفة المحفوظة غير صالحة." },
      { status: 422 }
    );
  }

  const criteriaValidation =
    matchingCriteriaSchema.safeParse(criteriaData);

  if (!criteriaValidation.success) {
    return NextResponse.json(
      { error: "معايير الوظيفة لا تتوافق مع المخطط المعتمد." },
      { status: 422 }
    );
  }

  const input = buildMatchingInput(
    cv,
    criteriaValidation.data
  );

  result = calculateMatch(input);
} else {
  // توافق مؤقت مع الوظائف القديمة التي لا تملك معايير منظمة
  result = await computeMatch(cv, {
    title: job.title,
    requirements: job.requirements,
    skills: jobSkills,
    experienceYears: job.experienceYears,
  });
}

 if (result.percent !== null) {
  await db.matchScore.upsert({
    where: {
      jobId_seekerId: {
        jobId: job.id,
        seekerId: seeker.id,
      },
    },
    update: {
      percent: result.percent,
      breakdown: JSON.stringify(result.breakdown),
    },
    create: {
      jobId: job.id,
      seekerId: seeker.id,
      percent: result.percent,
      breakdown: JSON.stringify(result.breakdown),
    },
  });
} else {
  // إزالة أي درجة قديمة لم تعد مدعومة بأدلة كافية
  await db.matchScore.deleteMany({
    where: {
      jobId: job.id,
      seekerId: seeker.id,
    },
  });
}
  await db.candidatePipeline.upsert({
    where: {
      jobId_seekerId: {
        jobId: job.id,
        seekerId: seeker.id,
      },
    },
    update: {},
    create: {
      jobId: job.id,
      seekerId: seeker.id,
      accessStatus: seeker.consentShareCv
        ? "NOT_REQUIRED"
        : "NOT_REQUESTED",
      hiringStatus: "NOT_STARTED",
    },
  });
  return NextResponse.json({ match: result });
}
