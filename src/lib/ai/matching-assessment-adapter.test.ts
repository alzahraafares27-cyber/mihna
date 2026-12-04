
import { describe, expect, test } from "bun:test";
import { toMatchingEngineInput } from "./matching-assessment-adapter";
import type { MatchingAssessment } from "./matching-assessment-schema";
import type { MatchingCriteria } from "./matching";

function makeCriteria(): MatchingCriteria {
  return {
    skills: {
      required: ["TypeScript"],
      preferred: ["React"],
    },
    tasks: {
      required: ["بناء واجهات"],
      preferred: [],
    },
    experience: {
      minimumYears: 3,
      preferredYears: 5,
    },
    specializations: {
      required: ["Frontend"],
      preferred: [],
    },
    education: {
      required: ["بكالوريوس علوم حاسوب"],
      preferred: [],
    },
    certifications: {
      required: [],
      preferred: ["AWS Certificate"],
    },
    languages: {
      required: ["العربية"],
      preferred: ["الإنجليزية"],
    },
  };
}

function makeAssessment(): MatchingAssessment {
  return {
    assessments: [
      {
        category: "skills",
        requirement: "TypeScript",
        priority: "required",
        status: "MATCHED",
        evidence: [
          {
            text: "TypeScript",
            source: "skills",
          },
        ],
      },
      {
        category: "skills",
        requirement: "React",
        priority: "preferred",
        status: "UNKNOWN",
        evidence: [],
      },
      {
        category: "tasks",
        requirement: "بناء واجهات",
        priority: "required",
        status: "NOT_MATCHED",
        evidence: [
          {
            text: "لم أعمل في بناء واجهات",
            source: "experience",
          },
        ],
      },
      {
        category: "specializations",
        requirement: "Frontend",
        priority: "required",
        status: "MATCHED",
        evidence: [
          {
            text: "Frontend Developer",
            source: "title",
          },
        ],
      },
      {
        category: "education",
        requirement: "بكالوريوس علوم حاسوب",
        priority: "required",
        status: "UNKNOWN",
        evidence: [],
      },
      {
        category: "certifications",
        requirement: "AWS Certificate",
        priority: "preferred",
        status: "UNKNOWN",
        evidence: [],
      },
      {
        category: "languages",
        requirement: "العربية",
        priority: "required",
        status: "MATCHED",
        evidence: [
          {
            text: "العربية",
            source: "languages",
          },
        ],
      },
      {
        category: "languages",
        requirement: "الإنجليزية",
        priority: "preferred",
        status: "UNKNOWN",
        evidence: [],
      },
    ],
    experienceAssessment: {
      minimumYears: "MATCHED",
      preferredYears: "NOT_MATCHED",
      evidence: [],
    },
  };
}

describe("MIHNA matching assessment adapter", () => {
  test("preserves every requirement and its category", () => {
    const criteria = makeCriteria();
    const assessment = makeAssessment();

    const result = toMatchingEngineInput(assessment, criteria);

    expect(result.assessments).toHaveLength(
      assessment.assessments.length
    );

    expect(
      result.assessments.map((item) => ({
        category: item.category,
        requirement: item.requirement,
        priority: item.priority,
      }))
    ).toEqual(
      assessment.assessments.map((item) => ({
        category: item.category,
        requirement: item.requirement,
        priority: item.priority,
      }))
    );
  });

  test("preserves MATCHED, NOT_MATCHED and UNKNOWN statuses", () => {
    const result = toMatchingEngineInput(
      makeAssessment(),
      makeCriteria()
    );

    expect(result.assessments.map((item) => item.status)).toEqual([
      "MATCHED",
      "UNKNOWN",
      "NOT_MATCHED",
      "MATCHED",
      "UNKNOWN",
      "UNKNOWN",
      "MATCHED",
      "UNKNOWN",
    ]);
  });

  test("converts evidence objects to their original text", () => {
    const result = toMatchingEngineInput(
      makeAssessment(),
      makeCriteria()
    );

    expect(result.assessments[0]?.evidence).toEqual([
      "TypeScript",
    ]);

    expect(result.assessments[2]?.evidence).toEqual([
      "لم أعمل في بناء واجهات",
    ]);
  });

  test("preserves experience assessment without recalculating it", () => {
    const assessment = makeAssessment();

    const result = toMatchingEngineInput(
      assessment,
      makeCriteria()
    );

    expect(result.experienceAssessment).toEqual({
      minimumYears: "MATCHED",
      preferredYears: "NOT_MATCHED",
      evidence: [],
    });
  });

  test("preserves the original matching criteria", () => {
    const criteria = makeCriteria();

    const result = toMatchingEngineInput(
      makeAssessment(),
      criteria
    );

    expect(result.criteria).toBe(criteria);
    expect(result.criteria).toEqual(criteria);
  });

  test("does not mutate the original assessment", () => {
    const assessment = makeAssessment();
    const original = structuredClone(assessment);

    toMatchingEngineInput(assessment, makeCriteria());

    expect(assessment).toEqual(original);
  });

  test("keeps evidence empty for UNKNOWN assessments", () => {
    const result = toMatchingEngineInput(
      makeAssessment(),
      makeCriteria()
    );

    const unknownItems = result.assessments.filter(
      (item) => item.status === "UNKNOWN"
    );

    expect(unknownItems.length).toBeGreaterThan(0);

    for (const item of unknownItems) {
      expect(item.evidence).toEqual([]);
    }
  });
});
