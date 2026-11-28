import { db } from "@/lib/db";
import {
  computeMatch,
  parsedCVSchema,
  type ParsedCV,
} from "@/lib/ai/matching";
import { sendEmail, escapeHtml } from "@/lib/email";

/**
 * AI Notification & Recommendation Agent
 * Monitors new jobs and candidate registrations, identifies relevant
 * opportunities, updates recommendations, and notifies both parties.
 *
 * This module is invoked from API routes (on job creation, on CV upload,
 * and by a periodic cron-like sweep endpoint).
 */

type SeekerWithCv = {
  id: string;
  userId: string;
  fullName: string;
  cvParsedJson: string | null;
  consentEmailAlerts: boolean;
};

type JobWithCompany = {
  id: string;
  title: string;
  companyId: string;
  company: {
    name: string;
    userId: string;
    alertThreshold: number;
    user: { email: string | null };
  };
};

function safeParseCv(json: string | null): ParsedCV | null {
  if (!json) return null;

  try {
    const parsed: unknown = JSON.parse(json);
    const validation = parsedCVSchema.safeParse(parsed);

    if (!validation.success) {
      console.error(
  "[notification] Invalid CV structure:",
  validation.error.issues.map(({ code, path }) => ({ code, path }))
);
      return null;
    }

    return validation.data;
  } catch (error) {
    console.error("[notification] Invalid CV JSON:", error);
    return null;
  }
}

function parseSkills(json: string | null): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    if (Array.isArray(v)) return v.filter((x) => typeof x === "string");
    if (v && Array.isArray(v.skills)) return v.skills;
    return [];
  } catch {
    return [];
  }
}
async function notifyCompanyAboutCandidate(params: {
  jobId: string;
  jobTitle: string;
  seekerId: string;
  matchPercent: number;
  companyName: string;
  companyUserId: string;
  companyEmail: string | null;
  alertThreshold: number;
}) {
  const {
    jobId,
    jobTitle,
    seekerId,
    matchPercent,
    companyName,
    companyUserId,
    companyEmail,
    alertThreshold,
  } = params;

  if (matchPercent < alertThreshold) return;

  const previousNotifications = await db.notification.findMany({
    where: {
      userId: companyUserId,
      type: "NEW_CANDIDATE",
    },
    select: {
      dataJson: true,
    },
  });

  const alreadyNotified = previousNotifications.some((notification) => {
    if (!notification.dataJson) return false;

    try {
      const data = JSON.parse(notification.dataJson);
      return data.jobId === jobId && data.seekerId === seekerId;
    } catch {
      return false;
    }
  });

  if (alreadyNotified) return;

  await db.notification.create({
    data: {
      userId: companyUserId,
      type: "NEW_CANDIDATE",
      title: "مرشح جديد عالي التطابق",
      message: `اكتشف نظام مِهْنة مرشحًا مناسبًا لوظيفة "${jobTitle}" بنسبة تطابق ${matchPercent}%`,
      dataJson: JSON.stringify({
        jobId,
        seekerId,
        matchPercent,
      }),
    },
  });

  if (!companyEmail) return;

  const safeJobTitle = escapeHtml(jobTitle);
  const safeCompanyName = escapeHtml(companyName);

  const emailResult = await sendEmail(
    companyEmail,
    `مرشح مناسب لوظيفة ${jobTitle} — مِهْنة`,
    `
    <div dir="rtl" style="font-family:Arial,sans-serif;background:#F7FAFF;padding:30px;color:#1B3C8C;">
      <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5eaf5;">
        <div style="background:#1B3C8C;padding:24px;text-align:center;color:white;">
          <h1 style="margin:0;">مِهْنة | MIHNA</h1>
          <p style="margin:8px 0 0;color:#dbeafe;">تنبيه مرشح مناسب</p>
        </div>
        <div style="padding:28px;">
          <h2 style="color:#1B3C8C;">اكتشفنا مرشحًا مناسبًا لإحدى وظائفك</h2>
          <p>مرحبًا ${safeCompanyName}،</p>
          <p>وجد نظام مِهْنة مرشحًا تتوافق مؤهلاته مع متطلبات الوظيفة.</p>
          <div style="background:#F7FAFF;border-right:4px solid #6BA3E8;padding:16px;margin:20px 0;">
            <p><strong>الوظيفة:</strong> ${safeJobTitle}</p>
            <p><strong>نسبة التطابق:</strong>
              <span style="color:#F59E0B;font-size:22px;font-weight:bold;">${matchPercent}%</span>
            </p>
          </div>
          <p>يمكنك الدخول إلى لوحة الشركة لمتابعة المرشحين وفق إعدادات الخصوصية والموافقة.</p>
        </div>
        <div style="background:#F7FAFF;padding:16px;text-align:center;color:#64748b;font-size:12px;">
          مِهْنة | MIHNA — منصة التوظيف الذكي
        </div>
      </div>
    </div>
    `
  );

  if (!emailResult.delivered) {
    console.error(
      `[notification] Company email not delivered for job ${jobId}:`,
      emailResult.note
    );
  }
}

