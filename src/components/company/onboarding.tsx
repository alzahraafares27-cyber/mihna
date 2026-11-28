"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle2, Briefcase, Plus, X, Home, Building2, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";
import { TECH_CATEGORIES, JOB_TYPES, YEMEN_GOVERNORATES, TECH_SKILLS_LIBRARY } from "@/lib/constants";

export function CompanyOnboarding({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const [saving, setSaving] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [requirements, setRequirements] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>([]);
  const [skillInput, setSkillInput] = React.useState("");
  const [experienceYears, setExperienceYears] = React.useState("0");
  const [jobType, setJobType] = React.useState("دوام كامل");
  const [location, setLocation] = React.useState("");

  function addSkill(s: string) {
    const v = s.trim();
    if (!v || skills.includes(v)) return;
    setSkills([...skills, v]);
    setSkillInput("");
  }
  function removeSkill(s: string) {
    setSkills(skills.filter((x) => x !== s));
  }

  async function publish() {
    if (!title.trim() || !description.trim() || !requirements.trim() || skills.length === 0) {
      toast.error("يرجى ملء الحقول المطلوبة: المسمى، الوصف، المتطلبات، ومهارة واحدة على الأقل");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/company/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        category: category || undefined,
        description: description.trim(),
        requirements: requirements.trim(),
        skills,
        experienceYears: Number(experienceYears) || 0,
        jobType,
        location: location || undefined,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      toast.error(data?.error || "تعذّر نشر الوظيفة");
      return;
    }
    toast.success("تم نشر الوظيفة! وكيل الإشعارات يبحث عن المرشحين المناسبين.");
    onDone();
  }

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
            تم إنشاء حساب شركتكم بنجاح. انشروا أول وظيفة ليجد وكيل المطابقة المرشحين المناسبين.
          </p>
        </div>

        {/* نموذج نشر الوظيفة */}
        <Card className="border-navy/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Briefcase className="size-5 text-navy" /> متطلبات الوظيفة
            </CardTitle>
            <CardDescription>
              املأ تفاصيل الوظيفة بدقة ليحسب وكيل المطابقة أفضل المرشحين.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* المسمى + التخصص */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="title">المسمى الوظيفي *</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} placeholder="مثال: مطور واجهات أمامية" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">التخصص</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category"><SelectValue placeholder="اختر" /></SelectTrigger>
                  <SelectContent>
                    {TECH_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* الخبرة + نوع الدوام + المدينة */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="exp">سنوات الخبرة</Label>
                <Input id="exp" type="number" min={0} max={40} value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobType">نوع الدوام</Label>
                <Select value={jobType} onValueChange={setJobType}>
                  <SelectTrigger id="jobType"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {JOB_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
  <Label htmlFor="location">المحافظة</Label>
  <Select value={location} onValueChange={setLocation}>
    <SelectTrigger id="location">
      <SelectValue placeholder="اختر المحافظة" />
    </SelectTrigger>
    <SelectContent>
      {YEMEN_GOVERNORATES.map((governorate) => (
        <SelectItem key={governorate} value={governorate}>
          {governorate}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
</div>
            {/* الوصف */}
            <div className="space-y-1.5">
              <Label htmlFor="description">وصف الوظيفة *</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required minLength={20} rows={4} placeholder="صف الوظيفة والمسؤوليات..." />
            </div>

            {/* المتطلبات */}
            <div className="space-y-1.5">
              <Label htmlFor="requirements">المتطلبات *</Label>
              <Textarea id="requirements" value={requirements} onChange={(e) => setRequirements(e.target.value)} required minLength={10} rows={3} placeholder="المؤهلات والمتطلبات المطلوبة..." />
            </div>

            {/* المهارات */}
            <div className="space-y-1.5">
              <Label>المهارات المطلوبة *</Label>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(skillInput); } }}
                  placeholder="اكتب مهارة واضغط Enter"
                  list="skills-list-co"
                />
                <Button type="button" variant="outline" onClick={() => addSkill(skillInput)}>إضافة</Button>
              </div>
              <datalist id="skills-list-co">
                {TECH_SKILLS_LIBRARY.map((s) => <option key={s} value={s} />)}
              </datalist>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skills.map((s) => (
                    <Badge key={s} variant="secondary" className="gap-1 pr-1">
                      {s}
                      <button type="button" onClick={() => removeSkill(s)} className="text-muted-foreground hover:text-destructive">
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {TECH_SKILLS_LIBRARY.slice(0, 8).map((s) => !skills.includes(s) && (
                  <button key={s} type="button" onClick={() => addSkill(s)} className="text-[10px] px-1.5 py-0.5 rounded border border-dashed border-border hover:border-navy/40 hover:bg-secondary/50 text-muted-foreground">
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* الأزرار */}
        <div className="flex flex-col sm:flex-row gap-2 mt-5">
          <Button onClick={publish} disabled={saving} className="flex-1 gap-2 h-12">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            نشر الوظيفة ومتابعة
          </Button>
          <Button variant="outline" onClick={onDone} className="gap-2 h-12">
            <Home className="size-4" /> تخطّي الآن
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          يمكنك نشر وظائف إضافية وتعديلها لاحقاً من لوحة التحكم.
        </p>
      </div>
    </div>
  );
}
