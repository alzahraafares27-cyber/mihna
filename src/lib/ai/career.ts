import { getAI, extractJson, type ParsedCV } from "@/lib/ai/matching";
import { z } from "zod";
export type CareerPlanResource = {
  title: string;
  type: "course" | "book" | "project" | "article" | "certification";
  url?: string;
  provider?: string;
};

export type CareerPlanMilestone = {
  title: string;
  description: string;
  durationWeeks: number;
  skills: string[];
  resources: CareerPlanResource[];
};

export type CareerPlan = {
  currentLevel: string;
  targetRole: string;
  strengths: string[];
  gaps: { skill: string; severity: "high" | "medium" | "low"; reason: string }[];
  milestones: CareerPlanMilestone[];
  recommendedProjects: { title: string; description: string; skills: string[] }[];
  estimatedWeeks: number;
};
export const careerPlanSchema = z.object({
  currentLevel: z.string().min(1),
  targetRole: z.string().min(1),

  strengths: z.array(z.string()),

  gaps: z.array(
    z.object({
      skill: z.string(),
      severity: z.enum(["high", "medium", "low"]),
      reason: z.string(),
    })
  ),

  milestones: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      durationWeeks: z.number().int().positive(),
      skills: z.array(z.string()),
      resources: z.array(
        z.object({
          title: z.string(),
          type: z.enum([
            "course",
            "book",
            "project",
            "article",
            "certification",
          ]),
          url: z.string().url().optional(),
          provider: z.string().optional(),
        })
      ),
    })
  ),

  recommendedProjects: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      skills: z.array(z.string()),
    })
  ),

  estimatedWeeks: z.number().int().positive(),
});
function createFallbackCareerPlan(
  cv: ParsedCV,
  targetRole?: string
): CareerPlan {
  return {
    currentLevel: cv.experienceYears ? "متوسط" : "مبتدئ",
    targetRole: targetRole ?? cv.title ?? "مطور برمجيات",
    strengths: (cv.skills ?? []).slice(0, 3),
    gaps: [],
    milestones: [],
    recommendedProjects: [],
    estimatedWeeks: 12,
  };
}

/**
 * AI Career Development Agent
 * Identifies skill gaps and creates a personalized development plan.
 */
export async function generateCareerPlan(
  cv: ParsedCV,
  targetRole?: string
): Promise<CareerPlan> {
  try {
    const ai = await getAI();

   const system = `أنت مستشار تطوير مهني متخصص في القطاع التقني.
حلل السيرة الذاتية بدقة، وأنشئ خطة تطوير مهني شخصية ومفصلة وواقعية.

أعد كائن JSON صالحًا فقط دون أي شرح خارجي أو Markdown.

يجب الالتزام التام ببنية JSON التالية:

{
  "currentLevel": "المستوى الحالي",
  "targetRole": "المسمى المهني المستهدف",
  "strengths": ["نقطة قوة"],
  "gaps": [
    {
      "skill": "اسم المهارة",
      "severity": "high",
      "reason": "سبب اعتبارها فجوة"
    }
  ],
  "milestones": [
    {
      "title": "عنوان المرحلة",
      "description": "وصف ما ينبغي تعلمه وإنجازه",
      "durationWeeks": 3,
      "skills": ["المهارات المستهدفة"],
      "resources": [
        {
          "title": "اسم المورد التعليمي",
          "type": "course",
          "provider": "اسم الجهة"
        }
      ]
    }
  ],
  "recommendedProjects": [
    {
      "title": "اسم المشروع",
      "description": "وصف المشروع",
      "skills": ["المهارات المستخدمة"]
    }
  ],
  "estimatedWeeks": 12
}

قواعد إلزامية:

1. severity يجب أن تكون إحدى القيم التالية حرفيًا وبالأحرف الإنجليزية الصغيرة:
   - high
   - medium
   - low

2. كل مورد تعليمي يجب أن يحتوي على:
   - title: نص يمثل اسم المورد.
   - type: إحدى القيم التالية حرفيًا:
     course أو book أو project أو article أو certification.
   - url: رابط صحيح اختياري.
   - provider: اسم الجهة المقدمة، اختياري.

3. لا تستخدم أسماء بديلة لحقول الموارد مثل name أو category.
   استخدم title وtype تحديدًا.

4. durationWeeks يجب أن يكون عددًا صحيحًا موجبًا.
   estimatedWeeks يجب أن يكون عددًا صحيحًا موجبًا.

5. اجعل المراحل متسلسلة ومنطقية، وحدد لكل مرحلة مهارات واضحة ومدة مناسبة.

6. حدد فجوات المهارات بناءً على مقارنة مهارات المرشح بالدور المستهدف.
   لا تعتبر المهارة فجوة لمجرد عدم ذكرها في السيرة دون مراعاة متطلبات الدور.

7. اربط كل فجوة بسبب واضح، ولا تخترع معلومات عن المرشح.

8. اقترح موارد تعليمية حقيقية ومعروفة فقط، مثل MDN وfreeCodeCamp وCoursera وGitHub.
   لا تختلق روابط أو دورات أو شهادات.

9. إذا لم توجد فجوات حقيقية، أعد gaps كمصفوفة فارغة.
   وإذا لم توجد موارد موثوقة، أعد resources كمصفوفة فارغة.

10. لا تترك milestones فارغة لمجرد أن المرشح يمتلك مهارات جيدة.
    أنشئ مراحل مناسبة لتطوير مستواه نحو الدور المستهدف.

11. اجعل المشاريع المقترحة تطبيقية ومرتبطة بالدور المستهدف.

12. يجب أن تكون جميع الحقول المطلوبة موجودة وبأنواع البيانات المحددة.`;
    const completion = await ai.chat.completions.create({
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content:
            `المسمى الحالي: ${cv.title ?? "غير محدد"}\n` +
            `المهارات: ${(cv.skills ?? []).join("، ") || "غير محددة"}\n` +
            `سنوات الخبرة: ${cv.experienceYears ?? 0}\n` +
            `التعليم: ${(cv.education ?? []).map((e) => e.degree).join("، ") || "غير محدد"}\n` +
            `الخبرات: ${(cv.experience ?? []).map((e) => e.role).join("، ") || "لا توجد"}\n` +
            `الدور المستهدف: ${targetRole ?? "الدور الأنسب لمهاراته"}\n\n` +
            `أنشئ خطة تطوير مهني شخصية ومفصلة.`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";
const parsed = extractJson<unknown>(raw);

const validation = careerPlanSchema.safeParse(parsed);

if (!validation.success) {
  console.error(
    "[career-plan] Invalid AI response:",
    validation.error.issues
  );

  return createFallbackCareerPlan(cv, targetRole);
}

return validation.data;
  } catch (error) {
    console.error("[career-plan] Generation failed:", error);
    return createFallbackCareerPlan(cv, targetRole);
  }
}
