"use client";

import { Card, CardContent } from "@/components/ui/card";
import { UserPlus, FileText, Bell, Briefcase, CheckCircle2, Shield } from "lucide-react";

const SEEKER_STEPS = [
  {
    icon: UserPlus,
    title: "أنشئ حسابك",
    desc: "سجّل كباحث عن عمل وأكمل بيانات ملفك المهني."
  },
  {
    icon: FileText,
    title: "أضف سيرتك الذاتية",
    desc: "ارفع ملف PDF لتحليله واستخراج مهاراتك وخبراتك."
  },
  {
  icon: CheckCircle2,
  title: "استكمل ملفك المهني",
  desc: "أضف مهاراتك وخبراتك ومعلوماتك المهنية، وحدد تفضيلاتك المتعلقة بمكان العمل ونوع الدوام وطبيعة الفرصة."
},
 {
  icon: Bell,
  title: "تابع فرص التواصل والتوظيف",
  desc: "أدر موافقات مشاركة سيرتك الذاتية، وتابع اهتمام الشركات بك والإشعارات وتحديثات مراحل التوظيف من حسابك."
},
];

const COMPANY_STEPS = [
 {
  icon: UserPlus,
  title: "أنشئ حساب شركتك",
  desc: "سجّل بيانات الشركة الأساسية وأكمل ملفها التعريفي لتتمكن من إدارة وظائفها ومرشحيها."
},
 {
  icon: Briefcase,
  title: "انشر وظيفتك",
  desc: "حدد المسمى والوصف والمهارات والخبرات المطلوبة، بالإضافة إلى شروط العمل وطبيعة الفرصة."
},
 {
  icon: CheckCircle2,
  title: "راجع المرشحين المرتبين",
  desc: "استعرض قائمة المرشحين مرتبة وفق مؤشرات التوافق مع متطلبات الوظيفة، لمساعدتك على تحديد من يستحق المراجعة."
},
 {
  icon: Bell,
  title: "تابع التنبيهات والمستجدات",
  desc: "تابع التنبيهات المرتبطة بالمرشحين والتحديثات المهمة المتعلقة بوظائف شركتك من خلال لوحة التحكم."
},
];

export function HowItWorks() {
  return (
    <section id="how" className="relative overflow-hidden py-20 sm:py-28 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
       <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy">
            كيف تعمل مهنة؟
          </h2>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-8">
           مساران متكاملان يجمعان الكفاءات المناسبة بالشركات، ويدعمان رحلة التوظيف من بناء الملف المهني حتى متابعة مراحل التوظيف.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="grid place-items-center size-11 rounded-xl bg-blue/10 text-blue ring-1 ring-blue/15"><UserPlus className="size-5" /></span>
              <h3 className="font-display text-xl font-bold text-navy">للباحثين عن عمل</h3>
            </div>
            <div className="space-y-3">
              {SEEKER_STEPS.map((s, i) => (
                <Card
  key={i}
  className="group overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue/30 hover:shadow-lg hover:shadow-blue/5"
>
                  <CardContent className="flex items-start gap-4 p-5 sm:p-6">
                    <div className="relative shrink-0">
                      <span className="grid place-items-center size-11 rounded-xl bg-blue/10 border border-blue/20 text-blue font-extrabold shadow-sm">
                        {i + 1}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold">
                        <s.icon className="size-5 shrink-0 text-blue" />{s.title}
                      </div>
                      <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{s.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="grid place-items-center size-11 rounded-xl bg-orange/10 text-orange ring-1 ring-orange/15"><Briefcase className="size-5" /></span>
              <h3 className="font-display text-xl font-extrabold tracking-tight text-navy">للشركات</h3>
            </div>
            <div className="space-y-3">
              {COMPANY_STEPS.map((s, i) => (
               <Card
  key={i}
  className="group overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange/30 hover:shadow-lg hover:shadow-orange/5"
>
                  <CardContent className="flex items-start gap-4 p-5 sm:p-6">
                    <div className="relative shrink-0">
                     <span className="grid place-items-center size-11 rounded-xl bg-orange/10 border border-orange/20 text-orange font-extrabold shadow-sm">
                        {i + 1}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold">
                       <s.icon className="size-5 shrink-0 text-orange" />{s.title}
                      </div>
                      <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{s.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

       <div className="mt-12 rounded-2xl border border-border/70 bg-card p-6 sm:p-7 flex items-start gap-4 shadow-sm">
         <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy/5 text-navy">
  <Shield className="size-5" />
</span>
         <p className="text-sm sm:text-base leading-8 text-muted-foreground">
           <strong className="text-navy">خصوصية أولاً:</strong>{" "}
لا تُتاح السيرة الذاتية للشركات تلقائيًا؛ إذ يتحكم الباحث في مشاركتها من خلال الموافقة العامة، أو الموافقة على طلب خاص مرتبط بوظيفة محددة. ويمكنه متابعة طلبات المشاركة وإدارة موافقاته من حسابه.
          </p>
        </div>
      </div>
    </section>
  );
}
