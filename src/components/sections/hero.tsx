
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  FileText,
  ShieldCheck,
  Users,
  Briefcase,
  Brain,
  Target,
  ArrowLeft,
  CheckCircle2,
  Building2,
  GraduationCap,
} from "lucide-react";

export function Hero({
  onGetStarted,
}: {
  onGetStarted: (role: "SEEKER" | "COMPANY") => void;
}) {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div className="absolute -top-32 -right-32 size-96 rounded-full bg-orange/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-32 size-96 rounded-full bg-blue/10 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 lg:py-28">
        <div className="grid lg:grid-cols-2 gap-14 items-center">

          {/* Main message */}
          <div className="text-center lg:text-right">
            <Badge className="mb-6 bg-orange/10 text-orange border-orange/25 hover:bg-orange/15 gap-1.5 px-3 py-1.5">
              <Sparkles className="size-3.5" />
              توظيف ذكي يبدأ من الكفاءات
            </Badge>
<p className="mb-4 text-3xl font-bold tracking-widest text-orange-500">
  مِهْنة | MIHNA
</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[1.2] tracking-tight text-navy">
              الكفاءات المناسبة،
              <span className="block text-gradient-accent mt-1">
                في المكان المناسب.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-8 max-w-xl mx-auto lg:mr-0">
              <strong className="text-navy">مِهْنة</strong> منصة توظيف ذكية
              تساعد الشركات على اكتشاف الكفاءات التقنية وترتيب المرشحين وفق
              متطلبات الوظائف، وتمنح الباحثين أدوات لفهم مهاراتهم وتطوير
              مساراتهم المهنية.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Button
                size="lg"
                className="gap-2 h-12 px-6 shadow-md shadow-navy/10"
                onClick={() => onGetStarted("COMPANY")}
              >
                <Building2 className="size-4" />
                ابدأ كصاحب عمل
                <ArrowLeft className="size-4" />
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="gap-2 h-12 px-6 bg-card/70"
                onClick={() => onGetStarted("SEEKER")}
              >
                <FileText className="size-4" />
                أنشئ ملفك المهني
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-navy" />
                خصوصية وموافقات واضحة
              </span>
              <span className="flex items-center gap-2">
                <Target className="size-4 text-navy" />
                مطابقة مبنية على المتطلبات
              </span>
            </div>
          </div>

          {/* Product visualization */}
          <div className="relative">
            <div className="absolute inset-4 rounded-[2rem] bg-gradient-to-br from-blue/15 via-orange/10 to-transparent blur-2xl" />

            <div className="relative mx-auto max-w-lg rounded-3xl border border-border/80 bg-card/95 p-5 sm:p-7 shadow-2xl shadow-navy/10">

              <div className="flex items-center justify-between gap-3 mb-7">
                <div className="flex items-center gap-3">
                  <img
                    src="/شعار مهنة_ بوابتك لسوق العمل.png"
                    alt="شعار مِهْنة"
                    className="size-20 object-contain"
                  />
                  <div>
                    <h2 className="font-display font-bold text-navy">
                      رحلة الترشيح الذكي
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      من الملف المهني إلى المرشح المناسب
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-orange border-orange/30">
                  MIHNA
                </Badge>
              </div>

              <div className="space-y-3">

                <div className="rounded-2xl border border-border bg-background p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-blue/10 grid place-items-center shrink-0">
                      <FileText className="size-5 text-blue" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-navy">
                        الملف المهني
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        مهارات وخبرات ومؤهلات الباحث
                      </p>
                    </div>
                    <CheckCircle2 className="size-5 text-emerald-600" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="h-5 w-px bg-border" />
                </div>

                <div className="rounded-2xl border border-orange/20 bg-orange/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-orange/10 grid place-items-center shrink-0">
                      <Brain className="size-5 text-orange" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-navy">
                        تحليل الكفاءات
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        فهم الأدلة ومقارنة المتطلبات المهنية
                      </p>
                    </div>
                    <Sparkles className="size-5 text-orange" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="h-5 w-px bg-border" />
                </div>

                <div className="rounded-2xl border border-border bg-background p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-navy/5 grid place-items-center shrink-0">
                      <Briefcase className="size-5 text-navy" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-navy">
                        متطلبات الوظيفة
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        المهارات والخبرة وشروط العمل
                      </p>
                    </div>
                    <CheckCircle2 className="size-5 text-emerald-600" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="h-5 w-px bg-border" />
                </div>

                <div className="rounded-2xl border border-navy/15 bg-navy/[0.04] p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-navy/10 grid place-items-center shrink-0">
                      <Users className="size-5 text-navy" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-navy">
                        قائمة المرشحين
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        ترتيب يساعد الشركة على اتخاذ قرارها
                      </p>
                    </div>
                    <Target className="size-5 text-orange" />
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-secondary/60 p-3.5">
                <p className="text-xs text-muted-foreground leading-6">
                  <ShieldCheck className="inline size-4 text-navy ml-1 mb-0.5" />
                  تبقى بيانات السيرة الذاتية خاضعة لإعدادات الخصوصية
                  وموافقة الباحث قبل إتاحتها للشركة.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Platform benefits */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Target,
              title: "مطابقة مهنية",
              description: "تحليل الكفاءات وفق متطلبات الوظيفة",
            },
            {
              icon: Users,
              title: "ترتيب المرشحين",
              description: "مساعدة الشركات في اكتشاف الأنسب",
            },
            {
              icon: GraduationCap,
              title: "تطوير مهني",
              description: "خطط تساعد الباحث على تطوير مهاراته",
            },
            {
              icon: ShieldCheck,
              title: "خصوصية واضحة",
              description: "إدارة الموافقات والتحكم في مشاركة السيرة",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border/80 bg-card/70 p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
            >
              <div className="size-11 mx-auto mb-3 rounded-xl bg-navy/5 grid place-items-center">
                <item.icon className="size-5 text-navy" />
              </div>
              <h3 className="font-bold text-sm text-navy">{item.title}</h3>
              <p className="text-xs text-muted-foreground leading-6 mt-1">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
