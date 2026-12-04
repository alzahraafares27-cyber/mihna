
import type {
  CareerLearningResource,
  CareerResourceCatalog,
} from "./types";

import { OFFICIAL_RESOURCES } from "./resources/official";
import { ARABIC_RESOURCES } from "./resources/arabic";
import { INTERNATIONAL_RESOURCES } from "./resources/international";
import { BOOK_RESOURCES } from "./resources/books";
import { ROADMAP_RESOURCES } from "./resources/roadmaps";

export const CAREER_RESOURCE_CATALOG_VERSION = "1.0.0";

export const CAREER_RESOURCES: CareerLearningResource[] = [
  ...OFFICIAL_RESOURCES,
  ...ARABIC_RESOURCES,
  ...INTERNATIONAL_RESOURCES,
  ...BOOK_RESOURCES,
  ...ROADMAP_RESOURCES,
];

export const CAREER_RESOURCE_CATALOG: CareerResourceCatalog = {
  version: CAREER_RESOURCE_CATALOG_VERSION,
  updatedAt: "2026-12-01",
  resources: CAREER_RESOURCES,
};

export const CAREER_RESOURCES_BY_ID = new Map(
  CAREER_RESOURCES.map((resource) => [resource.id, resource])
);

export function getCareerResourceById(
  id: string
): CareerLearningResource | undefined {
  return CAREER_RESOURCES_BY_ID.get(id);
}

export function getCareerResourcesBySkill(
  skillId: string
): CareerLearningResource[] {
  return CAREER_RESOURCES.filter((resource) =>
    resource.skills.some((skill) => skill.id === skillId)
  );
}

export function getCareerResourcesByCategory(
  categoryId: CareerLearningResource["categories"][number]
): CareerLearningResource[] {
  return CAREER_RESOURCES.filter((resource) =>
    resource.categories.includes(categoryId)
  );
}
