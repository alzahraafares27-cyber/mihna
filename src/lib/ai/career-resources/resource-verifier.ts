
import "server-only";

import {
  validateCareerResourceProposal,
  type ValidatedCareerResourceProposal,
} from "./proposal-validator";
import {
  checkProviderReference,
} from "./provider-reference-check";
import {
  getTrustedProviderReference,
} from "./provider-registry";
import {
  requestVerifiedResource,
} from "./safe-resource-request";
import {
  extractHtmlResourceContent,
} from "./content-extractor";
import {
  resolveSkill,
} from "./skill-resolver";
import {
  resolveCategory,
} from "./category-resolver";
import {
  createResourceIdentity,
} from "./identity";
import type {
  CareerLearningResource,
  ResourceVerificationReport,
  ResourceVerificationEvidence,
  ResourceVerificationStage,
  ResourceVerificationStageStatus,
  StoredCareerLearningResource,
  TechCategory,
  ResourceSkill,
} from "./types";

type VerificationInput = {
  proposal: unknown;
  checkedBy?: string;
};

export type ResourceVerificationResult =
  | {
      decision: "VERIFIED";
      resource: StoredCareerLearningResource;
      report: ResourceVerificationReport;
    }
  | {
      decision: "PENDING" | "RETRY_PENDING" | "REJECTED";
      report: ResourceVerificationReport;
      issues: string[];
    };

type StageResult = {
  status: ResourceVerificationStageStatus;
  summary: string;
  evidence: ResourceVerificationEvidence["evidence"];
};

const REQUIRED_STAGES: ResourceVerificationStage[] = [
  "identity",
  "provider",
  "content",
  "relevance",
];

function localizedValues(
  value: { ar?: string; en?: string },
): string[] {
  return [value.ar, value.en].filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  );
}

function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function containsMeaningfulPhrase(
  content: string,
  phrases: string[],
): boolean {
  const normalizedContent = normalizeText(content);

  return phrases.some((phrase) => {
    const normalizedPhrase = normalizeText(phrase);

    if (normalizedPhrase.length < 3) {
      return false;
    }

    return normalizedContent.includes(normalizedPhrase);
  });
}

function makeStage(
  stage: ResourceVerificationStage,
  result: StageResult,
  checkedAt: string,
): ResourceVerificationEvidence {
  return {
    stage,
    status: result.status,
    checkedAt,
    summary: result.summary,
    evidence: result.evidence,
  };
}

function resolveProposalSkills(
  proposal: ValidatedCareerResourceProposal,
): ResourceSkill[] {
  const resolved: ResourceSkill[] = [];
  const seen = new Set<string>();

  for (const item of proposal.skills) {
    const result = resolveSkill(item.name);

    if (!result || seen.has(result.skill.id)) {
      continue;
    }

    seen.add(result.skill.id);

    resolved.push({
      id: result.skill.id,
      name:
        result.skill.name.en ??
        result.skill.name.ar ??
        item.name,
      relevance: item.relevance,
    });
  }

  return resolved;
}

function resolveProposalCategories(
  proposal: ValidatedCareerResourceProposal,
): TechCategory[] {
  const resolved: TechCategory[] = [];
  const seen = new Set<string>();

  for (const item of proposal.categories) {
    const result = resolveCategory(item);

    if (!result || seen.has(result.category.id)) {
      continue;
    }

    seen.add(result.category.id);
    resolved.push(result.category.id);
  }

  return resolved;
}

function buildVerificationReport(
  stages: ResourceVerificationEvidence[],
  decision: ResourceVerificationReport["decision"],
  startedAt: string,
  reasons: string[],
): ResourceVerificationReport {
  return {
    version: 1,
    decision,
    startedAt,
    completedAt:
      decision === "VERIFIED" || decision === "REJECTED"
        ? new Date().toISOString()
        : null,
    stages,
    reasons,
  };
}

function determineDecision(
  stages: ResourceVerificationEvidence[],
): ResourceVerificationReport["decision"] {
  const required = stages.filter((item) =>
    REQUIRED_STAGES.includes(item.stage),
  );

  if (required.some((item) => item.status === "FAILED")) {
    return "REJECTED";
  }

  if (
    required.length !== REQUIRED_STAGES.length ||
    required.some((item) => item.status !== "PASSED")
  ) {
    return "RETRY_PENDING";
  }

  return "VERIFIED";
}

