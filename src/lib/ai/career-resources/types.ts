
export type ResourceLanguage =
  | "ar"
  | "en"
  | "bilingual"
  | "multilingual";

export type LanguageProficiency =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "unknown";

export type ResourceLanguageRequirements = {
  ar?: LanguageProficiency;
  en?: LanguageProficiency;
};

export type ResourceLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "all";

export type ResourceType =
  | "platform"
  | "course"
  | "documentation"
  | "book"
  | "article"
  | "tutorial"
  | "project"
  | "roadmap"
  | "practice"
  | "certification"
  | "video";

export type ResourceAccess =
  | "free"
  | "freemium"
  | "paid"
  | "subscription"
  | "unknown";

export type ResourceTrustLevel =
  | "official"
  | "academic"
  | "established_provider"
  | "community"
  | "unverified";

export type ResourceVerificationStatus =
  | "verified"
  | "needs_review"
  | "broken"
  | "unverified";

export type ResourceLifecycleStatus =
  | "PENDING"
  | "RETRY_PENDING"
  | "VERIFIED"
  | "REJECTED";

export type ResourceVerificationStageStatus =
  | "PASSED"
  | "FAILED"
  | "INCONCLUSIVE";

export type ResourceVerificationStage =
  | "identity"
  | "provider"
  | "link"
  | "content"
  | "relevance";

export type ResourceVerificationEvidence = {
  stage: ResourceVerificationStage;
  status: ResourceVerificationStageStatus;
  checkedAt: string;
  summary: string;
  evidence: Array<{
    description: string;
    sourceUrl?: string;
    sourceName?: string;
    observedAt?: string;
  }>;
};

export type ResourceVerificationReport = {
  version: 1;
  decision: ResourceLifecycleStatus;
  startedAt: string;
  completedAt: string | null;
  stages: ResourceVerificationEvidence[];
  reasons: string[];
};

export type ResourceSource =
  | "AI"
  | "CATALOG";

export type TechCategory =
  | "frontend"
  | "backend"
  | "fullstack"
  | "mobile"
  | "database"
  | "data_science"
  | "artificial_intelligence"
  | "machine_learning"
  | "cybersecurity"
  | "devops"
  | "cloud"
  | "testing"
  | "programming_fundamentals"
  | "software_engineering"
  | "ui_ux"
  | "other";

export type ResourceSkill = {
  id: string;
  name: string;
  relevance: "primary" | "secondary";
};

export type ResourceProvider = {
  id: string;
  name: string;
  website?: string;
  trustLevel: ResourceTrustLevel;
};

export type LocalizedText = {
  ar?: string;
  en?: string;
};
export type ProposedResourceSkill = {
  name: string;
  relevance: "primary" | "secondary";
};

export type ProposedCareerLearningResource = {
  title: LocalizedText;
  description: LocalizedText;

  canonicalUrl?: string;

  provider: {
    name: string;
    website?: string;
  };

  type: ResourceType;
  languages: ResourceLanguage[];
  languageRequirements?: ResourceLanguageRequirements;
  levels: ResourceLevel[];

  // أسماء أو معرفات أولية، تُحلّل لاحقًا عبر القواميس المعتمدة.
  categories: string[];
  skills: ProposedResourceSkill[];

  access: ResourceAccess;
  requiresRegistration?: boolean;

  sourceMetadata?: {
    externalId?: string;
    originalLanguage?: string;
    license?: string;
  };
};
export type CareerLearningResource = {
  id: string;

  title: LocalizedText;
  description: LocalizedText;

  canonicalUrl?: string;
  provider: ResourceProvider;

  type: ResourceType;
  languages: ResourceLanguage[];
  languageRequirements?: ResourceLanguageRequirements;
  levels: ResourceLevel[];
  categories: TechCategory[];

  skills: ResourceSkill[];

  access: ResourceAccess;
  requiresRegistration?: boolean;

  trustLevel: ResourceTrustLevel;

  verification: {
    status: ResourceVerificationStatus;
    lastCheckedAt: string | null;
    checkedBy?: string;
    notes?: string;
  };

  sourceMetadata?: {
    externalId?: string;
    originalLanguage?: string;
    license?: string;
  };

  createdAt: string;
  updatedAt: string;
};

export type StoredCareerLearningResource = {
  id: string;
  identityKey: string;

  title: LocalizedText;
  description: LocalizedText;

  canonicalUrl?: string | null;
  provider: ResourceProvider;

  type: ResourceType;
  languages: ResourceLanguage[];
  languageRequirements?: ResourceLanguageRequirements | null;
  levels: ResourceLevel[];
  categories: TechCategory[];
  skills: ResourceSkill[];

  access: ResourceAccess;
  requiresRegistration?: boolean | null;

  trustLevel: ResourceTrustLevel;

  status: ResourceLifecycleStatus;
  verificationStatus: ResourceVerificationStatus;

  lastCheckedAt: string | null;
  checkedBy?: string | null;
  verificationNotes?: string | null;
  verificationEvidence?: ResourceVerificationReport | null;

  source: ResourceSource;
  sourceMetadata?: {
    externalId?: string;
    originalLanguage?: string;
    license?: string;
  } | null;

  createdAt: string;
  updatedAt: string;
};

export type CareerResourceSearchOptions = {
  skills?: string[];
  categories?: TechCategory[];
  languages?: ResourceLanguage[];
  preferredLanguage?: "ar" | "en";
  englishLevel?: LanguageProficiency;
  levels?: ResourceLevel[];
  types?: ResourceType[];
  access?: ResourceAccess[];
  limit?: number;
};

export type CareerResourceRecommendation = {
  resourceId: string;
  matchedSkills: string[];
  relevanceScore: number;
  recommendationReason: LocalizedText;
};

export type CareerResourceCatalog = {
  version: string;
  updatedAt: string;
  resources: CareerLearningResource[];
};
