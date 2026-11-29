
import type { MatchingCriteria } from "./matching";

export type RequirementStatus =
  | "MATCHED"
  | "NOT_MATCHED"
  | "UNKNOWN";

export type MatchingCategory =
  | "skills"
  | "tasks"
  | "specializations"
  | "education"
  | "certifications"
  | "languages";

export type RequirementAssessment = {
  category: MatchingCategory;
  requirement: string;
  priority: "required" | "preferred";
  status: RequirementStatus;
  evidence?: string[];
};

export type ExperienceAssessment = {
  minimumYears?: RequirementStatus;
  preferredYears?: RequirementStatus;
  evidence?: string[];
};

export type MatchingEngineInput = {
  criteria: MatchingCriteria;
  assessments: RequirementAssessment[];
  experienceAssessment?: ExperienceAssessment;
};

export type RequirementEvidence = {
  requirement: string;
  priority: "required" | "preferred";
  evidence: string[];
};

export type CategoryBreakdown = {
  scorePercent: number | null;
  coveragePercent: number;
  matched: string[];
  notMatched: string[];
  unknown: string[];
  evidence: RequirementEvidence[];
};

export type MatchingEngineResult = {
  percent: number | null;
  coveragePercent: number;
  breakdown: Record<
    | "skills"
    | "tasks"
    | "experience"
    | "specializations"
    | "education"
    | "certifications"
    | "languages",
    CategoryBreakdown
  >;
  reasons: string[];
};

const CATEGORY_WEIGHTS = {
  skills: 40,
  experience: 25,
  specializations: 15,
  education: 10,
  certifications: 5,
  languages: 3,
  tasks: 2,
} as const;

const PRIORITY_WEIGHTS = {
  required: 2,
  preferred: 1,
} as const;

type ScoredCategory = keyof typeof CATEGORY_WEIGHTS;

type WeightedItem = {
  category: ScoredCategory;
  requirement: string;
  priority: "required" | "preferred";
  status: RequirementStatus;
  evidence: string[];
};

function normalizeRequirement(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/\s+/g, " ");
}

function roundPercent(value: number): number {
  return Math.round(value * 100) / 100;
}

function findAssessment(
  assessments: RequirementAssessment[],
  category: MatchingCategory,
  requirement: string,
  priority: "required" | "preferred"
): RequirementAssessment | undefined {
  const normalized = normalizeRequirement(requirement);

  return assessments.find(
    (item) =>
      item.category === category &&
      item.priority === priority &&
      normalizeRequirement(item.requirement) === normalized
  );
}

export function calculateMatch(
  input: MatchingEngineInput
): MatchingEngineResult {
  const { criteria, assessments } = input;

  const items: WeightedItem[] = [];

  const requirementCategories = [
    "skills",
    "tasks",
    "specializations",
    "education",
    "certifications",
    "languages",
  ] as const;

  for (const category of requirementCategories) {
    const requirements = criteria[category];

    for (const priority of ["required", "preferred"] as const) {
      for (const requirement of requirements[priority]) {
        const assessment = findAssessment(
          assessments,
          category,
          requirement,
          priority
        );

       items.push({
  category,
  requirement,
  priority,
  status: assessment?.status ?? "UNKNOWN",
  evidence: assessment?.evidence ?? [],
});
      }
    }
  }

   if (criteria.experience.minimumYears > 0) {
    items.push({
      category: "experience",
      requirement: `الخبرة المطلوبة: ${criteria.experience.minimumYears} سنوات`,
      priority: "required",
      status:
        input.experienceAssessment?.minimumYears ?? "UNKNOWN",
      evidence: input.experienceAssessment?.evidence ?? [],
    });
  }

  if (criteria.experience.preferredYears !== undefined) {
    items.push({
      category: "experience",
      requirement: `الخبرة المفضلة: ${criteria.experience.preferredYears} سنوات`,
      priority: "preferred",
      status:
        input.experienceAssessment?.preferredYears ?? "UNKNOWN",
      evidence: input.experienceAssessment?.evidence ?? [],
    });
  }

  const categoryNames = Object.keys(
    CATEGORY_WEIGHTS
  ) as ScoredCategory[];

  const breakdown = {} as MatchingEngineResult["breakdown"];

  let totalPossibleWeight = 0;
  let totalEvaluatedWeight = 0;
  let totalEarnedWeight = 0;

  for (const category of categoryNames) {
    const evidence: RequirementEvidence[] = [];
    const categoryItems = items.filter(
      (item) => item.category === category
    );

    const totalUnits = categoryItems.reduce(
      (sum, item) => sum + PRIORITY_WEIGHTS[item.priority],
      0
    );

    const matched: string[] = [];
    const notMatched: string[] = [];
    const unknown: string[] = [];

    if (totalUnits === 0) {
      breakdown[category] = {
        scorePercent: null,
        coveragePercent: 0,
        matched,
        notMatched,
        unknown,
        evidence,
      };
      continue;
    }

    const categoryWeight = CATEGORY_WEIGHTS[category];

    let evaluatedUnits = 0;
    let earnedUnits = 0;

    for (const item of categoryItems) {
      const units = PRIORITY_WEIGHTS[item.priority];

      if (item.status === "UNKNOWN") {
        unknown.push(item.requirement);
        continue;
      }

      evaluatedUnits += units;

            if (item.status === "MATCHED") {
        earnedUnits += units;
        matched.push(item.requirement);

        if (item.evidence.length > 0) {
          evidence.push({
            requirement: item.requirement,
            priority: item.priority,
            evidence: item.evidence,
          });
        }
      } else {
        notMatched.push(item.requirement);
      }
    }

    const categoryEvaluatedWeight =
      categoryWeight * (evaluatedUnits / totalUnits);

    const categoryEarnedWeight =
      categoryWeight * (earnedUnits / totalUnits);

    totalPossibleWeight += categoryWeight;
    totalEvaluatedWeight += categoryEvaluatedWeight;
    totalEarnedWeight += categoryEarnedWeight;

        breakdown[category] = {
      scorePercent:
        evaluatedUnits > 0
          ? roundPercent((earnedUnits / evaluatedUnits) * 100)
          : null,
      coveragePercent: roundPercent(
        (evaluatedUnits / totalUnits) * 100
      ),
      matched,
      notMatched,
      unknown,
      evidence,
    };
  }

  const percent =
    totalEvaluatedWeight > 0
      ? roundPercent(
          (totalEarnedWeight / totalEvaluatedWeight) * 100
        )
      : null;

  const coveragePercent =
    totalPossibleWeight > 0
      ? roundPercent(
          (totalEvaluatedWeight / totalPossibleWeight) * 100
        )
      : 0;

  const reasons: string[] = [];

  if (percent === null) {
    reasons.push("لا توجد معلومات كافية لحساب نسبة التطابق.");
  } else {
    reasons.push(`نسبة التطابق المهنية: ${percent}%.`);
  }

  reasons.push(`اكتمال الأدلة: ${coveragePercent}%.`);

  return {
    percent,
    coveragePercent,
    breakdown,
    reasons,
  };
}
