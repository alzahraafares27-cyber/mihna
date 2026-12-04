
import {
  parsedCVSchema,
  matchingCriteriaSchema,
  type ParsedCV,
  type MatchingCriteria,
} from "./matching";

import {
  calculateMatch,
  type MatchingEngineResult,
  type MatchingEngineInput,
} from "./matching-engine";

import { assessMatchingWithAI } from "./matching-assessment";
import { toMatchingEngineInput } from "./matching-assessment-adapter";
import { buildMatchingInput } from "./matching-adapter";

export type MatchingSource = "AI" | "FALLBACK";

export type MatchingOrchestratorResult =
  MatchingEngineResult & {
    source: MatchingSource;
  };

export async function evaluateMatching(
  cvInput: ParsedCV,
  criteriaInput: MatchingCriteria
): Promise<MatchingOrchestratorResult> {
  const cvValidation = parsedCVSchema.safeParse(cvInput);
  const criteriaValidation =
    matchingCriteriaSchema.safeParse(criteriaInput);

  if (!cvValidation.success || !criteriaValidation.success) {
    throw new Error("Invalid CV or matching criteria input.");
  }

  const cv = cvValidation.data;
  const criteria = criteriaValidation.data;

  let engineInput: MatchingEngineInput;
  let source: MatchingSource;

  try {
    const assessment = await assessMatchingWithAI(
      cv,
      criteria
    );

    engineInput = toMatchingEngineInput(
      assessment,
      criteria
    );

    source = "AI";
  } catch {
    engineInput = buildMatchingInput(cv, criteria);
    source = "FALLBACK";
  }

  const match = calculateMatch(engineInput);

  return {
    ...match,
    source,
  };
}
