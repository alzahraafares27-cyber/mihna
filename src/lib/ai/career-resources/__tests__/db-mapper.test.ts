
import { describe, expect, test } from "bun:test";

import { CAREER_RESOURCES } from "../catalog";
import { getStaticResourceIdentity } from "../identity";
import { mapDatabaseResource } from "../db-mapper";

import type {
  ResourceVerificationEvidence,
  ResourceVerificationReport,
} from "../types";

const now = new Date("2026-12-02T00:00:00.000Z");

function createValidReport(): ResourceVerificationReport {
  const requiredStages = [
    "identity",
    "provider",
    "content",
    "relevance",
  ] as const;

  const stages: ResourceVerificationEvidence[] =
    requiredStages.map((stage) => ({
      stage,
      status: "PASSED",
      checkedAt: "2026-12-02T00:00:30.000Z",
      summary: `تم اجتياز مرحلة ${stage}`,
      evidence: [
        {
          description: `دليل تحقق اختباري لمرحلة ${stage}`,
          sourceName: "Test fixture",
          observedAt: "2026-12-02T00:00:30.000Z",
        },
      ],
    }));

  return {
    version: 1,
    decision: "VERIFIED",
    startedAt: "2026-12-02T00:00:00.000Z",
    completedAt: "2026-12-02T00:01:00.000Z",
    stages,
    reasons: [],
  };
}

function createValidDatabaseResource() {
  const resource = CAREER_RESOURCES[0];

  if (!resource) {
    throw new Error("The static catalog is empty");
  }

  const identity = getStaticResourceIdentity(resource);

  if (!identity) {
    throw new Error("The test resource has no valid identity");
  }

  return {
    id: "test-resource-001",
    identityKey: identity.identityKey,

    title: resource.title,
    description: resource.description,
    canonicalUrl: resource.canonicalUrl ?? null,
    provider: resource.provider,

    type: resource.type,
    languages: resource.languages,
    languageRequirements: resource.languageRequirements ?? null,
    levels: resource.levels,
    categories: resource.categories,
    skills: resource.skills,

    access: resource.access,
    requiresRegistration: resource.requiresRegistration ?? null,
    trustLevel: resource.trustLevel,

    status: "VERIFIED",
    verificationStatus: "verified",

    lastCheckedAt: now,
    checkedBy: "test",
    verificationNotes: null,
    verificationEvidence: createValidReport(),

    source: "CATALOG",
    sourceMetadata: resource.sourceMetadata ?? null,

    createdAt: now,
    updatedAt: now,
  };
}

describe("mapDatabaseResource - verification report", () => {
  test("accepts a resource with all required verification stages", () => {
    const result = mapDatabaseResource(
      createValidDatabaseResource()
    );

    expect(result.success).toBe(true);
  });

  test("rejects a report with a missing required stage", () => {
    const resource = createValidDatabaseResource();

    resource.verificationEvidence.stages =
      resource.verificationEvidence.stages.filter(
        (stage) => stage.stage !== "relevance"
      );

    const result = mapDatabaseResource(resource);

    expect(result.success).toBe(false);
  });

  test("rejects duplicate verification stages", () => {
    const resource = createValidDatabaseResource();

    const identityStage =
      resource.verificationEvidence.stages.find(
        (stage) => stage.stage === "identity"
      );

    if (!identityStage) {
      throw new Error("Identity stage is missing from test fixture");
    }

    resource.verificationEvidence.stages.push({
      ...identityStage,
    });

    const result = mapDatabaseResource(resource);

    expect(result.success).toBe(false);
  });

  test("rejects a failed required verification stage", () => {
    const resource = createValidDatabaseResource();

    const identityStage =
      resource.verificationEvidence.stages.find(
        (stage) => stage.stage === "identity"
      );

    if (!identityStage) {
      throw new Error("Identity stage is missing from test fixture");
    }

    identityStage.status = "FAILED";

    const result = mapDatabaseResource(resource);

    expect(result.success).toBe(false);
  });

  test("rejects a report whose decision is not VERIFIED", () => {
    const resource = createValidDatabaseResource();

    resource.verificationEvidence.decision = "RETRY_PENDING";

    const result = mapDatabaseResource(resource);

    expect(result.success).toBe(false);
  });

  test("allows an inconclusive optional link stage", () => {
    const resource = createValidDatabaseResource();

    resource.verificationEvidence.stages.push({
      stage: "link",
      status: "INCONCLUSIVE",
      checkedAt: "2026-12-02T00:00:30.000Z",
      summary: "تعذر فحص الرابط مؤقتًا",
      evidence: [],
    });

    const result = mapDatabaseResource(resource);

    expect(result.success).toBe(true);
  });
});
