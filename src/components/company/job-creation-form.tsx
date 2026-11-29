
"use client";

import * as React from "react";
import { api } from "@/lib/api-client";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Loader2 } from "lucide-react";
import {
  TECH_CATEGORIES,
  JOB_TYPES,
  YEMEN_GOVERNORATES,
  TECH_SKILLS_LIBRARY,
} from "@/lib/constants";

const EDUCATION_SUGGESTIONS = [
  "علوم الحاسوب",
  "تقنية المعلومات",
  "هندسة البرمجيات",
  "هندسة الحاسوب",
  "نظم المعلومات",
  "الأمن السيبراني",
  "علم البيانات",
  "الذكاء الاصطناعي",
  "هندسة الشبكات",
  "هندسة الاتصالات",
  "تطوير الألعاب",
  "الحوسبة السحابية",
  "هندسة البيانات",
  "نظم المعلومات الإدارية",
];

const CERTIFICATION_SUGGESTIONS = [
  "AWS Certified Solutions Architect",
  "AWS Certified Developer",
  "Microsoft Azure Administrator",
  "Microsoft Azure Developer",
  "Google Professional Cloud Architect",
  "Cisco CCNA",
  "Cisco CCNP",
  "CompTIA Security+",
  "CompTIA Network+",
  "Oracle Database Certification",
  "Certified Kubernetes Administrator (CKA)",
  "Professional Scrum Master (PSM)",
];

const LANGUAGE_SUGGESTIONS = [
  "العربية",
  "الإنجليزية",
  "الفرنسية",
  "الألمانية",
  "الإسبانية",
  "الصينية",
  "التركية",
  "اليابانية",
  "الروسية",
];

const TASK_SUGGESTIONS = [
  "تحليل متطلبات المشروع",
  "تصميم بنية النظام",
  "تطوير واجهات المستخدم",
  "تطوير الخدمات الخلفية",
  "بناء واجهات برمجية APIs",
  "تصميم وإدارة قواعد البيانات",
  "كتابة الاختبارات البرمجية",
  "مراجعة الشيفرة البرمجية",
  "اكتشاف الأخطاء ومعالجتها",
  "تحسين أداء التطبيقات",
  "تطبيق معايير الأمان",
  "توثيق الأنظمة والشيفرات",
  "التعاون مع فريق التطوير",
  "نشر التطبيقات وصيانتها",
];

type JobCreationFormProps = {
  onCreated: () => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
};

