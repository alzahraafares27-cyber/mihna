"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Brain, Bell, FileText, Target, BookOpen, Sparkles, ArrowLeft } from "lucide-react";

const AGENTS = [
  {
    id: "matching",
    icon: Search,
    title: "وحدة المطابقة المهنية",
    subtitle: "AI Matching System",
    color: "text-blue",
    bg: "bg-blue/10",
    border: "border-blue/30",
    desc: "تحلل المعلومات المهنية المتاحة في السير الذاتية، وتساعد على مقارنة مهارات وخبرات الباحثين بمتطلبات الوظائف، لتزويد الشركات بمؤشرات أولية تدعم مراجعة المرشحين.",
features: [
  "استخراج المعلومات المهنية من السير الذاتية",
  "مقارنة المهارات والخبرات بمتطلبات الوظائف",
  "تقديم مؤشرات أولية لمستوى التوافق",
  "مساعدة الشركات على مراجعة المرشحين وتنظيمهم",
],
    accent: "from-blue to-navy",
  },
 {
  id: "career",
  icon: Brain,
  title: "وحدة دعم التطوير المهني",
subtitle: "Career Development System",
  color: "text-orange",
  bg: "bg-orange/10",
  border: "border-orange/30",
  desc: "تستفيد من المعلومات المهنية المتاحة في السيرة الذاتية لتحليل المهارات والخبرات، وتساعد الباحث على التعرف إلى نقاط قوته ومجالات التطوير، من خلال خطة مهنية تتضمن خطوات وموارد ومشاريع مقترحة.",
  features: [
  "تحليل المهارات والخبرات المتاحة في الملف المهني",
  "تحديد نقاط القوة ومجالات التطوير المحتملة",
  "اقتراح خطوات وموارد ومشاريع للتعلم والتطبيق",
  "توفير خطة بديلة مختصرة عند تعذّر إنشاء الخطة الذكية",
],
  accent: "from-orange to-amber",
},
  {
  id: "notification",
  icon: Bell,
 title: "وحدة الإشعارات ومتابعة التوظيف",
subtitle: "Notifications & Hiring Follow-up System",
  color: "text-navy",
  bg: "bg-navy/10",
  border: "border-navy/30",
 desc: "تنظم الإشعارات المرتبطة بأحداث المنصة، وتدعم متابعة طلبات مشاركة السير الذاتية والموافقات وتحديثات مراحل التوظيف، لتبقى الشركات والباحثون على اطلاع بمستجدات عملية التوظيف.",
  features: [
  "إشعارات داخل المنصة للأحداث والتحديثات المهمة",
  "متابعة طلبات مشاركة السيرة الذاتية والموافقات",
  "عرض تحديثات مراحل التوظيف والتواصل",
  "تنظيم التنبيهات وفق إعدادات المنصة المتاحة",
],
  accent: "from-navy to-blue",
},
];

