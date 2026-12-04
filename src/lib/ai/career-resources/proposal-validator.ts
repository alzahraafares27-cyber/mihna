
import { z } from "zod";

const httpUrlSchema = z.string().url().max(2048).refine((value) => {
  try {
    const url = new URL(value);

    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}, "يجب أن يكون الرابط صالحًا ويستخدم HTTP أو HTTPS");

const localizedTextSchema = z
  .object({
    ar: z.string().trim().min(1).max(3000).optional(),
    en: z.string().trim().min(1).max(3000).optional(),
  })
  .strict()
  .refine(
    (value) => Boolean(value.ar || value.en),
    "يجب توفير النص بالعربية أو الإنجليزية على الأقل"
  );

const providerSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    website: httpUrlSchema.optional(),
  })
  .strict();

const proposedSkillSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    relevance: z.enum(["primary", "secondary"]),
  })
  .strict();

export const proposedCareerLearningResourceSchema = z
  .object({
    title: localizedTextSchema,
    description: localizedTextSchema,

    canonicalUrl: httpUrlSchema.optional(),

    provider: providerSchema,

    type: z.enum([
      "platform",
      "course",
      "documentation",
      "book",
      "article",
      "tutorial",
      "project",
      "roadmap",
      "practice",
      "certification",
      "video",
    ]),

    languages: z
      .array(
        z.enum(["ar", "en", "bilingual", "multilingual"])
      )
      .min(1)
      .max(4),

    languageRequirements: z
      .object({
        ar: z.enum([
          "beginner",
          "intermediate",
          "advanced",
          "unknown",
        ]).optional(),
        en: z.enum([
          "beginner",
          "intermediate",
          "advanced",
          "unknown",
        ]).optional(),
      })
      .strict()
      .optional(),

    levels: z
      .array(
        z.enum(["beginner", "intermediate", "advanced", "all"])
      )
      .min(1)
      .max(4),

    categories: z
      .array(z.string().trim().min(1).max(80))
      .min(1)
      .max(8),

    skills: z
      .array(proposedSkillSchema)
      .min(1)
      .max(30),

    access: z.enum([
      "free",
      "freemium",
      "paid",
      "subscription",
      "unknown",
    ]),

    requiresRegistration: z.boolean().optional(),

    sourceMetadata: z
      .object({
        externalId: z.string().trim().min(1).max(200).optional(),
        originalLanguage: z.string().trim().min(1).max(50).optional(),
        license: z.string().trim().min(1).max(200).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export type ValidatedCareerResourceProposal = z.infer<
  typeof proposedCareerLearningResourceSchema
>;

export function validateCareerResourceProposal(
  input: unknown
) {
  return proposedCareerLearningResourceSchema.safeParse(input);
}
