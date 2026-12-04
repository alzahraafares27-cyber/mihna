import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parsedCVSchema } from "@/lib/ai/matching";

const hiringStatusSchema = z.object({
  candidateId: z.string().min(1),
  hiringStatus: z.enum([
    "UNDER_REVIEW",
    "INTERVIEW",
    "OFFER",
    "HIRED",
    "NOT_SELECTED",
  ]),
});


export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const job = await db.job.findUnique({
  where: { id },
  include: { company: { select: { userId: true } } },
});

  if (!job || job.company.userId !== user.id) {
    return NextResponse.json(
      { error: "الوظيفة غير موجودة" },
      { status: 404 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = hiringStatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "بيانات تحديث مرحلة التوظيف غير صالحة" },
      { status: 400 }
    );
  }

  const { candidateId, hiringStatus } = parsed.data;

  const result = await db.$transaction(async (tx) => {
    const currentJob = await tx.job.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
        company: {
          select: { name: true },
        },
      },
    });

    if (!currentJob) {
      return {
        error: "الوظيفة غير موجودة",
        status: 404,
      };
    }

    const pipeline = await tx.candidatePipeline.findUnique({
      where: {
        jobId_seekerId: {
          jobId: id,
          seekerId: candidateId,
        },
      },
      include: {
        seeker: {
          select: {
            userId: true,
            consentShareCv: true,
            city: true,
            acceptableWorkplaces: true,
            acceptableSchedules: true,
            acceptableOpportunityTypes: true,
          },
        },
      },
    });

    if (!pipeline) {
      return {
        error: "المرشح غير موجود ضمن قائمة هذه الوظيفة",
        status: 404,
      };
    }

    const canManageCandidate =
  pipeline.accessStatus !== "REVOKED" &&
  (
    pipeline.seeker.consentShareCv === true ||
    pipeline.accessStatus === "APPROVED"
  );

    if (!canManageCandidate) {
      return {
        error: "لا يمكن تحديث مرحلة المرشح قبل الحصول على إذن الاطلاع",
        status: 403,
      };
    }

    if (
      pipeline.hiringStatus === "HIRED" &&
      hiringStatus !== "HIRED"
    ) {
      return {
        error: "لا يمكن تغيير حالة توظيف مؤكدة من هذه الواجهة",
        status: 409,
      };
    }

    if (pipeline.hiringStatus === hiringStatus) {
      return { pipeline };
    }

    if (currentJob.status !== "OPEN") {
      return {
        error:
          currentJob.status === "HIRED"
            ? "تم توظيف مرشح آخر لهذه الوظيفة"
            : "لا يمكن تحديث مراحل المرشحين لوظيفة مغلقة",
        status: 409,
      };
    }

    // حجز الوظيفة ذريًا عند اختيار HIRED.
    if (hiringStatus === "HIRED") {
      const claimed = await tx.job.updateMany({
        where: {
          id,
          status: "OPEN",
        },
        data: {
          status: "HIRED",
        },
      });

      if (claimed.count === 0) {
        // ربما نجح طلب متزامن بتوظيف المرشح نفسه.
        const [latestJob, latestPipeline] = await Promise.all([
          tx.job.findUnique({
            where: { id },
            select: { status: true },
          }),
          tx.candidatePipeline.findUnique({
            where: {
              jobId_seekerId: {
                jobId: id,
                seekerId: candidateId,
              },
            },
          }),
        ]);

        if (
          latestJob?.status === "HIRED" &&
          latestPipeline?.hiringStatus === "HIRED"
        ) {
          return { pipeline: latestPipeline };
        }

        return {
          error: "تم إغلاق الوظيفة أو توظيف مرشح آخر بالفعل",
          status: 409,
        };
      }
    }

    const updated = await tx.candidatePipeline.update({
      where: {
        jobId_seekerId: {
          jobId: id,
          seekerId: candidateId,
        },
      },
      data: {
        hiringStatus,
        ...(hiringStatus === "HIRED"
          ? { hiredAt: new Date() }
          : {}),
      },
    });

    const statusLabels: Record<string, string> = {
      UNDER_REVIEW: "قيد المراجعة",
      INTERVIEW: "مرحلة المقابلة",
      OFFER: "تم تقديم عرض وظيفي",
      HIRED: "تم التوظيف",
      NOT_SELECTED: "لم يتم اختيارك لهذه الوظيفة",
    };

    // إنشاء الإشعار داخل المعاملة نفسها.
    await tx.notification.create({
      data: {
        userId: pipeline.seeker.userId,
        type:
  hiringStatus === "INTERVIEW"
    ? "INTERVIEW"
    : "HIRING_UPDATE",
        title: `تحديث ترشيحك — ${currentJob.title}`,
        message: `حدّثت شركة ${currentJob.company.name} مرحلة ترشيحك لوظيفة "${currentJob.title}" إلى: ${statusLabels[hiringStatus]}.`,
        dataJson: JSON.stringify({
          candidateId,
          jobId: currentJob.id,
          hiringStatus,
        }),
      },
    });

       return { pipeline: updated };
  }, {
    maxWait: 5000,
    timeout: 15000,
  });

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json({ pipeline: result.pipeline });
}


