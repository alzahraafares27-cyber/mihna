import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const job = await db.job.findUnique({
    where: { id },
    include: { company: { select: { userId: true } } },
  });
  if (!job || job.company.userId !== user.id)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  return NextResponse.json({
    job: {
      ...job,
      skills: JSON.parse(job.skillsJson || "[]"),
    },
  });
}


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
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));

  // تغيير حالة الوظيفة: إغلاق أو إعادة فتح فقط.
  if ("status" in body) {
    const targetStatus = body.status;

    if (targetStatus !== "CLOSED" && targetStatus !== "OPEN") {
      return NextResponse.json(
        { error: "حالة الوظيفة المطلوبة غير مسموحة" },
        { status: 400 }
      );
    }

    const expectedStatus = targetStatus === "CLOSED" ? "OPEN" : "CLOSED";

    const updatedCount = await db.job.updateMany({
      where: {
        id,
        status: expectedStatus,
      },
      data: {
        status: targetStatus,
      },
    });

    if (updatedCount.count === 0) {
      return NextResponse.json(
        {
          error:
            job.status === "HIRED"
              ? "لا يمكن تغيير حالة وظيفة تم التوظيف فيها"
              : "تغيرت حالة الوظيفة بالفعل، يرجى تحديث الصفحة",
        },
        { status: 409 }
      );
    }

    const updatedJob = await db.job.findUnique({
      where: { id },
    });

    return NextResponse.json({ job: updatedJob });
  }

  // تعديل بيانات الوظيفة المعتاد.
  const allowed = [
    "title",
    "category",
    "description",
    "requirements",
    "jobType",
    "location",
    "experienceYears",
    "salaryMin",
    "salaryMax",
  ];

  const data: Record<string, unknown> = {};

  for (const k of allowed) {
    if (k in body) data[k] = body[k];
  }

  if (Array.isArray(body.skills)) {
    data.skillsJson = JSON.stringify(body.skills.slice(0, 30));
  }

  const updated = await db.job.update({ where: { id }, data });

  return NextResponse.json({ job: updated });
}


export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.role !== "COMPANY")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const job = await db.job.findUnique({
    where: { id },
    include: { company: { select: { userId: true } } },
  });
  if (!job || job.company.userId !== user.id)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

     const deleted = await db.job.deleteMany({
    where: {
      id,
      candidatePipelines: {
        none: {},
      },
    },
  });

  if (deleted.count === 0) {
    return NextResponse.json(
      {
        error: "لا يمكن حذف الوظيفة لوجود سجلات مرشحين، أو أن الوظيفة لم تعد موجودة.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
