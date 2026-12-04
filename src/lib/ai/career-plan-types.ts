
import type { ResourceType } from "./career-resources/types";

export type CareerPlanResource = {
  title: string;
  type: ResourceType;
  url?: string;
  provider?: string;
  verificationProposal?: unknown;
};

export type CareerPlanMilestone = {
  title: string;
  description: string;
  durationWeeks: number;
  skills: string[];
  resources: CareerPlanResource[];
};

export type CareerPlan = {
  currentLevel: string;
  targetRole: string;
  strengths: string[];
  gaps: {
    skill: string;
    severity: "high" | "medium" | "low";
    reason: string;
  }[];
  milestones: CareerPlanMilestone[];
  recommendedProjects: {
    title: string;
    description: string;
    skills: string[];
  }[];
  estimatedWeeks: number;
};

export type CareerPlanSource = "AI" | "FALLBACK";

export type GeneratedCareerPlan = CareerPlan & {
  source: CareerPlanSource;
};
