import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { readFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; candidateId: string }> }
) {
  const user = await getCurrentUser();

  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id, candidateId } = await params;

  try {
    const job = await db.job.findFirst({
      where: {
        id,
        company: { userId: user.id },
      },
      select: { id: true },
    });

    if (!job) {
      return NextResponse.json({ error: "الوظيفة غير موجودة أو لا تملك صلاحية الوصول إليها" }, { status: 404 });
    }

    const pipeline = await db.candidatePipeline.findUnique({
      where: {
        jobId_seekerId: {
          jobId: job.id,
          seekerId: candidateId,
        },
      },
      include: {
        seeker: {
          select: {
            cvFilePath: true,
            cvFileName: true,
            cvMime: true,
            consentShareCv: true,
          },
        },
      },
    });

    if (!pipeline) {
      return NextResponse.json({ error: "المرشح غير مرتبط بهذه الوظيفة" }, { status: 404 });
    }

    const canSeeCv =
      pipeline.accessStatus !== "REVOKED" &&
      (
        pipeline.seeker.consentShareCv === true ||
        pipeline.accessStatus === "APPROVED"
      );

    if (!canSeeCv) {
      return NextResponse.json({ error: "لا توجد موافقة صالحة للاطلاع على السيرة" }, { status: 403 });
    }

    if (!pipeline.seeker.cvFilePath) {
      return NextResponse.json({ error: "ملف السيرة الذاتية غير موجود" }, { status: 404 });
    }

    const file = await readFile(pipeline.seeker.cvFilePath);
    const safeFileName = (pipeline.seeker.cvFileName || "cv.pdf")
      .replace(/[\r\n"]/g, "_")
      .replace(/[^\x20-\x7E]/g, "_");

    return new NextResponse(new Uint8Array(file), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[company-candidate-cv] failed:", error);
    return NextResponse.json({ error: "تعذر فتح ملف السيرة الذاتية حاليًا" }, { status: 500 });
  }
}
