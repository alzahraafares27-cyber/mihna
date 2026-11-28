import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sendEmail, escapeHtml } from "@/lib/email";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; candidateId: string }> }
) {
  const user = await getCurrentUser();

  if (!user || user.role !== "COMPANY") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id, candidateId } = await params;

  try {
    const company = await db.company.findUnique({
      where: { userId: user.id },
      select: { id: true, name: true },
    });

    if (!company) {
      return NextResponse.json({ error: "بيانات الشركة غير موجودة" }, { status: 404 });
    }

    const job = await db.job.findFirst({
      where: {
        id,
        companyId: company.id,
      },
      select: {
        id: true,
        title: true,
        status: true,
      },
    });

    if (!job) {
      return NextResponse.json({ error: "الوظيفة غير موجودة أو لا تملك صلاحية الوصول إليها" }, { status: 404 });
    }

    if (job.status !== "OPEN") {
      return NextResponse.json({ error: "لا يمكن طلب الإذن لوظيفة غير مفتوحة" }, { status: 409 });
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
            id: true,
            fullName: true,
            consentShareCv: true,
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!pipeline) {
      return NextResponse.json({ error: "المرشح غير مرتبط بهذه الوظيفة" }, { status: 404 });
    }

    if (pipeline.accessStatus === "PENDING") {
      return NextResponse.json({ error: "يوجد طلب إذن معلّق بالفعل" }, { status: 409 });
    }

    if (pipeline.accessStatus === "APPROVED") {
      return NextResponse.json({ error: "سبق أن وافق الباحث على مشاركة سيرته لهذه الوظيفة" }, { status: 409 });
    }

    if (
      pipeline.seeker.consentShareCv &&
      pipeline.accessStatus !== "REVOKED"
    ) {
      return NextResponse.json({ error: "الموافقة العامة تتيح الاطلاع على السيرة بالفعل" }, { status: 409 });
    }

    if (pipeline.consentRequestAttempts >= 2) {
      return NextResponse.json({ error: "استُنفدت محاولتا طلب الإذن لهذا المرشح" }, { status: 409 });
    }

    const requestableStatuses = [
      "NOT_REQUESTED",
      "NOT_REQUIRED",
      "DECLINED",
      "REVOKED",
    ];

    if (!requestableStatuses.includes(pipeline.accessStatus)) {
      return NextResponse.json({ error: "حالة الموافقة الحالية لا تسمح بطلب جديد" }, { status: 409 });
    }

    const result = await db.$transaction(async (tx) => {
      const updated = await tx.candidatePipeline.updateMany({
        where: {
          id: pipeline.id,
          accessStatus: { in: requestableStatuses },
          consentRequestAttempts: { lt: 2 },
        },
        data: {
          accessStatus: "PENDING",
          consentRequestAttempts: { increment: 1 },
          requestedAt: new Date(),
          respondedAt: null,
          revokedAt: null,
        },
      });

      if (updated.count !== 1) {
        return false;
      }

      await tx.notification.create({
        data: {
          userId: pipeline.seeker.user.id,
          type: "CV_ACCESS_REQUEST",
          title: "طلب إذن الاطلاع على سيرتك الذاتية",
          message: `تطلب شركة ${company.name} إذنك للاطلاع على سيرتك الذاتية لوظيفة ${job.title}.`,
          dataJson: JSON.stringify({
            jobId: job.id,
            companyId: company.id,
            companyName: company.name,
            jobTitle: job.title,
          }),
        },
      });

      return true;
    });

    if (!result) {
      return NextResponse.json(
        { error: "تعذر إنشاء الطلب. ربما تغيرت حالة الموافقة أو استُنفدت المحاولات." },
        { status: 409 }
      );
    }

       const companyName = escapeHtml(company.name);
    const jobTitle = escapeHtml(job.title);
    const seekerName = escapeHtml(pipeline.seeker.fullName);
    const consentUrl = new URL("/?tab=consent", req.url).toString();
    const safeConsentUrl = escapeHtml(consentUrl);

    const emailResult = await sendEmail(
      pipeline.seeker.user.email,
      `طلب إذن الاطلاع على سيرتك الذاتية - ${company.name}`,
      `
        <div dir="rtl" style="margin:0;padding:32px 12px;background:#f4f6f8;font-family:Arial,Tahoma,sans-serif;color:#263445;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e9ef;border-radius:12px;overflow:hidden;">

            <div style="padding:26px 30px;background:#17324d;text-align:center;">
              <div style="font-size:27px;font-weight:bold;color:#ffffff;">مِهْنة</div>
              <div style="margin-top:7px;font-size:13px;color:#dbe6ef;">منصة التوظيف الذكي</div>
            </div>

            <div style="padding:30px;">
              <h2 style="margin:0 0 22px;color:#17324d;font-size:22px;">
                طلب إذن الاطلاع على سيرتك الذاتية
              </h2>

              <p style="font-size:16px;line-height:1.9;">مرحبًا ${seekerName}،</p>

              <p style="font-size:15px;line-height:1.9;">
                ترغب شركة <strong>${companyName}</strong> في الحصول على إذنك للاطلاع على سيرتك الذاتية بخصوص الوظيفة التالية:
              </p>

              <div style="margin:22px 0;padding:18px;background:#f4f7fa;border:1px solid #e3eaf1;border-radius:8px;">
                <div style="font-size:13px;color:#64748b;">الوظيفة</div>
                <div style="margin-top:6px;font-size:17px;font-weight:bold;color:#17324d;">${jobTitle}</div>
                <div style="margin-top:14px;font-size:13px;color:#64748b;">الشركة</div>
                <div style="margin-top:5px;font-size:15px;font-weight:bold;">${companyName}</div>
              </div>

              <p style="font-size:15px;line-height:1.9;">
                يمكنك مراجعة الطلب واتخاذ قرارك من خلال لوحة التحكم في منصة مِهْنة.
              </p>

              <div style="text-align:center;margin:30px 0;">
                <a href="${safeConsentUrl}" style="display:inline-block;padding:14px 30px;background:#e87932;color:#ffffff;text-decoration:none;border-radius:7px;font-size:16px;font-weight:bold;">
                  مراجعة طلب الموافقة
                </a>
              </div>

              <div style="padding:16px;background:#fff8ed;border-right:4px solid #e87932;border-radius:5px;">
                <p style="margin:0;font-size:14px;line-height:1.9;color:#754b20;">
                  <strong>تنبيه مهم:</strong>
                  هذا الطلب ليس دعوة لمقابلة عمل أو عرضًا وظيفيًا، وإنما طلب إذن للاطلاع على سيرتك الذاتية فقط.
                </p>
              </div>

              <p style="margin-top:22px;font-size:14px;line-height:1.9;color:#526173;">
                لن تتمكن الشركة من الاطلاع على سيرتك الذاتية الخاصة بهذه الوظيفة قبل موافقتك.
                يمكنك القبول أو الرفض أو سحب الموافقة من داخل المنصة فقط.
              </p>

              <p style="font-size:13px;color:#64748b;line-height:1.8;">
                إذا لم يعمل الزر، يمكنك نسخ الرابط التالي وفتحه في المتصفح:<br>
                <a href="${safeConsentUrl}" style="color:#2563eb;word-break:break-all;">${safeConsentUrl}</a>
              </p>
            </div>

            <div style="padding:18px;text-align:center;background:#f4f6f8;border-top:1px solid #e5e9ef;">
              <div style="font-size:13px;color:#64748b;">مِهْنة | MIHNA</div>
              <div style="margin-top:5px;font-size:12px;color:#94a3b8;">هذه رسالة آلية، يرجى اتخاذ الإجراء من داخل المنصة.</div>
            </div>

          </div>
        </div>
      `
    );

    return NextResponse.json(
      {
        ok: true,
        message: "تم إرسال طلب الإذن إلى الباحث",
        emailSent: emailResult.delivered,
        attemptsUsed: pipeline.consentRequestAttempts + 1,
        attemptsRemaining: 2 - (pipeline.consentRequestAttempts + 1),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[request-cv-access] failed:", error);
    return NextResponse.json(
      { error: "تعذر إرسال طلب الإذن حاليًا" },
      { status: 500 }
    );
  }
}
