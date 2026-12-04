import { describe, expect, test } from "bun:test";

import { generateFallbackCareerPlan } from "./career-fallback";
import type { ParsedCV } from "@/lib/ai/matching";

function createCV(overrides: Partial<ParsedCV> = {}): ParsedCV {
  return {
    skills: ["Node.js"],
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
    languages: ["English"],
    ...overrides,
  };
}

describe("Career fallback engine", () => {
  test("recommends verified Node.js resource for a matching English CV", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV(),
      "Backend Developer",
    );

    expect(plan.source).toBe("FALLBACK");

    expect(
      plan.milestones.some((milestone) =>
        milestone.resources.some(
          (resource) => resource.title === "تعلم Node.js",
        ),
      ),
    ).toBe(true);
  });

  test("does not infer skill gaps from missing evidence", async () => {
    const plan = await generateFallbackCareerPlan(createCV());

    expect(plan.gaps).toEqual([]);
  });

  test("does not invent resources for unmatched skills", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV({
        skills: ["Unlisted Experimental Skill"],
      }),
    );

    expect(plan.milestones).toEqual([]);
    expect(plan.recommendedProjects).toEqual([]);
    expect(plan.gaps).toEqual([]);
    expect(plan.source).toBe("FALLBACK");
  });

  test("does not recommend English resources when CV language is unsupported", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV({
        languages: ["العربية"],
      }),
    );

    expect(plan.milestones).toEqual([]);
    expect(plan.recommendedProjects).toEqual([]);
  });
});