function buildStoredResource(
  proposal: ValidatedCareerResourceProposal,
  providerId: string,
  providerName: string,
  providerWebsite: string,
  trustLevel: StoredCareerLearningResource["trustLevel"],
  skills: ResourceSkill[],
  categories: TechCategory[],
  identityKey: string,
  report: ResourceVerificationReport,
  checkedBy?: string,
): StoredCareerLearningResource {
  const now = new Date().toISOString();

  return {
    id: identityKey,
    identityKey,

    title: proposal.title,
    description: proposal.description,

    canonicalUrl: proposal.canonicalUrl ?? null,

    provider: {
      id: providerId,
      name: providerName,
      website: providerWebsite,
      trustLevel,
    },

    type: proposal.type,
    languages: proposal.languages,
    languageRequirements: proposal.languageRequirements ?? null,
    levels: proposal.levels,
    categories,
    skills,

    access: proposal.access,
    requiresRegistration: proposal.requiresRegistration ?? null,

    trustLevel,

    status: "VERIFIED",
    verificationStatus: "verified",

    lastCheckedAt: now,
    checkedBy: checkedBy ?? "resource-verifier",
    verificationNotes: "اجتاز المورد مراحل التحقق المطلوبة.",
    verificationEvidence: report,

    source: "AI",
    sourceMetadata: proposal.sourceMetadata ?? null,

    createdAt: now,
    updatedAt: now,
  };
}

