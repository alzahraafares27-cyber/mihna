
import { describe, expect, test } from "bun:test";

import {
  parsedCVSchema,
  type ParsedCV,
  type MatchingCriteria,
} from "./matching";

import {
  buildMatchingInput,
} from "./matching-adapter";

import {
  calculateMatch,
  type MatchingEngineInput,
  type RequirementAssessment,
} from "./matching-engine";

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
  experience: {
    minimumYears: 0,
  },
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
  overrides: Partial<RequirementAssessment> = {},
): RequirementAssessment => ({
  category: "skills",
  requirement: "React",
  priority: "required",
  status: "MATCHED",
  evidence: ["السيرة الذاتية: React"],
  ...overrides,
});

const makeEngineInput = (
  assessments: RequirementAssessment[],
  criteria: MatchingCriteria,
): MatchingEngineInput => ({
  criteria,
  assessments,
});

describe("MIHNA matching engine", () => {
  test("matches an exact skill and retains its evidence", () => {
    const cv = makeCV({
      skills: ["React"],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    const assessment = input.assessments.find(
      (item) =>
        item.category === "skills" &&
        item.requirement === "React",
    );

        expect(assessment?.status).toBe("MATCHED");
    expect(assessment?.evidence?.length).toBeGreaterThan(0);
    expect(result.percent).toBe(100);
  });

  test("normalizes Arabic letters before matching", () => {
    const cv = makeCV({
      skills: ["إدارة قواعد البيانات"],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["ادارة قواعد البيانات"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);
    const assessment = input.assessments.find(
      (item) => item.category === "skills",
    );

    expect(assessment?.status).toBe("MATCHED");
  });

  test("does not treat missing evidence as a failed requirement", () => {
    const cv = makeCV();

    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);
    const assessment = input.assessments.find(
      (item) => item.category === "skills",
    );

    expect(assessment?.status).toBe("UNKNOWN");

    const result = calculateMatch(input);

    expect(result.percent).toBeNull();
    expect(result.coveragePercent).toBe(0);
    expect(result.breakdown.skills.unknown).toContain("React");
  });

    test("does not match a skill embedded inside another word", () => {
    const cv = makeCV({
      skills: ["Preact"],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);
    const assessment = input.assessments.find(
      (item) => item.category === "skills",
    );

    expect(assessment?.status).toBe("UNKNOWN");
  });
  test("gives required requirements twice the weight of preferred ones", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React"],
        preferred: ["Node.js"],
      },
    });

    const assessments = [
      makeAssessment({
        requirement: "React",
        priority: "required",
        status: "MATCHED",
      }),
      makeAssessment({
        requirement: "Node.js",
        priority: "preferred",
        status: "NOT_MATCHED",
        evidence: [],
      }),
    ];

    const result = calculateMatch(
      makeEngineInput(assessments, criteria),
    );

    expect(result.breakdown.skills.scorePercent).toBeCloseTo(
      66.67,
      2,
    );
    expect(result.coveragePercent).toBe(100);
  });

  test("returns null when there are no evaluated requirements", () => {
    const criteria = makeCriteria();

    const result = calculateMatch(
      makeEngineInput([], criteria),
    );

    expect(result.percent).toBeNull();
    expect(result.coveragePercent).toBe(0);
  });

  test("keeps evidence only for matched requirements", () => {
    const criteria = makeCriteria({
      skills: {
        required: ["React", "Node.js", "Python"],
        preferred: [],
      },
    });

    const assessments = [
      makeAssessment({
        requirement: "React",
        status: "MATCHED",
        evidence: ["المهارات: React"],
      }),
      makeAssessment({
        requirement: "Node.js",
        status: "UNKNOWN",
        evidence: [],
      }),
      makeAssessment({
        requirement: "Python",
        status: "NOT_MATCHED",
        evidence: [],
      }),
    ];

    const result = calculateMatch(
      makeEngineInput(assessments, criteria),
    );

    expect(result.breakdown.skills.evidence).toHaveLength(1);
    expect(result.breakdown.skills.evidence[0].requirement).toBe(
      "React",
    );
  });

  test("returns UNKNOWN when experience years are missing", () => {
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const cv = makeCV();
    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(result.breakdown.experience.unknown).toHaveLength(1);
    expect(result.breakdown.experience.unknown.length).toBe(1);
  });

  test("marks experience below minimum as NOT_MATCHED", () => {
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const cv = makeCV({ experienceYears: 2 });
    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(input.experienceAssessment?.minimumYears).toBe("NOT_MATCHED");
    expect(result.breakdown.experience.notMatched.length).toBe(1);
  });

  test("matches experience equal to or above minimum", () => {
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const cv = makeCV({ experienceYears: 3 });
    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(input.experienceAssessment?.minimumYears).toBe("MATCHED");
    expect(result.breakdown.experience.matched.length).toBe(1);
  });

  test("evaluates preferred years independently", () => {
    const criteria = makeCriteria({
      experience: {
        minimumYears: 0,
        preferredYears: 5,
      },
    });

    const cv = makeCV({ experienceYears: 3 });
    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(input.experienceAssessment?.preferredYears).toBe("NOT_MATCHED");
    expect(result.breakdown.experience.notMatched.length).toBe(1);
  });

  test("collects skill evidence from CV skills, skillEvidence and project technologies", () => {
    const cv = makeCV({
      skills: ["React"],
      skillEvidence: [
        {
          skill: "Node.js",
          evidence: ["Built REST APIs using Node.js"],
        },
      ],
      projects: [
        {
          name: "Store",
          description: "Online store",
          technologies: ["PostgreSQL"],
          outcomes: [],
        },
      ],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["React", "Node.js", "PostgreSQL"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments.map((item) => item.status)).toEqual([
      "MATCHED",
      "MATCHED",
      "MATCHED",
    ]);
    expect(input.assessments.every((item) => item.evidence?.length)).toBe(true);
  });

  test("collects task evidence from experience and project details", () => {
    const cv = makeCV({
      experience: [
        {
          role: "Developer",
          details: "Designed REST APIs",
        },
      ],
      projects: [
        {
          name: "Store",
          role: "Backend Developer",
          description: "Built payment integration",
          technologies: [],
          outcomes: ["Improved API performance"],
        },
      ],
    });

    const criteria = makeCriteria({
      tasks: {
        required: [
          "Designed REST APIs",
          "Backend Developer",
          "Built payment integration",
          "Improved API performance",
        ],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments.every((item) => item.status === "MATCHED")).toBe(true);
  });

  test("collects specialization and professional title evidence", () => {
    const cv = makeCV({
      title: "Frontend Developer",
      specialization: ["Software Engineering"],
    });

    const criteria = makeCriteria({
      specializations: {
        required: ["Frontend Developer", "Software Engineering"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments.every((item) => item.status === "MATCHED")).toBe(true);
  });

  test("uses education degree as evidence, not institution name", () => {
    const cv = makeCV({
      education: [
        {
          degree: "Bachelor of Computer Science",
          institution: "Example University",
        },
      ],
    });

    const criteria = makeCriteria({
      education: {
        required: ["Bachelor of Computer Science", "Example University"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments[0].status).toBe("MATCHED");
    expect(input.assessments[1].status).toBe("UNKNOWN");
  });

  test("collects certifications and languages as evidence", () => {
    const cv = makeCV({
      certifications: ["AWS Certified Developer"],
      languages: ["English"],
    });

    const criteria = makeCriteria({
      certifications: {
        required: ["AWS Certified Developer"],
        preferred: [],
      },
      languages: {
        required: ["English"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments.map((item) => item.status)).toEqual([
      "MATCHED",
      "MATCHED",
    ]);
  });
    test("UNKNOWN requirements reduce coverage without reducing match percentage", () => {
    const cv = makeCV({
      skills: ["React"],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["React", "Node.js"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(result.percent).toBe(100);
    expect(result.coveragePercent).toBe(50);
    expect(result.breakdown.skills.unknown).toContain("Node.js");
  });

  test("evaluates minimum and preferred experience years independently", () => {
    const criteria = makeCriteria({
      experience: {
        minimumYears: 3,
        preferredYears: 5,
      },
    });

    const cv = makeCV({ experienceYears: 4 });
    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(input.experienceAssessment?.minimumYears).toBe("MATCHED");
    expect(input.experienceAssessment?.preferredYears).toBe("NOT_MATCHED");
    expect(result.breakdown.experience.matched).toHaveLength(1);
    expect(result.breakdown.experience.notMatched).toHaveLength(1);
  });

  test("does not infer experience years from experience entries", () => {
    const criteria = makeCriteria({
      experience: { minimumYears: 3 },
    });

    const cv = makeCV({
      experience: [
        {
          role: "Software Developer",
          duration: "5 years",
          details: "Developed web applications",
        },
      ],
    });

    const input = buildMatchingInput(cv, criteria);
    const result = calculateMatch(input);

    expect(input.experienceAssessment?.minimumYears).toBeUndefined();
    expect(result.breakdown.experience.unknown).toHaveLength(1);
  });

  test("normalizes English letter case and repeated spaces", () => {
    const cv = makeCV({
      skills: ["  REACT   Developer  "],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["react developer"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments[0].status).toBe("MATCHED");
  });

  test("does not match a short requirement inside a longer word", () => {
    const cv = makeCV({
      skills: ["JavaScript"],
    });

    const criteria = makeCriteria({
      skills: {
        required: ["Java"],
        preferred: [],
      },
    });

    const input = buildMatchingInput(cv, criteria);

    expect(input.assessments[0].status).toBe("UNKNOWN");
  });
});