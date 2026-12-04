
import { z } from "zod";

const boundedString = (max: number) =>
  z.string().trim().min(1).max(max);

export const assessmentStatusSchema = z.enum([
  "MATCHED",
  "NOT_MATCHED",
  "UNKNOWN",
]);

export const assessmentCategorySchema = z.enum([
  "skills",
  "tasks",
  "specializations",
  "education",
  "certifications",
  "languages",
]);

export const evidenceSchema = z.object({
  text: boundedString(500),
  source: z.enum([
    "skills",
    "skillEvidence",
    "experience",
    "education",
    "certifications",
    "languages",
    "specialization",
    "projects",
    "title",
    "summary",
  ]),
}).strict();

export const requirementAssessmentSchema = z.object({
  category: assessmentCategorySchema,
  requirement: boundedString(150),
  priority: z.enum(["required", "preferred"]),
  status: assessmentStatusSchema,
  evidence: z.array(evidenceSchema).max(5).default([]),
}).strict();

export const experienceAssessmentSchema = z.object({
  minimumYears: assessmentStatusSchema.optional(),
  preferredYears: assessmentStatusSchema.optional(),
  evidence: z.array(evidenceSchema).max(5).default([]),
}).strict();

export const matchingAssessmentSchema = z.object({
  assessments: z.array(requirementAssessmentSchema).max(300),
  experienceAssessment: experienceAssessmentSchema,
}).strict();

export type AssessmentEvidence = z.infer<
  typeof evidenceSchema
>;

export type AIRequirementAssessment = z.infer<
  typeof requirementAssessmentSchema
>;

export type AIExperienceAssessment = z.infer<
  typeof experienceAssessmentSchema
>;

export type MatchingAssessment = z.infer<
  typeof matchingAssessmentSchema
>;
