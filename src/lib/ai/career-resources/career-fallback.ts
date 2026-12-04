
import type { ParsedCV } from "@/lib/ai/matching";
import type {
  CareerPlan,
  CareerPlanResource,
  GeneratedCareerPlan,
} from "../career-plan-types";

import { CAREER_RESOURCES } from "./catalog";
import type { CareerLearningResource } from "./types";

type MatchedSkill = {
  originalName: string;
  normalizedName: string;
  hasEvidence: boolean;
};

type RankedResource = {
  resource: CareerLearningResource;
  score: number;
  matchedSkills: string[];
};

function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/[_\-/]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getCVSkills(cv: ParsedCV): MatchedSkill[] {
  const evidenceBySkill = new Map<string, boolean>();

  for (const item of cv.skillEvidence ?? []) {
    const key = normalizeText(item.skill);

    if (!key) continue;

    const hasEvidence = (item.evidence ?? []).some(
      (entry) => typeof entry === "string" && entry.trim().length > 0,
    );

    evidenceBySkill.set(
      key,
      (evidenceBySkill.get(key) ?? false) || hasEvidence,
    );
  }

  const uniqueSkills = new Map<string, MatchedSkill>();

  for (const rawSkill of cv.skills ?? []) {
    if (typeof rawSkill !== "string") continue;

    const normalizedName = normalizeText(rawSkill);

    if (!normalizedName || uniqueSkills.has(normalizedName)) continue;

    uniqueSkills.set(normalizedName, {
      originalName: rawSkill.trim(),
      normalizedName,
      hasEvidence: evidenceBySkill.get(normalizedName) ?? false,
    });
  }

  return [...uniqueSkills.values()];
}