export async function verifyCareerResource(
  input: VerificationInput,
): Promise<ResourceVerificationResult> {
  const startedAt = new Date().toISOString();
  const stages: ResourceVerificationEvidence[] = [];
  const issues: string[] = [];

  const parsed = validateCareerResourceProposal(input.proposal);

  if (!parsed.success) {
    const report = buildVerificationReport(
      [],
      "REJECTED",
      startedAt,
      ["بيانات المورد لا تطابق البنية المطلوبة."],
    );

    return {
      decision: "REJECTED",
      report,
      issues: parsed.error.issues.map(
        (item) => `${item.path.join(".")}: ${item.message}`,
      ),
    };
  }

  const proposal = parsed.data;

  if (!proposal.provider.website || !proposal.canonicalUrl) {
    const report = buildVerificationReport(
      [],
      "PENDING",
      startedAt,
      ["موقع الجهة ورابط المورد مطلوبان للتحقق الحالي."],
    );

    return {
      decision: "PENDING",
      report,
      issues: ["معلومات الجهة أو رابط المورد غير مكتملة."],
    };
  }

  const providerCheck = checkProviderReference({
    providerName: proposal.provider.name,
    providerWebsite: proposal.provider.website,
    resourceUrl: proposal.canonicalUrl,
  });

  if (
    providerCheck.status !== "MATCH" ||
    !providerCheck.providerId
  ) {
    const status =
      providerCheck.status === "MISMATCH"
        ? "FAILED"
        : "INCONCLUSIVE";

    stages.push(
      makeStage(
        "provider",
        {
          status,
          summary: providerCheck.summary,
          evidence: [
            {
              description: providerCheck.summary,
              sourceUrl: proposal.provider.website,
            },
          ],
        },
        new Date().toISOString(),
      ),
    );

    const decision =
      status === "FAILED" ? "REJECTED" : "PENDING";

    const report = buildVerificationReport(
      stages,
      decision,
      startedAt,
      [providerCheck.summary],
    );

    return {
      decision,
      report,
      issues: [providerCheck.summary],
    };
  }

  const provider = getTrustedProviderReference(
    providerCheck.providerId,
  );

  if (!provider) {
    const report = buildVerificationReport(
      [],
      "PENDING",
      startedAt,
      ["تعذر العثور على الجهة في سجل الجهات المعتمدة."],
    );

    return {
      decision: "PENDING",
      report,
      issues: ["الجهة غير موجودة في سجل الجهات."],
    };
  }

  stages.push(
    makeStage(
      "provider",
      {
        status: "PASSED",
        summary: `تطابق نطاق المورد مع الجهة المسجلة: ${provider.name}.`,
        evidence: [
          {
            description: "النطاق موجود ضمن النطاقات المسموحة للجهة.",
            sourceUrl: proposal.provider.website,
            sourceName: provider.name,
          },
          {
            description: `مستوى الثقة المسجل: ${provider.trustLevel}.`,
            sourceName: provider.name,
          },
        ],
      },
      new Date().toISOString(),
    ),
  );

  const request = await requestVerifiedResource(
    provider.id,
    proposal.canonicalUrl,
  );

  if (request.status !== "SUCCESS" || !request.body) {
    const retry = request.status === "RETRY_PENDING";

    const report = buildVerificationReport(
      stages,
      retry ? "RETRY_PENDING" : "REJECTED",
      startedAt,
      [request.summary],
    );

    return {
      decision: retry ? "RETRY_PENDING" : "REJECTED",
      report,
      issues: [request.summary],
    };
  }
stages.push(
  makeStage(
    "link",
    {
      status: "PASSED",
      summary: "تم الوصول إلى المورد عبر اتصال HTTPS آمن.",
      evidence: [
        {
          description: `HTTP ${request.httpStatus ?? "غير معروف"} — ${request.contentType ?? "نوع المحتوى غير معروف"}.`,
          sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          sourceName: provider.name,
        },
      ],
    },
    new Date().toISOString(),
  ),
);
  const contentType = request.contentType
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (
    contentType !== "text/html" &&
    contentType !== "text/plain"
  ) {
    const report = buildVerificationReport(
      stages,
      "RETRY_PENDING",
      startedAt,
      ["نوع المحتوى لا تدعمه أداة الاستخراج الحالية."],
    );

    return {
      decision: "RETRY_PENDING",
      report,
      issues: ["المحتوى يحتاج إلى أداة استخراج متخصصة."],
    };
  }

  const rawContent = request.body.toString("utf8");

  const extracted =
    contentType === "text/html"
      ? extractHtmlResourceContent(rawContent)
      : {
          title: null,
          description: null,
          headings: [],
          text: rawContent.slice(0, 100_000),
        };


  const identityContent = [
    extracted.title ?? "",
    ...extracted.headings,
  ].join("\n");

  const identityMatched = containsMeaningfulPhrase(
    identityContent,
    localizedValues(proposal.title),
  );

  stages.push(
    makeStage(
      "identity",
      {
        status: identityMatched ? "PASSED" : "INCONCLUSIVE",
        summary: identityMatched
          ? "عنوان المورد ظاهر في عنوان الصفحة أو عناوينها."
          : "لم يتوفر دليل كافٍ لتأكيد هوية المورد.",
        evidence: [
          {
            description: extracted.title
              ? `عنوان الصفحة: ${extracted.title}`
              : "عنوان الصفحة غير متوفر.",
            sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          },
          ...extracted.headings.slice(0, 5).map((heading) => ({
            description: `عنوان فرعي: ${heading}`,
            sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          })),
        ],
      },
      new Date().toISOString(),
    ),
  );

  // لا نستخدم عنوان الصفحة أو وصف AI كدليل على المهارات.
  const learningContent = [
    ...extracted.headings,
    extracted.text,
  ].join("\n");

  const contentPassed =
    identityMatched && learningContent.trim().length >= 120;

  stages.push(
    makeStage(
      "content",
      {
        status: contentPassed ? "PASSED" : "INCONCLUSIVE",
        summary: contentPassed
          ? "تم التحقق من هوية المورد واستخراج محتوى تعليمي كافٍ."
          : "المحتوى المستخرج غير كافٍ لإثبات هوية المورد ومحتواه.",
        evidence: [
          {
            description: `نوع المحتوى: ${contentType}.`,
            sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          },
          {
            description: `طول النص التعليمي المستخرج: ${learningContent.length} حرف.`,
            sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          },
        ],
      },
      new Date().toISOString(),
    ),
  );

  const resolvedSkills = resolveProposalSkills(proposal);
  const resolvedCategories = resolveProposalCategories(proposal);

  const matchedSkills = resolvedSkills.filter((skill) =>
    containsMeaningfulPhrase(learningContent, [
      skill.name,
      ...proposal.skills
        .filter(
          (item) =>
            resolveSkill(item.name)?.skill.id === skill.id,
        )
        .map((item) => item.name),
    ]),
  );

  const primarySkillMatched = matchedSkills.some(
    (skill) => skill.relevance === "primary",
  );

  const relevancePassed =
    contentPassed &&
    primarySkillMatched &&
    resolvedCategories.length > 0;

  stages.push(
    makeStage(
      "relevance",
      {
        status: relevancePassed ? "PASSED" : "INCONCLUSIVE",
        summary: relevancePassed
          ? "المحتوى يثبت وجود مهارة أساسية مقترحة ضمن تصنيف معروف."
          : "لم يتوفر دليل كافٍ على تعليم المهارات الأساسية المقترحة.",
        evidence: matchedSkills.map((skill) => ({
          description: `المحتوى التعليمي يتضمن المهارة: ${skill.name}.`,
          sourceUrl: request.finalUrl ?? proposal.canonicalUrl,
          sourceName: provider.name,
        })),
      },
      new Date().toISOString(),
    ),
  );


  const decision = determineDecision(stages);

  if (decision !== "VERIFIED") {
    const report = buildVerificationReport(
      stages,
      decision,
      startedAt,
      ["لم تجتز جميع مراحل التحقق المطلوبة."],
    );

    return {
      decision,
      report,
      issues: ["المورد لم يستوف شروط الاعتماد."],
    };
  }

  const identity = createResourceIdentity({
    canonicalUrl: proposal.canonicalUrl,
    providerId: provider.id,
    externalId: proposal.sourceMetadata?.externalId,
  });

  if (!identity) {
    const report = buildVerificationReport(
      stages,
      "RETRY_PENDING",
      startedAt,
      ["تعذر تكوين هوية ثابتة للمورد."],
    );

    return {
      decision: "RETRY_PENDING",
      report,
      issues: ["هوية المورد غير قابلة للتكوين."],
    };
  }

  const report = buildVerificationReport(
    stages,
    "VERIFIED",
    startedAt,
    ["اجتاز المورد مراحل التحقق المطلوبة."],
  );

  const resource = buildStoredResource(
    proposal,
    provider.id,
    provider.name,
    provider.website,
    provider.trustLevel,
    resolvedSkills,
    resolvedCategories,
    identity.identityKey,
    report,
    input.checkedBy,
  );

  return {
    decision: "VERIFIED",
    resource,
    report,
  };
}
