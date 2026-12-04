
import { getAI, extractJson } from "./matching";
import {
  matchingAssessmentSchema,
  type MatchingAssessment,
  type AssessmentEvidence,
} from "./matching-assessment-schema";
import {
  matchingCriteriaSchema,
  parsedCVSchema,
  type MatchingCriteria,
  type ParsedCV,
} from "./matching";

function normalizeEvidence(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^\p{L}\p{N}+#.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type EvidenceSource = AssessmentEvidence["source"];

export function collectCVSources(
  cv: ParsedCV
): Record<EvidenceSource, string[]> {
  return {
    skills: cv.skills,

    skillEvidence: cv.skillEvidence.flatMap((item) => [
      item.skill,
      ...item.evidence,
    ]),

    experience: (cv.experience ?? []).flatMap((item) => [
      item.role,
      item.company ?? "",
      item.duration ?? "",
      item.details ?? "",
    ]),

    education: cv.education.flatMap((item) => [
      item.degree,
      item.institution ?? "",
      item.year ?? "",
    ]),

    certifications: cv.certifications ?? [],

    languages: cv.languages ?? [],

    specialization: cv.specialization,

    projects: cv.projects.flatMap((item) => [
      item.name,
      item.role ?? "",
      item.description,
      ...item.technologies,
      ...item.outcomes,
    ]),

    title: cv.title ? [cv.title] : [],

    summary: cv.summary ? [cv.summary] : [],
  };
}

export function validateEvidence(
  evidence: AssessmentEvidence[],
  sources: Record<EvidenceSource, string[]>
): boolean {
  return evidence.every((item) => {
    const normalizedEvidence = normalizeEvidence(item.text);

    if (!normalizedEvidence) return false;

    return sources[item.source].some((source) =>
      normalizeEvidence(source).includes(normalizedEvidence)
    );
  });
}

export function validateAssessmentEvidence(
  assessment: MatchingAssessment,
  cv: ParsedCV
): void {
  const sources = collectCVSources(cv);

  for (const item of assessment.assessments) {
    if (item.status === "UNKNOWN" && item.evidence.length > 0) {
      throw new Error(
        `Unknown requirement contains evidence: ${item.requirement}`
      );
    }

    if (
      item.status !== "UNKNOWN" &&
      item.evidence.length === 0
    ) {
      throw new Error(
        `Evaluated requirement has no evidence: ${item.requirement}`
      );
    }

    if (!validateEvidence(item.evidence, sources)) {
      throw new Error(
        `AI returned unsupported evidence: ${item.requirement}`
      );
    }
  }
}

export function buildExperienceAssessment(
  cv: ParsedCV,
  criteria: MatchingCriteria
): MatchingAssessment["experienceAssessment"] {
  const result: MatchingAssessment["experienceAssessment"] = {
    evidence: [],
  };

  const years = cv.experienceYears;

  if (criteria.experience.minimumYears > 0) {
    result.minimumYears =
      typeof years !== "number"
        ? "UNKNOWN"
        : years >= criteria.experience.minimumYears
          ? "MATCHED"
          : "NOT_MATCHED";
  }

  if (criteria.experience.preferredYears !== undefined) {
    result.preferredYears =
      typeof years !== "number"
        ? "UNKNOWN"
        : years >= criteria.experience.preferredYears
          ? "MATCHED"
          : "NOT_MATCHED";
  }

  return result;
}

export function validateRequirementCoverage(
  assessment: MatchingAssessment,
  criteria: MatchingCriteria
): void {
  const expected = new Map<string, number>();

  for (const category of [
    "skills",
    "tasks",
    "specializations",
    "education",
    "certifications",
    "languages",
  ] as const) {
    for (const priority of ["required", "preferred"] as const) {
      for (const requirement of criteria[category][priority]) {
        const key =
          `${category}|${priority}|${normalizeEvidence(requirement)}`;

        expected.set(key, (expected.get(key) ?? 0) + 1);
      }
    }
  }

  const received = new Map<string, number>();

  for (const item of assessment.assessments) {
    const key =
      `${item.category}|${item.priority}|${normalizeEvidence(item.requirement)}`;

    received.set(key, (received.get(key) ?? 0) + 1);
  }

  if (expected.size !== received.size) {
    throw new Error("AI omitted or added matching requirements.");
  }

  for (const [key, count] of expected) {
    if (received.get(key) !== count) {
      throw new Error(`AI returned incomplete requirements: ${key}`);
    }
  }

  const expectedExperience =
    (criteria.experience.minimumYears > 0 ? 1 : 0) +
    (criteria.experience.preferredYears !== undefined ? 1 : 0);

  const receivedExperience =
    (assessment.experienceAssessment.minimumYears !== undefined ? 1 : 0) +
    (assessment.experienceAssessment.preferredYears !== undefined ? 1 : 0);

  if (expectedExperience !== receivedExperience) {
    throw new Error("Incomplete experience assessment.");
  }

  if (
    criteria.experience.minimumYears === 0 &&
    assessment.experienceAssessment.minimumYears !== undefined
  ) {
    throw new Error("Unexpected minimum experience assessment.");
  }

  if (
    criteria.experience.preferredYears === undefined &&
    assessment.experienceAssessment.preferredYears !== undefined
  ) {
    throw new Error("Unexpected preferred experience assessment.");
  }
}

export async function assessMatchingWithAI(
  cvInput: ParsedCV,
  criteriaInput: MatchingCriteria
): Promise<MatchingAssessment> {
  const cvValidation = parsedCVSchema.safeParse(cvInput);
  const criteriaValidation =
    matchingCriteriaSchema.safeParse(criteriaInput);

  if (!cvValidation.success || !criteriaValidation.success) {
    throw new Error("Invalid CV or matching criteria input.");
  }

  const cv = cvValidation.data;
  const criteria = criteriaValidation.data;

  const ai = await getAI();

  const system = `
أنت خبير تقييم توافق مهني متخصص في الوظائف التقنية.

مهمتك تقييم كل متطلب نوعي مقابل المعلومات الموجودة في السيرة الذاتية فقط.

أعد JSON صالحًا فقط وفق البنية المطلوبة.

الحالات:

MATCHED:
يوجد دليل صريح في السيرة يثبت استيفاء المتطلب.

NOT_MATCHED:
يوجد دليل صريح في السيرة يثبت عدم استيفاء المتطلب.
لا تستخدم هذه الحالة لمجرد غياب ذكر المتطلب.

UNKNOWN:
لا توجد معلومات كافية للحكم.

قواعد إلزامية:
- لا تعتبر غياب المهارة من السيرة دليلًا على عدم امتلاكها.
- لا تخترع أي خبرة أو مهارة أو شهادة أو لغة أو مؤهل.
- لا تستخدم معلومات غير موجودة في السيرة.
- كل MATCHED يجب أن يحتوي على دليل نصي صريح.
- كل NOT_MATCHED يجب أن يحتوي على دليل نصي صريح يثبت عدم الاستيفاء.
- لا تضع أدلة مع حالة UNKNOWN.
- يجب أن يكون نص الدليل موجودًا حرفيًا في الحقل المحدد بمصدره.
- لا تنسب دليلًا إلى مصدر مختلف عن الحقل الذي ورد فيه.
- قيّم كل متطلب دون حذف أي عنصر.
- لا تضف متطلبات غير موجودة في معايير الوظيفة.
- لا تقيّم سنوات الخبرة؛ سيتم تقييمها حسابيًا من بيانات السيرة الموثوقة.
- لا تعتبر اسم المؤسسة التعليمية دليلًا على الحصول على درجة معينة.
- لا تعتبر التقنية المذكورة في مشروع دليلًا تلقائيًا على إتقانها؛ قيّم سياق استخدامها.
- لا تخلط بين متطلبات الوظيفة المختلفة.
- إذا لم يوجد دليل إيجابي أو سلبي كافٍ، استخدم UNKNOWN.

مصادر الأدلة المسموحة:
skills, skillEvidence, experience, education,
certifications, languages, specialization,
projects, title, summary.

البنية المطلوبة:
{
  "assessments": [
    {
      "category": "skills",
      "requirement": "اسم المتطلب",
      "priority": "required",
      "status": "MATCHED",
      "evidence": [
        {
          "text": "نص موجود حرفيًا في الحقل",
          "source": "skills"
        }
      ]
    }
  ],
  "experienceAssessment": {
    "evidence": []
  }
}

ملاحظات:
- أعد جميع المتطلبات الموجودة في المعايير دون زيادة أو نقصان.
- عند MATCHED أو NOT_MATCHED أرفق الدليل المناسب.
- عند UNKNOWN اجعل evidence مصفوفة فارغة.
- اترك experienceAssessment.evidence فارغة دائمًا.
- لا تضف minimumYears أو preferredYears؛ سيتم حسابهما خارج الذكاء الاصطناعي.
`;

  const completion = await ai.chat.completions.create({
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: JSON.stringify({
          cv,
          criteria,
        }),
      },
    ],
    temperature: 0.1,
    max_completion_tokens: 5000,
    response_format: {
      type: "json_object",
    },
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  const parsed = extractJson<unknown>(raw);

  const validation = matchingAssessmentSchema.safeParse(parsed);

  if (!validation.success) {
    throw new Error("AI returned an invalid matching assessment.");
  }

  const result: MatchingAssessment = {
    ...validation.data,
    experienceAssessment: buildExperienceAssessment(cv, criteria),
  };

  validateRequirementCoverage(result, criteria);
  validateAssessmentEvidence(result, cv);

  return result;
}
