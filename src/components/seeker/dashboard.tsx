"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Upload,
  FileText,
  Loader2,
  Briefcase,
  Sparkles,
  Brain,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  BookOpen,
  Target,
  TrendingUp,
  ExternalLink,
  RefreshCw,
  Shield,
  Clock,
  Users,
  FileCheck,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";
import { formatRelative, YEMEN_GOVERNORATES } from "@/lib/constants";

type SeekerDashboardProps = {
  initialTab?: string;
};

export function SeekerDashboard({
  initialTab = "overview",
}: SeekerDashboardProps) {
  const { user } = useAuth();
  const [tab, setTab] = React.useState(initialTab);
  const [profile, setProfile] = React.useState<any>(null);
  const [parsedCv, setParsedCv] = React.useState<any>(null);

  const loadProfile = React.useCallback(async () => {
    const { data, error } = await api<{ seeker: any; parsedCv: any }>("/api/seeker/profile");
    if (!error && data) {
      setProfile(data.seeker);
      setParsedCv(data.parsedCv);
    }
  }, []);

  React.useEffect(() => { loadProfile(); }, [loadProfile]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy">
            مرحباً، {user?.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">لوحة الباحث عن عمل — مهنة</p>
        </div>
        <Badge variant="secondary" className="gap-1.5 self-start"><FileText className="size-3.5" /> باحث عن عمل</Badge>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
          <TabsTrigger value="overview" className="gap-1.5 py-2"><Sparkles className="size-4" /> نظرة عامة</TabsTrigger>
          <TabsTrigger value="cv" className="gap-1.5 py-2">
  <FileText className="size-4" /> الملف المهني
</TabsTrigger>
          <TabsTrigger value="consent" className="gap-1.5 py-2">
  <Shield className="size-4" /> موافقات السيرة
</TabsTrigger>
<TabsTrigger value="pipeline" className="gap-1.5 py-2">
  <Briefcase className="size-4" /> متابعة التوظيف
</TabsTrigger>
          <TabsTrigger value="career" className="gap-1.5 py-2"><Brain className="size-4" /> خطتي المهنية</TabsTrigger>
        </TabsList>

        <TabsContent value="overview"><OverviewTab profile={profile} parsedCv={parsedCv} setTab={setTab} /></TabsContent>
<TabsContent value="cv"><CvTab profile={profile} parsedCv={parsedCv} reload={loadProfile} /></TabsContent>
<TabsContent value="consent">
  <CvAccessRequestsTab />
</TabsContent>
<TabsContent value="pipeline">
  <HiringPipelineTab />
</TabsContent>
        <TabsContent value="career"><CareerTab /></TabsContent>
      </Tabs>
    </div>
  );
}


function OverviewTab({
  profile,
  parsedCv,
  setTab,
}: {
  profile: any;
  parsedCv: any;
  setTab: (t: string) => void;
}) {
  const hasCv = !!profile?.cvFileName;
  const isOnboarded = profile?.onboarded === true;
  const hasWorkPreferences =
    (profile?.acceptableWorkplaces?.length ?? 0) > 0 ||
    (profile?.acceptableSchedules?.length ?? 0) > 0 ||
    (profile?.acceptableOpportunityTypes?.length ?? 0) > 0;

  const shortcuts = [
    {
      title: "الملف المهني",
      description: "تحديث بياناتك وسيرتك الذاتية وتفضيلات العمل",
      icon: FileText,
      tab: "cv",
    },
    {
      title: "موافقات السيرة",
      description: "إدارة طلبات الشركات ومشاركة سيرتك",
      icon: Shield,
      tab: "consent",
    },
    {
      title: "متابعة التوظيف",
      description: "متابعة مراحل الترشيح والتوظيف",
      icon: Briefcase,
      tab: "pipeline",
    },
    {
      title: "خطتي المهنية",
      description: "استعراض نقاط القوة وفجوات المهارات",
      icon: Brain,
      tab: "career",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-navy/20 bg-gradient-to-l from-navy/5 via-background to-background">
        <CardContent className="p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="size-3.5" />
                مساحتك المهنية
              </Badge>
              <h2 className="text-xl sm:text-2xl font-bold text-navy">
                مرحباً {profile?.fullName || "بك"}،
              </h2>
              <p className="text-sm text-muted-foreground max-w-xl">
                تابع ملفك المهني، وأدر خصوصية سيرتك الذاتية، واطّلع على
                مستجدات التواصل والتوظيف من مكان واحد.
              </p>
            </div>

            <Button onClick={() => setTab("cv")} className="gap-2 shrink-0">
              <FileText className="size-4" />
              {hasCv ? "إدارة ملفي المهني" : "إكمال ملفي المهني"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-start gap-3">
            <div className="rounded-lg bg-secondary p-2.5">
              <FileText className="size-5 text-navy" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm">السيرة الذاتية</div>
              <div className="text-xs text-muted-foreground mt-1 break-words">
                {hasCv ? profile.cvFileName : "لم يتم رفع السيرة الذاتية"}
              </div>
              <Badge variant={hasCv ? "default" : "outline"} className="mt-2">
                {hasCv ? "مرفوعة" : "غير مرفوعة"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-start gap-3">
            <div className="rounded-lg bg-secondary p-2.5">
              <Shield className="size-5 text-navy" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm">مشاركة السيرة</div>
              <div className="text-xs text-muted-foreground mt-1">
                {profile?.consentShareCv
                  ? "تسمح للشركات بالاطلاع العام على سيرتك"
                  : "المشاركة العامة غير مفعّلة"}
              </div>
              <Badge
                variant={profile?.consentShareCv ? "default" : "outline"}
                className="mt-2"
              >
                {profile?.consentShareCv ? "مفعّلة" : "غير مفعّلة"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-start gap-3">
            <div className="rounded-lg bg-secondary p-2.5">
              <Target className="size-5 text-navy" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm">تفضيلات العمل</div>
              <div className="text-xs text-muted-foreground mt-1">
                {hasWorkPreferences
                  ? "تم تحديد بعض الخيارات المقبولة"
                  : "لم تحدد تفضيلات العمل بعد"}
              </div>
              <Badge variant={hasWorkPreferences ? "default" : "outline"} className="mt-2">
                {hasWorkPreferences ? "محددة" : "اختيارية"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {!isOnboarded && (
        <Card className="border-orange/30 bg-orange/5">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-orange shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm">لم يكتمل إعداد ملفك بعد</div>
                <p className="text-xs text-muted-foreground mt-1">
                  يمكنك استكمال بياناتك وتفضيلاتك المهنية لتحسين معلومات ملفك.
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={() => setTab("cv")}>
              استكمال الملف
            </Button>
          </CardContent>
        </Card>
      )}

      <section className="space-y-3">
        <div>
          <h3 className="font-bold text-lg">خدماتك المهنية</h3>
          <p className="text-sm text-muted-foreground">
            انتقل مباشرة إلى القسم الذي تريد إدارته.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => setTab(item.tab)}
                className="text-right rounded-xl border bg-card p-4 hover:border-navy/40 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-secondary p-2.5">
                    <Icon className="size-5 text-navy" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm">{item.title}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.description}
                    </p>
                  </div>
                  <ExternalLink className="size-4 text-muted-foreground shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <GraduationCap className="size-5 text-navy" />
            ملخص ملفك المهني
          </CardTitle>
          <CardDescription>
            المعلومات المستخرجة من سيرتك الذاتية.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {parsedCv ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">المسمى المهني</div>
                  <div className="font-semibold text-sm mt-1">
                    {parsedCv.title || "غير محدد"}
                  </div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">سنوات الخبرة</div>
                  <div className="font-semibold text-sm mt-1">
                    {parsedCv.experienceYears ?? "غير محدد"}
                  </div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">المهارات</div>
                  <div className="font-semibold text-sm mt-1">
                    {parsedCv.skills?.length ?? 0}
                  </div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">المؤهلات التعليمية</div>
                  <div className="font-semibold text-sm mt-1">
                    {parsedCv.education?.length ?? 0}
                  </div>
                </div>
              </div>

              {parsedCv.skills?.length > 0 && (
                <div>
                  <div className="text-sm font-semibold mb-2">أبرز المهارات</div>
                  <div className="flex flex-wrap gap-2">
                    {parsedCv.skills.slice(0, 10).map((skill: string) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {profile?.city && <span>المدينة: {profile.city}</span>}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <FileText className="size-9 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium text-sm">لا يتوفر ملخص للسيرة بعد</p>
              <p className="text-xs text-muted-foreground mt-1">
                ارفع سيرتك الذاتية بصيغة PDF لاستخراج بياناتك المهنية.
              </p>
              <Button className="mt-4" size="sm" onClick={() => setTab("cv")}>
                رفع السيرة الذاتية
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value ?? "—"}</span>
    </div>
  );
}

function CvInfoSection({
  title,
  status,
  children,
}: {
  title: string;
  status?: "FOUND" | "NOT_STATED" | "UNCERTAIN";
  children: React.ReactNode;
}) {
  const statusLabels = {
    FOUND: "معلومات مستخرجة",
    NOT_STATED: "لم تذكر في السيرة",
    UNCERTAIN: "تحتاج إلى مراجعة",
  };

  return (
    <section className="rounded-lg border border-border p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-sm">{title}</h4>
        {status && (
          <Badge variant="outline" className="text-[10px]">
            {statusLabels[status]}
          </Badge>
        )}
      </div>
      {children}
    </section>
  );
}

function CvEmptyState({ text }: { text: string }) {
  return (
    <p className="text-xs text-muted-foreground">{text}</p>
  );
}

function CvTab({ profile, parsedCv, reload }: { profile: any; parsedCv: any; reload: () => void }) {
  const [uploading, setUploading] = React.useState(false);
  const [savingProfile, setSavingProfile] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [workPreferences, setWorkPreferences] = React.useState({
    acceptableWorkplaces: [] as string[],
    acceptableSchedules: [] as string[],
    acceptableOpportunityTypes: [] as string[],
  });

  const [loadingPreferences, setLoadingPreferences] = React.useState(true);
  const [savingPreferences, setSavingPreferences] = React.useState(false);

  React.useEffect(() => {
    async function loadPreferences() {
      const { data, error } = await api<{ seeker: any }>(
        "/api/seeker/onboarding"
      );

      if (!error && data?.seeker) {
        setWorkPreferences({
          acceptableWorkplaces: data.seeker.acceptableWorkplaces ?? [],
          acceptableSchedules: data.seeker.acceptableSchedules ?? [],
          acceptableOpportunityTypes:
            data.seeker.acceptableOpportunityTypes ?? [],
        });
      }

      setLoadingPreferences(false);
    }

    loadPreferences();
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
        reload();
      }
    } catch {
      toast.error("تعذّر رفع الملف");
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    const fd = new FormData(e.currentTarget);
        const payload = {
      fullName: fd.get("fullName"),
      city: fd.get("city"),
      notes: fd.get("notes"),
      consentShareCv: fd.get("consentShareCv") === "on",
    };
    const { error } = await api("/api/seeker/profile", { method: "PATCH", body: JSON.stringify(payload) });
    setSavingProfile(false);
    if (error) return toast.error(error);
    toast.success("تم حفظ البيانات");
    reload();
  }
  function togglePreference(
    key: keyof typeof workPreferences,
    value: string
  ) {
    setWorkPreferences((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));
  }

  async function savePreferences() {
    setSavingPreferences(true);

    const { error } = await api("/api/seeker/onboarding", {
      method: "PATCH",
      body: JSON.stringify(workPreferences),
    });

    setSavingPreferences(false);

    if (error) {
      toast.error(error);
      return;
    }

    toast.success("تم حفظ تفضيلات العمل بنجاح");
    reload();
  }
    return (
    <div  className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><FileText className="size-5 text-navy" /> السيرة الذاتية</CardTitle>
          <CardDescription>ارفع سيرتك بصيغة PDF لتحللها وحدة المطابقة</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile?.cvFileName ? (
            <div className="rounded-lg border border-border p-3 bg-secondary/40">
              <div className="flex items-center gap-2">
                <FileText className="size-5 text-navy" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{profile.cvFileName}</div>
                  <div className="text-xs text-muted-foreground">
                    {profile.cvUploadedAt ? `رُفع ${formatRelative(profile.cvUploadedAt)}` : ""}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border-2 border-dashed border-border p-6 text-center text-muted-foreground">
              <FileText className="size-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">لم تُرفع سيرة ذاتية بعد</p>
            </div>
          )}
          <div>
            <input ref={inputRef} type="file" accept="application/pdf" onChange={onUpload} className="hidden" id="cv-upload" />
            <Button onClick={() => inputRef.current?.click()} disabled={uploading} className="w-full gap-2">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {uploading ? "جارٍ الرفع والتحليل..." : profile?.cvFileName ? "تحديث السيرة الذاتية" : "رفع السيرة الذاتية (PDF)"}
            </Button>
            <p className="text-xs text-muted-foreground mt-2 text-center">حد أقصى 8 ميغابايت — PDF نصي فقط</p>
          </div>

          {parsedCv && (
            <div className="pt-3 border-t border-border">
              <h4 className="font-semibold text-sm mb-2">البيانات المستخرجة</h4>
              <div className="space-y-2 text-sm">
                {parsedCv.title && <Row label="المسمى" value={parsedCv.title} />}
                <Row label="سنوات الخبرة" value={parsedCv.experienceYears} />
                <Row label="المهارات" value={parsedCv.skills?.length} />
                <Row label="الخبرات" value={parsedCv.experience?.length} />
                <Row label="التعليم" value={parsedCv.education?.length} />
              </div>
              {parsedCv.skills?.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs text-muted-foreground mb-1">المهارات</div>
                  <div className="flex flex-wrap gap-1">
                    {parsedCv.skills.map((s: string) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Shield className="size-5 text-navy" /> الملف الشخصي والخصوصية</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">الاسم الكامل</Label>
              <Input id="fullName" name="fullName" defaultValue={profile?.fullName} required />
            </div>
                        <div className="space-y-1.5">
              <Label htmlFor="city">المدينة</Label>
              <Select name="city" defaultValue={profile?.city}>
                <SelectTrigger id="city"><SelectValue placeholder="اختر" /></SelectTrigger>
                <SelectContent>
                  {YEMEN_GOVERNORATES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
  <Label htmlFor="notes">ملاحظات إضافية</Label>
  <Textarea
    id="notes"
    name="notes"
    rows={3}
    defaultValue={profile?.notes ?? ""}
    placeholder="أي معلومات إضافية تود مشاركتها مع الشركات..."
  />
  <p className="text-xs text-muted-foreground">
    يمكنك ترك هذا الحقل فارغًا أو تعديله في أي وقت.
  </p>
</div>
            <div className="space-y-2 pt-2 border-t border-border">
  <div className="flex items-center justify-between">
    <div>
      <Label htmlFor="consentShareCv" className="cursor-pointer">
        الموافقة على مشاركة سيرتي مع الشركات
      </Label>
      <p className="text-xs text-muted-foreground">
        لا تُعرض بياناتك دون موافقتك
      </p>
    </div>
    <Switch
      id="consentShareCv"
      name="consentShareCv"
      defaultChecked={profile?.consentShareCv ?? false}
    />
  </div>
</div>
                        <Button type="submit" disabled={savingProfile} className="w-full gap-2">
              {savingProfile && <Loader2 className="size-4 animate-spin" />}
              حفظ البيانات
            </Button>
          </form>
        </CardContent>
      </Card>
      </div>

      {parsedCv && (
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="pt-4 border-t border-border space-y-4">
              <div>
                <h4 className="font-semibold text-base">تحليل السيرة الذاتية</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  المعلومات التي استخرجها النظام من سيرتك الذاتية
                </p>
                {profile?.cvAnalysisSource && (
                  <div className="mt-2">
                    <Badge variant="outline">
                      {profile.cvAnalysisSource === "AI"
                        ? "مصدر التحليل: الذكاء الاصطناعي"
                        : profile.cvAnalysisSource === "FALLBACK"
                          ? "مصدر التحليل: المحرك الاحتياطي"
                          : "مصدر التحليل غير معروف"}
                    </Badge>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: "المهارات", value: parsedCv.skills?.length ?? 0 },
                  { label: "الخبرات", value: parsedCv.experience?.length ?? 0 },
                  { label: "المشاريع", value: parsedCv.projects?.length ?? 0 },
                  { label: "المؤهلات", value: parsedCv.education?.length ?? 0 },
                  { label: "الشهادات", value: parsedCv.certifications?.length ?? 0 },
                  { label: "اللغات", value: parsedCv.languages?.length ?? 0 },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-secondary/50 p-3">
                    <div className="text-xs text-muted-foreground">{item.label}</div>
                    <div className="font-semibold text-lg mt-1">{item.value}</div>
                  </div>
                ))}
              </div>

              <CvInfoSection
                title="المعلومات المهنية"
                status={parsedCv.informationStatus?.specialization}
              >
                {parsedCv.title && (
                  <Row label="المسمى المهني" value={parsedCv.title} />
                )}

                {parsedCv.summary && (
                  <p dir="auto" className="text-sm leading-7 text-start">
                    {parsedCv.summary}
                  </p>
                )}

                {parsedCv.specialization?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsedCv.specialization.map((item: string, index: number) => (
                      <Badge key={`${item}-${index}`} variant="secondary">
                        <span dir="auto" className="text-start">{item}</span>
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُحدد تخصصات إضافية." />
                )}
              </CvInfoSection>

              <CvInfoSection
                title="المهارات التقنية"
                status={parsedCv.informationStatus?.skills}
              >
                {parsedCv.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsedCv.skills.map((skill: string, index: number) => (
                      <Badge key={`${skill}-${index}`} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُستخرج مهارات من السيرة." />
                )}

                {parsedCv.skillEvidence?.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h5 className="text-xs font-semibold text-muted-foreground">أدلة المهارات</h5>
                    {parsedCv.skillEvidence.map((item: any, index: number) => (
                      <div key={`${item.skill}-${index}`} className="rounded-md bg-secondary/40 p-3">
                        <div className="font-medium text-sm mb-2">{item.skill}</div>
                        {item.evidence?.length > 0 ? (
                          <ul className="list-disc ps-5 space-y-1 text-xs text-muted-foreground">
                            {item.evidence.map((evidence: string, evidenceIndex: number) => (
                              <li key={evidenceIndex}>{evidence}</li>
                            ))}
                          </ul>
                        ) : (
                          <CvEmptyState text="لا توجد أدلة تفصيلية لهذه المهارة." />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CvInfoSection>

              <CvInfoSection
                title="الخبرات العملية"
                status={parsedCv.informationStatus?.experience}
              >
                {parsedCv.experience?.length > 0 ? (
                  <div className="space-y-3">
                    {parsedCv.experience.map((item: any, index: number) => (
                      <div key={index} className="border-s-2 border-primary/30 ps-3 space-y-1">
                        <div className="font-semibold text-sm">{item.role}</div>
                        {item.company && <p className="text-xs text-muted-foreground">{item.company}</p>}
                        {item.duration && <p className="text-xs text-muted-foreground">{item.duration}</p>}
                        {item.details && <p className="text-sm leading-6 whitespace-pre-line">{item.details}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لا توجد خبرات عملية مستخرجة." />
                )}
                {parsedCv.experienceYears != null && (
                  <Row label="إجمالي سنوات الخبرة" value={parsedCv.experienceYears} />
                )}
              </CvInfoSection>

              <CvInfoSection
                title="المشاريع"
                status={parsedCv.informationStatus?.projects}
              >
                {parsedCv.projects?.length > 0 ? (
                  <div className="space-y-3">
                    {parsedCv.projects.map((project: any, index: number) => (
                      <div key={`${project.name}-${index}`} className="rounded-md bg-secondary/40 p-3 space-y-2">
                        <div className="font-semibold text-sm">{project.name}</div>
                        {project.role && <p className="text-xs text-muted-foreground">الدور: {project.role}</p>}
                        {project.description && <p className="text-sm leading-6">{project.description}</p>}
                        {project.technologies?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {project.technologies.map((technology: string, i: number) => (
                              <Badge key={i} variant="outline">{technology}</Badge>
                            ))}
                          </div>
                        )}
                        {project.outcomes?.length > 0 && (
                          <ul className="list-disc ps-5 text-xs text-muted-foreground space-y-1">
                            {project.outcomes.map((outcome: string, i: number) => (
                              <li key={i}>{outcome}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُذكر مشاريع في السيرة." />
                )}
              </CvInfoSection>

              <CvInfoSection
                title="التعليم"
                status={parsedCv.informationStatus?.education}
              >
                {parsedCv.education?.length > 0 ? (
                  <div className="space-y-3">
                    {parsedCv.education.map((item: any, index: number) => (
                      <div key={index} className="space-y-1">
                        <div className="font-medium text-sm">{item.degree}</div>
                        {item.institution && <p className="text-xs text-muted-foreground">{item.institution}</p>}
                        {item.year && <p className="text-xs text-muted-foreground">{item.year}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُذكر مؤهلات تعليمية في السيرة." />
                )}
              </CvInfoSection>

              <CvInfoSection
                title="الشهادات المهنية"
                status={parsedCv.informationStatus?.certifications}
              >
                {parsedCv.certifications?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsedCv.certifications.map((item: string, index: number) => (
                      <Badge key={`${item}-${index}`} variant="outline">{item}</Badge>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُذكر شهادات مهنية في السيرة." />
                )}
              </CvInfoSection>

              <CvInfoSection
                title="اللغات"
                status={parsedCv.informationStatus?.languages}
              >
                {parsedCv.languages?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsedCv.languages.map((item: string, index: number) => (
                      <Badge key={`${item}-${index}`} variant="secondary">{item}</Badge>
                    ))}
                  </div>
                ) : (
                  <CvEmptyState text="لم تُذكر لغات في السيرة." />
                )}
              </CvInfoSection>
            </div>
          </CardContent>
        </Card>
      )}

      {/* تفضيلات العمل */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Briefcase className="size-5 text-navy" />
            تفضيلات العمل
          </CardTitle>
          <CardDescription>
            حددي أنواع العمل التي تناسبك. يمكنك اختيار أكثر من خيار أو ترك أي مجموعة دون تحديد.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {loadingPreferences ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              جارٍ تحميل تفضيلاتك...
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <Label>مكان العمل</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "REMOTE", label: "عن بُعد" },
                    { value: "ONSITE", label: "حضوري" },
                    { value: "HYBRID", label: "هجين" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={workPreferences.acceptableWorkplaces.includes(option.value) ? "default" : "outline"}
                      disabled={savingPreferences}
                      aria-pressed={workPreferences.acceptableWorkplaces.includes(option.value)}
                      onClick={() => togglePreference("acceptableWorkplaces", option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label>نوع الدوام</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "FULL_TIME", label: "دوام كامل" },
                    { value: "PART_TIME", label: "دوام جزئي" },
                    { value: "FLEXIBLE", label: "دوام مرن" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={workPreferences.acceptableSchedules.includes(option.value) ? "default" : "outline"}
                      disabled={savingPreferences}
                      aria-pressed={workPreferences.acceptableSchedules.includes(option.value)}
                      onClick={() => togglePreference("acceptableSchedules", option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label>طبيعة الفرصة</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "JOB", label: "وظيفة" },
                    { value: "TEMPORARY_CONTRACT", label: "عقد مؤقت" },
                    { value: "INTERNSHIP", label: "تدريب" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={workPreferences.acceptableOpportunityTypes.includes(option.value) ? "default" : "outline"}
                      disabled={savingPreferences}
                      aria-pressed={workPreferences.acceptableOpportunityTypes.includes(option.value)}
                      onClick={() => togglePreference("acceptableOpportunityTypes", option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <Button
                  type="button"
                  className="w-full sm:w-auto gap-2"
                  onClick={savePreferences}
                  disabled={savingPreferences}
                >
                  {savingPreferences && <Loader2 className="size-4 animate-spin" />}
                  حفظ تفضيلات العمل
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


function CareerTab() {
  const [plan, setPlan] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [regen, setRegen] = React.useState(false);
  const [generatedAt, setGeneratedAt] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await api<{ plan: any; generatedAt?: string; error?: string }>("/api/seeker/career-plan");
    setLoading(false);
    if (error) { setPlan(null); return; }
    setPlan(data!.plan);
    setGeneratedAt(data!.generatedAt ?? null);
  }, []);

  React.useEffect(() => { load(); }, [load]);

  async function regenerate() {
    setRegen(true);
    const { data, error } = await api<{ plan: any; generatedAt: string }>("/api/seeker/career-plan", { method: "POST" });
    setRegen(false);
    if (error) return toast.error(error);
    setPlan(data!.plan);
    setGeneratedAt(data!.generatedAt);
    toast.success("تم إنشاء خطة تطوير جديدة!");
  }

  if (loading) return <Loading label="تحلّل وحدة التطوير مسارك المهني..." />;

  if (!plan) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Brain className="size-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">لا توجد خطة تطوير بعد</p>
          <p className="text-xs mt-1">ارفع سيرتك الذاتية لتتمكن وحدة التطوير من تحليل مهاراتك.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div dir="rtl" className="space-y-4 text-right">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-navy flex items-center gap-2">
            <Brain className="size-5 text-orange" /> خطة التطوير المهني
          </h3>
          {generatedAt && <p className="text-xs text-muted-foreground">أُنشئت {formatRelative(generatedAt)}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={regenerate} disabled={regen} className="gap-1.5">
          {regen ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
          تحديث الخطة
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-emerald-200">
          <CardHeader><CardTitle className="text-sm flex items-center gap-2 text-emerald-700"><CheckCircle2 className="size-4" /> نقاط القوة</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1.5">
              {plan.strengths?.map((s: string, i: number) => (
                <li key={i} className="text-sm flex items-start gap-2"><CheckCircle2 className="size-3.5 text-emerald-600 mt-0.5 shrink-0" /> {s}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card className="border-orange/30">
          <CardHeader><CardTitle className="text-sm flex items-center gap-2 text-orange"><Target className="size-4" /> فجوات المهارات</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-1.5">
              {plan.gaps?.map((g: any, i: number) => (
                <li key={i} className="text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{g.skill}</span>
                    <Badge variant={g.severity === "high" ? "destructive" : "secondary"} className="text-[10px]">{g.severity === "high" ? "عالية" : g.severity === "medium" ? "متوسطة" : "منخفضة"}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{g.reason}</p>
                </li>
              ))}
              {plan.gaps?.length === 0 && <li className="text-sm text-muted-foreground">لا توجد فجوات كبيرة حالياً.</li>}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2"><GraduationCap className="size-4 text-navy" /> مراحل التطوير</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {plan.milestones?.map((m: any, i: number) => (
            <div key={i} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-semibold text-sm">{i + 1}. {m.title}</h4>
                <Badge variant="secondary" className="text-[10px]">{m.durationWeeks} أسبوع</Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{m.description}</p>
              {m.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {m.skills.map((s: string) => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}
                </div>
              )}
              {m.resources?.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] text-muted-foreground font-medium">الموارد:</div>
                  {m.resources.map((r: any, ri: number) => (
                    <div key={ri} className="flex items-center gap-2 text-xs">
                      <BookOpen className="size-3 text-navy" />
                      <span className="flex-1">{r.title}</span>
                      <Badge variant="outline" className="text-[10px]">{r.type}</Badge>
                      {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-navy hover:underline"><ExternalLink className="size-3" /></a>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {plan.recommendedProjects?.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="size-4 text-orange" /> مشاريع عملية موصى بها</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {plan.recommendedProjects.map((p: any, i: number) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <h4 className="font-semibold text-sm">{p.title}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                {p.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.skills.map((s: string) => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function CvAccessRequestsTab() {
  const [requests, setRequests] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [processing, setProcessing] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);

    const { data, error } = await api<{ requests: any[] }>(
      "/api/seeker/cv-access-requests"
    );

    setLoading(false);

    if (error) {
      toast.error(error);
      return;
    }

    setRequests(data?.requests ?? []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAction(
    jobId: string,
    action: "ACCEPT" | "DECLINE" | "REVOKE"
  ) {
    setProcessing(`${jobId}:${action}`);

    const { data, error } = await api<{ message?: string }>(
      `/api/seeker/cv-access-requests/${jobId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action }),
      }
    );

    setProcessing(null);

    if (error) {
      toast.error(error);
      return;
    }

    toast.success(data?.message || "تم تحديث حالة الموافقة");
    await load();
  }

  const statusLabels: Record<string, string> = {
    PENDING: "بانتظار ردك",
    APPROVED: "وافقت على مشاركة السيرة",
    DECLINED: "رفضت طلب الاطلاع",
    REVOKED: "سحبت موافقتك",
  };

  if (loading) {
    return <Loading label="جارٍ تحميل طلبات موافقة السيرة..." />;
  }

  if (requests.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Shield className="size-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">لا توجد طلبات لمشاركة سيرتك الذاتية</p>
          <p className="text-xs mt-1">
            ستظهر هنا طلبات الشركات للاطلاع على سيرتك، ويمكنك التحكم في موافقاتك.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => {
        const companyName = request.job?.company?.name || "شركة";
        const jobTitle = request.job?.title || "وظيفة";
        const status = request.accessStatus;

        return (
          <Card key={request.jobId} className="border-border/80">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-semibold">{companyName}</h3>
                  <p className="text-sm text-muted-foreground">
                    طلب الاطلاع على سيرتك لوظيفة: {jobTitle}
                  </p>
                  {request.requestedAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      تاريخ الطلب: {formatRelative(request.requestedAt)}
                    </p>
                  )}
                </div>

                <Badge
                  variant={status === "APPROVED" ? "default" : "secondary"}
                >
                  {statusLabels[status] || status}
                </Badge>
              </div>

             {status === "PENDING" && (
  <div className="flex flex-wrap gap-2">
    {request.job?.status === "OPEN" && (
      <Button
        size="sm"
        disabled={processing !== null}
        onClick={() => handleAction(request.jobId, "ACCEPT")}
      >
        {processing === `${request.jobId}:ACCEPT` && (
          <Loader2 className="size-4 animate-spin ml-1" />
        )}
        موافقة
      </Button>
    )}

    <Button
      size="sm"
      variant="outline"
      disabled={processing !== null}
      onClick={() => handleAction(request.jobId, "DECLINE")}
    >
      {processing === `${request.jobId}:DECLINE` && (
        <Loader2 className="size-4 animate-spin ml-1" />
      )}
      رفض الطلب
    </Button>
  </div>
)}

              {status === "APPROVED" && (
                <div className="space-y-2">
                  <p className="text-xs text-emerald-700">
                    تستطيع الشركة الاطلاع على سيرتك لهذه الوظيفة وفق موافقتك.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={processing !== null}
                    onClick={() => handleAction(request.jobId, "REVOKE")}
                  >
                    {processing === `${request.jobId}:REVOKE` && (
                      <Loader2 className="size-4 animate-spin ml-1" />
                    )}
                    سحب الموافقة
                  </Button>
                </div>
              )}

              {(status === "DECLINED" || status === "REVOKED") && (
                <p className="text-xs text-muted-foreground">
                  عدد محاولات طلب الإذن: {request.consentRequestAttempts ?? 0} من 2
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="grid place-items-center py-16 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-navy" />
      <p className="mt-3 text-sm">{label}</p>
    </div>
  );
}
function HiringPipelineTab() {
  const [records, setRecords] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);

    const { data, error } = await api<{ records: any[] }>(
      "/api/seeker/hiring-pipeline"
    );

    setLoading(false);

    if (error) {
      toast.error(error);
      return;
    }

    setRecords(data?.records ?? []);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const stages = [
    { key: "UNDER_REVIEW", label: "قيد المراجعة" },
    { key: "INTERVIEW", label: "المقابلة" },
    { key: "OFFER", label: "العرض الوظيفي" },
    { key: "HIRED", label: "تم التوظيف" },
  ];

  const statusLabels: Record<string, string> = {
    UNDER_REVIEW: "قيد المراجعة",
    INTERVIEW: "مرحلة المقابلة",
    OFFER: "تم تقديم عرض وظيفي",
    HIRED: "تم التوظيف",
    NOT_SELECTED: "لم يتم اختيارك",
  };

  if (loading) {
    return <Loading label="جارٍ تحميل متابعة التوظيف..." />;
  }

  if (records.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Briefcase className="size-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">لا توجد تحديثات توظيف حتى الآن</p>
          <p className="text-xs mt-1">
            ستظهر هنا الوظائف التي بدأت الشركات مراجعة ترشيحك لها.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div dir="rtl" className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">متابعة مراحل التوظيف</h2>
        <p className="text-sm text-muted-foreground mt-1">
          تابع مستجدات ترشيحك والقرارات التي تتخذها الشركات.
        </p>
      </div>

      {records.map((record) => {
        const status = record.hiringStatus;
        const isRejected = status === "NOT_SELECTED";
        const currentIndex = stages.findIndex(
          (stage) => stage.key === status
        );

        return (
          <Card key={record.id} className="border-border/80">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">
                    {record.job?.title || "وظيفة"}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {record.job?.company?.name || "الشركة"}
                  </CardDescription>
                </div>

                <Badge
                  variant={
                    status === "HIRED"
                      ? "default"
                      : isRejected
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {statusLabels[status] || status}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {isRejected ? (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/5 p-3 text-sm text-muted-foreground">
                  <XCircle className="size-5 text-destructive shrink-0" />
                  انتهى الترشيح بقرار عدم الاختيار لهذه الوظيفة.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      مراحل الترشيح
                    </span>
                    <span className="text-xs font-medium">
                      {currentIndex + 1} من {stages.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {stages.map((stage, index) => {
                      const completed = index <= currentIndex;
                      const active = index === currentIndex;

                      return (
                        <div key={stage.key} className="space-y-2">
                          <div
                            className={`h-1.5 rounded-full ${
                              completed ? "bg-emerald-500" : "bg-secondary"
                            }`}
                          />
                          <div className="flex items-start gap-1">
                            {completed && (
                              <CheckCircle2
                                className={`size-3.5 shrink-0 ${
                                  active
                                    ? "text-emerald-600"
                                    : "text-muted-foreground"
                                }`}
                              />
                            )}
                            <span
                              className={`text-[10px] leading-4 ${
                                active
                                  ? "font-bold text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {stage.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
                <Clock className="size-4" />
                آخر تحديث: {formatRelative(record.updatedAt)}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}