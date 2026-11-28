import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { triggerNewJobNotification } from "@/lib/ai/notification";
import { matchingCriteriaSchema } from "@/lib/ai/matching";

const schema = z.object({
  title: z.string().min(3).max(120),
  category: z.string().max(80).optional(),
  description: z.string().min(20).max(4000),
  requirements: z.string().min(10).max(3000),
  skills: z.array(z.string().min(1).max(60)).min(1).max(30),
  experienceYears: z.number().int().min(0).max(40),
  jobType: z.string().max(40).default("دوام كامل"),
  location: z.string().max(80).optional(),
  salaryMin: z.number().int().min(0).optional(),
  salaryMax: z.number().int().min(0).optional(),
    matchingCriteria: matchingCriteriaSchema.optional(),

  workplaceType: z.enum(["REMOTE", "ONSITE", "HYBRID"]).optional(),
  scheduleType: z.enum(["FULL_TIME", "PART_TIME", "FLEXIBLE"]).optional(),
  opportunityType: z.enum([
    "JOB",
    "TEMPORARY_CONTRACT",
    "INTERNSHIP",
  ]).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const company = await db.company.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (!company) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const jobs = await db.job.findMany({
    where: { companyId: company.id },
    include: {
  _count: { select: { candidatePipelines: true } },
},
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    jobs: jobs.map((j) => ({
      id: j.id,
      title: j.title,
      category: j.category,
      jobType: j.jobType,
      location: j.location,
      status: j.status,
      experienceYears: j.experienceYears,
      candidatesCount: j._count.candidatePipelines,
      createdAt: j.createdAt,
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "بيانات غير صالحة", details: parsed.error.flatten() },
      { status: 400 }
    );

  const company = await db.company.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (!company) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const d = parsed.data;
  const job = await db.job.create({
    data: {
      companyId: company.id,
      title: d.title,
      category: d.category,
      description: d.description,
      requirements: d.requirements,
      skillsJson: JSON.stringify(d.skills),
      matchingCriteriaJson: d.matchingCriteria
        ? JSON.stringify(d.matchingCriteria)
        : undefined,
      workplaceType: d.workplaceType,
      scheduleType: d.scheduleType,
      opportunityType: d.opportunityType,
      experienceYears: d.experienceYears,
      jobType: d.jobType,
      location: d.location,
      salaryMin: d.salaryMin,
      salaryMax: d.salaryMax,
    },
  });

  // وضع علامة "أكملت الإعداد" بعد نشر أول وظيفة
  await db.company.update({
    where: { id: company.id },
    data: { onboarded: true },
  });

  // Trigger AI Notification Agent (background, non-blocking)
  triggerNewJobNotification(job.id).catch((e) =>
    console.error("[jobs] notify:", e)
  );

  return NextResponse.json({ job });
}
