import { skillGroups, type Skill } from "@/data/portfolio";

const plain = (name: string) => name.replace(/\s*\(.*\)$/, "");

const byName = new Map<string, Skill>(
  skillGroups.flatMap((group) => group.skills.map((skill): [string, Skill] => [plain(skill.name), skill])),
);

/** Tools that appear in a role but not in the skills list. */
const extras: Record<string, Skill> = {
  "Azure DevOps": { name: "Azure DevOps", icon: "azuredevops", color: "#0078d4" },
  "Google Maps API": { name: "Google Maps API", icon: "googlemaps", color: "#4285f4" },
};

export const findSkill = (name: string): Skill | undefined => byName.get(name) ?? extras[name];

/** Logo colour nudged toward the text colour so dark logos stay visible on either theme. */
export const logoColor = (color: string | undefined): string =>
  color ? `color-mix(in oklab, ${color} 80%, var(--ink))` : "var(--ink)";
