
import { describe, expect, test } from "bun:test";

import {
  parsedCVSchema,
  type ParsedCV,
  type MatchingCriteria,
} from "./matching";

import {
  collectCVSources,
  validateEvidence,
  validateAssessmentEvidence,
  buildExperienceAssessment,
  validateRequirementCoverage,
} from "./matching-assessment";

import type { MatchingAssessment } from "./matching-assessment-schema";

const emptyRequirements = () => ({
  required: [] as string[],
  preferred: [] as string[],
});

const makeCriteria = (
  overrides: Partial<MatchingCriteria> = {},
): MatchingCriteria => ({
  skills: emptyRequirements(),
  tasks: emptyRequirements(),
  specializations: emptyRequirements(),
  experience: { minimumYears: 0 },
  education: emptyRequirements(),
  certifications: emptyRequirements(),
  languages: emptyRequirements(),
  ...overrides,
});

const makeCV = (
  overrides: Partial<ParsedCV> = {},
): ParsedCV =>
  parsedCVSchema.parse({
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
    ...overrides,
  });

const makeAssessment = (
  overrides: Partial<MatchingAssessment> = {},
): MatchingAssessment => ({
  assessments: [
    {
      category: "skills",
      requirement: "React",
      priority: "required",
      status: "MATCHED",
      evidence: [
        {
          text: "React",
          source: "skills",
        },
      ],
    },
  ],
  experienceAssessment: {
    evidence: [],
  },
  ...overrides,
});

describe("MIHNA matching assessment", () => {
  test("collects CV sources separately by their actual fields", () => {
    const cv = makeCV({
      skills: ["React"],
      projects: [
        {
          name: "Store",
          description: "Online store",
          technologies: ["PostgreSQL"],
          outcomes: [],
        },
      ],
    });

    const sources = collectCVSources(cv);

    expect(sources.skills).toContain("React");
    expect(sources.projects).toContain("PostgreSQL");
    expect(sources.skills).not.toContain("PostgreSQL");
  });

  test("accepts evidence when it belongs to the declared source", () => {
    const cv = makeCV({
      skills: ["React"],
    });

    const sources = collectCVSources(cv);

    expect(
      validateEvidence(
        [{ text: "React", source: "skills" }],
        sources,
      ),
    ).toBe(true);
  });

  test("rejects evidence attributed to the wrong source", () => {
    const cv = makeCV({
      skills: ["React"],
    });

    const sources = collectCVSources(cv);

    expect(
      validateEvidence(
        [{ text: "React", source: "projects" }],
        sources,
      ),
    ).toBe(false);
  });

  test("accepts Arabic evidence after normalization", () => {
    const cv = makeCV({
      skills: ["إدارة قواعد البيانات"],
    });

    const sources = collectCVSources(cv);

    expect(
      validateEvidence(
        [{ text: "ادارة قواعد البيانات", source: "skills" }],
        sources,
      ),
    ).toBe(true);
  });

  test("rejects MATCHED without evidence", () => {
    const cv = makeCV();

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "MATCHED",
          evidence: [],
        },
      ],
    });

    expect(() =>
      validateAssessmentEvidence(assessment, cv),
    ).toThrow();
  });

  test("rejects NOT_MATCHED without explicit evidence", () => {
    const cv = makeCV();

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "Python",
          priority: "required",
          status: "NOT_MATCHED",
          evidence: [],
        },
      ],
    });

    expect(() =>
      validateAssessmentEvidence(assessment, cv),
    ).toThrow();
  });

  test("accepts UNKNOWN without evidence", () => {
    const cv = makeCV();

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "Python",
          priority: "required",
          status: "UNKNOWN",
          evidence: [],
        },
      ],
    });

    expect(() =>
      validateAssessmentEvidence(assessment, cv),
    ).not.toThrow();
  });

  test("rejects UNKNOWN when evidence is attached", () => {
    const cv = makeCV({
      skills: ["React"],
    });

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "UNKNOWN",
          evidence: [
            {
              text: "React",
              source: "skills",
            },
          ],
        },
      ],
    });

    expect(() =>
      validateAssessmentEvidence(assessment, cv),
    ).toThrow();
  });

  test("matches minimum experience when CV years meet the minimum", () => {
    const cv = makeCV({ experienceYears: 3 });
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBe("MATCHED");
  });

  test("marks minimum experience NOT_MATCHED when years are below minimum", () => {
    const cv = makeCV({ experienceYears: 2 });
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBe("NOT_MATCHED");
  });

  test("keeps experience UNKNOWN when years are missing", () => {
    const cv = makeCV();
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBe("UNKNOWN");
  });

  test("does not infer experience years from textual job duration", () => {
    const cv = makeCV({
      experience: [
        {
          role: "Developer",
          duration: "5 years",
          details: "Developed web applications",
        },
      ],
    });

    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBe("UNKNOWN");
  });

  test("evaluates minimum and preferred years independently", () => {
    const cv = makeCV({ experienceYears: 4 });
    const criteria = makeCriteria({
      experience: {
        minimumYears: 3,
        preferredYears: 5,
      },
    });

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBe("MATCHED");
    expect(result.preferredYears).toBe("NOT_MATCHED");
  });

  test("does not add experience assessments when no experience criteria exist", () => {
    const cv = makeCV();
    const criteria = makeCriteria();

    const result = buildExperienceAssessment(cv, criteria);

    expect(result.minimumYears).toBeUndefined();
    expect(result.preferredYears).toBeUndefined();
    expect(result.evidence).toEqual([]);
  });

  test("accepts complete requirement coverage", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: ["Node.js"],
      },
    });

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "MATCHED",
          evidence: [{ text: "React", source: "skills" }],
        },
        {
          category: "skills",
          requirement: "Node.js",
          priority: "preferred",
          status: "UNKNOWN",
          evidence: [],
        },
      ],
    });

    expect(() =>
      validateRequirementCoverage(assessment, criteria),
    ).not.toThrow();
  });

  test("rejects omitted requirements", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React", "Node.js"],
        preferred: [],
      },
    });

    const assessment = makeAssessment();

    expect(() =>
      validateRequirementCoverage(assessment, criteria),
    ).toThrow();
  });

  test("rejects added requirements", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: [],
      },
    });

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "MATCHED",
          evidence: [{ text: "React", source: "skills" }],
        },
        {
          category: "skills",
          requirement: "Python",
          priority: "required",
          status: "UNKNOWN",
          evidence: [],
        },
      ],
    });

    expect(() =>
      validateRequirementCoverage(assessment, criteria),
    ).toThrow();
  });

  test("rejects duplicate requirements in AI assessment", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: [],
      },
    });

    const assessment = makeAssessment({
      assessments: [
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "MATCHED",
          evidence: [{ text: "React", source: "skills" }],
        },
        {
          category: "skills",
          requirement: "React",
          priority: "required",
          status: "MATCHED",
          evidence: [{ text: "React", source: "skills" }],
        },
      ],
    });

    expect(() =>
      validateRequirementCoverage(assessment, criteria),
    ).toThrow();
  });
});
