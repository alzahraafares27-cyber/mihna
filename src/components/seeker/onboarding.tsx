"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Upload, FileText, Loader2, CheckCircle2, Sparkles, ArrowLeft, Home, User, FileCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";
type Workplace = "REMOTE" | "ONSITE" | "HYBRID";
type Schedule = "FULL_TIME" | "PART_TIME" | "FLEXIBLE";
type Opportunity = "JOB" | "TEMPORARY_CONTRACT" | "INTERNSHIP";
export function SeekerOnboarding({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [hasCv, setHasCv] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [acceptableWorkplaces, setAcceptableWorkplaces] =
  React.useState<Workplace[]>([]);

const [acceptableSchedules, setAcceptableSchedules] =
  React.useState<Schedule[]>([]);

const [acceptableOpportunityTypes, setAcceptableOpportunityTypes] =
  React.useState<Opportunity[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // تحميل البيانات الحالية إن وُجدت
  React.useEffect(() => {
    (async () => {
      const res = await fetch("/api/seeker/onboarding", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const s = data.seeker;
        if (s?.cvFileName) setHasCv(true);
if (s?.notes) setNotes(s.notes);

if (Array.isArray(s?.acceptableWorkplaces))
  setAcceptableWorkplaces(s.acceptableWorkplaces);

if (Array.isArray(s?.acceptableSchedules))
  setAcceptableSchedules(s.acceptableSchedules);

if (Array.isArray(s?.acceptableOpportunityTypes))
  setAcceptableOpportunityTypes(s.acceptableOpportunityTypes);
      }
    })();
  }, []);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("cv", file);
    try {
      const res = await fetch("/api/seeker/cv", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error || "فشل رفع الملف");
      } else {
        toast.success("تم رفع السيرة الذاتية وتحليلها بنجاح!");
        setHasCv(true);
      }
    } catch {
      toast.error("تعذّر رفع الملف");
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function saveAndFinish() {
    setSaving(true);
    const res = await fetch("/api/seeker/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  notes: notes.trim() || null,
  acceptableWorkplaces,
  acceptableSchedules,
  acceptableOpportunityTypes,
}),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("تعذّر حفظ البيانات");
      return;
    }
    toast.success("تم حفظ بياناتك بنجاح!");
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
        {/* ترحيب باسم المستخدم */}
        <div className="text-center mb-8">
          <div className="inline-flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-3">
            <CheckCircle2 className="size-9" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy">
            مرحباً {user?.name}! 🎉
          </h1>
          <p className="text-muted-foreground mt-2">
            تم إنشاء حسابك بنجاح. أكمل إعداد ملفك لتفعيل المطابقة الذكية.
          </p>
        </div>

        {/* البطاقة الأولى: رفع السيرة الذاتية */}
        <Card className="mb-5 border-navy/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span className="grid place-items-center size-7 rounded-full bg-navy text-white text-xs font-bold">1</span>
              <FileText className="size-5 text-navy" /> السيرة الذاتية (PDF)
            </CardTitle>
            <CardDescription>
              ارفع سيرتك الذاتية ليحلّلها وكيل المطابقة ويستخرج مهاراتك وخبراتك تلقائياً.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <input ref={inputRef} type="file" accept="application/pdf" onChange={onUpload} className="hidden" id="cv-upload-onboarding" />
            {hasCv ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
                <FileCheck className="size-6 text-emerald-600" />
                <div className="flex-1">
                  <div className="font-medium text-emerald-800">تم رفع سيرتك الذاتية</div>
                  <div className="text-xs text-emerald-600">يمكنك تحديثها في أي وقت</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="size-4 animate-spin" /> : "تحديث"}
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="w-full gap-2 h-14"
                variant="outline"
              >
                {uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
                {uploading ? "جارٍ الرفع والتحليل..." : "رفع السيرة الذاتية (PDF)"}
              </Button>
            )}
            <p className="text-xs text-muted-foreground mt-2 text-center">حد أقصى 8 ميغابايت — PDF نصي</p>
          </CardContent>
        </Card>


{/* البطاقة الثانية: التفضيلات الإضافية */}
<Card className="mb-5 border-border/80">
  <CardHeader>
    <CardTitle className="text-lg flex items-center gap-2">
      <span className="grid place-items-center size-7 rounded-full bg-orange text-white text-xs font-bold">2</span>
      <User className="size-5 text-orange" /> تفضيلات العمل
      <Badge variant="secondary" className="text-[10px] mr-auto">اختياري</Badge>
    </CardTitle>
    <CardDescription>
      حددي أنواع العمل والفرص التي تقبلينها. يمكنك اختيار أكثر من خيار في كل قسم أو تركه فارغًا.
    </CardDescription>
  </CardHeader>

  <CardContent className="space-y-6">
    {/* مكان العمل */}
    <div className="space-y-3">
      <div>
        <Label>مكان العمل</Label>
        <p className="text-xs text-muted-foreground mt-1">أين تفضلين أداء العمل؟</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {([
          ["REMOTE", "عن بُعد"],
          ["ONSITE", "حضوري"],
          ["HYBRID", "هجين"],
        ] as const).map(([value, label]) => {
          const selected = acceptableWorkplaces.includes(value);
          return (
            <Button
              key={value}
              type="button"
              variant={selected ? "default" : "outline"}
              className="w-full"
              aria-pressed={selected}
              onClick={() =>
                setAcceptableWorkplaces((current) =>
                  selected
                    ? current.filter((item) => item !== value)
                    : [...current, value]
                )
              }
            >
              {label}
              {selected && <CheckCircle2 className="size-4 mr-2" />}
            </Button>
          );
        })}
      </div>
    </div>

    <div className="border-t" />

    {/* نوع الدوام */}
    <div className="space-y-3">
      <div>
        <Label>نوع الدوام</Label>
        <p className="text-xs text-muted-foreground mt-1">ما أنواع الدوام التي تناسبك؟</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {([
          ["FULL_TIME", "دوام كامل"],
          ["PART_TIME", "دوام جزئي"],
          ["FLEXIBLE", "دوام مرن"],
        ] as const).map(([value, label]) => {
          const selected = acceptableSchedules.includes(value);
          return (
            <Button
              key={value}
              type="button"
              variant={selected ? "default" : "outline"}
              className="w-full"
              aria-pressed={selected}
              onClick={() =>
                setAcceptableSchedules((current) =>
                  selected
                    ? current.filter((item) => item !== value)
                    : [...current, value]
                )
              }
            >
              {label}
              {selected && <CheckCircle2 className="size-4 mr-2" />}
            </Button>
          );
        })}
      </div>
    </div>

    <div className="border-t" />

    {/* طبيعة الفرصة */}
    <div className="space-y-3">
      <div>
        <Label>طبيعة الفرصة</Label>
        <p className="text-xs text-muted-foreground mt-1">ما أنواع الفرص التي تقبلينها؟</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {([
          ["JOB", "وظيفة"],
          ["TEMPORARY_CONTRACT", "عقد مؤقت"],
          ["INTERNSHIP", "تدريب"],
        ] as const).map(([value, label]) => {
          const selected = acceptableOpportunityTypes.includes(value);
          return (
            <Button
              key={value}
              type="button"
              variant={selected ? "default" : "outline"}
              className="w-full"
              aria-pressed={selected}
              onClick={() =>
                setAcceptableOpportunityTypes((current) =>
                  selected
                    ? current.filter((item) => item !== value)
                    : [...current, value]
                )
              }
            >
              {label}
              {selected && <CheckCircle2 className="size-4 mr-2" />}
            </Button>
          );
        })}
      </div>
    </div>

    <div className="border-t" />

    {/* الملاحظات */}
    <div className="space-y-1.5">
      <Label htmlFor="notes">ملاحظات إضافية</Label>
      <Textarea
        id="notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={4}
        placeholder="اكتبي أي ملاحظات إضافية تودين مشاركتها مع الشركات..."
      />
      <p className="text-xs text-muted-foreground">
        هذا الحقل اختياري.
      </p>
    </div>
  </CardContent>
</Card>

        {/* الأزرار */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            onClick={saveAndFinish}
            disabled={saving}
            className="flex-1 gap-2 h-12"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            حفظ ومتابعة إلى لوحة التحكم
          </Button>
          <Button variant="outline" onClick={onDone} className="gap-2 h-12">
            <Home className="size-4" /> تخطّي الآن
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          يمكنك تعديل كل هذه البيانات لاحقاً من لوحة التحكم.
        </p>
      </div>
    </div>
  );
}
