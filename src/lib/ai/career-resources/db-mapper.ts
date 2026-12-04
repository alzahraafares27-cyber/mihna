
import type {
  CareerLearningResource,
  LocalizedText,
  ResourceProvider,
  ResourceSource,
  ResourceTrustLevel,
  ResourceType,
  ResourceLanguage,
  ResourceLanguageRequirements,
  ResourceLevel,
  ResourceAccess,
  TechCategory,
  ResourceSkill,
  ResourceVerificationStatus,
  ResourceVerificationReport,
 ResourceVerificationStage,
 ResourceVerificationStageStatus,
} from "./types";
import { createResourceIdentity } from "./identity";
import { validateResource } from "./validation";

export type DatabaseResourceMappingResult =
  | {
      success: true;
      identityKey: string;
      source: ResourceSource;
      resource: CareerLearningResource;
    }
  | {
      success: false;
      identityKey?: string;
      issues: string[];
    };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDate(value: unknown): value is Date {
  return (
    value instanceof Date &&
    !Number.isNaN(value.getTime())
  );
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function isOneOf<T extends readonly string[]>(
  value: unknown,
  allowed: T
): value is T[number] {
  return (
    typeof value === "string" &&
    allowed.includes(value)
  );
}

const VALID_RESOURCE_SOURCES = [
  "AI",
  "CATALOG",
] as const;

const VALID_TRUST_LEVELS = [
  "official",
  "academic",
  "established_provider",
  "community",
  "unverified",
] as const;

const VALID_RESOURCE_TYPES = [
  "platform",
  "course",
  "documentation",
  "book",
  "article",
  "tutorial",
  "project",
  "roadmap",
  "practice",
  "certification",
  "video",
] as const;

const VALID_LANGUAGES = [
  "ar",
  "en",
  "bilingual",
  "multilingual",
] as const;

const VALID_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
  "all",
] as const;

const VALID_ACCESS = [
  "free",
  "freemium",
  "paid",
  "subscription",
  "unknown",
] as const;

const VALID_LANGUAGE_PROFICIENCIES = [
  "beginner",
  "intermediate",
  "advanced",
  "unknown",
] as const;

function parseLocalizedText(
  value: unknown,
  field: string,
  issues: string[]
): LocalizedText | null {
  if (!isRecord(value)) {
    issues.push(`${field}: expected an object`);
    return null;
  }

  const result: LocalizedText = {};

  for (const language of ["ar", "en"] as const) {
    const text = value[language];

    if (text !== undefined) {
      if (typeof text !== "string") {
        issues.push(`${field}.${language}: expected a string`);
      } else {
        result[language] = text;
      }
    }
  }

  return result;
}

function parseProvider(
  value: unknown,
  issues: string[]
): ResourceProvider | null {
  if (!isRecord(value)) {
    issues.push("provider: expected an object");
    return null;
  }

  const { id, name, website, trustLevel } = value;

  if (!isNonEmptyString(id)) {
    issues.push("provider.id: invalid value");
  }

  if (!isNonEmptyString(name)) {
    issues.push("provider.name: invalid value");
  }

  if (
    website !== undefined &&
    website !== null &&
    typeof website !== "string"
  ) {
    issues.push("provider.website: invalid value");
  }

  if (!isOneOf(trustLevel, VALID_TRUST_LEVELS)) {
    issues.push("provider.trustLevel: invalid value");
  }

  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(name) ||
    !isOneOf(trustLevel, VALID_TRUST_LEVELS) ||
    (
      website !== undefined &&
      website !== null &&
      typeof website !== "string"
    )
  ) {
    return null;
  }

  return {
    id,
    name,
    ...(website !== undefined && website !== null
      ? { website }
      : {}),
    trustLevel: trustLevel as ResourceTrustLevel,
  };
}

