
import type {
  ParsedCV,
  MatchingCriteria,
} from "./matching";

import type {
  MatchingEngineInput,
  MatchingCategory,
  RequirementAssessment,
  ExperienceAssessment,
} from "./matching-engine";

type EvidenceSource = {
  text: string;
  source: string;
};

function normalize(value: string): string {
  return value
    .toLocaleLowerCase()
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^\p{L}\p{N}+#.]/gu, " ")
    .replace(/\s+/g, " ");
}

function isDirectMatch(
  requirement: string,
  evidence: string
): boolean {
  const normalizedRequirement = normalize(requirement);
  const normalizedEvidence = normalize(evidence);

  if (!normalizedRequirement || !normalizedEvidence) {
    return false;
  }

  const paddedRequirement = ` ${normalizedRequirement} `;
  const paddedEvidence = ` ${normalizedEvidence} `;

  return paddedEvidence.includes(paddedRequirement);
}

function collectEvidence(cv: ParsedCV): {
  skills: EvidenceSource[];
  tasks: EvidenceSource[];
  specializations: EvidenceSource[];
  education: EvidenceSource[];
  certifications: EvidenceSource[];
  languages: EvidenceSource[];
} {
  const skills: EvidenceSource[] = [
    ...cv.skills.map((item) => ({
      text: item,
      source: "مهارة مذكورة في السيرة",
    })),
    ...cv.skillEvidence.flatMap((item) =>
      item.evidence.map((evidence) => ({
        text: evidence,
        source: `دليل على مهارة ${item.skill}`,
      }))
    ),
    ...cv.projects.flatMap((project) =>
      project.technologies.map((technology) => ({
        text: technology,
        source: `تقنية مستخدمة في مشروع ${project.name}`,
      }))
    ),
  ];

  const tasks: EvidenceSource[] = [
    ...cv.experience.flatMap((item) =>
      item.details
        ? [{
            text: item.details,
            source: `تفاصيل الخبرة: ${item.role}`,
          }]
        : []
    ),
    ...cv.projects.flatMap((project) => [
      ...(project.role
        ? [{
            text: project.role,
            source: `الدور في مشروع ${project.name}`,
          }]
        : []),
      ...(project.description
        ? [{
            text: project.description,
            source: `وصف مشروع ${project.name}`,
          }]
        : []),
      ...project.outcomes.map((outcome) => ({
        text: outcome,
        source: `نتيجة مشروع ${project.name}`,
      })),
    ]),
  ];

  const specializations: EvidenceSource[] = [
    ...cv.specialization.map((item) => ({
      text: item,
      source: "التخصص المذكور في السيرة",
    })),
    ...(cv.title
      ? [{
          text: cv.title,
          source: "المسمى المهني",
        }]
      : []),
  ];

  const education: EvidenceSource[] = cv.education.map(
    (item) => ({
      text: item.degree,
      source: `المؤهل التعليمي في ${item.institution ?? "السيرة الذاتية"}`,
    })
  );

  const certifications: EvidenceSource[] =
    (cv.certifications ?? []).map((item) => ({
      text: item,
      source: "شهادة مذكورة في السيرة",
    }));

  const languages: EvidenceSource[] =
    (cv.languages ?? []).map((item) => ({
      text: item,
      source: "لغة مذكورة في السيرة",
    }));

  return {
    skills,
    tasks,
    specializations,
    education,
    certifications,
    languages,
  };
}

function assessRequirement(
  category: MatchingCategory,
  requirement: string,
  priority: "required" | "preferred",
  evidence: EvidenceSource[]
): RequirementAssessment {
  const matches = evidence.filter((item) =>
    isDirectMatch(requirement, item.text)
  );

  if (matches.length > 0) {
    return {
      category,
      requirement,
      priority,
      status: "MATCHED",
      evidence: matches.map(
        (item) => `${item.source}: ${item.text}`
      ),
    };
  }

  return {
    category,
    requirement,
    priority,
    status: "UNKNOWN",
    evidence: [],
  };
}


export function buildMatchingInput(
  cv: ParsedCV,
  criteria: MatchingCriteria
): MatchingEngineInput {
  const evidence = collectEvidence(cv);

  const assessments: RequirementAssessment[] = [];

  const categoryConfig = [
    {
      category: "skills",
      evidence: evidence.skills,
    },
    {
      category: "tasks",
      evidence: evidence.tasks,
    },
    {
      category: "specializations",
      evidence: evidence.specializations,
    },
    {
      category: "education",
      evidence: evidence.education,
    },
    {
      category: "certifications",
      evidence: evidence.certifications,
    },
    {
      category: "languages",
      evidence: evidence.languages,
    },
  ] as const;

  for (const config of categoryConfig) {
    const category = config.category as MatchingCategory;
    const requirements = criteria[category];

    for (const priority of ["required", "preferred"] as const) {
      for (const requirement of requirements[priority]) {
        assessments.push(
          assessRequirement(
            category,
            requirement,
            priority,
            config.evidence
          )
        );
      }
    }
  }

  const experienceAssessment: ExperienceAssessment = {};
  const cvYears = cv.experienceYears;

  if (cvYears !== undefined) {
    experienceAssessment.evidence = [
      `الخبرة المذكورة في السيرة: ${cvYears} سنة`,
    ];

    if (criteria.experience.minimumYears > 0) {
      experienceAssessment.minimumYears =
        cvYears >= criteria.experience.minimumYears
          ? "MATCHED"
          : "NOT_MATCHED";
    }

    if (criteria.experience.preferredYears !== undefined) {
      experienceAssessment.preferredYears =
        cvYears >= criteria.experience.preferredYears
          ? "MATCHED"
          : "NOT_MATCHED";
    }
  }

  return {
    criteria,
    assessments,
    experienceAssessment,
  };
}

