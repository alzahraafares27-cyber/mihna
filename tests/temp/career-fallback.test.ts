
import { describe, expect, test } from "bun:test";
import { generateFallbackCareerPlan } from "../../src/lib/ai/career-resources/career-fallback";
import type { ParsedCV } from "../../src/lib/ai/matching";
import { CAREER_RESOURCES } from "../../src/lib/ai/career-resources/catalog";

const createCV = (overrides: Partial<ParsedCV> = {}): ParsedCV => ({
  skills: ["React"],
  experience: [],
  education: [],
  languages: ["English"],
  specialization: ["Frontend Development"],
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

describe("Career fallback engine", () => {
  test("recommends verified React resource for a matching English CV", async () => {
    const plan = await generateFallbackCareerPlan(createCV());

    expect(plan.source).toBe("FALLBACK");
    expect(
      plan.milestones.some((milestone) =>
        milestone.resources.some((resource) =>
          resource.title.includes("React"),
        ),
      ),
    ).toBe(true);
  });

  test("does not infer skill gaps from missing evidence", async () => {
    const plan = await generateFallbackCareerPlan(createCV());

    expect(plan.gaps).toEqual([]);
  });

  test("does not invent resources for an unmatched skill", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV({ skills: ["UnlistedExperimentalSkill"] }),
    );

    expect(plan.milestones).toEqual([]);
    expect(plan.recommendedProjects).toEqual([]);
    expect(plan.gaps).toEqual([]);
  });

  test("does not recommend English resources when CV language is unsupported", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV({ languages: ["العربية"] }),
    );

    expect(plan.milestones).toEqual([]);
  });

  test("does not treat similar skill names as exact matches", async () => {
    const plan = await generateFallbackCareerPlan(
      createCV({ skills: ["ReactJS"] }),
    );

    expect(plan.milestones).toEqual([]);
    expect(plan.recommendedProjects).toEqual([]);
  });

  test("recommends resources that exist in the verified catalog", async () => {
    const plan = await generateFallbackCareerPlan(createCV());

    const verifiedCatalogIds = new Set(
      CAREER_RESOURCES
        .filter((resource) => resource.verification.status === "verified")
        .map((resource) => resource.id),
    );

    const recommendedResources = plan.milestones.flatMap(
      (milestone) => milestone.resources,
    );

    expect(recommendedResources.length).toBeGreaterThan(0);

    for (const recommended of recommendedResources) {
      const existsInVerifiedCatalog = CAREER_RESOURCES.some(
        (resource) => {
          const arabicTitle = resource.title.ar ?? "";
          const englishTitle = resource.title.en ?? "";

          return (
            verifiedCatalogIds.has(resource.id) &&
            (arabicTitle === recommended.title ||
              englishTitle === recommended.title ||
              recommended.title.includes(arabicTitle) ||
              recommended.title.includes(englishTitle))
          );
        },
      );

      expect(existsInVerifiedCatalog).toBe(true);
    }
  });
});