function parseLanguageRequirements(
  value: unknown,
  issues: string[]
): ResourceLanguageRequirements | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    issues.push("languageRequirements: expected an object");
    return undefined;
  }

  const result: ResourceLanguageRequirements = {};

  for (const language of ["ar", "en"] as const) {
    const proficiency = value[language];

    if (proficiency === undefined) {
      continue;
    }

    if (!isOneOf(proficiency, VALID_LANGUAGE_PROFICIENCIES)) {
      issues.push(
        `languageRequirements.${language}: invalid value`
      );
      continue;
    }

    result[language] = proficiency;
  }

  for (const key of Object.keys(value)) {
    if (key !== "ar" && key !== "en") {
      issues.push(
        `languageRequirements.${key}: unsupported language`
      );
    }
  }

  return result;
}

function parseSkills(
  value: unknown,
  issues: string[]
): ResourceSkill[] | null {
  if (!Array.isArray(value)) {
    issues.push("skills: expected an array");
    return null;
  }

  const result: ResourceSkill[] = [];

  value.forEach((item, index) => {
    if (!isRecord(item)) {
      issues.push(`skills[${index}]: expected an object`);
      return;
    }

    const { id, name, relevance } = item;

    if (
      !isNonEmptyString(id) ||
      !isNonEmptyString(name) ||
      (relevance !== "primary" && relevance !== "secondary")
    ) {
      issues.push(`skills[${index}]: invalid skill data`);
      return;
    }

    result.push({
      id,
      name,
      relevance,
    });
  });

  if (result.length !== value.length) {
    return null;
  }

  return result;
}

function parseSourceMetadata(
  value: unknown,
  issues: string[]
): CareerLearningResource["sourceMetadata"] {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (!isRecord(value)) {
    issues.push("sourceMetadata: expected an object");
    return undefined;
  }

  const result: NonNullable<
    CareerLearningResource["sourceMetadata"]
  > = {};

  const fields = [
    "externalId",
    "originalLanguage",
    "license",
  ] as const;

  for (const field of fields) {
    const fieldValue = value[field];

    if (fieldValue === undefined) {
      continue;
    }

    if (!isNonEmptyString(fieldValue)) {
      issues.push(`sourceMetadata.${field}: invalid value`);
      continue;
    }

    result[field] = fieldValue;
  }

  for (const key of Object.keys(value)) {
    if (!fields.includes(key as (typeof fields)[number])) {
      issues.push(`sourceMetadata.${key}: unsupported field`);
    }
  }

  return result;
}

