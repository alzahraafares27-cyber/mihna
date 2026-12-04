
import type { MatchingEngineInput } from "./matching-engine";
import type { MatchingAssessment } from "./matching-assessment-schema";
import type { MatchingCriteria } from "./matching";

export function toMatchingEngineInput(
  assessment: MatchingAssessment,
  criteria: MatchingCriteria
): MatchingEngineInput {
  return {
    criteria,

    assessments: assessment.assessments.map((item) => ({
      category: item.category,
      requirement: item.requirement,
      priority: item.priority,
      status: item.status,
      evidence: item.evidence.map((evidence) => evidence.text),
    })),

    experienceAssessment: {
      minimumYears: assessment.experienceAssessment.minimumYears,
      preferredYears: assessment.experienceAssessment.preferredYears,
      evidence: assessment.experienceAssessment.evidence.map(
        (evidence) => evidence.text
      ),
    },
  };
}
