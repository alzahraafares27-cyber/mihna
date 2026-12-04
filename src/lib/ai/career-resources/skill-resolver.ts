
import { SKILL_ALIASES } from "./aliases";
import { SKILLS, SKILLS_BY_ID, type SkillDefinition } from "./skills";

export type SkillResolution = {
  skill: SkillDefinition;
  matchedBy: "id" | "alias" | "name";
};

function normalizeSkillText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[._/\\-]+/g, " ")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function addUniqueMapping(
  map: Map<string, string | null>,
  key: string,
  skillId: string,
): void {
  if (!key) {
    return;
  }

  if (!map.has(key)) {
    map.set(key, skillId);
    return;
  }

  const existingId = map.get(key);

  if (existingId !== skillId) {
    map.set(key, null);
  }
}

const aliasesByNormalizedName = new Map<string, string | null>();

for (const [alias, skillId] of Object.entries(SKILL_ALIASES)) {
  addUniqueMapping(
    aliasesByNormalizedName,
    normalizeSkillText(alias),
    skillId,
  );
}

const skillsByNormalizedName = new Map<string, string | null>();

for (const skill of SKILLS) {
  if (skill.name.en) {
    addUniqueMapping(
      skillsByNormalizedName,
      normalizeSkillText(skill.name.en),
      skill.id,
    );
  }

  if (skill.name.ar) {
    addUniqueMapping(
      skillsByNormalizedName,
      normalizeSkillText(skill.name.ar),
      skill.id,
    );
  }
}

export function resolveSkill(value: string): SkillResolution | null {
  const normalized = normalizeSkillText(value);

  if (!normalized) {
    return null;
  }

  const directSkill = SKILLS_BY_ID.get(value.trim());

  if (directSkill) {
    return {
      skill: directSkill,
      matchedBy: "id",
    };
  }

  if (aliasesByNormalizedName.has(normalized)) {
    const aliasSkillId = aliasesByNormalizedName.get(normalized);

    if (!aliasSkillId) {
      return null;
    }

    const skill = SKILLS_BY_ID.get(aliasSkillId);

    if (!skill) {
      return null;
    }

    return {
      skill,
      matchedBy: "alias",
    };
  }

  if (skillsByNormalizedName.has(normalized)) {
    const namedSkillId = skillsByNormalizedName.get(normalized);

    if (!namedSkillId) {
      return null;
    }

    const skill = SKILLS_BY_ID.get(namedSkillId);

    if (!skill) {
      return null;
    }

    return {
      skill,
      matchedBy: "name",
    };
  }

  return null;
}
