
import { describe, expect, test } from "bun:test";
import { parseCv } from "../src/lib/ai/cv-parser";

const originalFetch = globalThis.fetch;

function mockFetch(
  response: () => Response
) {
  globalThis.fetch = (async () => response()) as unknown as typeof fetch;
}

describe("CV Parser Orchestrator", () => {
  test("uses AI when Cloudflare returns valid analysis", async () => {
    mockFetch(() =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  title: "Backend Developer",
                  skills: ["Python", "FastAPI"],
                  experience: [],
                  education: [],
                  languages: [],
                  certifications: [],
                  specialization: [],
                  projects: [],
                  skillEvidence: [],
                  informationStatus: {
                    skills: "FOUND",
                    experience: "NOT_STATED",
                    projects: "NOT_STATED",
                    specialization: "FOUND",
                    education: "NOT_STATED",
                    certifications: "NOT_STATED",
                    languages: "NOT_STATED",
                  },
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    try {
      const result = await parseCv(`
        Backend Developer with experience in software development.
        Skilled in Python and FastAPI.
      `);

      expect(result.source).toBe("AI");
      expect(result.parsed.skills).toContain("Python");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test("uses fallback when Cloudflare request fails", async () => {
    mockFetch(() =>
      new Response(
        JSON.stringify({
          errors: [{ message: "Simulated AI failure" }],
        }),
        { status: 500 }
      )
    );

    try {
      const result = await parseCv(`
        Back-End Developer
        Python, FastAPI, PostgreSQL
        5 years of experience in software development.
      `);

      expect(result.source).toBe("FALLBACK");
      expect(result.parsed.skills).toContain("Python");
      expect(result.parsed.experienceYears).toBe(5);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test("throws when both AI and fallback cannot parse the input", async () => {
    mockFetch(() =>
      new Response("Simulated AI failure", { status: 500 })
    );

    try {
      await expect(
        parseCv("Short text")
      ).rejects.toThrow();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