/**
 * For a newly posted job: match against all seekers with a parsed CV,
 * persist MatchScore + Recommendation rows, and notify seekers whose
 * match exceeds 60%. Optionally send emails for seekers who consented.
 */
export async function notifySeekersAboutNewJob(job: JobWithCompany) {
  const jobRow = await db.job.findFirst({
    where: {
      id: job.id,
      status: "OPEN",
    },
    select: {
      skillsJson: true,
      requirements: true,
      experienceYears: true,
    },
  });

  if (!jobRow) return;

  const jobSkills = parseSkills(jobRow.skillsJson);

  const seekers = await db.seekerProfile.findMany({
    where: { cvParsedJson: { not: null } },
  });

  for (const seeker of seekers) {
  try {
    const cv = safeParseCv(seeker.cvParsedJson);
    if (!cv) continue;

    const result = await computeMatch(cv, {
      title: job.title,
      requirements: jobRow.requirements,
      skills: jobSkills,
      experienceYears: jobRow.experienceYears,
    });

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

    await db.recommendation.upsert({
      where: {
        seekerId_jobId: {
          seekerId: seeker.id,
          jobId: job.id,
        },
      },
      update: {
        percent: result.percent,
        reason: result.summary,
      },
      create: {
        seekerId: seeker.id,
        jobId: job.id,
        percent: result.percent,
        reason: result.summary,
      },
    });
        await notifyCompanyAboutCandidate({
      jobId: job.id,
      jobTitle: job.title,
      seekerId: seeker.id,
      matchPercent: result.percent,
      companyName: job.company.name,
      companyUserId: job.company.userId,
      companyEmail: job.company.user.email ?? null,
      alertThreshold: job.company.alertThreshold,
    });
  } catch (error) {
    console.error(
      `[notification] Failed to process seeker ${seeker.id} for job ${job.id}:`,
      error
    );
  }
}
}


/**
 * For a newly registered seeker (CV uploaded): match against all open jobs,
 * persist recommendations, and notify the seeker about the top matches.
 */
export async function notifySeekerAboutJobs(seekerId: string) {
  const seeker = await db.seekerProfile.findUnique({
    where: { id: seekerId },
    select: {
  id: true,
  cvParsedJson: true,
  consentShareCv: true,
},
  });
  if (!seeker || !seeker.cvParsedJson) return;

  const cv = safeParseCv(seeker.cvParsedJson);
  if (!cv) return;
const jobs = await db.job.findMany({
  where: { status: "OPEN" },
  include: {
    company: {
      include: {
        user: {
          select: { email: true },
        },
      },
    },
  },
});

  const results: { jobId: string; percent: number; summary: string }[] = [];

  for (const job of jobs) {
  try {
    const jobSkills = parseSkills(job.skillsJson);

    const result = await computeMatch(cv, {
      title: job.title,
      requirements: job.requirements,
      skills: jobSkills,
      experienceYears: job.experienceYears,
    });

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

    await db.recommendation.upsert({
      where: {
        seekerId_jobId: {
          seekerId: seeker.id,
          jobId: job.id,
        },
      },
      update: {
        percent: result.percent,
        reason: result.summary,
      },
      create: {
        seekerId: seeker.id,
        jobId: job.id,
        percent: result.percent,
        reason: result.summary,
      },
    });

    results.push({
  jobId: job.id,
  percent: result.percent,
  summary: result.summary,
});
  } catch (error) {
    console.error(
      `[notification] Failed to process job ${job.id}:`,
      error
    );
  }
}
// Notify companies when a candidate reaches their alert threshold
for (const r of results) {
  try {
    const job = jobs.find((j) => j.id === r.jobId);
    if (!job) continue;

    await notifyCompanyAboutCandidate({
      jobId: job.id,
      jobTitle: job.title,
      seekerId: seeker.id,
      matchPercent: r.percent,
      companyName: job.company.name,
      companyUserId: job.company.userId,
      companyEmail: job.company.user?.email ?? null,
      alertThreshold: job.company.alertThreshold,
    });
  } catch (error) {
    console.error(
      `[notification] Failed to notify company for job ${r.jobId}:`,
      error
    );
  }
}
}
export async function triggerNewJobNotification(jobId: string) {
  const job = await db.job.findUnique({
    where: { id: jobId },
    include: {
      company: {
        include: {
          user: {
            select: { email: true },
          },
        },
      },
    },
  });

  if (!job) return;

  notifySeekersAboutNewJob({
    id: job.id,
    title: job.title,
    companyId: job.companyId,
    company: {
      name: job.company.name,
      userId: job.company.userId,
      alertThreshold: job.company.alertThreshold,
      user: {
        email: job.company.user.email,
      },
    },
  }).catch((error) => {
    console.error("[notify] new job:", error);
  });
}