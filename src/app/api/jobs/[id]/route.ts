import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const job = await db.job.findUnique({
    where: { id },
    include: { company: { select: { name: true, city: true, industry: true, description: true } } },
  });
  if (!job || job.status !== "OPEN")
    return NextResponse.json({ error: "الوظيفة غير متاحة" }, { status: 404 });
  return NextResponse.json({
    job: {
      ...job,
      skills: JSON.parse(job.skillsJson || "[]"),
    },
  });
}
