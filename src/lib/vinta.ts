import { roles, type RoleId } from "@/data/portfolio";
import { roleAnchor, sailVar, tenureInMonths } from "./roles";

/** The boat's outline, drawn in a 400 by 460 box. */
export const VINTA = {
  viewBox: "0 0 400 460",
  sail: "M24 118 Q196 26 380 14 L352 336 Q196 376 58 350 Z",
  mast: "M210 66 L204 412",
  spar: "M20 121 Q196 26 386 12",
  hull: "M8 392 Q200 420 392 384 Q352 446 206 446 Q60 446 8 392 Z",
} as const;

const SAIL_LEFT = 24;
const SAIL_WIDTH = 356;

export interface Stripe {
  id: RoleId;
  anchor: string;
  company: string;
  tenure: string;
  color: string;
  x: number;
  width: number;
}

function formatTenure(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr`, rest && `${rest} mo`].filter(Boolean).join(" ");
}

/** One stripe per role, oldest first, each as wide as the time spent there. */
export function sailStripes(now: Date): Stripe[] {
  const tenures = [...roles].reverse().map((role) => ({ role, months: tenureInMonths(role, now) }));
  const total = tenures.reduce((sum, { months }) => sum + months, 0);
  let x = SAIL_LEFT;
  return tenures.map(({ role, months }) => {
    const width = (months / total) * SAIL_WIDTH;
    const stripe: Stripe = {
      id: role.id,
      anchor: roleAnchor(role.id),
      company: role.company,
      tenure: formatTenure(months),
      color: sailVar(role.color),
      x,
      width,
    };
    x += width;
    return stripe;
  });
}
