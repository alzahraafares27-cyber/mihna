
import { describe, expect, test } from "bun:test";
import { verifyCareerResource } from "../resource-verifier";

describe("verifyCareerResource", () => {
  test("rejects an invalid proposal structure", async () => {
    const result = await verifyCareerResource({
      proposal: {},
    });

    expect(result.decision).toBe("REJECTED");

    if (result.decision === "REJECTED") {
      expect(result.report.decision).toBe("REJECTED");
      expect(result.issues.length).toBeGreaterThan(0);
    }
  });

  test("keeps incomplete provider information pending", async () => {
    const result = await verifyCareerResource({
      proposal: {
        title: {
          ar: "تعلم React",
          en: "Learn React",
        },
        description: {
          ar: "دليل لتعلم تطوير واجهات React",
          en: "A guide to learning React development",
        },
        provider: {
          name: "React",
        },
        type: "documentation",
        languages: ["en"],
        levels: ["beginner"],
        categories: ["frontend"],
        skills: [
          {
            name: "React",
            relevance: "primary",
          },
        ],
        access: "free",
      },
    });

    expect(result.decision).toBe("PENDING");
    expect(result.report.completedAt).toBeNull();
  });

  test("rejects a resource URL belonging to a different provider", async () => {
    const result = await verifyCareerResource({
      proposal: {
        title: {
          ar: "تعلم React",
          en: "Learn React",
        },
        description: {
          ar: "دليل لتعلم React",
          en: "A guide to learning React",
        },
        canonicalUrl: "https://www.typescriptlang.org/docs/",
        provider: {
          name: "React",
          website: "https://react.dev",
        },
        type: "documentation",
        languages: ["en"],
        levels: ["beginner"],
        categories: ["frontend"],
        skills: [
          {
            name: "React",
            relevance: "primary",
          },
        ],
        access: "free",
      },
    });

    expect(result.decision).toBe("REJECTED");

    if (result.decision === "REJECTED") {
      expect(
        result.report.stages.some(
          (stage) =>
            stage.stage === "provider" &&
            stage.status === "FAILED",
        ),
      ).toBe(true);
    }
  });
});
