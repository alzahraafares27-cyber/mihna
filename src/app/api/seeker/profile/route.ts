import { deleteFile } from "@/lib/storage";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";


const schema = z.object({
  fullName: z.string().min(2).max(80).optional(),
  phone: z.string().max(40).optional(),
  city: z.string().max(80).optional(),
  bio: z.string().max(1000).optional(),
  notes: z.string().max(1000).nullable().optional(),
  consentShareCv: z.boolean().optional(),
  consentEmailAlerts: z.boolean().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const seeker = await db.seekerProfile.findUnique({
    where: { userId: user.id },
  });
  if (!seeker) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  const parsed = seeker.cvParsedJson
    ? JSON.parse(seeker.cvParsedJson)
    : null;
  return NextResponse.json({ seeker, parsedCv: parsed });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SEEKER")
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const updated = await db.seekerProfile.update({
    where: { userId: user.id },
    data: parsed.data,
  });
  return NextResponse.json({ seeker: updated });
}


export async function DELETE() {
  const user = await getCurrentUser();

  if (!user || user.role !== "SEEKER") {
    return NextResponse.json(
      { error: "غير مصرح" },
      { status: 401 }
    );
  }

  try {
    // جلب مسار السيرة الذاتية قبل حذف الحساب
    const seeker = await db.seekerProfile.findUnique({
      where: { userId: user.id },
      select: { cvFilePath: true },
    });

    // حذف ملف السيرة أولًا، وعدم حذف الحساب إذا فشل ذلك
    if (seeker?.cvFilePath) {
      await deleteFile(seeker.cvFilePath);
    }

    // حذف الحساب وسجلاته المرتبطة عبر Cascade
    await db.user.delete({
      where: { id: user.id },
    });

    // إنهاء الجلسة
    const { destroySession } = await import("@/lib/auth");
    await destroySession();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[account-delete] failed:", error);

    return NextResponse.json(
      {
        error:
          "تعذر إكمال حذف الحساب. يرجى المحاولة مرة أخرى أو التواصل مع الدعم.",
      },
      { status: 500 }
    );
  }
}
