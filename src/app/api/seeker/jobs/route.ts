import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, cvParsedJson: true, consentShareCv: true },
  });
  if (!seeker) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const recommendations = await db.recommendation.findMany({
    where: { seekerId: seeker.id },
    include: {
      job: {
        include: {
          company: { select: { name: true, city: true, industry: true } },
        },
      },
    },
    orderBy: { percent: "desc" },
    take: 50,
  });

  const result = recommendations.map((r) => ({
    id: r.id,
    percent: r.percent,
    reason: r.reason,
    jobId: r.job.id,
    title: r.job.title,
    company: r.job.company.name,
    city: r.job.company.city,
    industry: r.job.company.industry,
    jobType: r.job.jobType,
    location: r.job.location,
    createdAt: r.createdAt,
  }));

  return NextResponse.json({ jobs: result });
}
