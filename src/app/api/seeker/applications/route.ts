import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { computeMatch, type ParsedCV } from "@/lib/ai/matching";

const schema = z.object({
  jobId: z.string(),
  coverLetter: z.string().max(2000).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (!seeker) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const applications = await db.application.findMany({
    where: { seekerId: seeker.id },
    include: {
      job: {
        include: { company: { select: { name: true, city: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    applications: applications.map((a) => ({
      id: a.id,
      status: a.status,
      matchPercent: a.matchPercent,
      coverLetter: a.coverLetter,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      job: {
        id: a.job.id,
        title: a.job.title,
        company: a.job.company.name,
        city: a.job.company.city,
        jobType: a.job.jobType,
      },
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
  });
  if (!seeker || !seeker.cvParsedJson)
    return NextResponse.json(
      { error: "يجب رفع السيرة الذاتية أولاً قبل التقديم." },
      { status: 400 }
    );

  const job = await db.job.findUnique({
    where: { id: parsed.data.jobId },
    include: { company: { select: { userId: true } } },
  });
  if (!job || job.status !== "OPEN")
    return NextResponse.json({ error: "الوظيفة غير متاحة." }, { status: 400 });

  const existing = await db.application.findUnique({
    where: { jobId_seekerId: { jobId: job.id, seekerId: seeker.id } },
  });
  if (existing)
    return NextResponse.json(
      { error: "لقد تقدّمت لهذه الوظيفة مسبقاً." },
      { status: 409 }
    );

  const cv = JSON.parse(seeker.cvParsedJson) as ParsedCV;
  const match = await computeMatch(cv, {
    title: job.title,
    requirements: job.requirements,
    skills: JSON.parse(job.skillsJson || "[]"),
    experienceYears: job.experienceYears,
  });

  const application = await db.application.create({
    data: {
      jobId: job.id,
      seekerId: seeker.id,
      status: "SUBMITTED",
      matchPercent: match.percent,
      coverLetter: parsed.data.coverLetter,
    },
  });

  // Notify the company
  await db.notification.create({
    data: {
      userId: job.company.userId,
      type: "NEW_CANDIDATE",
      title: "تقدّم جديد لوظيفة",
      message: `تقدّم مرشح جديد لوظيفة "${job.title}" بنسبة تطابق ${match.percent}%`,
      dataJson: JSON.stringify({
        applicationId: application.id,
        jobId: job.id,
        matchPercent: match.percent,
      }),
    },
  });

  // Instant threshold alert if match >= company threshold
  const company = await db.company.findUnique({
    where: { id: job.companyId },
    select: { alertThreshold: true, userId: true },
  });
  if (company && match.percent >= company.alertThreshold) {
    await db.notification.create({
      data: {
        userId: company.userId,
        type: "NEW_CANDIDATE",
        title: "تنبيه فوري: مرشح عالي التطابق",
        message: `مرشح جديد بنسبة تطابق ${match.percent}% لتغطية وظيفة "${job.title}" (يتجاوز عتبتك ${company.alertThreshold}%)`,
        dataJson: JSON.stringify({
          applicationId: application.id,
          jobId: job.id,
          matchPercent: match.percent,
        }),
      },
    });
  }

  return NextResponse.json({ application, match });
}
