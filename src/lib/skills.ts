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

/** The sail's yellow, for ideas without a logo and black-and-white brands. */
export const CONCEPT_COLOR = "#f5b82e";

/** Logo colour nudged toward the text colour so dark logos stay visible on either theme. */
export function logoColor(color: string | undefined): string {
  if (!color) return "var(--ink)";
  if (color === CONCEPT_COLOR) return "var(--concept)";
  return `color-mix(in oklab, ${color} 82%, var(--ink))`;
}
