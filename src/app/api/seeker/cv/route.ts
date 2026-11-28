
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  validateCvFile,
  isPdfBuffer,
  extractPdfTextFromBuffer,
} from "@/lib/pdf";
import { uploadFile, deleteFile } from "@/lib/storage";
import { parseCvWithAI } from "@/lib/ai/matching";
import { notifySeekerAboutJobs } from "@/lib/ai/notification";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const file = form.get("cv");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "لم يتم رفع أي ملف." },
        { status: 400 }
      );
    }

    const check = validateCvFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!check.ok) {
      return NextResponse.json(
        { error: check.error },
        { status: 400 }
      );
    }

    const seeker = await db.seekerProfile.findUnique({
  where: { userId: user.id },
  select: {
    id: true,
    cvFilePath: true,
  },
});

    if (!seeker) {
      return NextResponse.json(
        { error: "ملف الباحث غير موجود. يرجى تسجيل الدخول مجددًا أو التواصل مع الدعم." },
        { status: 404 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (!isPdfBuffer(buffer)) {
      return NextResponse.json(
        { error: "الملف ليس PDF صالحًا." },
        { status: 400 }
      );
    }

    let cvText: string;

    try {
      cvText = await extractPdfTextFromBuffer(buffer);
    } catch (error) {
      console.error("[cv] extraction failed:", error);

      return NextResponse.json(
        {
          error:
            "تعذر استخراج النص من ملف PDF. تأكد من أن الملف يحتوي على نص قابل للاستخراج وليس صورة ممسوحة ضوئيًا.",
        },
        { status: 422 }
      );
    }

    if (!cvText || cvText.trim().length < 30) {
      return NextResponse.json(
        {
          error: "ملف PDF فارغ أو لا يحتوي على نص كافٍ للتحليل.",
        },
        { status: 422 }
      );
    }

    let parsed;

    try {
      parsed = await parseCvWithAI(cvText);
    } catch (error) {
      console.error("[cv] AI parsing failed:", error);

      return NextResponse.json(
        {
          error: "تعذر تحليل السيرة الذاتية حاليًا. لم يتم تغيير سيرتك السابقة.",
        },
        { status: 422 }
      );
    }

    let storageKey: string;

    try {
      const result = await uploadFile(
        file.name,
        buffer,
        file.type || "application/pdf"
      );

      storageKey = result.key;
    } catch (error) {
      console.error("[cv] upload failed:", error);

      return NextResponse.json(
        { error: "تعذر حفظ الملف. حاول مرة أخرى." },
        { status: 500 }
      );
    }

    try {
      await db.seekerProfile.update({
        where: { userId: user.id },
        data: {
          cvFileName: file.name,
          cvFilePath: storageKey,
          cvMime: file.type || "application/pdf",
          cvUploadedAt: new Date(),
          cvText,
          cvParsedJson: JSON.stringify(parsed),
          skillsJson: JSON.stringify(parsed.skills ?? []),
        },
      });
    } catch (error) {
      console.error("[cv] database update failed:", error);

      await deleteFile(storageKey);

      return NextResponse.json(
        {
          error: "تعذر حفظ بيانات السيرة الذاتية. لم يتم استبدال سيرتك السابقة.",
        },
        { status: 500 }
      );
    }
    if (seeker.cvFilePath && seeker.cvFilePath !== storageKey) {
      try {
        await deleteFile(seeker.cvFilePath);
      } catch (error) {
        console.error("[cv] old CV deletion failed:", error);
      }
    }
    notifySeekerAboutJobs(seeker.id).catch((error) =>
      console.error("[cv] matching notification failed:", error)
    );

    return NextResponse.json({ ok: true, parsed });
  } catch (error) {
    console.error("[cv] unexpected error:", error);

    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة السيرة الذاتية." },
      { status: 500 }
    );
  }
}
