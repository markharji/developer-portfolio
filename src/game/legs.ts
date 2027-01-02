import type { IconId } from "@/data/icons";
import { game, roles, type RoleId, type SailColor } from "@/data/portfolio";
import { formatRange, roleAnchor } from "@/lib/roles";
import { findSkill } from "@/lib/skills";

/** The scene is the same in both themes, so its colours are fixed. */
const SAIL: Record<SailColor, string> = {
  shell: "#f1efe3",
  green: "#3fae74",
  red: "#e84f33",
  rose: "#d9487d",
  marigold: "#f5b82e",
};

export interface Leg {
  id: RoleId;
  anchor: string;
  company: string;
  title: string;
  range: string;
  note: string;
  color: string;
  skills: { name: string; icon: IconId | undefined }[];
}

/** One leg per job, oldest first, built from the same data as the page. */
export const legs: readonly Leg[] = [...roles].reverse().map((role) => ({
  id: role.id,
  anchor: roleAnchor(role.id),
  company: role.company,
  title: role.title,
  range: formatRange(role),
  note: game.log[role.id],
  color: SAIL[role.color],
  skills: role.tech.map((name) => ({ name, icon: findSkill(name)?.icon })),
}));

export const skillsPerLeg = legs.map((leg) => leg.skills.length);
export const totalSkills = skillsPerLeg.reduce((sum, count) => sum + count, 0);
