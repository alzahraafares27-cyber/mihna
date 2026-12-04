
import { describe, expect, test } from "bun:test";
import { parseCvWithFallback } from "../src/lib/ai/cv-fallback";

describe("CV Fallback Parser", () => {
  test("extracts English CV information", () => {
    const result = parseCvWithFallback(`
      Back-End Developer
      Email: developer@example.com
      Python, FastAPI, PostgreSQL
      5 years of experience in software development.
    `);

    expect(result.title).toBe("Back-End Developer");
    expect(result.email).toBe("developer@example.com");
    expect(result.skills).toContain("Python");
    expect(result.skills).toContain("FastAPI");
    expect(result.skills).toContain("PostgreSQL");
    expect(result.experienceYears).toBe(5);
  });

  test("extracts Arabic CV information and Arabic digits", () => {
    const result = parseCvWithFallback(`
      مطور برمجيات
      أمتلك خبرة ٥ سنوات في تطوير البرمجيات.
      أستخدم Python و Django في المشاريع التقنية.
    `);

    expect(result.title).toBe("مطور برمجيات");
    expect(result.experienceYears).toBe(5);
    expect(result.skills).toContain("Python");
    expect(result.skills).toContain("Django");
  });

  test("distinguishes JavaScript from Java", () => {
    const result = parseCvWithFallback(`
      Frontend Developer
      Experienced in JavaScript development and web applications.
    `);

    expect(result.skills).toContain("JavaScript");
    expect(result.skills).not.toContain("Java");
  });

  test("does not invent missing information", () => {
    const result = parseCvWithFallback(`
      This candidate has a professional background in technology.
      Additional details are not available in this document.
    `);

    expect(result.skills).toEqual([]);
    expect(result.experienceYears).toBeUndefined();
    expect(result.informationStatus.skills).toBe("UNCERTAIN");
    expect(result.informationStatus.experience).toBe("UNCERTAIN");
  });

  test("rejects text that is too short", () => {
    expect(() => parseCvWithFallback("Short text")).toThrow();
  });
});
