import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendEmail, escapeHtml } from "@/lib/email";
import { isEmailConfigured } from "@/lib/email";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

/**
 * AI Notification & Recommendation Agent — sweep endpoint.
 * Re-scans all open jobs against all seekers with parsed CVs,
 * refreshes recommendations, and produces weekly reports for
 * companies that opted in. Triggered manually or by a scheduler.
 */
function isAuthorizedSweep(request: Request): boolean {
  const configuredSecret = process.env.MIHNA_SWEEP_SECRET;
  const authorization = request.headers.get("authorization");

  // Fail closed: the endpoint is disabled until a strong secret is configured.
  if (!configuredSecret || configuredSecret.length < 32 || !authorization) {
    return false;
  }

  const suppliedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";

  const expected = Buffer.from(configuredSecret, "utf8");
  const supplied = Buffer.from(suppliedSecret, "utf8");

  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export async function POST(request: Request) {
  if (!process.env.MIHNA_SWEEP_SECRET || process.env.MIHNA_SWEEP_SECRET.length < 32) {
    return NextResponse.json(
      { ok: false, error: "Sweep endpoint is not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isAuthorizedSweep(request)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 1) Re-match seekers vs open jobs (refresh recommendations)
  const jobs = await db.job.findMany({
    where: { status: "OPEN" },
    include: { company: { select: { id: true, userId: true, name: true, alertThreshold: true, weeklyReport: true } } },
  });
  const seekers = await db.seekerProfile.findMany({
  where: { cvParsedJson: { not: null } },
  });

  let refreshed = 0;
  for (const job of jobs) {
    for (const seeker of seekers) {
      try {
        // reuse cached match score if exists to avoid heavy recompute
        const existing = await db.matchScore.findUnique({
          where: { jobId_seekerId: { jobId: job.id, seekerId: seeker.id } },
        });
        if (existing) {
          await db.recommendation.upsert({
            where: { seekerId_jobId: { seekerId: seeker.id, jobId: job.id } },
            update: { percent: existing.percent },
            create: {
              seekerId: seeker.id,
              jobId: job.id,
              percent: existing.percent,
              reason: "محدّث تلقائياً",
            },
          });
          refreshed++;
        }
      } catch {
        /* skip */
      }
    }
  }

  // 2) Weekly reports for companies
  let reportsSent = 0;
  for (const job of jobs) {
    if (!job.company.weeklyReport) continue;
    const [candidatesCount, topMatch] = await Promise.all([
  db.candidatePipeline.count({
    where: { jobId: job.id },
  }),
  db.matchScore.findFirst({
    where: { jobId: job.id },
    orderBy: { percent: "desc" },
    select: { percent: true },
  }),
]);

const summary = `تقرير أسبوعي لوظيفة "${job.title}":
- عدد المرشحين: ${candidatesCount}
- أعلى نسبة تطابق: ${topMatch?.percent ?? 0}%
- الحالة: ${job.status}`;

    await db.notification.create({
      data: {
        userId: job.company.userId,
        type: "SYSTEM",
        title: "تقرير أسبوعي",
        message: summary,
        dataJson: JSON.stringify({ jobId: job.id, weekly: true }),
      },
    });
        if (isEmailConfigured() && job.company) {
      const companyUser = await db.user.findUnique({
        where: { id: job.company.userId },
        select: { email: true },
      });

      if (companyUser) {
        const safeJobTitle = escapeHtml(job.title);

        const emailHtml = `
          <div dir="rtl" style="font-family:Arial,sans-serif;background:#F7FAFF;padding:30px;color:#1B3C8C;">
            <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5eaf5;">
              <div style="background:#1B3C8C;padding:24px;text-align:center;color:white;">
                <h1 style="margin:0;">مِهْنة | MIHNA</h1>
                <p style="margin:8px 0 0;color:#dbeafe;">التقرير الأسبوعي</p>
              </div>
              <div style="padding:28px;">
                <h2>تقرير الوظيفة: ${safeJobTitle}</h2>
                <p>عدد المرشحين: <strong>${candidatesCount}</strong></p>
                <p>أعلى نسبة تطابق: <strong>${topMatch?.percent ?? 0}%</strong></p>
                <p>حالة الوظيفة: <strong>${escapeHtml(job.status)}</strong></p>
              </div>
              <div style="background:#F7FAFF;padding:16px;text-align:center;color:#64748b;font-size:12px;">
                مِهْنة | MIHNA — منصة التوظيف الذكي
              </div>
            </div>
          </div>
        `;

        await sendEmail(
          companyUser.email,
          `تقرير أسبوعي — ${job.title}`,
          emailHtml
        );

        reportsSent++;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    refreshed,
    reportsSent,
    jobsScanned: jobs.length,
    seekersScanned: seekers.length,
  });
}
