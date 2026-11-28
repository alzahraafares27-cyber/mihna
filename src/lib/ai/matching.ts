import { getAI } from "./cloudflare";
import { z } from "zod";
export { getAI } from "./cloudflare";

/**
 * Extracts JSON reliably from an LLM response that may include
 * markdown fences or leading/trailing prose.
 */
export function extractJson<T = unknown>(raw: string): T | null {
  if (!raw) return null;
  // Strip markdown code fences
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : raw;
  // Find the first { and last }
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  const slice = candidate.slice(start, end + 1);
  try {
    return JSON.parse(slice) as T;
  } catch {
    // Try to recover trailing commas
    try {
      return JSON.parse(slice.replace(/,\s*([}\]])/g, "$1")) as T;
    } catch {
      return null;
    }
  }
}

function removeNullObjectFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(removeNullObjectFields);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== null)
        .map(([key, item]) => [
          key,
          removeNullObjectFields(item),
        ])
    );
  }

  return value;
}


const informationStatusSchema = z.enum([
  "FOUND",
  "NOT_STATED",
  "UNCERTAIN",
]);

const boundedString = (max: number) =>
  z.string().trim().max(max);

const stringList = (maxItems: number, maxLength = 100) =>
  z.array(boundedString(maxLength)).max(maxItems);

const projectSchema = z.object({
  name: boundedString(150),
  role: boundedString(120).optional(),
  description: boundedString(1500).default(""),
  technologies: stringList(30, 80).default([]),
  outcomes: stringList(10, 300).default([]),
}).strict();

const skillEvidenceSchema = z.object({
  skill: boundedString(100),
  evidence: stringList(5, 500),
}).strict();

export const parsedCVSchema = z.object({
  // Existing fields
  fullName: boundedString(150).optional(),
  email: z.string().trim().email().max(254).optional(),
  phone: boundedString(40).optional(),
  title: boundedString(150).optional(),
  summary: boundedString(2000).optional(),

  skills: stringList(100, 100),
  experienceYears: z.number().min(0).max(60).optional(),

  experience: z.array(
  z.object({
    role: boundedString(150),
    company: boundedString(150).optional(),
    duration: boundedString(100).optional(),
    details: z.preprocess(
      (value) =>
        Array.isArray(value) && value.every((item) => typeof item === "string")
          ? value.join("\n")
          : value,
      boundedString(1500).optional()
    ),
  }).strict()
).max(30),

  education: z.array(
    z.object({
      degree: boundedString(150),
      institution: boundedString(200).optional(),
      year: boundedString(30).optional(),
    }).strict()
  ).max(20),

  languages: stringList(30, 80).optional(),
  certifications: stringList(50, 150).optional(),

  // New structured fields
  specialization: stringList(20, 120).default([]),
  projects: z.array(projectSchema).max(30).default([]),
  skillEvidence: z.array(skillEvidenceSchema).max(100).default([]),

  informationStatus: z.object({
    skills: informationStatusSchema.default("UNCERTAIN"),
    experience: informationStatusSchema.default("UNCERTAIN"),
    projects: informationStatusSchema.default("UNCERTAIN"),
    specialization: informationStatusSchema.default("UNCERTAIN"),
    education: informationStatusSchema.default("UNCERTAIN"),
    certifications: informationStatusSchema.default("UNCERTAIN"),
    languages: informationStatusSchema.default("UNCERTAIN"),
   }).strict().default({
    skills: "UNCERTAIN",
    experience: "UNCERTAIN",
    projects: "UNCERTAIN",
    specialization: "UNCERTAIN",
    education: "UNCERTAIN",
    certifications: "UNCERTAIN",
    languages: "UNCERTAIN",
  }),
}).strict();

export type ParsedCV = z.infer<typeof parsedCVSchema>;

// Structured job requirements
const requirementListSchema = z.object({
  required: stringList(30, 150).default([]),
  preferred: stringList(30, 150).default([]),
}).strict();

export const matchingCriteriaSchema = z.object({
  skills: requirementListSchema,
  tasks: requirementListSchema,

  experience: z.object({
    minimumYears: z.number().int().min(0).max(60),
    preferredYears: z.number().int().min(0).max(60).optional(),
  }).strict(),

  specializations: requirementListSchema,
  education: requirementListSchema,
  certifications: requirementListSchema,
  languages: requirementListSchema,
}).strict();