function isTrustedResource(
  resource: CareerLearningResource,
): boolean {
  if (resource.verification.status !== "verified") return false;

  if (
    !resource.id?.trim() ||
    !resource.provider?.id?.trim() ||
    !resource.provider?.name?.trim()
  ) {
    return false;
  }

  if (
    resource.trustLevel === "unverified" ||
    resource.provider.trustLevel === "unverified"
  ) {
    return false;
  }

  // لا نعرض رابطًا غير صالح أو غير آمن.
  // غياب الرابط وحده لا يعني أن هوية المورد غير موثوقة.
  if (!resource.canonicalUrl) return true;

  try {
    const url = new URL(resource.canonicalUrl);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function supportsCVLanguage(
  resource: CareerLearningResource,
  cv: ParsedCV,
): boolean {
  const cvLanguages = (cv.languages ?? []).map(normalizeText);

  const knowsArabic = cvLanguages.some(
    (language) =>
      language === "ar" ||
      language === "arabic" ||
      language.includes("العربية") ||
      language.includes("عربي"),
  );

  const knowsEnglish = cvLanguages.some(
    (language) =>
      language === "en" ||
      language === "english" ||
      language.includes("الانجليزية") ||
      language.includes("انجليزية") ||
      language.includes("انجليزي"),
  );

  const supportedLanguages = resource.languages ?? [];

  const supportsArabic = supportedLanguages.includes("ar");
  const supportsEnglish = supportedLanguages.includes("en");

  if (!supportsArabic && !supportsEnglish) return false;

  if (supportsArabic && knowsArabic) return true;
  if (supportsEnglish && knowsEnglish) return true;

  return false;
}

function supportsResourceLevel(
  resource: CareerLearningResource,
  matchedSkills: MatchedSkill[],
): boolean {
  const levels = resource.levels ?? [];

  if (levels.includes("all") || levels.includes("beginner")) {
    return true;
  }

  // المستوى المتوسط يحتاج إلى دليل مرتبط بالمهارة.
  if (
    levels.includes("intermediate") &&
    matchedSkills.some((skill) => skill.hasEvidence)
  ) {
    return true;
  }

  // لا نستنتج المستوى المتقدم من مجرد ذكر المهارة.
  return false;
}

function supportsLanguageRequirements(
  resource: CareerLearningResource,
  cv: ParsedCV,
): boolean {
  const requirements = resource.languageRequirements;

  if (!requirements) return true;

  const cvLanguages = (cv.languages ?? []).map(normalizeText);

  for (const [language, requiredLevel] of Object.entries(requirements)) {
    if (
      requiredLevel === "unknown" ||
      requiredLevel === "beginner"
    ) {
      continue;
    }

    const normalizedLanguage = normalizeText(language);

    const explicitlyListed = cvLanguages.some((item) => {
      if (normalizedLanguage === "en") {
        return (
          item === "en" ||
          item.includes("english") ||
          item.includes("الانجليزية") ||
          item.includes("الإنجليزية") ||
          item.includes("انجليزي")
        );
      }

      if (normalizedLanguage === "ar") {
        return (
          item === "ar" ||
          item.includes("arabic") ||
          item.includes("العربية") ||
          item.includes("عربي")
        );
      }

      return item.includes(normalizedLanguage);
    });

    // وجود اسم اللغة وحده لا يثبت المستوى المتوسط أو المتقدم.
    if (
      !explicitlyListed ||
      requiredLevel === "intermediate" ||
      requiredLevel === "advanced"
    ) {
      return false;
    }
  }

  return true;
}

function getMatchedResourceSkills(
  resource: CareerLearningResource,
  cvSkills: MatchedSkill[],
): MatchedSkill[] {
  const matched: MatchedSkill[] = [];

  for (const cvSkill of cvSkills) {
    const found = (resource.skills ?? []).some((resourceSkill) => {
      return (
        normalizeText(resourceSkill.id) === cvSkill.normalizedName ||
        normalizeText(resourceSkill.name) === cvSkill.normalizedName
      );
    });

    if (found) matched.push(cvSkill);
  }

  return matched;
}

function getAccessScore(
  access: CareerLearningResource["access"],
): number {
  switch (access) {
    case "free":
      return 3;
    case "freemium":
      return 2;
    case "paid":
      return 1;
    default:
      return 0;
  }
}

function rankResources(
  cv: ParsedCV,
  cvSkills: MatchedSkill[],
): RankedResource[] {
  const ranked: RankedResource[] = [];

  for (const resource of CAREER_RESOURCES) {
    if (!isTrustedResource(resource)) continue;

    if (!supportsCVLanguage(resource, cv)) continue;

    if (!supportsLanguageRequirements(resource, cv)) continue;

    const matchedSkills = getMatchedResourceSkills(
      resource,
      cvSkills,
    );

    if (matchedSkills.length === 0) continue;

    if (!supportsResourceLevel(resource, matchedSkills)) continue;

    let score = 0;

    for (const matchedSkill of matchedSkills) {
      const resourceSkill = resource.skills.find((item) => {
        return (
          normalizeText(item.id) === matchedSkill.normalizedName ||
          normalizeText(item.name) === matchedSkill.normalizedName
        );
      });

      if (!resourceSkill) continue;

      score += resourceSkill.relevance === "primary" ? 10 : 6;

      if (matchedSkill.hasEvidence) {
        score += 2;
      }
    }

    score += getAccessScore(resource.access);

    ranked.push({
      resource,
      score,
      matchedSkills: matchedSkills.map(
        (skill) => skill.originalName,
      ),
    });
  }

  const seen = new Set<string>();

  return ranked
    .sort((a, b) => b.score - a.score)
    .filter(({ resource }) => {
      const identity = resource.canonicalUrl
        ? resource.canonicalUrl.replace(/\/+$/, "").toLowerCase()
        : resource.id;

      if (seen.has(identity)) return false;

      seen.add(identity);
      return true;
    })
    .slice(0, 3);
}

function getResourceTitle(
  resource: CareerLearningResource,
): string {
  const title =
    resource.title.ar ||
    resource.title.en ||
    resource.id;

  if (!resource.canonicalUrl) {
    return `${title} (لا يتوفر رابط موثّق حاليًا)`;
  }

  return title;
}

function createMilestones(
  rankedResources: RankedResource[],
): CareerPlan["milestones"] {
  return rankedResources.map(
    ({ resource, matchedSkills }): CareerPlan["milestones"][number] => {
      const resourcePlan: CareerPlanResource = {
        title: getResourceTitle(resource),
        type: resource.type,
        provider: resource.provider.name,
        ...(resource.canonicalUrl
          ? { url: resource.canonicalUrl }
          : {}),
      };

      return {
        title: `تطوير مهارات ${matchedSkills.join(" و ")}`,
        description:
          `استخدم المورد التعليمي "${resourcePlan.title}" ` +
          `لتطوير المهارات المثبتة في سيرتك: ${matchedSkills.join("، ")}. ` +
          "راجع المحتوى وطبّق ما تتعلمه في تمرين عملي مناسب.",
        durationWeeks: 3,
        skills: matchedSkills,
        resources: [resourcePlan],
      };
    },
  );
}

function createRecommendedProjects(
  rankedResources: RankedResource[],
): CareerPlan["recommendedProjects"] {
  return rankedResources.slice(0, 3).map(
    ({ matchedSkills }): CareerPlan["recommendedProjects"][number] => ({
      title: `مشروع تطبيقي لتوظيف ${matchedSkills.join(" و ")}`,
      description:
        `أنشئ مشروعًا تدريبيًا صغيرًا تستخدم فيه ${matchedSkills.join(" و ")}، ` +
        "ووّثق خطوات العمل والنتيجة في مستودع أعمالك لإظهار تطبيقك العملي لهذه المهارات.",
      skills: matchedSkills,
    }),
  );
}

function getCurrentLevel(cv: ParsedCV): string {
  if (
    typeof cv.experienceYears === "number" &&
    Number.isFinite(cv.experienceYears) &&
    cv.experienceYears > 0
  ) {
    return `لديه خبرة عملية موثقة لمدة ${cv.experienceYears} سنة`;
  }

  return "المستوى المهني غير محدد بدقة من المعلومات المتاحة في السيرة";
}

export async function generateFallbackCareerPlan(
  cv: ParsedCV,
  targetRole?: string,
): Promise<GeneratedCareerPlan> {
  const cvSkills = getCVSkills(cv);

  const rankedResources = rankResources(cv, cvSkills);

  const milestones = createMilestones(rankedResources);

  const plan: CareerPlan = {
    currentLevel: getCurrentLevel(cv),

    targetRole:
      targetRole?.trim() ||
      cv.title?.trim() ||
      cv.specialization?.[0]?.trim() ||
      "مسار تقني عام",

    strengths: cvSkills
      .slice(0, 8)
      .map((skill) => skill.originalName),

    // لا نستنتج فجوة من عدم ذكر المهارة في السيرة.
    gaps: [],

    milestones,

    recommendedProjects:
      createRecommendedProjects(rankedResources),

    estimatedWeeks: milestones.reduce(
      (total, milestone) => total + milestone.durationWeeks,
      0,
    ),
  };

  return {
    ...plan,
    source: "FALLBACK",
  };
}
