
import { describe, expect, test } from "bun:test";
import { toMatchingEngineInput } from "./matching-assessment-adapter";
import { calculateMatch } from "./matching-engine";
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
      preferred: [],
    },
    languages: {
      required: ["العربية"],
      preferred: [],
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
          { text: "TypeScript", source: "skills" },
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
          { text: "Frontend Developer", source: "title" },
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
        category: "languages",
        requirement: "العربية",
        priority: "required",
        status: "MATCHED",
        evidence: [
          { text: "العربية", source: "languages" },
        ],
      },
    ],
    experienceAssessment: {
      minimumYears: "MATCHED",
      preferredYears: "NOT_MATCHED",
      evidence: [],
    },
  };
}

describe("MIHNA matching assessment integration", () => {
  test("calculates a score using the adapter and matching engine", () => {
    const criteria = makeCriteria();
    const assessment = makeAssessment();

    const input = toMatchingEngineInput(assessment, criteria);
    const result = calculateMatch(input);

expect(result.percent).toBe(85.58);
expect(result.coveragePercent).toBe(75.44);
  });

  test("keeps UNKNOWN requirements outside earned and failed scores", () => {
    const result = calculateMatch(
      toMatchingEngineInput(makeAssessment(), makeCriteria())
    );

    expect(result.breakdown.skills.matched).toEqual([
      "TypeScript",
    ]);

    expect(result.breakdown.skills.unknown).toEqual([
      "React",
    ]);

    expect(result.breakdown.skills.notMatched).toEqual([]);
  });

  test("counts NOT_MATCHED as evaluated but not earned", () => {
    const result = calculateMatch(
      toMatchingEngineInput(makeAssessment(), makeCriteria())
    );

    expect(result.breakdown.tasks.notMatched).toEqual([
      "بناء واجهات",
    ]);

    expect(result.breakdown.tasks.coveragePercent).toBe(100);
    expect(result.breakdown.tasks.scorePercent).toBe(0);
  });

  test("keeps experience minimum and preferred assessments separate", () => {
    const result = calculateMatch(
      toMatchingEngineInput(makeAssessment(), makeCriteria())
    );

    expect(result.breakdown.experience.matched).toEqual([
      "الخبرة المطلوبة: 3 سنوات",
    ]);

    expect(result.breakdown.experience.notMatched).toEqual([
      "الخبرة المفضلة: 5 سنوات",
    ]);
  });

  test("does not fabricate a score when all assessments are UNKNOWN", () => {
    const criteria = makeCriteria();
    const assessment = makeAssessment();

    assessment.assessments = assessment.assessments.map((item) => ({
      ...item,
      status: "UNKNOWN",
      evidence: [],
    }));

    assessment.experienceAssessment = {
      minimumYears: "UNKNOWN",
      preferredYears: "UNKNOWN",
      evidence: [],
    };

    const result = calculateMatch(
      toMatchingEngineInput(assessment, criteria)
    );

    expect(result.percent).toBeNull();
    expect(result.coveragePercent).toBe(0);
    expect(result.reasons).toContain(
      "لا توجد معلومات كافية لحساب نسبة التطابق."
    );
  });

  test("retains evidence for matched requirements only", () => {
    const result = calculateMatch(
      toMatchingEngineInput(makeAssessment(), makeCriteria())
    );

    expect(result.breakdown.skills.evidence).toEqual([
      {
        requirement: "TypeScript",
        priority: "required",
        evidence: ["TypeScript"],
      },
    ]);

    expect(result.breakdown.tasks.evidence).toEqual([]);
  });
});
