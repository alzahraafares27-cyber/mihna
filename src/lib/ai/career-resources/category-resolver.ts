
import {
  TECH_CATEGORIES,
  TECH_CATEGORIES_BY_ID,
  type CategoryDefinition,
} from "./categories";

export type CategoryResolution = {
  category: CategoryDefinition;
  matchedBy: "id" | "name";
};

function normalizeCategoryText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[ؤئ]/g, (char) =>
      char === "ؤ" ? "و" : "ي"
    )
    .replace(/[._/\\-]+/g, " ")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function addUniqueMapping(
  map: Map<string, string | null>,
  key: string,
  categoryId: string,
): void {
  if (!key) {
    return;
  }

  if (!map.has(key)) {
    map.set(key, categoryId);
    return;
  }

  const existingId = map.get(key);

  if (existingId !== categoryId) {
    map.set(key, null);
  }
}

const categoriesByNormalizedName = new Map<string, string | null>();

for (const category of TECH_CATEGORIES) {
  if (category.name.en) {
    addUniqueMapping(
      categoriesByNormalizedName,
      normalizeCategoryText(category.name.en),
      category.id,
    );
  }

  if (category.name.ar) {
    addUniqueMapping(
      categoriesByNormalizedName,
      normalizeCategoryText(category.name.ar),
      category.id,
    );
  }
}

export function resolveCategory(
  value: string,
): CategoryResolution | null {
  const normalized = normalizeCategoryText(value);

  if (!normalized) {
    return null;
  }

  const directCategory = TECH_CATEGORIES_BY_ID.get(
    value.trim() as CategoryDefinition["id"],
  );

  if (directCategory) {
    return {
      category: directCategory,
      matchedBy: "id",
    };
  }

  if (!categoriesByNormalizedName.has(normalized)) {
    return null;
  }

  const categoryId = categoriesByNormalizedName.get(normalized);

  if (!categoryId) {
    return null;
  }

  const category = TECH_CATEGORIES_BY_ID.get(
    categoryId as CategoryDefinition["id"],
  );

  if (!category) {
    return null;
  }

  return {
    category,
    matchedBy: "name",
  };
}
