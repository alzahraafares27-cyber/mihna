"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Briefcase, Plus, Loader2, Building2, Users, Bell, Trash2, Eye, Sparkles, MapPin, Clock, Target, AlertCircle, CheckCircle2, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";
import { TECH_CATEGORIES, JOB_TYPES, YEMEN_GOVERNORATES, TECH_SKILLS_LIBRARY, APPLICATION_STATUSES, formatRelative } from "@/lib/constants";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function CompanyDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = React.useState("overview");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy">
            مرحباً، {user?.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">لوحة الشركة — مهنة</p>
        </div>
        <Badge variant="secondary" className="gap-1.5 self-start"><Building2 className="size-3.5" /> شركة</Badge>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="overview" className="gap-1.5 py-2"><Sparkles className="size-4" /> نظرة عامة</TabsTrigger>
          <TabsTrigger value="jobs" className="gap-1.5 py-2"><Briefcase className="size-4" /> وظائفي</TabsTrigger>
          <TabsTrigger value="alerts" className="gap-1.5 py-2"><Bell className="size-4" /> التنبيهات</TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5 py-2"><Building2 className="size-4" /> ملف الشركة</TabsTrigger>
        </TabsList>

        <TabsContent value="overview"><OverviewTab setTab={setTab} /></TabsContent>
        <TabsContent value="jobs"><JobsTab /></TabsContent>
        <TabsContent value="alerts"><AlertsTab /></TabsContent>
        <TabsContent value="profile"><ProfileTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab({ setTab }: { setTab: (t: string) => void }) {
  const [stats, setStats] = React.useState({ jobs: 0, applications: 0, topMatch: 0 });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      const { data } = await api<{ jobs: any[] }>("/api/company/jobs");
      const jobs = data?.jobs ?? [];
      const top = jobs.reduce((m, j) => Math.max(m, 0), 0);
      const candidates = jobs.reduce((sum, j) => sum + (j.candidatesCount ?? 0), 0);
setStats({ jobs: jobs.length, applications: candidates, topMatch: top });
      setLoading(false);
    })();
  }, []);

  if (loading) return <Center><Loader2 className="size-8 animate-spin text-navy" /></Center>;

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <StatCard icon={Briefcase} label="الوظائف المنشورة" value={stats.jobs} color="text-navy" />
      <StatCard icon={Users} label="إجمالي المرشحين" value={stats.applications} color="text-blue" />
      <StatCard icon={Target} label="جاهز للاستقبال" value="نعم" color="text-emerald-600" />
      <Card className="md:col-span-3 border-navy/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Sparkles className="size-5 text-navy" /> الخطوات التالية</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-3">
          <ActionTile icon={Plus} title="انشر وظيفة جديدة" desc="حدد المسمى والمهارات والخبرة" onClick={() => setTab("jobs")} />
          <ActionTile icon={Users} title="راجع المرشحين" desc="قائمة مرتبة بنسب التطابق" onClick={() => setTab("jobs")} />
          <ActionTile icon={Bell} title="اضبط التنبيهات" desc="عتبة فورية + تقارير أسبوعية" onClick={() => setTab("alerts")} />
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: any; color: string }) {
  return (
    <Card className="border-border/80">
      <CardContent className="p-5 flex items-center gap-4">
        <div className="grid place-items-center size-12 rounded-xl bg-secondary"><Icon className={`size-6 ${color}`} /></div>
        <div>
          <div className="text-2xl font-extrabold">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ActionTile({ icon: Icon, title, desc, onClick }: { icon: any; title: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-right rounded-lg border border-border p-4 hover:border-navy/40 hover:bg-secondary/40 transition-colors">
      <Icon className="size-5 text-navy mb-2" />
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
    </button>
  );
}

function JobsTab() {
  const [jobs, setJobs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [candidatesJob, setCandidatesJob] = React.useState<any | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await api<{ jobs: any[] }>("/api/company/jobs");
    setLoading(false);
    if (error) return toast.error(error);
    setJobs(data!.jobs);
  }, []);

  React.useEffect(() => { load(); }, [load]);
const updateJobStatus = async (
  jobId: string,
  status: "OPEN" | "CLOSED"
) => {
  const { data, error } = await api<{ job: any }>(
    `/api/company/jobs/${jobId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );

  if (error) {
    toast.error(error);
    return;
  }

  setJobs((current) =>
    current.map((job) =>
      job.id === jobId
        ? { ...job, status: data!.job.status }
        : job
    )
  );

  toast.success(
    status === "CLOSED"
      ? "تم إغلاق الوظيفة"
      : "تمت إعادة فتح الوظيفة"
  );
};
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-navy">الوظائف المنشورة ({jobs.length})</h3>
        <Button onClick={() => setShowForm(true)} className="gap-1.5"><Plus className="size-4" /> نشر وظيفة</Button>
      </div>

      {loading ? (
        <Center><Loader2 className="size-8 animate-spin text-navy" /></Center>
      ) : jobs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center text-muted-foreground">
            <Briefcase className="size-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">لم تنشر أي وظيفة بعد</p>
            <p className="text-xs mt-1">انشر وظيفتك الأولى ليجد وكيل المطابقة المرشحين المناسبين.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
         {jobs.map((j) => (
  <Card key={j.id} className="border-border/80">
    <CardContent className="p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold">{j.title}</h3>
            <Badge
  variant={j.status === "OPEN" ? "secondary" : "outline"}
  className="text-[10px]"
>
  {j.status === "OPEN"
    ? "مفتوحة"
    : j.status === "HIRED"
      ? "تم التوظيف"
      : "مغلقة"}
</Badge>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1">
            {j.category && <span>{j.category}</span>}
            <span className="flex items-center gap-1">
              <Clock className="size-3" /> {j.jobType}
            </span>
            {j.location && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3" /> {j.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Briefcase className="size-3" /> {j.experienceYears} سنوات
            </span>
          </div>

          <div className="text-xs text-muted-foreground mt-1">
            نُشرت {formatRelative(j.createdAt)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Users className="size-3" /> {j.candidatesCount ?? 0}
          </Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCandidatesJob(j)}
            className="gap-1.5"
          >
            <Eye className="size-3.5" /> المرشحون
          </Button>
                    {j.status !== "HIRED" && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">
                  {j.status === "OPEN"
                    ? "إغلاق الوظيفة"
                    : "إعادة فتح الوظيفة"}
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {j.status === "OPEN"
                      ? "هل تريد إغلاق الوظيفة؟"
                      : "هل تريد إعادة فتح الوظيفة؟"}
                  </AlertDialogTitle>

                  <AlertDialogDescription>
                    {j.status === "OPEN"
                      ? "سيتم إيقاف استقبال الترشيحات الجديدة وطلبات الاطلاع على السيرة لهذه الوظيفة، مع الاحتفاظ بسجلات المرشحين الحالية."
                      : "ستصبح الوظيفة مفتوحة مجددًا، ويمكن استئناف استقبال الترشيحات وطلبات الاطلاع على السير."}
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>إلغاء</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() =>
                      updateJobStatus(
                        j.id,
                        j.status === "OPEN" ? "CLOSED" : "OPEN"
                      )
                    }
                  >
                    تأكيد
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </CardContent>
  </Card>
))}
        </div>
      )}

      {showForm && <JobFormDialog onClose={() => setShowForm(false)} onCreated={() => { setShowForm(false); load(); }} />}
      {candidatesJob && (
  <CandidatesDialog
    job={candidatesJob}
    onClose={() => setCandidatesJob(null)}
    onUpdated={load}
  />
)}
    </div>
  );
}

function JobFormDialog({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [saving, setSaving] = React.useState(false);

const [requiredSkills, setRequiredSkills] = React.useState<string[]>([]);
const [preferredSkills, setPreferredSkills] = React.useState<string[]>([]);

const [requiredTasks, setRequiredTasks] = React.useState<string[]>([]);
const [preferredTasks, setPreferredTasks] = React.useState<string[]>([]);
const [requiredEducation, setRequiredEducation] = React.useState<string[]>([]);
const [preferredEducation, setPreferredEducation] = React.useState<string[]>([]);

const [requiredCertifications, setRequiredCertifications] = React.useState<string[]>([]);
const [preferredCertifications, setPreferredCertifications] = React.useState<string[]>([]);

const [requiredLanguages, setRequiredLanguages] = React.useState<string[]>([]);
const [preferredLanguages, setPreferredLanguages] = React.useState<string[]>([]);
const [workplaceType, setWorkplaceType] = React.useState("REMOTE");
const [scheduleType, setScheduleType] = React.useState("FULL_TIME");
const [opportunityType, setOpportunityType] = React.useState("JOB");

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (requiredSkills.length === 0) {
      return toast.error("أضف مهارة إلزامية واحدة على الأقل.");
    }

    const fd = new FormData(e.currentTarget);
    const category = String(fd.get("category") || "");
    const experienceYears = Number(fd.get("experienceYears") || 0);

    const payload = {
      title: fd.get("title"),
      category,
      description: fd.get("description"),
      requirements: fd.get("requirements"),

      // توافق مع نظام المطابقة الحالي
      skills: [...requiredSkills, ...preferredSkills],

      // معايير محرك المطابقة
      matchingCriteria: {
        skills: {
          required: requiredSkills,
          preferred: preferredSkills,
        },
        tasks: {
          required: requiredTasks,
          preferred: preferredTasks,
        },
        experience: {
          minimumYears: experienceYears,
        },
        specializations: {
          required: category ? [category] : [],
          preferred: [],
        },
      education: {
  required: requiredEducation,
  preferred: preferredEducation,
},
certifications: {
  required: requiredCertifications,
  preferred: preferredCertifications,
},
languages: {
  required: requiredLanguages,
  preferred: preferredLanguages,
},
      },

      experienceYears,
jobType: fd.get("jobType"),
location: fd.get("location"),

workplaceType,
scheduleType,
opportunityType,
    };

    setSaving(true);
    const { error } = await api("/api/company/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setSaving(false);

    if (error) return toast.error(error);

    toast.success("تم نشر الوظيفة! وكيل الإشعارات يبحث عن المرشحين المناسبين الآن.");
    onCreated();
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto scroll-thin">
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">نشر وظيفة جديدة</DialogTitle>
          <DialogDescription>املأ التفاصيل بدقة ليحسب وكيل المطابقة أفضل المرشحين</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="title">المسمى الوظيفي *</Label>
              <Input id="title" name="title" required minLength={3} placeholder="مثال: مطور واجهات أمامية" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">التخصص</Label>
              <Select name="category">
                <SelectTrigger id="category"><SelectValue placeholder="اختر" /></SelectTrigger>
                <SelectContent>
                  {TECH_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="experienceYears">سنوات الخبرة</Label>
              <Input id="experienceYears" name="experienceYears" type="number" min={0} max={40} defaultValue={0} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jobType">نوع الدوام</Label>
              <Select name="jobType" defaultValue="دوام كامل">
                <SelectTrigger id="jobType"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
  <Label htmlFor="location">المحافظة</Label>
  <Select name="location">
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
          <div className="space-y-1.5">
            <Label htmlFor="description">وصف الوظيفة *</Label>
            <Textarea id="description" name="description" required minLength={20} rows={4} placeholder="صف الوظيفة والمسؤوليات..." />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="requirements">المتطلبات *</Label>
            <Textarea id="requirements" name="requirements" required minLength={10} rows={3} placeholder="المؤهلات والمتطلبات المطلوبة..." />
          </div>
          <SkillPicker
  title="المهارات الإلزامية"
  skills={requiredSkills}
  setSkills={setRequiredSkills}
/>

<SkillPicker
  title="المهارات المفضلة"
  skills={preferredSkills}
  setSkills={setPreferredSkills}
/>
<div className="space-y-3">
  <h3 className="font-semibold text-navy">المؤهلات التعليمية</h3>

  <SkillPicker
    title="المؤهلات الإلزامية"
    skills={requiredEducation}
    setSkills={setRequiredEducation}
  />

  <SkillPicker
    title="المؤهلات المفضلة"
    skills={preferredEducation}
    setSkills={setPreferredEducation}
  />
</div>

<div className="space-y-3">
  <h3 className="font-semibold text-navy">الشهادات المهنية</h3>

  <SkillPicker
    title="الشهادات الإلزامية"
    skills={requiredCertifications}
    setSkills={setRequiredCertifications}
  />

  <SkillPicker
    title="الشهادات المفضلة"
    skills={preferredCertifications}
    setSkills={setPreferredCertifications}
  />
</div>

<div className="space-y-3">
  <h3 className="font-semibold text-navy">اللغات</h3>

  <SkillPicker
    title="اللغات الإلزامية"
    skills={requiredLanguages}
    setSkills={setRequiredLanguages}
  />

  <SkillPicker
    title="اللغات المفضلة"
    skills={preferredLanguages}
    setSkills={setPreferredLanguages}
  />
</div>
<div className="space-y-3">
  <h3 className="font-semibold text-navy">شروط العمل</h3>

  <div className="grid sm:grid-cols-3 gap-3">
    <div className="space-y-1.5">
      <Label>مكان العمل</Label>
      <Select
        value={workplaceType}
        onValueChange={setWorkplaceType}
      >
        <SelectTrigger>
          <SelectValue placeholder="اختر مكان العمل" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="REMOTE">عن بُعد</SelectItem>
          <SelectItem value="ONSITE">من مقر الشركة</SelectItem>
          <SelectItem value="HYBRID">هجين</SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div className="space-y-1.5">
      <Label>جدول العمل</Label>
      <Select
        value={scheduleType}
        onValueChange={setScheduleType}
      >
        <SelectTrigger>
          <SelectValue placeholder="اختر جدول العمل" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="FULL_TIME">دوام كامل</SelectItem>
          <SelectItem value="PART_TIME">دوام جزئي</SelectItem>
          <SelectItem value="FLEXIBLE">مرن</SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div className="space-y-1.5">
      <Label>نوع الفرصة</Label>
      <Select
        value={opportunityType}
        onValueChange={setOpportunityType}
      >
        <SelectTrigger>
          <SelectValue placeholder="اختر نوع الفرصة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="JOB">وظيفة</SelectItem>
          <SelectItem value="TEMPORARY_CONTRACT">عقد مؤقت</SelectItem>
          <SelectItem value="INTERNSHIP">تدريب</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</div>
<div className="space-y-3">
  <h3 className="font-semibold text-navy">المهام والمسؤوليات</h3>

  <SkillPicker
    title="المهام الإلزامية"
    skills={requiredTasks}
    setSkills={setRequiredTasks}
  />

  <SkillPicker
    title="المهام المفضلة"
    skills={preferredTasks}
    setSkills={setPreferredTasks}
  />
</div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving && <Loader2 className="size-4 animate-spin" />} نشر الوظيفة
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SkillPicker({
  title,
  skills,
  setSkills,
}: {
  title: string;
  skills: string[];
  setSkills: (s: string[]) => void;
}) {
  const [input, setInput] = React.useState("");
  function addSkill(s: string) {
    const v = s.trim();
    if (!v) return;
    if (skills.includes(v)) return;
    setSkills([...skills, v]);
    setInput("");
  }
  return (
    <div className="space-y-1.5">
      <Label>{title}</Label>
      <div className="flex gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(input); } }} placeholder="اكتب مهارة واضغط Enter" list="skills-list" />
        <Button type="button" variant="outline" onClick={() => addSkill(input)}>إضافة</Button>
      </div>
      <datalist id="skills-list">
        {TECH_SKILLS_LIBRARY.map((s) => <option key={s} value={s} />)}
      </datalist>
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {skills.map((s) => (
            <Badge key={s} variant="secondary" className="gap-1 pr-1">
              {s}
              <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))} className="text-muted-foreground hover:text-destructive">×</button>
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
  );
}



function CandidatesDialog({
  job,
  onClose,
  onUpdated,
}: {
  job: any;
  onClose: () => void;
  onUpdated: () => Promise<unknown>;
}) {
  const [candidates, setCandidates] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [jobStatus, setJobStatus] = React.useState<string>(job.status ?? "OPEN");
const [updatingCandidateId, setUpdatingCandidateId] = React.useState<string | null>(null);
  const load = React.useCallback(async () => {
    setLoading(true);

    const { data, error } = await api<{ candidates: any[] }>(
      `/api/company/jobs/${job.id}/candidates`
    );

    setLoading(false);

    if (error) return toast.error(error);

    setCandidates(data?.candidates ?? []);
  }, [job.id]);
   const updateHiringStatus = async (
  candidateId: string,
  hiringStatus: string
) => {
  if (updatingCandidateId !== null) return;

  setUpdatingCandidateId(candidateId);

  try {
    const { error } = await api(
      `/api/company/jobs/${job.id}/candidates`,
      {
        method: "PATCH",
        body: JSON.stringify({
          candidateId,
          hiringStatus,
        }),
      }
    );

    if (error) {
      toast.error(error);
      return;
    }

    setCandidates((prev) =>
      prev.map((candidate) =>
        candidate.candidateId === candidateId
          ? { ...candidate, hiringStatus }
          : candidate
      )
    );

    if (hiringStatus === "HIRED") {
      setJobStatus("HIRED");
      void onUpdated();
    }

    toast.success("تم تحديث مرحلة التوظيف بنجاح");
  } catch {
    toast.error("تعذر تحديث مرحلة التوظيف. تحقق من الاتصال وحاول مجددًا.");
  } finally {
    setUpdatingCandidateId(null);
  }
};
const [requestingCandidateId, setRequestingCandidateId] =
  React.useState<string | null>(null);

const requestCvAccess = async (candidateId: string) => {
  if (requestingCandidateId !== null) return;

  setRequestingCandidateId(candidateId);

  try {
    const { data, error } = await api<{
      emailSent?: boolean;
      attemptsUsed?: number;
      attemptsRemaining?: number;
    }>(
      `/api/company/jobs/${job.id}/candidates/${candidateId}/request-access`,
      { method: "POST" }
    );

    if (error) {
      toast.error(error);
      return;
    }

    toast.success(
      data?.emailSent
        ? "تم إرسال طلب الإذن وإشعار الباحث عبر البريد الإلكتروني."
        : "تم إرسال طلب الإذن وإشعار الباحث داخل المنصة."
    );

    await load();
  } catch {
    toast.error("تعذر إرسال طلب الإذن. حاول مجددًا.");
  } finally {
    setRequestingCandidateId(null);
  }
};
  React.useEffect(() => {
    load();
  }, [load]);

  const accessLabels: Record<string, string> = {
    NOT_REQUESTED: "لم يُطلب الإذن بعد",
    PENDING: "بانتظار موافقة الباحث",
    APPROVED: "تمت الموافقة",
    DECLINED: "رُفض طلب الاطلاع",
    REVOKED: "سُحبت الموافقة",
    NOT_REQUIRED: "الموافقة العامة متوفرة",
  };

  const hiringLabels: Record<string, string> = {
    NOT_STARTED: "لم تبدأ المراجعة",
    UNDER_REVIEW: "قيد المراجعة",
    INTERVIEW: "مرحلة المقابلة",
    OFFER: "تم تقديم عرض وظيفي",
    HIRED: "تم التوظيف",
    NOT_SELECTED: "لم يتم الاختيار",
    WITHDRAWN: "انسحب من الترشيح",
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto scroll-thin">
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">
            مرشحو: {job.title}
          </DialogTitle>

          <DialogDescription>
            {candidates.length} مرشح — مرتبون حسب نسبة المطابقة
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <Center>
            <Loader2 className="size-8 animate-spin text-navy" />
          </Center>
        ) : candidates.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <Users className="size-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">
              لم يتم العثور على مرشحين لهذه الوظيفة حتى الآن.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {candidates.map((c) => (
              <Card key={c.candidateId} className="border-border/80">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0 space-y-2">
                      {typeof c.matchPercent === "number" && (
                      <MatchPill percent={c.matchPercent} />
                         )}
                      {c.matchBreakdown && (
  <div className="rounded-lg border bg-secondary/30 p-3 space-y-2">
    <div className="flex items-center gap-2">
      <Target className="size-4 text-navy" />
      <p className="text-sm font-semibold">مؤشرات المطابقة الأولية</p>
      <Badge variant="outline" className="text-[10px]">
        المحرك الحالي
      </Badge>
    </div>

    {c.matchBreakdown.reasons?.length > 0 && (
      <ul className="space-y-1">
        {c.matchBreakdown.reasons.map(
          (reason: string, index: number) => (
            <li
              key={index}
              className="text-xs text-muted-foreground"
            >
              • {reason}
            </li>
          )
        )}
      </ul>
    )}

    {c.matchBreakdown.matchedSkills?.length > 0 && (
      <div>
        <p className="text-xs font-medium text-emerald-700 mb-1">
          مهارات موثقة ومتطابقة
        </p>
        <div className="flex flex-wrap gap-1">
          {c.matchBreakdown.matchedSkills.map(
            (skill: string, index: number) => (
              <Badge key={`${skill}-${index}`} variant="secondary">
                {skill}
              </Badge>
            )
          )}
        </div>
      </div>
    )}

    {c.matchBreakdown.missingSkills?.length > 0 && (
      <div>
        <p className="text-xs font-medium text-orange-700 mb-1">
          مهارات لم تظهر أدلتها في السيرة
        </p>
        <div className="flex flex-wrap gap-1">
          {c.matchBreakdown.missingSkills.map(
            (skill: string, index: number) => (
              <Badge key={`${skill}-${index}`} variant="outline">
                {skill}
              </Badge>
            )
          )}
        </div>
      </div>
    )}

    <p className="text-[11px] text-muted-foreground">
      هذه مؤشرات أولية مبنية على محرك المطابقة الحالي، ولا تعني
      أن المهارات غير الموثقة غير موجودة لدى المرشح.
    </p>
  </div>
)}

                      <div className="flex flex-wrap gap-2 items-center">
  <span className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-700">
    الاطلاع: {accessLabels[c.accessStatus] ?? c.accessStatus}
  </span>

  {!c.canSeeCv &&
    jobStatus === "OPEN" &&
    c.accessStatus !== "PENDING" &&
    ["NOT_REQUESTED", "NOT_REQUIRED", "DECLINED", "REVOKED"].includes(c.accessStatus) &&
    (c.consentRequestAttempts ?? 0) < 2 && (
      <Button
        size="sm"
        variant="outline"
        disabled={requestingCandidateId !== null}
        onClick={() => requestCvAccess(c.candidateId)}
        className="gap-1.5"
      >
        {requestingCandidateId === c.candidateId ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Eye className="size-3.5" />
        )}
        طلب إذن الاطلاع على السيرة
      </Button>
    )}
</div>

{!c.canSeeCv && (
  <p className="text-xs text-muted-foreground mt-1">
    محاولات طلب الإذن: {c.consentRequestAttempts ?? 0} من 2
   {(c.consentRequestAttempts ?? 0) >= 2 &&
  c.accessStatus !== "PENDING" &&
  " — استُنفدت محاولتا طلب الإذن لهذه الوظيفة."}
  </p>
)}

<div className="mt-3 max-w-xs">
  <Label className="text-xs mb-1.5 block">
    تحديث مرحلة التوظيف
  </Label>
{updatingCandidateId === c.candidateId && (
  <div
    className="text-sm text-muted-foreground flex items-center gap-2 mt-2"
    role="status"
    aria-live="polite"
  >
    <Loader2 className="h-4 w-4 animate-spin" />
    جارٍ تحديث حالة التوظيف، يرجى الانتظار...
  </div>
)}
  <Select
    value={c.hiringStatus}
    onValueChange={(value) =>
      updateHiringStatus(c.candidateId, value)
    }
    disabled={
      updatingCandidateId !== null ||
  jobStatus !== "OPEN" ||
  !c.canSeeCv ||
  c.hiringStatus === "HIRED" ||
  c.hiringStatus === "WITHDRAWN" ||
  c.hiringStatus === "NOT_SELECTED"
}
  >
    <SelectTrigger className="w-full">
      <SelectValue placeholder="اختر المرحلة" />
    </SelectTrigger>

    <SelectContent>
      {c.hiringStatus === "NOT_STARTED" && (
        <SelectItem value="NOT_STARTED" disabled>
          لم تبدأ المراجعة
        </SelectItem>
      )}

      {c.hiringStatus === "WITHDRAWN" && (
        <SelectItem value="WITHDRAWN" disabled>
          انسحب من الترشيح
        </SelectItem>
      )}

      <SelectItem value="UNDER_REVIEW">قيد المراجعة</SelectItem>
      <SelectItem value="INTERVIEW">مرحلة المقابلة</SelectItem>
      <SelectItem value="OFFER">عرض وظيفي</SelectItem>
      <SelectItem value="HIRED">تم التوظيف</SelectItem>
      <SelectItem value="NOT_SELECTED">لم يتم الاختيار</SelectItem>
    </SelectContent>
  </Select>
  {jobStatus !== "OPEN" && (
    <p className="text-xs text-muted-foreground mt-1">
      تم إيقاف تحديث مراحل المرشحين لأن الوظيفة لم تعد مفتوحة.
    </p>
  )}
  {!c.canSeeCv && (
    <p className="text-xs text-muted-foreground mt-1">
      يتطلب تحديث المرحلة موافقة الاطلاع على السيرة.
    </p>
  )}
</div>

                        <span className="text-xs px-2 py-1 rounded bg-secondary text-foreground">
                          التوظيف: {hiringLabels[c.hiringStatus] ?? c.hiringStatus}
                        </span>
                      </div>

                      {c.canSeeCv ? (
  <div>
    <div className="text-sm mt-2 space-y-1">
      {c.title && (
        <div>
          <span className="text-muted-foreground">المسمى:</span>{" "}
          {c.title}
        </div>
      )}

      {typeof c.experienceYears === "number" && (
        <div>
          <span className="text-muted-foreground">الخبرة:</span>{" "}
          {c.experienceYears} سنوات
        </div>
      )}

      {c.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {c.skills.map((s: string) => (
            <Badge key={s} variant="outline" className="text-[10px]">
              {s}
            </Badge>
          ))}
        </div>
      )}

      {c.education?.length > 0 && (
        <div className="mt-2">
          <span className="text-muted-foreground">المؤهلات:</span>
          {c.education.map((item: any, index: number) => (
            <div key={index} className="text-xs mt-1">
              {item.degree}
              {item.institution ? ` — ${item.institution}` : ""}
            </div>
          ))}
        </div>
      )}
    </div>

    <div className="mt-3">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="gap-2"
        onClick={() => {
          window.open(
            `/api/company/jobs/${job.id}/candidates/${c.candidateId}/cv`,
            "_blank",
            "noopener,noreferrer"
          );
        }}
      >
        <FileText className="size-4" />
        عرض السيرة الذاتية PDF
      </Button>
    </div>
  </div>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                          <AlertCircle className="size-3" />
                          لا يمكن عرض السيرة الذاتية قبل توفر موافقة الاطلاع.
                        </p>
                      )}

                      {c.requestedAt && (
                        <p className="text-xs text-muted-foreground">
                          تاريخ طلب الاطلاع:{" "}
                          {new Date(c.requestedAt).toLocaleDateString("ar")}
                        </p>
                      )}

                      {c.hiredAt && (
                        <p className="text-xs text-muted-foreground">
                          تاريخ التوظيف:{" "}
                          {new Date(c.hiredAt).toLocaleDateString("ar")}
                        </p>
                      )}
                    </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}



function MatchPill({ percent }: { percent: number }) {
  const color = percent >= 85 ? "bg-emerald-100 text-emerald-700" : percent >= 60 ? "bg-orange/15 text-orange" : "bg-muted text-muted-foreground";
  return <span className={`text-xs font-bold px-2 py-0.5 rounded ${color}`}>{percent}% تطابق</span>;
}

function AlertsTab() {
 const [alerts, setAlerts] = React.useState({ alertThreshold: 85, weeklyReport: true });
const [saving, setSaving] = React.useState(false);
const [threshold, setThreshold] = React.useState(85);

  React.useEffect(() => {
    (async () => {
      const { data } = await api<{ alerts: any }>("/api/company/alerts");
      if (data?.alerts) {
        setAlerts(data.alerts);
        setThreshold(data.alerts.alertThreshold ?? 85);
      }
    })();
  }, []);

  async function save() {
    setSaving(true);
    const { error } = await api("/api/company/alerts", {
      method: "PATCH",
      body: JSON.stringify({ alertThreshold: threshold, weeklyReport: alerts.weeklyReport }),
    });
    setSaving(false);
    if (error) return toast.error(error);
    toast.success("تم حفظ إعدادات التنبيهات");
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="border-orange/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Bell className="size-5 text-orange" /> التنبيه الفوري</CardTitle>
          <CardDescription>تنبيه فوري عند تجاوز مرشح لعتبة التطابق</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>عتبة التطابق</Label>
              <span className="text-2xl font-extrabold text-orange">{threshold}%</span>
            </div>
            <Slider value={[threshold]} onValueChange={(v) => setThreshold(v[0])} min={50} max={100} step={5} />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>50%</span><span>85% (افتراضي)</span><span>100%</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">سيتم إشعارك فوراً عند ترشيح مرشح تتجاوز نسبة تطابقه هذه العتبة.</p>
        </CardContent>
      </Card>

      <Card className="border-navy/20">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><FileText className="size-5 text-navy" /> التقرير الأسبوعي</CardTitle>
          <CardDescription>ملخص أسبوعي بوظائفك والمرشحين ونسب التطابق</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="cursor-pointer">تفعيل التقرير الأسبوعي</Label>
              <p className="text-xs text-muted-foreground">يصلك عبر البريد الإلكتروني وداخل المنصة</p>
            </div>
            <Switch checked={alerts.weeklyReport} onCheckedChange={(v) => setAlerts({ ...alerts, weeklyReport: v })} />
          </div>
          <Button onClick={save} disabled={saving} className="w-full gap-1.5">
            {saving && <Loader2 className="size-4 animate-spin" />} حفظ الإعدادات
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileTab() {
  const [profile, setProfile] = React.useState<any>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const { data } = await api<{ company: any }>("/api/company/profile");
      if (data?.company) setProfile(data.company);
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get("name"),
      industry: fd.get("industry"),
      city: fd.get("city"),
      website: fd.get("website") || undefined,
      description: fd.get("description"),
    };
    const { error } = await api("/api/company/profile", { method: "PATCH", body: JSON.stringify(payload) });
    setSaving(false);
    if (error) return toast.error(error);
    toast.success("تم حفظ ملف الشركة");
  }

  if (!profile) return <Center><Loader2 className="size-8 animate-spin text-navy" /></Center>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2"><Building2 className="size-5 text-navy" /> ملف الشركة</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">اسم الشركة</Label>
              <Input id="name" name="name" defaultValue={profile.name} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="industry">القطاع</Label>
              <Input id="industry" name="industry" defaultValue={profile.industry} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">المحافظة</Label>
              <Select name="city" defaultValue={profile.city}>
                <SelectTrigger id="city"><SelectValue placeholder="اختر" /></SelectTrigger>
                <SelectContent>
                  {YEMEN_GOVERNORATES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">الموقع الإلكتروني (اختياري)</Label>
              <Input id="website" name="website" type="url" dir="ltr" defaultValue={profile.website} placeholder="https://" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">نبذة عن الشركة</Label>
            <Textarea id="description" name="description" rows={4} defaultValue={profile.description} />
          </div>
          <Button type="submit" disabled={saving} className="gap-1.5">
            {saving && <Loader2 className="size-4 animate-spin" />} حفظ
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="grid place-items-center py-16">{children}</div>;
}