export function JobCreationForm({
  onCreated,
  onCancel,
  submitLabel = "نشر الوظيفة",
  cancelLabel = "إلغاء",
}: JobCreationFormProps) {
  const [saving, setSaving] = React.useState(false);
  const [category, setCategory] = React.useState("");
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
      toast.error("أضف مهارة إلزامية واحدة على الأقل.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const experienceYears = Number(fd.get("experienceYears") || 0);

    const payload = {
      title: fd.get("title"),
      category,
      description: fd.get("description"),
      requirements: fd.get("requirements"),

      skills: [...requiredSkills, ...preferredSkills],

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
  required: category.trim() ? [category.trim()] : [],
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

    try {
      const { error } = await api("/api/company/jobs", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (error) {
        toast.error(error);
        return;
      }

      toast.success("تم نشر الوظيفة! وكيل الإشعارات يبحث عن المرشحين المناسبين الآن.");
      onCreated();
    } catch {
      toast.error("تعذّر الاتصال بالخادم. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="job-title">المسمى الوظيفي *</Label>
          <Input
            id="job-title"
            name="title"
            required
            minLength={3}
            placeholder="مثال: مطور واجهات أمامية"
          />
        </div>

       <div className="space-y-1.5">
  <Label htmlFor="job-category">التخصص</Label>
  <Input
    id="job-category"
    name="category"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    placeholder="اكتب التخصص أو اختر من الاقتراحات"
    list="job-category-suggestions"
  />
  <datalist id="job-category-suggestions">
    {TECH_CATEGORIES.map((c) => (
      <option key={c} value={c} />
    ))}
  </datalist>
</div>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="job-experience">سنوات الخبرة</Label>
          <Input
            id="job-experience"
            name="experienceYears"
            type="number"
            min={0}
            max={40}
            defaultValue={0}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-type">نوع الدوام</Label>
          <Select name="jobType" defaultValue="دوام كامل">
            <SelectTrigger id="job-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {JOB_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-location">المحافظة</Label>
          <Select name="location">
            <SelectTrigger id="job-location">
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
        <Label htmlFor="job-description">وصف الوظيفة *</Label>
        <Textarea
          id="job-description"
          name="description"
          required
          minLength={20}
          rows={4}
          placeholder="صف الوظيفة والمسؤوليات..."
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="job-requirements">المتطلبات *</Label>
        <Textarea
          id="job-requirements"
          name="requirements"
          required
          minLength={10}
          rows={3}
          placeholder="المؤهلات والمتطلبات المطلوبة..."
        />
      </div>

      <SkillPicker
        title="المهارات الإلزامية"
        skills={requiredSkills}
        setSkills={setRequiredSkills}
        suggestions={TECH_SKILLS_LIBRARY}
      />

      <SkillPicker
        title="المهارات المفضلة"
        skills={preferredSkills}
        setSkills={setPreferredSkills}
        suggestions={TECH_SKILLS_LIBRARY}
      />

      <div className="space-y-3">
        <h3 className="font-semibold text-navy">المؤهلات التعليمية</h3>

        <SkillPicker
          title="المؤهلات الإلزامية"
          skills={requiredEducation}
          setSkills={setRequiredEducation}
          suggestions={EDUCATION_SUGGESTIONS}
        />

        <SkillPicker
          title="المؤهلات المفضلة"
          skills={preferredEducation}
          setSkills={setPreferredEducation}
          suggestions={EDUCATION_SUGGESTIONS}
        />
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-navy">الشهادات المهنية</h3>

        <SkillPicker
          title="الشهادات الإلزامية"
          skills={requiredCertifications}
          setSkills={setRequiredCertifications}
          suggestions={CERTIFICATION_SUGGESTIONS}
        />

        <SkillPicker
          title="الشهادات المفضلة"
          skills={preferredCertifications}
          setSkills={setPreferredCertifications}
          suggestions={CERTIFICATION_SUGGESTIONS}
        />
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-navy">اللغات</h3>

        <SkillPicker
          title="اللغات الإلزامية"
          skills={requiredLanguages}
          setSkills={setRequiredLanguages}
          suggestions={LANGUAGE_SUGGESTIONS}
        />

        <SkillPicker
          title="اللغات المفضلة"
          skills={preferredLanguages}
          setSkills={setPreferredLanguages}
          suggestions={LANGUAGE_SUGGESTIONS}
        />
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-navy">شروط العمل</h3>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>مكان العمل</Label>
            <Select value={workplaceType} onValueChange={setWorkplaceType}>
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
            <Select value={scheduleType} onValueChange={setScheduleType}>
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
            <Select value={opportunityType} onValueChange={setOpportunityType}>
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
          suggestions={TASK_SUGGESTIONS}
        />

        <SkillPicker
          title="المهام المفضلة"
          skills={preferredTasks}
          setSkills={setPreferredTasks}
          suggestions={TASK_SUGGESTIONS}
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
        )}

        <Button type="submit" disabled={saving} className="gap-1.5">
          {saving && <Loader2 className="size-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function SkillPicker({
  title,
  skills,
  setSkills,
  suggestions,
}: {
  title: string;
  skills: string[];
  setSkills: (skills: string[]) => void;
  suggestions: readonly string[];
}) {
  const [input, setInput] = React.useState("");
  const listId = React.useId();

  function addSkill(value: string) {
    const v = value.trim();

    if (!v || skills.includes(v)) return;

    setSkills([...skills, v]);
    setInput("");
  }

  return (
    <div className="space-y-1.5">
      <Label>{title}</Label>

      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill(input);
            }
          }}
          placeholder="اكتب واضغط Enter"
          list={listId}
        />

        <Button
          type="button"
          variant="outline"
          onClick={() => addSkill(input)}
        >
          إضافة
        </Button>
      </div>

      <datalist id={listId}>
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {skills.map((s) => (
            <Badge key={s} variant="secondary" className="gap-1 pr-1">
              {s}

              <button
                type="button"
                onClick={() => setSkills(skills.filter((x) => x !== s))}
                className="text-muted-foreground hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1">
        {suggestions.slice(0, 8).map((s) =>
          !skills.includes(s) ? (
            <button
              key={s}
              type="button"
              onClick={() => addSkill(s)}
              className="text-[10px] px-1.5 py-0.5 rounded border border-dashed border-border hover:border-navy/40 hover:bg-secondary/50 text-muted-foreground"
            >
              + {s}
            </button>
          ) : null
        )}
      </div>
    </div>
  );
}
