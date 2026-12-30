import { roles, type Role, type RoleId, type SailColor, type YearMonth } from "@/data/portfolio";

const toMonths = (value: YearMonth): number => {
  const [year = 0, month = 1] = value.split("-").map(Number);
  return year * 12 + month;
};

/** Months in a role, counting both the first and the last month. */
export function tenureInMonths(role: Role, now: Date): number {
  const end = role.end === "present" ? now.getFullYear() * 12 + now.getMonth() + 1 : toMonths(role.end);
  return end - toMonths(role.start) + 1;
}

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const formatMonth = (value: YearMonth): string => monthYear.format(new Date(`${value}-01T00:00:00Z`));

export const formatRange = (role: Role): string =>
  `${formatMonth(role.start)} to ${role.end === "present" ? "present" : formatMonth(role.end)}`;

const rolesById = new Map<RoleId, Role>(roles.map((role) => [role.id, role]));

export function getRole(id: RoleId): Role {
  const role = rolesById.get(id);
  if (!role) throw new Error(`Unknown role: ${id}`);
  return role;
}

export const sailVar = (color: SailColor): string => `var(--sail-${color})`;

export const roleAnchor = (id: RoleId): string => `role-${id}`;
