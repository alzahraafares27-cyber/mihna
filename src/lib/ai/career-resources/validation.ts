
import {
  CareerLearningResource,
  CareerResourceCatalog,
} from "./types";
import { SKILLS_BY_ID } from "./skills";
import { TECH_CATEGORIES_BY_ID } from "./categories";
import { createResourceIdentity } from "./identity";

export type ResourceValidationIssue = {
  resourceId: string;
  field: string;
  message: string;
};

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

const VALID_TRUST_LEVELS = [
  "official",
  "academic",
  "established_provider",
  "community",
  "unverified",
] as const;

const VALID_VERIFICATION_STATUSES = [
  "verified",
  "needs_review",
  "broken",
  "unverified",
] as const;

const VALID_LANGUAGE_PROFICIENCIES = [
  "beginner",
  "intermediate",
  "advanced",
  "unknown",
] as const;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function isOneOf<T extends readonly string[]>(
  value: unknown,
  allowed: T
): value is T[number] {
  return typeof value === "string" && allowed.includes(value);
}

export function validateResource(
  resource: CareerLearningResource
): ResourceValidationIssue[] {
  const issues: ResourceValidationIssue[] = [];

  if (!isNonEmptyString(resource.id)) {
    issues.push({
      resourceId: "unknown",
      field: "id",
      message: "معرّف المورد مطلوب.",
    });
  }

  if (
    !isNonEmptyString(resource.title?.ar) &&
    !isNonEmptyString(resource.title?.en)
  ) {
    issues.push({
      resourceId: resource.id,
      field: "title",
      message: "يجب توفير عنوان عربي أو إنجليزي.",
    });
  }

  if (
    !isNonEmptyString(resource.description?.ar) &&
    !isNonEmptyString(resource.description?.en)
  ) {
    issues.push({
      resourceId: resource.id,
      field: "description",
      message: "يجب توفير وصف عربي أو إنجليزي.",
    });
  }

  if (
    resource.canonicalUrl !== undefined &&
    resource.canonicalUrl !== null &&
    (
      !isNonEmptyString(resource.canonicalUrl) ||
      !isValidHttpUrl(resource.canonicalUrl)
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "canonicalUrl",
      message: "رابط المورد غير صالح.",
    });
  }

   if (
    resource.provider?.website !== undefined &&
    resource.provider.website !== null &&
    (
      !isNonEmptyString(resource.provider.website) ||
      !isValidHttpUrl(resource.provider.website)
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "provider.website",
      message: "رابط الجهة المقدمة غير صالح.",
    });
  }

  if (!isNonEmptyString(resource.provider?.id)) {
    issues.push({
      resourceId: resource.id,
      field: "provider.id",
      message: "معرّف الجهة المقدمة مطلوب.",
    });
  }

  if (!isNonEmptyString(resource.provider?.name)) {
    issues.push({
      resourceId: resource.id,
      field: "provider.name",
      message: "اسم الجهة المقدمة مطلوب.",
    });
  }

  if (!isOneOf(resource.type, VALID_RESOURCE_TYPES)) {
    issues.push({
      resourceId: resource.id,
      field: "type",
      message: "نوع المورد غير معتمد.",
    });
  }

  if (
    !Array.isArray(resource.languages) ||
    resource.languages.length === 0 ||
    resource.languages.some(
      (language) => !isOneOf(language, VALID_LANGUAGES)
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "languages",
      message: "يجب تحديد لغة واحدة صحيحة على الأقل.",
    });
  }

    if (
    resource.languageRequirements !== undefined &&
    resource.languageRequirements !== null
  ) {
    const requirements = resource.languageRequirements;

    if (
      typeof requirements !== "object" ||
      Array.isArray(requirements)
    ) {
      issues.push({
        resourceId: resource.id,
        field: "languageRequirements",
        message: "متطلبات اللغة غير صالحة.",
      });
    } else {
      const entries = Object.entries(requirements);

      if (entries.length === 0) {
        issues.push({
          resourceId: resource.id,
          field: "languageRequirements",
          message: "يجب تحديد مستوى اللغة المطلوبة.",
        });
      }

      for (const [language, proficiency] of entries) {
        if (language !== "ar" && language !== "en") {
          issues.push({
            resourceId: resource.id,
            field: `languageRequirements.${language}`,
            message: "اللغة المطلوبة غير معتمدة.",
          });
          continue;
        }

        if (!isOneOf(proficiency, VALID_LANGUAGE_PROFICIENCIES)) {
          issues.push({
            resourceId: resource.id,
            field: `languageRequirements.${language}`,
            message: "مستوى إتقان اللغة غير معتمد.",
          });
        }
      }
    }
  }

  if (
    !Array.isArray(resource.levels) ||
    resource.levels.length === 0 ||
    resource.levels.some(
      (level) => !isOneOf(level, VALID_LEVELS)
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "levels",
      message: "يجب تحديد مستوى واحد صحيح على الأقل.",
    });
  }

  if (
    !Array.isArray(resource.categories) ||
    resource.categories.length === 0 ||
    resource.categories.some(
      (category) => !TECH_CATEGORIES_BY_ID.has(category)
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "categories",
      message: "توجد تصنيفات غير معروفة أو لم يتم تحديد تصنيف.",
    });
  }

    if (!Array.isArray(resource.skills)) {
    issues.push({
      resourceId: resource.id,
      field: "skills",
      message: "قائمة المهارات غير صالحة.",
    });
  } else {
    for (const [index, skill] of resource.skills.entries()) {
      if (
        typeof skill !== "object" ||
        skill === null ||
        Array.isArray(skill)
      ) {
        issues.push({
          resourceId: resource.id,
          field: `skills[${index}]`,
          message: "بيانات المهارة غير صالحة.",
        });
        continue;
      }

      const skillId = isNonEmptyString(skill.id)
        ? skill.id
        : "unknown";

      if (!isNonEmptyString(skill.id)) {
        issues.push({
          resourceId: resource.id,
          field: `skills[${index}].id`,
          message: "معرّف المهارة مطلوب.",
        });
      } else if (!SKILLS_BY_ID.has(skill.id)) {
        issues.push({
          resourceId: resource.id,
          field: `skills[${index}].id`,
          message: `المهارة غير معروفة: ${skillId}`,
        });
      }

      if (!isNonEmptyString(skill.name)) {
        issues.push({
          resourceId: resource.id,
          field: `skills[${index}].name`,
          message: "اسم المهارة مطلوب.",
        });
      }

      if (
        skill.relevance !== "primary" &&
        skill.relevance !== "secondary"
      ) {
        issues.push({
          resourceId: resource.id,
          field: `skills[${index}].relevance`,
          message: "درجة ارتباط المهارة غير صالحة.",
        });
      }
    }
  }

  if (!isOneOf(resource.access, VALID_ACCESS)) {
    issues.push({
      resourceId: resource.id,
      field: "access",
      message: "نوع الوصول إلى المورد غير معتمد.",
    });
  }

  if (!isOneOf(resource.trustLevel, VALID_TRUST_LEVELS)) {
    issues.push({
      resourceId: resource.id,
      field: "trustLevel",
      message: "مستوى الثقة غير معتمد.",
    });
  }

  if (!isOneOf(resource.provider?.trustLevel, VALID_TRUST_LEVELS)) {
    issues.push({
      resourceId: resource.id,
      field: "provider.trustLevel",
      message: "مستوى الثقة بالجهة المقدمة غير صالح.",
    });
  }

  if (
    !isOneOf(
      resource.verification?.status,
      VALID_VERIFICATION_STATUSES
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "verification.status",
      message: "حالة التحقق غير صالحة.",
    });
  }

  if (
    resource.verification?.lastCheckedAt !== null &&
    resource.verification?.lastCheckedAt !== undefined &&
    (
      !isNonEmptyString(resource.verification.lastCheckedAt) ||
      Number.isNaN(Date.parse(resource.verification.lastCheckedAt))
    )
  ) {
    issues.push({
      resourceId: resource.id,
      field: "verification.lastCheckedAt",
      message: "تاريخ التحقق غير صالح.",
    });
  }

  if (
    !isNonEmptyString(resource.createdAt) ||
    Number.isNaN(Date.parse(resource.createdAt))
  ) {
    issues.push({
      resourceId: resource.id,
      field: "createdAt",
      message: "تاريخ إنشاء المورد غير صالح.",
    });
  }

  if (
    !isNonEmptyString(resource.updatedAt) ||
    Number.isNaN(Date.parse(resource.updatedAt))
  ) {
    issues.push({
      resourceId: resource.id,
      field: "updatedAt",
      message: "تاريخ تحديث المورد غير صالح.",
    });
  }
  if (
    resource.sourceMetadata !== undefined &&
    resource.sourceMetadata !== null
  ) {
    const metadata = resource.sourceMetadata;

    if (
      typeof metadata !== "object" ||
      Array.isArray(metadata)
    ) {
      issues.push({
        resourceId: resource.id,
        field: "sourceMetadata",
        message: "بيانات مصدر المورد غير صالحة.",
      });
    } else {
      const metadataFields = [
        "externalId",
        "originalLanguage",
        "license",
      ] as const;

      for (const field of metadataFields) {
        const value = metadata[field];

        if (
          value !== undefined &&
          !isNonEmptyString(value)
        ) {
          issues.push({
            resourceId: resource.id,
            field: `sourceMetadata.${field}`,
            message: "قيمة بيانات المصدر غير صالحة.",
          });
        }
      }
    }
  }
  return issues;
}

