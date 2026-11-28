import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["ACCEPT", "DECLINE", "REVOKE"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { jobId } = await params;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "العملية المطلوبة غير صالحة" },
      { status: 400 }
    );
  }

  try {
    const seeker = await db.seekerProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!seeker) {
      return NextResponse.json(
        { error: "الملف المهني غير موجود" },
        { status: 404 }
      );
    }

    const pipeline = await db.candidatePipeline.findUnique({
      where: {
        jobId_seekerId: {
          jobId,
          seekerId: seeker.id,
        },
      },
      select: {
        id: true,
        accessStatus: true,
        job: {
          select: {
            id: true,
            title: true,
            company: {
              select: {
                userId: true,
              },
            },
          },
        },
      },
    });

    if (!pipeline) {
      return NextResponse.json(
        { error: "طلب المشاركة غير موجود" },
        { status: 404 }
      );
    }

    const action = parsed.data.action;
    const now = new Date();

    const expectedStatus =
      action === "REVOKE" ? "APPROVED" : "PENDING";

    const newStatus =
      action === "ACCEPT"
        ? "APPROVED"
        : action === "DECLINE"
          ? "DECLINED"
          : "REVOKED";

    const notificationContent = {
      ACCEPT: {
        title: "وافق الباحث على مشاركة سيرته الذاتية",
        message: `وافق أحد المرشحين على مشاركة سيرته الذاتية لوظيفة ${pipeline.job.title}.`,
      },
      DECLINE: {
        title: "رفض الباحث طلب مشاركة السيرة الذاتية",
        message: `رفض أحد المرشحين طلب مشاركة سيرته الذاتية لوظيفة ${pipeline.job.title}.`,
      },
      REVOKE: {
        title: "سحب الباحث موافقته على مشاركة السيرة",
        message: `سحب أحد المرشحين موافقته على مشاركة سيرته الذاتية لوظيفة ${pipeline.job.title}.`,
      },
    }[action];

    const updateData =
      action === "REVOKE"
        ? {
            accessStatus: newStatus,
            revokedAt: now,
          }
        : {
            accessStatus: newStatus,
            respondedAt: now,
            revokedAt: null,
          };

    const result = await db.$transaction(async (tx) => {
  if (action === "ACCEPT") {
    const job = await tx.job.findUnique({
      where: { id: pipeline.job.id },
      select: { status: true },
    });

    if (!job || job.status !== "OPEN") {
      return "JOB_CLOSED" as const;
    }
  }

  const updated = await tx.candidatePipeline.updateMany({
    where: {
      id: pipeline.id,
      seekerId: seeker.id,
      accessStatus: expectedStatus,
    },
    data: updateData,
  });

  if (updated.count !== 1) {
    return "CONFLICT" as const;
  }

  await tx.notification.create({
    data: {
      userId: pipeline.job.company.userId,
      type: "CV_ACCESS_RESPONSE",
      title: notificationContent.title,
      message: notificationContent.message,
      dataJson: JSON.stringify({
        jobId: pipeline.job.id,
        seekerId: seeker.id,
        action,
        accessStatus: newStatus,
      }),
    },
  });

  return "SUCCESS" as const;
});

    if (result === "JOB_CLOSED") {
  return NextResponse.json(
    { error: "لا يمكن الموافقة على مشاركة السيرة؛ الوظيفة لم تعد مفتوحة" },
    { status: 409 }
  );
}

if (result === "CONFLICT") {
  return NextResponse.json(
    { error: "تعذر تنفيذ العملية؛ ربما تغيرت حالة الطلب" },
    { status: 409 }
  );
}

    return NextResponse.json({
      ok: true,
      accessStatus: newStatus,
      message:
        action === "ACCEPT"
          ? "تمت الموافقة على مشاركة السيرة لهذه الوظيفة"
          : action === "DECLINE"
            ? "تم رفض طلب مشاركة السيرة"
            : "تم سحب الموافقة على مشاركة السيرة لهذه الوظيفة",
    });
  } catch (error) {
    console.error("[seeker-cv-access-response] failed:", error);

    return NextResponse.json(
      { error: "تعذر تحديث حالة الموافقة حاليًا" },
      { status: 500 }
    );
  }
}