function parseVerificationReport(
  value: unknown,
  issues: string[]
): ResourceVerificationReport | null {
  if (!isRecord(value)) {
    issues.push("verificationEvidence: expected an object");
    return null;
  }

  if (value.version !== 1) {
    issues.push("verificationEvidence.version: unsupported version");
  }

  const validDecisions = [
    "PENDING",
    "RETRY_PENDING",
    "VERIFIED",
    "REJECTED",
  ] as const;

  if (!isOneOf(value.decision, validDecisions)) {
    issues.push("verificationEvidence.decision: invalid value");
  }

  if (
    typeof value.startedAt !== "string" ||
    Number.isNaN(Date.parse(value.startedAt))
  ) {
    issues.push("verificationEvidence.startedAt: invalid date");
  }

  if (
    value.completedAt !== null &&
    (
      typeof value.completedAt !== "string" ||
      Number.isNaN(Date.parse(value.completedAt))
    )
  ) {
    issues.push("verificationEvidence.completedAt: invalid date");
  }

  const validStages = [
    "identity",
    "provider",
    "link",
    "content",
    "relevance",
  ] as const;

  const validStatuses = [
    "PASSED",
    "FAILED",
    "INCONCLUSIVE",
  ] as const;

  const stages: ResourceVerificationReport["stages"] = [];
  const seenStages = new Set<ResourceVerificationStage>();

  if (!Array.isArray(value.stages)) {
    issues.push("verificationEvidence.stages: expected an array");
  } else {
    value.stages.forEach((item, index) => {
      if (!isRecord(item)) {
        issues.push(
          `verificationEvidence.stages[${index}]: expected an object`
        );
        return;
      }

      if (!isOneOf(item.stage, validStages)) {
  issues.push(
    `verificationEvidence.stages[${index}].stage: invalid value`
  );
} else if (seenStages.has(item.stage)) {
  issues.push(
    `verificationEvidence.stages[${index}].stage: duplicate stage`
  );
} else {
  seenStages.add(item.stage);
}

      if (!isOneOf(item.status, validStatuses)) {
        issues.push(
          `verificationEvidence.stages[${index}].status: invalid value`
        );
      }

      if (
        typeof item.checkedAt !== "string" ||
        Number.isNaN(Date.parse(item.checkedAt))
      ) {
        issues.push(
          `verificationEvidence.stages[${index}].checkedAt: invalid date`
        );
      }

      if (typeof item.summary !== "string") {
        issues.push(
          `verificationEvidence.stages[${index}].summary: invalid value`
        );
      }

      const evidence: ResourceVerificationReport["stages"][number]["evidence"] = [];

      if (!Array.isArray(item.evidence)) {
        issues.push(
          `verificationEvidence.stages[${index}].evidence: expected an array`
        );
      } else {
        item.evidence.forEach((entry, evidenceIndex) => {
          if (
            !isRecord(entry) ||
            !isNonEmptyString(entry.description)
          ) {
            issues.push(
              `verificationEvidence.stages[${index}].evidence[${evidenceIndex}]: invalid value`
            );
            return;
          }

          if (
            entry.sourceUrl !== undefined &&
            typeof entry.sourceUrl !== "string"
          ) {
            issues.push(
              `verificationEvidence.stages[${index}].evidence[${evidenceIndex}].sourceUrl: invalid value`
            );
            return;
          }

          if (
            entry.sourceName !== undefined &&
            typeof entry.sourceName !== "string"
          ) {
            issues.push(
              `verificationEvidence.stages[${index}].evidence[${evidenceIndex}].sourceName: invalid value`
            );
            return;
          }

          if (
            entry.observedAt !== undefined &&
            (
              typeof entry.observedAt !== "string" ||
              Number.isNaN(Date.parse(entry.observedAt))
            )
          ) {
            issues.push(
              `verificationEvidence.stages[${index}].evidence[${evidenceIndex}].observedAt: invalid date`
            );
            return;
          }

          evidence.push({
            description: entry.description,
            ...(typeof entry.sourceUrl === "string"
              ? { sourceUrl: entry.sourceUrl }
              : {}),
            ...(typeof entry.sourceName === "string"
              ? { sourceName: entry.sourceName }
              : {}),
            ...(typeof entry.observedAt === "string"
              ? { observedAt: entry.observedAt }
              : {}),
          });
        });
      }

      if (
        isOneOf(item.stage, validStages) &&
        isOneOf(item.status, validStatuses) &&
        typeof item.checkedAt === "string" &&
        !Number.isNaN(Date.parse(item.checkedAt)) &&
        typeof item.summary === "string" &&
        Array.isArray(item.evidence)
      ) {
        stages.push({
          stage: item.stage as ResourceVerificationStage,
          status: item.status as ResourceVerificationStageStatus,
          checkedAt: item.checkedAt,
          summary: item.summary,
          evidence,
        });
      }
    });
  }

  const reasons: string[] = [];

  if (!isStringArray(value.reasons)) {
    issues.push("verificationEvidence.reasons: expected an array of strings");
  } else {
    reasons.push(...value.reasons);
  }

  const requiredStages = [
  "identity",
  "provider",
  "content",
  "relevance",
] as const;

const stageByName = new Map(
  stages.map((stage) => [stage.stage, stage])
);

const hasRequiredStages = requiredStages.every(
  (stage) => stageByName.has(stage)
);

const hasFailedRequiredStage = requiredStages.some(
  (stage) => stageByName.get(stage)?.status === "FAILED"
);

const hasIncompleteRequiredStage = requiredStages.some(
  (stage) => stageByName.get(stage)?.status !== "PASSED"
);

const hasValidCompletion =
  typeof value.completedAt === "string" &&
  !Number.isNaN(Date.parse(value.completedAt));

const hasDuplicateStages =
  seenStages.size !== stages.length ||
  !Array.isArray(value.stages) || stages.length !== value.stages.length;

if (
  value.version !== 1 ||
  !isOneOf(value.decision, validDecisions) ||
  typeof value.startedAt !== "string" ||
  Number.isNaN(Date.parse(value.startedAt)) ||
  !hasValidCompletion ||
  !Array.isArray(value.stages) ||
  !isStringArray(value.reasons) ||
  hasDuplicateStages ||
  value.decision !== "VERIFIED" ||
  !hasRequiredStages ||
  hasFailedRequiredStage ||
  hasIncompleteRequiredStage
) {
  issues.push(
    "verificationEvidence: report does not satisfy verification requirements"
  );
  return null;
}
  return {
    version: 1,
    decision: value.decision,
    startedAt: value.startedAt,
    completedAt: value.completedAt as string,
    stages,
    reasons,
  };
}