type MatchBreakdownView = {
  skillsPercent?: number;
  experiencePercent?: number;
  educationPercent?: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
};

function parseMatchBreakdown(
  value: string
): MatchBreakdownView | null {
  let parsed: unknown;

  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    return null;
  }

  const data = parsed as Record<string, unknown>;

  const toStringList = (value: unknown): string[] =>
    Array.isArray(value)
      ? value
          .filter((item): item is string => typeof item === "string")
          .slice(0, 30)
      : [];

  const toPercent = (value: unknown): number | undefined =>
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
      ? value
      : undefined;

  return {
    skillsPercent: toPercent(data.skillsPercent),
    experiencePercent: toPercent(data.experiencePercent),
    educationPercent: toPercent(data.educationPercent),
    matchedSkills: toStringList(data.matchedSkills),
    missingSkills: toStringList(data.missingSkills),
    reasons: toStringList(data.reasons),
  };
}


export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const job = await db.job.findUnique({
    where: { id },
    include: { company: { select: { userId: true } } },
  });

  if (!job || job.company.userId !== user.id) {
    return NextResponse.json({ error: "الوظيفة غير موجودة" }, { status: 404 });
  }

  const [pipelines, matches] = await Promise.all([
    db.candidatePipeline.findMany({
      where: { jobId: id },
      orderBy: { createdAt: "desc" },
      include: {
        seeker: {
  select: {
    id: true,
    fullName: true,
    cvParsedJson: true,
    consentShareCv: true,
    city: true,
    acceptableWorkplaces: true,
    acceptableSchedules: true,
    acceptableOpportunityTypes: true,
  },
},
      },
    }),

    db.matchScore.findMany({
  where: { jobId: id },
  select: {
    seekerId: true,
    percent: true,
    breakdown: true,
  },
}),
  ]);

  const matchMap = new Map(
  matches.map((match) => [
    match.seekerId,
    {
      percent: match.percent,
      breakdown: parseMatchBreakdown(match.breakdown),
    },
  ])
);

  const candidates = pipelines
    .map((pipeline) => {
      const seeker = pipeline.seeker;

      // السماح بالاطلاع عند وجود موافقة عامة حالية
      // أو موافقة خاصة معتمدة لهذه الوظيفة.
      const canSeeCv =
  pipeline.accessStatus !== "REVOKED" &&
  (
    seeker.consentShareCv === true ||
    pipeline.accessStatus === "APPROVED"
  );
      let cv: z.infer<typeof parsedCVSchema> | null = null;

if (canSeeCv && seeker.cvParsedJson) {
  try {
    const cvData: unknown = JSON.parse(seeker.cvParsedJson);
    const validation = parsedCVSchema.safeParse(cvData);

    if (validation.success) {
      cv = validation.data;
    } else {
      console.error(
        "[candidates] Invalid CV structure:",
        validation.error.issues.map(({ code, path }) => ({
          code,
          path,
        }))
      );
    }
  } catch {
    cv = null;
  }
}
      // حساب توافق ظروف العمل دون التأثير في النسبة المهنية.
      const workConditionsCriteria: {
        label: string;
        matches: boolean;
      }[] = [];

      if (
        job.workplaceType &&
        seeker.acceptableWorkplaces.length > 0
      ) {
        workConditionsCriteria.push({
          label: "مكان العمل",
          matches: seeker.acceptableWorkplaces.includes(
            job.workplaceType
          ),
        });
      }

      // المدينة تُقارن فقط للعمل الحضوري أو الهجين.
      if (
        (job.workplaceType === "ONSITE" ||
          job.workplaceType === "HYBRID") &&
        job.location?.trim() &&
        seeker.city?.trim()
      ) {
        workConditionsCriteria.push({
          label: "المحافظة",
          matches:
            job.location.trim().toLowerCase() ===
            seeker.city.trim().toLowerCase(),
        });
      }

      if (
        job.scheduleType &&
        seeker.acceptableSchedules.length > 0
      ) {
        workConditionsCriteria.push({
          label: "جدول العمل",
          matches: seeker.acceptableSchedules.includes(
            job.scheduleType
          ),
        });
      }

      if (
        job.opportunityType &&
        seeker.acceptableOpportunityTypes.length > 0
      ) {
        workConditionsCriteria.push({
          label: "نوع الفرصة",
          matches: seeker.acceptableOpportunityTypes.includes(
            job.opportunityType
          ),
        });
      }

      const workConditions = {
        matchedCount: workConditionsCriteria.filter(
          (criterion) => criterion.matches
        ).length,
        evaluatedCount: workConditionsCriteria.length,
        matchRatio:
          workConditionsCriteria.length > 0
            ? workConditionsCriteria.filter(
                (criterion) => criterion.matches
              ).length / workConditionsCriteria.length
            : null,
        mismatches: workConditionsCriteria
          .filter((criterion) => !criterion.matches)
          .map((criterion) => criterion.label),
      };
      return {
        candidateId: seeker.id,
        fullName: canSeeCv
          ? seeker.fullName
          : "مرشح — موافقة مشاركة السيرة غير متوفرة",

        matchPercent: matchMap.get(seeker.id)?.percent ?? 0,

matchBreakdown: matchMap.get(seeker.id)?.breakdown ?? null,
        workConditions,
        accessStatus: pipeline.accessStatus,
        hiringStatus: pipeline.hiringStatus,

        requestedAt: pipeline.requestedAt,
        respondedAt: pipeline.respondedAt,
        revokedAt: pipeline.revokedAt,
        consentRequestAttempts: pipeline.consentRequestAttempts,
        hiredAt: pipeline.hiredAt,

        canSeeCv,

        // حقول السيرة لا تُعاد إلا عند السماح بالاطلاع.
        skills: canSeeCv && cv ? cv.skills ?? [] : [],
        title: canSeeCv && cv ? cv.title : undefined,
        experienceYears:
          canSeeCv && cv ? cv.experienceYears : undefined,
        education: canSeeCv && cv ? cv.education ?? [] : [],
      };
       })
    .sort((a, b) => b.matchPercent - a.matchPercent);

// كسر التعادل بظروف العمل دون التأثير في النسبة المهنية.
// المرشحون الذين لا تتوفر لهم بيانات كافية يحتفظون بمواضعهم.
for (let start = 0; start < candidates.length;) {
  let end = start + 1;

  while (
    end < candidates.length &&
    candidates[end].matchPercent === candidates[start].matchPercent
  ) {
    end++;
  }

  const group = candidates.slice(start, end);

  const evaluatedCandidates = group
    .filter((candidate) => candidate.workConditions.matchRatio !== null)
    .sort(
      (a, b) =>
        b.workConditions.matchRatio! - a.workConditions.matchRatio!
    );

  let evaluatedIndex = 0;

  for (let i = 0; i < group.length; i++) {
    if (group[i].workConditions.matchRatio !== null) {
      group[i] = evaluatedCandidates[evaluatedIndex++];
    }
  }

  candidates.splice(start, group.length, ...group);
  start = end;
}

  return NextResponse.json({
    job: { id: job.id, title: job.title },
    candidates,
  });
}