export type MatchingCriteria = z.infer<typeof matchingCriteriaSchema>;

/**
 * AI Matching Agent — Step 1
 * Parse raw CV text into structured data using the LLM.
 */
export async function parseCvWithAI(cvText: string): Promise<ParsedCV> {
  if (!cvText || cvText.trim().length < 30) {
    throw new Error("CV text is empty or too short.");
  }

  const ai = await getAI();

  const system = `أنت مساعد متخصص في تحليل السير الذاتية للمجال التقني.
استخرج البيانات بدقة من نص السيرة الذاتية فقط، ولا تستنتج معلومات غير مذكورة.
أعِد JSON صالحًا فقط دون أي شرح إضافي.
لا تستخدم null. احذف الحقول الاختيارية التي لا تتوفر لها قيمة.
استخدم المصفوفات الفارغة عند عدم وجود عناصر.

الحقول:
- fullName: string اختياري
- email: string اختياري
- phone: string اختياري
- title: string اختياري
- summary: string اختياري
- skills: array of strings
- experienceYears: number اختياري
- experience: array of {role, company?, duration?, details?}
- education: array of objects:
  {degree: string, institution?: string, year?: string}
- languages: array of strings
- certifications: array of strings
- specialization: array of strings
- projects: array of objects:
  {
    name: string,
    role?: string,
    description: string,
    technologies: array of strings (max 30, each max 80 characters),
    outcomes: array of strings (max 10, each max 300 characters)
  }
- skillEvidence: array of objects:
  {
    skill: string,
    evidence: array of strings (max 5, each max 500 characters)
  }
- informationStatus: object containing skills, experience, projects, specialization, education, certifications, languages

لكل قيمة في informationStatus استخدم إحدى القيم:
FOUND أو NOT_STATED أو UNCERTAIN.

قواعد الاستخراج:
- FOUND تعني أن السيرة تحتوي على معلومات واضحة عن المحور.
- NOT_STATED تعني أن السيرة لا تذكر معلومات عن المحور.
- UNCERTAIN تعني أن المعلومات موجودة لكنها غير كافية أو غير واضحة.
- لا تعتبر غياب مهارة أو مشروع من السيرة دليلًا على أن الشخص لا يمتلكه.
- لا تضف مشروعًا أو نتيجة أو دليلًا لم يذكره النص.
- اجعل evidence شواهد موجزة مقتبسة بالمعنى من الخبرات أو المشاريع المذكورة.
- year في education يجب أن يكون نصًا وليس رقمًا.
- outcomes وevidence يجب أن يكونا مصفوفتين من النصوص، وليس نصًا منفردًا.
- لا تتجاوز الحدود العددية أو أطوال النصوص المحددة لكل حقل.
- إذا لم تتوفر نتائج لمشروع، أعد outcomes كمصفوفة فارغة.
- إذا لم تتوفر شواهد لمهارة، أعد evidence كمصفوفة فارغة.
- إذا لم تذكر السيرة مشاريع، أعد projects كمصفوفة فارغة.
- إذا لم تتوفر أدلة واضحة على مهارة، لا تختلق evidence لها.`;

 const completion = await ai.chat.completions.create({
  messages: [
    { role: "system", content: system },
    { role: "user", content: `نص السيرة الذاتية:\n\n${cvText.slice(0, 8000)}` },
  ],
  temperature: 0.1,
  max_completion_tokens: 2500,
  response_format: {
    type: "json_object",
  },
});

  const raw = completion.choices[0]?.message?.content ?? "";
 const parsed = removeNullObjectFields(
  extractJson<unknown>(raw)
);

  const validation = parsedCVSchema.safeParse(parsed);

if (!validation.success) {
  console.error(
    "[parse-cv] Invalid AI CV response:",
    JSON.stringify(
      validation.error.issues.map((issue) => ({
        code: issue.code,
        path: issue.path,
        message: issue.message,
      })),
      null,
      2
    )
  );

  throw new Error("AI returned an invalid CV data structure.");
}

return validation.data;
}

