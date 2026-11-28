
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const VISIBLE_HIRING_STATUSES = [
  "UNDER_REVIEW",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "NOT_SELECTED",
];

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

    const records = await db.candidatePipeline.findMany({
      where: {
        seekerId: seeker.id,
        hiringStatus: {
          in: VISIBLE_HIRING_STATUSES,
        },
      },
      select: {
        id: true,
        jobId: true,
        hiringStatus: true,
        updatedAt: true,
        hiredAt: true,
        job: {
          select: {
            title: true,
                       company: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({ records });
  } catch (error) {
    console.error("[seeker-hiring-pipeline] failed:", error);

    return NextResponse.json(
      { error: "تعذر جلب متابعة التوظيف حاليًا" },
      { status: 500 }
    );
  }
}
