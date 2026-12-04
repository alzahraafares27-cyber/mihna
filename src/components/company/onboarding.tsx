"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Briefcase } from "lucide-react";
import { useAuth } from "@/lib/auth-store";
import { JobCreationForm } from "@/components/company/job-creation-form";

export function CompanyOnboarding({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();

  return (

    <div className="min-h-screen bg-hero">
      {/* شريط علوي يُظهر اسم المستخدم كدليل على إنشاء الحساب */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="شعار مهنة" className="size-9 object-contain" />
            <div className="leading-tight">
              <div className="font-display font-bold text-navy">مهنة</div>
              <div className="text-[9px] tracking-widest text-muted-foreground">MIHNA</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1">
              <CheckCircle2 className="size-3" /> تم إنشاء الحساب
            </Badge>
            <span className="text-sm font-medium hidden sm:inline">{user?.name}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
        {/* ترحيب باسم الشركة */}
        <div className="text-center mb-8">
          <div className="inline-flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-3">
            <CheckCircle2 className="size-9" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy">
            مرحباً {user?.name}! 🎉
          </h1>
          <p className="text-muted-foreground mt-2">
            تم إنشاء حساب شركتكم بنجاح. انشروا أول وظيفة لتجد وحدة المطابقة المرشحين المناسبين.
          </p>
        </div>

      {/* نموذج نشر الوظيفة المشترك */}
<Card className="border-navy/20">
  <CardHeader>
    <CardTitle className="text-lg flex items-center gap-2">
      <Briefcase className="size-5 text-navy" /> متطلبات الوظيفة
    </CardTitle>
    <CardDescription>
      املأ تفاصيل الوظيفة بدقة لتحسب وحدة المطابقة أفضل المرشحين.
    </CardDescription>
  </CardHeader>

  <CardContent>
    <JobCreationForm
      onCreated={onDone}
      onCancel={onDone}
      submitLabel="نشر الوظيفة ومتابعة"
      cancelLabel="تخطّي الآن"
    />
  </CardContent>
</Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          يمكنك نشر وظائف إضافية وتعديلها لاحقاً من لوحة التحكم.
        </p>
      </div>
    </div>
  );
}