export type MatchBreakdown = {
  skillsPercent: number;
  experiencePercent: number;
  educationPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
};

export type MatchResult = {
  percent: number;
  breakdown: MatchBreakdown;
  summary: string;
};

/**
 * AI Matching Agent — Step 2
 * Computes an explainable match percentage between a seeker's CV and a job.
 * Uses deterministic heuristics + LLM narrative explanation.
 */
export async function computeMatch(
  cv: ParsedCV,
  job: {
    title: string;
    requirements: string;
    skills: string[];
    experienceYears: number;
  }
): Promise<MatchResult> {
  const cvSkillsLower = cv.skills.map((s) => s.toLowerCase().trim());
  const jobSkillsLower = job.skills.map((s) => s.toLowerCase().trim());

  // 1) Skills overlap (55% weight)
  const matched = jobSkillsLower.filter((js) =>
    cvSkillsLower.some((cs) => cs === js || cs.includes(js) || js.includes(cs))
  );
  const missing = jobSkillsLower.filter(
    (js) => !matched.includes(js)
  );
  const skillsRatio = jobSkillsLower.length
    ? matched.length / jobSkillsLower.length
    : 0.7;
  const skillsPercent = Math.round(skillsRatio * 100);

  // 2) Experience (25% weight)
  const cvYears = cv.experienceYears ?? 0;
  const expRatio =
    job.experienceYears > 0
      ? Math.min(1, cvYears / job.experienceYears)
      : 1;
  const experiencePercent = Math.round(expRatio * 100);

  // 3) Education (20% weight)
  const educationPercent = cv.education.length > 0 ? 100 : 50;

  const percent = Math.round(
    skillsPercent * 0.55 +
      experiencePercent * 0.25 +
      educationPercent * 0.2
  );

  // LLM narrative summary (explainable)
  let summary = "";
  try {
    const ai = await getAI();
    const completion = await ai.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "أنت خبير توظيف تقني. اكتب ملخصاً قصيراً (سطرين إلى ثلاثة) بالعربية يوضح سبب نسبة التطابق بين المرشح والوظيفة. لا تختلق معلومات غير موجودة. كن دقيقاً ومهنياً.",
        },
        {
          role: "user",
          content:
            `الوظيفة: ${job.title}\n` +
            `المتطلبات: ${job.requirements}\n` +
            `المهارات المطلوبة: ${job.skills.join("، ")}\n` +
            `سنوات الخبرة المطلوبة: ${job.experienceYears}\n\n` +
            `المرشح: ${cv.fullName ?? ""}\n` +
            `المسمى: ${cv.title ?? ""}\n` +
            `المهارات: ${cv.skills.join("، ")}\n` +
            `سنوات الخبرة: ${cv.experienceYears ?? 0}\n` +
            `التعليم: ${cv.education.map((e) => e.degree).join("، ")}\n\n` +
            `نسبة التطابق المحسوبة: ${percent}%\n` +
            `المهارات المطابقة: ${matched.join("، ") || "لا توجد"}\n` +
            `المهارات الناقصة: ${missing.join("، ") || "لا توجد"}`,
        },
      ],
    });
    summary = completion.choices[0]?.message?.content?.trim() ?? "";
  } catch {
    summary = `نسبة التطابق ${percent}% بناءً على ${matched.length} مهارة مطابقة من أصل ${jobSkillsLower.length}.`;
  }

  const reasons: string[] = [];
  if (matched.length > 0) reasons.push(`يتقن ${matched.length} مهارة مطلوبة.`);
  if (missing.length > 0) reasons.push(`ينقصه ${missing.length} مهارة: ${missing.slice(0, 3).join("، ")}.`);
  if (cvYears >= job.experienceYears) reasons.push(`خبرته (${cvYears} سنوات) تفي بالمتطلب (${job.experienceYears}).`);
  else reasons.push(`خبرته أقل من المتطلب (${cvYears} مقابل ${job.experienceYears}).`);
  if (cv.education.length > 0) reasons.push("يملك مؤهلاً تعليمياً مناسباً.");

  return {
    percent,
    breakdown: {
      skillsPercent,
      experiencePercent,
      educationPercent,
      matchedSkills: matched,
      missingSkills: missing,
      reasons,
    },
    summary,
  };
}
