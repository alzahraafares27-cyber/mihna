
import {
  parseCvWithAI,
  parsedCVSchema,
  type ParsedCV,
} from "./matching";

import { parseCvWithFallback } from "./cv-fallback";

export type CVAnalysisSource = "AI" | "FALLBACK";

export interface CVParseResult {
  parsed: ParsedCV;
  source: CVAnalysisSource;
}

export async function parseCv(cvText: string): Promise<CVParseResult> {
  try {
    const aiResult = await parseCvWithAI(cvText);

    const validation = parsedCVSchema.safeParse(aiResult);

    if (!validation.success) {
      throw new Error("AI returned an invalid CV analysis result");
    }

    return {
      parsed: validation.data,
      source: "AI",
    };
  } catch (aiError) {
    console.error("[cv-parser] AI analysis failed; using fallback:", aiError);

    const fallbackResult = parseCvWithFallback(cvText);

    return {
      parsed: fallbackResult,
      source: "FALLBACK",
    };
  }
}
