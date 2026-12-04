import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";
import { sendEmail, isEmailConfigured, escapeHtml } from "@/lib/email";

const schema = z.object({
  role: z.enum(["SEEKER", "COMPANY"]),
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z
  .string()
  .min(12, "يجب ألا تقل كلمة المرور عن 12 خانة.")
  .max(128, "يجب ألا تتجاوز كلمة المرور 128 خانة.")
  .regex(/[a-z]/, "يجب أن تحتوي كلمة المرور على حرف إنجليزي صغير.")
  .regex(/[A-Z]/, "يجب أن تحتوي كلمة المرور على حرف إنجليزي كبير.")
  .regex(/[0-9]/, "يجب أن تحتوي كلمة المرور على رقم واحد على الأقل.")
  .regex(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/, "يجب أن تحتوي كلمة المرور على رمز خاص واحد على الأقل."),
    privacyAccepted: z.literal(true, {
  error: "يجب الموافقة على سياسة الخصوصية للمتابعة.",
}),
  fullName: z.string().max(80).optional(),
  phone: z.string().max(40).optional(),
  city: z.string().max(80).optional(),
  industry: z.string().max(80).optional(),
  website: z.string().url().max(200).optional(),
  description: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const existing = await db.user.findUnique({ where: { email: d.email } });
    if (existing) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجّل مسبقاً." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(d.password);
    const user = await db.user.create({
      data: {
        email: d.email,
        name: d.name,
        role: d.role,
        passwordHash,
        privacyPolicyVersion: "1.0",
        privacyPolicyAcceptedAt: new Date(),
        ...(d.role === "SEEKER"
          ? {
              seeker: {
                create: {
                 fullName: d.fullName ?? d.name,
                 phone: d.phone,
                 city: d.city,
                 consentShareCv: false,
               },
              },
            }
          : {
              company: {
                create: {
                  name: d.name,
                  industry: d.industry,
                  website: d.website,
                  description: d.description,
                },
              },
            }),
      },
      include: { seeker: true, company: true },
    });

    await createSession(user.id);

    // إرسال بريد ترحيبي بعد إنشاء الحساب (يعمل فعلياً عند ضبط SMTP،
    // وإلا يُسجَّل في سجل الخادم بشكل واضح بدل التزييف)
    const emailEnabled = isEmailConfigured();
    const greeting = d.role === "SEEKER"
      ? `مرحباً ${d.name}!`
      : `مرحباً بفريق ${d.name}!`;
      const safeGreeting = escapeHtml(greeting);
    const roleLine = d.role === "SEEKER"
      ? "أهلاً بك في منصة مهنة كباحث عن عمل. يمكنك الآن رفع سيرتك الذاتية واكتشاف الوظائف المطابقة لمهاراتك."
      : "أهلاً بكم في منصة مهنة كشركة. يمكنكم الآن نشر الوظائف واكتشاف أفضل المرشحين المؤهلين.";
    const html = `
      <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #F7FAFF; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #1B3C8C; margin: 0;">مهنة | MIHNA</h1>
          <p style="color: #6BA3E8; font-size: 12px; letter-spacing: 2px;">بوابتك نحو سوق العمل التقني</p>
        </div>
        <h2 style="color: #1B3C8C;">${safeGreeting}</h2>
        <p style="color: #4A5B78; line-height: 1.7;">${roleLine}</p>
        <p style="color: #4A5B78; line-height: 1.7;">شكراً لانضمامك إلى مجتمع مهنة. نحن هنا لدعمك في كل خطوة من رحلتك المهنية.</p>
        <div style="margin-top: 24px; padding: 16px; background: #EEF5FD; border-right: 4px solid #F59E0B; border-radius: 6px;">
          <p style="color: #1B3C8C; margin: 0; font-weight: 600;">الخطوة التالية:</p>
          <p style="color: #4A5B78; margin: 8px 0 0 0;">أكمل إعداد ملفك من لوحة التحكم لتفعيل المطابقة الذكية.</p>
        </div>
        <p style="color: #9CA3AF; font-size: 11px; margin-top: 24px; text-align: center;">© ${new Date().getFullYear()} مهنة | MIHNA — رسالة تلقائية، لا ترد عليها.</p>
      </div>
    `;
    sendEmail(d.email, "مرحباً بك في مهنة | MIHNA", html).catch((e) =>
      console.error("[register] welcome email failed:", e)
    );

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      seekerId: user.seeker?.id ?? null,
      companyId: user.company?.id ?? null,
      emailSent: emailEnabled,
      emailNote: emailEnabled ? undefined : "smtp-not-configured",
    });
  } catch (e) {
    console.error("[register]", e);
    return NextResponse.json({ error: "حدث خطأ غير متوقع." }, { status: 500 });
  }
}
