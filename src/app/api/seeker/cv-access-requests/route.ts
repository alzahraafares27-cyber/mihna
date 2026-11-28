import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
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

        const requests = await db.candidatePipeline.findMany({
      where: {
        seekerId: seeker.id,
        accessStatus: {
          in: ["PENDING", "APPROVED", "DECLINED", "REVOKED"],
        },
      },
      select: {
        id: true,
        jobId: true,
        accessStatus: true,
        requestedAt: true,
        respondedAt: true,
        revokedAt: true,
        consentRequestAttempts: true,
        job: {
          select: {
            id: true,
            title: true,
            status: true,
            company: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        requestedAt: "desc",
      },
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("[seeker-cv-access-requests] failed:", error);

    return NextResponse.json(
      { error: "تعذر جلب طلبات مشاركة السيرة حاليًا" },
      { status: 500 }
    );
  }
}