export function mapDatabaseResource(
  value: unknown
): DatabaseResourceMappingResult {
  const issues: string[] = [];

  if (!isRecord(value)) {
    return {
      success: false,
      issues: ["resource: expected an object"],
    };
  }

  const identityKey = value.identityKey;

  if (!isNonEmptyString(identityKey)) {
    issues.push("identityKey: invalid value");
  }

  if (!isNonEmptyString(value.id)) {
    issues.push("id: invalid value");
  }

  if (value.status !== "VERIFIED") {
    issues.push("status: resource is not approved");
  }

  if (value.verificationStatus !== "verified") {
    issues.push("verificationStatus: resource is not verified");
  }
   if (
  value.verificationEvidence === null ||
  value.verificationEvidence === undefined
) {
  issues.push(
    "verificationEvidence: approved resource must have a verification report"
  );
} else if (
  !isRecord(value.verificationEvidence) ||
  value.verificationEvidence.decision !== "VERIFIED"
) {
  issues.push(
    "verificationEvidence.decision: approved resource must have a VERIFIED report"
  );
}

  if (!isOneOf(value.source, VALID_RESOURCE_SOURCES)) {
    issues.push("source: invalid value");
  }

  if (!isOneOf(value.type, VALID_RESOURCE_TYPES)) {
    issues.push("type: invalid value");
  }

  if (
    !isStringArray(value.languages) ||
    value.languages.length === 0 ||
    value.languages.some(
      (item) => !isOneOf(item, VALID_LANGUAGES)
    )
  ) {
    issues.push("languages: invalid values");
  }

  if (
    !isStringArray(value.levels) ||
    value.levels.length === 0 ||
    value.levels.some(
      (item) => !isOneOf(item, VALID_LEVELS)
    )
  ) {
    issues.push("levels: invalid values");
  }

  if (!isStringArray(value.categories)) {
    issues.push("categories: expected an array of strings");
  }

  if (!isOneOf(value.access, VALID_ACCESS)) {
    issues.push("access: invalid value");
  }

  if (!isOneOf(value.trustLevel, VALID_TRUST_LEVELS)) {
    issues.push("trustLevel: invalid value");
  } else if (value.trustLevel === "unverified") {
    issues.push("trustLevel: unverified resources are not allowed");
  }

  if (
    value.requiresRegistration !== null &&
    value.requiresRegistration !== undefined &&
    typeof value.requiresRegistration !== "boolean"
  ) {
    issues.push("requiresRegistration: expected a boolean or null");
  }

  if (
    value.canonicalUrl !== null &&
    value.canonicalUrl !== undefined &&
    typeof value.canonicalUrl !== "string"
  ) {
    issues.push("canonicalUrl: expected a string or null");
  }

  if (!isValidDate(value.createdAt)) {
    issues.push("createdAt: invalid database date");
  }

  if (!isValidDate(value.updatedAt)) {
    issues.push("updatedAt: invalid database date");
  }

  if (
    value.lastCheckedAt !== null &&
    !isValidDate(value.lastCheckedAt)
  ) {
    issues.push("lastCheckedAt: invalid database date");
  }

  if (
    value.checkedBy !== null &&
    value.checkedBy !== undefined &&
    typeof value.checkedBy !== "string"
  ) {
    issues.push("checkedBy: invalid value");
  }

  if (
    value.verificationNotes !== null &&
    value.verificationNotes !== undefined &&
    typeof value.verificationNotes !== "string"
  ) {
    issues.push("verificationNotes: invalid value");
  }

  const title = parseLocalizedText(
    value.title,
    "title",
    issues
  );

  const description = parseLocalizedText(
    value.description,
    "description",
    issues
  );

 const provider = parseProvider(value.provider, issues);

const languageRequirements = parseLanguageRequirements(
  value.languageRequirements,
  issues
);

const skills = parseSkills(value.skills, issues);

const sourceMetadata = parseSourceMetadata(
  value.sourceMetadata,
  issues
);

const calculatedIdentity = createResourceIdentity({
  canonicalUrl:
    typeof value.canonicalUrl === "string"
      ? value.canonicalUrl
      : null,
  providerId: provider?.id,
  externalId: sourceMetadata?.externalId,
});
if (!calculatedIdentity) {
  issues.push("identity: unable to calculate resource identity");
} else if (
  isNonEmptyString(identityKey) &&
  calculatedIdentity.identityKey !== identityKey
) {
  issues.push("identityKey: does not match resource data");
}
    const verificationEvidence =
  value.verificationEvidence === null ||
  value.verificationEvidence === undefined
    ? null
    : parseVerificationReport(value.verificationEvidence, issues);

    if (issues.length > 0) {
    return {
      success: false,
      ...(isNonEmptyString(identityKey) ? { identityKey } : {}),
      issues,
    };
  }

   const resource: CareerLearningResource = {
    id: value.id as string,
    title: title!,
    description: description!,
    ...(value.canonicalUrl
      ? { canonicalUrl: value.canonicalUrl as string }
      : {}),
    provider: provider!,
    type: value.type as ResourceType,
    languages: value.languages as ResourceLanguage[],
    ...(languageRequirements
      ? { languageRequirements }
      : {}),
    levels: value.levels as ResourceLevel[],
    categories: value.categories as TechCategory[],
    skills: skills!,
    access: value.access as ResourceAccess,
    ...(typeof value.requiresRegistration === "boolean"
      ? { requiresRegistration: value.requiresRegistration }
      : {}),
    trustLevel: value.trustLevel as ResourceTrustLevel,
    verification: {
      status: value.verificationStatus as ResourceVerificationStatus,
      lastCheckedAt: isValidDate(value.lastCheckedAt)
        ? value.lastCheckedAt.toISOString()
        : null,
      ...(typeof value.checkedBy === "string"
        ? { checkedBy: value.checkedBy }
        : {}),
      ...(typeof value.verificationNotes === "string"
        ? { notes: value.verificationNotes }
        : {}),
    },
    ...(sourceMetadata
      ? { sourceMetadata }
      : {}),
    createdAt: (value.createdAt as Date).toISOString(),
    updatedAt: (value.updatedAt as Date).toISOString(),
  };

  const validationIssues = validateResource(resource);

  if (validationIssues.length > 0) {
    return {
      success: false,
      identityKey: identityKey as string,
      issues: validationIssues.map(
        (issue) => `${issue.field}: ${issue.message}`
      ),
    };
  }

  return {
    success: true,
    identityKey: identityKey as string,
    source: value.source as ResourceSource,
    resource,
  };
}