export function validateResourceCatalog(
  catalog: CareerResourceCatalog
): ResourceValidationIssue[] {
  const issues: ResourceValidationIssue[] = [];

  if (!isNonEmptyString(catalog.version)) {
    issues.push({
      resourceId: "catalog",
      field: "version",
      message: "إصدار قاعدة الموارد مطلوب.",
    });
  }

  if (
    !isNonEmptyString(catalog.updatedAt) ||
    Number.isNaN(Date.parse(catalog.updatedAt))
  ) {
    issues.push({
      resourceId: "catalog",
      field: "updatedAt",
      message: "تاريخ تحديث قاعدة الموارد غير صالح.",
    });
  }

  if (!Array.isArray(catalog.resources)) {
    issues.push({
      resourceId: "catalog",
      field: "resources",
      message: "قائمة الموارد غير صالحة.",
    });

    return issues;
  }

    const seenIds = new Set<string>();
    const seenIdentities = new Map<string, string>();

  for (const [index, resource] of catalog.resources.entries()) {
    if (
      typeof resource !== "object" ||
      resource === null ||
      Array.isArray(resource)
    ) {
      issues.push({
        resourceId: "unknown",
        field: `resources[${index}]`,
        message: "بيانات المورد غير صالحة.",
      });
      continue;
    }

    if (!isNonEmptyString(resource.id)) {
      issues.push({
        resourceId: "unknown",
        field: `resources[${index}].id`,
        message: "معرّف المورد مطلوب.",
      });
    } else if (seenIds.has(resource.id)) {
      issues.push({
        resourceId: resource.id,
        field: `resources[${index}].id`,
        message: "معرّف المورد مكرر.",
      });
    }

    if (isNonEmptyString(resource.id)) {
  seenIds.add(resource.id);
}

const identity = createResourceIdentity({
  canonicalUrl: resource.canonicalUrl,
  providerId: resource.provider?.id,
  externalId: resource.sourceMetadata?.externalId,
});

if (identity) {
  const existingResourceId = seenIdentities.get(identity.identityKey);

  if (existingResourceId) {
    issues.push({
      resourceId: resource.id,
      field: "identity",
      message: `هوية المورد مكررة مع المورد: ${existingResourceId}`,
    });
  } else {
    seenIdentities.set(identity.identityKey, resource.id);
  }
}

    issues.push(...validateResource(resource));
  }

  return issues;
}
