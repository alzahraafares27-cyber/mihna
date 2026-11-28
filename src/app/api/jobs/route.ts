import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const city = searchParams.get("city")?.trim() || "";
  const jobType = searchParams.get("jobType")?.trim() || "";
  const limit = Math.min(60, Number(searchParams.get("limit") || "20"));
  const page = Math.max(1, Number(searchParams.get("page") || "1"));

  const where: Record<string, unknown> = { status: "OPEN" };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { requirements: { contains: q } },
    ];
  }
  if (category) where.category = category;
  if (city) where.location = city;
  if (jobType) where.jobType = jobType;

  const [jobs, total] = await Promise.all([
    db.job.findMany({
      where,
      include: { company: { select: { name: true, city: true, industry: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    db.job.count({ where }),
  ]);

  return NextResponse.json({
    jobs: jobs.map((j) => ({
      id: j.id,
      title: j.title,
      category: j.category,
      jobType: j.jobType,
      location: j.location,
      experienceYears: j.experienceYears,
      description: j.description,
      requirements: j.requirements,
      skills: JSON.parse(j.skillsJson || "[]"),
      company: j.company,
      createdAt: j.createdAt,
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}