export function AgentsSection() {
  return (
    <section id="agents" className="py-16 sm:py-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge className="mb-3 bg-navy/10 text-navy border-navy/20 gap-1.5">
            <Sparkles className="size-3.5" />منظومة ذكاء اصطناعي متخصصة
          </Badge>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-navy">
            منظومة الذكاء الاصطناعي في مِهْنة
          </h2>
          <p className="mt-3 text-muted-foreground leading-relaxed">تضم مِهْنة مجموعة من الوحدات الذكية التي تدعم مختلف جوانب المنصة؛
من تحليل الكفاءات ومقارنة المتطلبات المهنية، إلى دعم التطوير المهني،
وتنظيم الإشعارات ومتابعة الموافقات ومراحل التوظيف.
</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {AGENTS.map((a) => (
            <Card
  key={a.id}
  className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-navy/20 hover:shadow-xl hover:shadow-navy/5"
>
              <div
  className={`pointer-events-none absolute -top-16 -left-16 size-40 rounded-full ${a.bg} opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100`}
/>
              <CardHeader className="relative">
              <div className={`inline-flex size-14 items-center justify-center rounded-2xl ${a.bg} ${a.color} mb-2 ring-1 ring-current/10`}>
  <a.icon className="size-7" />
</div>
                <CardTitle className="text-xl font-extrabold tracking-tight text-navy">
  {a.title}
</CardTitle>
                <CardDescription
  className="mt-1 text-xs font-medium tracking-wide text-muted-foreground/80"
  dir="ltr"
>
  {a.subtitle}
</CardDescription>
              </CardHeader>
              <CardContent className="relative space-y-3">
               <p className="text-sm leading-8 text-muted-foreground">
  {a.desc}
</p>
                <ul className="space-y-3 border-t border-border/70 pt-4">
  {a.features.map((f, i) => (
    <li key={i} className="flex items-start gap-3 text-sm leading-7 text-foreground/80">
      <span className={`mt-2 size-1.5 rounded-full ${a.bg} ring-2 ring-current ${a.color} shrink-0`} />
      <span>{f}</span>
    </li>
  ))}
</ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* AI Workflow Diagram */}
<div className="mt-12 rounded-2xl border border-navy/10 bg-card p-6 shadow-sm sm:p-8">
  <h3 className="text-center font-semibold text-navy mb-2">
    كيف تعمل منظومة الذكاء الاصطناعي في مِهْنة؟
  </h3>
  <p className="text-center text-sm text-muted-foreground mb-8">
   تتكامل الوحدات الذكية لدعم تحليل الكفاءات والتطوير المهني ومتابعة التوظيف.
  </p>

  <div className="grid md:grid-cols-2 gap-6">
    {/* Company Path */}
    <div className="rounded-xl border border-border/80 bg-background p-5 shadow-sm">
      <h4 className="font-semibold text-blue text-center mb-5">
        مسار الشركات
      </h4>
      <div className="flex flex-col items-center gap-3">
        <FlowStep icon={FileText} label="متطلبات الوظيفة" sub="الوظيفة المنشورة من الشركة" />
<Arrow />
<FlowStep icon={Search} label="تحليل ومطابقة الكفاءات" sub="وحدة المطابقة المهنية" />
<Arrow />
<FlowStep icon={Target} label="نتائج التحليل ومؤشرات التوافق" sub="قائمة المرشحين للشركة" />
      </div>
    </div>

    {/* Seeker Path */}
    <div className="rounded-xl border border-border/80 bg-background p-5 shadow-sm">
      <h4 className="font-semibold text-orange text-center mb-5">
        مسار الباحث
      </h4>
      <div className="flex flex-col items-center gap-3">
        <FlowStep icon={FileText} label="السيرة والملف المهني" sub="بيانات الباحث" />
        <Arrow />
        <FlowStep icon={Brain} label="تحليل المهارات والفجوات" sub="وحدة دعم التطوير المهني" />
        <Arrow />
        <FlowStep icon={BookOpen} label="خطة التطوير المهني" sub="خطوات ومراحل مقترحة" />
      </div>
    </div>
  </div>

  {/* Shared Notification Layer */}
 <div className="mt-6 rounded-xl border border-border/80 bg-background p-5 shadow-sm">
    <div className="flex flex-col items-center gap-3 text-center">
      <FlowStep icon={Bell} label="الإشعارات ومتابعة التوظيف" sub="وحدة الإشعارات ومتابعة التوظيف" />
      <p className="text-xs text-muted-foreground max-w-xl">
        متابعة أحداث المنصة، وطلبات مشاركة السير الذاتية، والموافقات،
        والتواصل ومراحل التوظيف، وإيصال التنبيهات إلى الأطراف المعنية.
      </p>
    </div>
  </div>
</div>
      </div>
    </section>
  );
}

function FlowStep({ icon: Icon, label, sub }: { icon: any; label: string; sub: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="grid place-items-center size-12 rounded-2xl bg-card border border-border shadow-sm text-navy">
        <Icon className="size-5" />
      </div>
      <div className="mt-2 font-medium text-sm">{label}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}
function Arrow() {
  return <div className="text-muted-foreground rotate-90 md:rotate-0"><ArrowLeft className="size-4" /></div>;
}
