
import { describe, expect, mock, test } from "bun:test";

import {
  parsedCVSchema,
  type ParsedCV,
  type MatchingCriteria,
} from "./matching";

import type { MatchingAssessment } from "./matching-assessment-schema";

const emptyRequirements = () => ({
  required: [] as string[],
  preferred: [] as string[],
});

const makeCriteria = (): MatchingCriteria => ({
  skills: {
    required: ["React"],
    preferred: [],
  },
  tasks: emptyRequirements(),
  specializations: emptyRequirements(),
  experience: { minimumYears: 0 },
  education: emptyRequirements(),
  certifications: emptyRequirements(),
  languages: emptyRequirements(),
});

const makeCV = (): ParsedCV =>
  parsedCVSchema.parse({
    skills: ["React"],
    experience: [],
    education: [],
    specialization: [],
    projects: [],
    skillEvidence: [],
    informationStatus: {
      skills: "FOUND",
      experience: "UNCERTAIN",
      projects: "UNCERTAIN",
      specialization: "UNCERTAIN",
      education: "UNCERTAIN",
      certifications: "UNCERTAIN",
      languages: "UNCERTAIN",
    },
  });

const makeAssessment = (
  status: "MATCHED" | "UNKNOWN"
): MatchingAssessment => ({
  assessments: [
    {
      category: "skills",
      requirement: "React",
      priority: "required",
      status,
      evidence:
        status === "MATCHED"
          ? [{ text: "React", source: "skills" }]
          : [],
    },
  ],
  experienceAssessment: {
    evidence: [],
  },
});

let aiEvaluator = async (
  _cv: ParsedCV,
  _criteria: MatchingCriteria
): Promise<MatchingAssessment> => {
  throw new Error("AI is unavailable.");
};

mock.module("./matching-assessment", () => ({
  assessMatchingWithAI: (
    cv: ParsedCV,
    criteria: MatchingCriteria
  ) => aiEvaluator(cv, criteria),
}));

const { evaluateMatching } = await import(
  "./matching-orchestrator"
);

describe("MIHNA matching orchestrator", () => {
  test("uses AI when assessment succeeds", async () => {
    aiEvaluator = async () => makeAssessment("MATCHED");

    const result = await evaluateMatching(
      makeCV(),
      makeCriteria()
    );

    expect(result.source).toBe("AI");
    expect(result.percent).toBe(100);
    expect(result.coveragePercent).toBe(100);
    expect(result.breakdown.skills.matched).toContain("React");
  });

  test("uses fallback when AI evaluation fails", async () => {
    aiEvaluator = async () => {
      throw new Error("AI service unavailable.");
    };

    const result = await evaluateMatching(
      makeCV(),
      makeCriteria()
    );

    expect(result.source).toBe("FALLBACK");
    expect(result.percent).toBe(100);
    expect(result.breakdown.skills.matched).toContain("React");
  });

  test("does not use fallback merely because AI returns UNKNOWN", async () => {
    aiEvaluator = async () => makeAssessment("UNKNOWN");

    const result = await evaluateMatching(
      makeCV(),
      makeCriteria()
    );

    expect(result.source).toBe("AI");
    expect(result.percent).toBeNull();
    expect(result.coveragePercent).toBe(0);
    expect(result.breakdown.skills.unknown).toContain("React");
  });

  test("does not fabricate a score when fallback has no evidence", async () => {
    aiEvaluator = async () => {
      throw new Error("AI service unavailable.");
    };

    const cv = parsedCVSchema.parse({
      skills: [],
      experience: [],
      education: [],
      specialization: [],
      projects: [],
      skillEvidence: [],
      informationStatus: {
        skills: "UNCERTAIN",
        experience: "UNCERTAIN",
        projects: "UNCERTAIN",
        specialization: "UNCERTAIN",
        education: "UNCERTAIN",
        certifications: "UNCERTAIN",
        languages: "UNCERTAIN",
      },
    });

    const result = await evaluateMatching(
      cv,
      makeCriteria()
    );

    expect(result.source).toBe("FALLBACK");
    expect(result.percent).toBeNull();
    expect(result.coveragePercent).toBe(0);
    expect(result.breakdown.skills.unknown).toContain("React");
  });

  test("rejects invalid input before calling AI", async () => {
    aiEvaluator = async () => makeAssessment("MATCHED");

    await expect(
      evaluateMatching(
        null as unknown as ParsedCV,
        makeCriteria()
      )
    ).rejects.toThrow("Invalid CV or matching criteria input.");
  });
});
