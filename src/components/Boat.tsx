import type { SVGProps } from "react";
import { VINTA, type Stripe } from "@/lib/vinta";

interface BoatProps extends SVGProps<SVGSVGElement> {
  stripes: readonly Stripe[];
  /** Unique per page: names the shape that trims the stripes. */
  clipId: string;
  color: string;
  lineWidth: number;
}

/** The vinta as a still drawing. */
export function Boat({ stripes, clipId, color, lineWidth, ...props }: BoatProps) {
  return (
    <svg viewBox={VINTA.viewBox} aria-hidden="true" {...props}>
      <defs>
        <clipPath id={clipId}>
          <path d={VINTA.sail} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {stripes.map((stripe) => (
          <rect key={stripe.id} x={stripe.x} width={stripe.width + 0.75} height={390} fill={stripe.color} />
        ))}
      </g>
      <path d={VINTA.mast} stroke={color} strokeWidth={lineWidth} strokeLinecap="round" />
      <path d={VINTA.spar} stroke={color} strokeWidth={lineWidth} strokeLinecap="round" fill="none" />
      <path d={VINTA.hull} fill={color} />
    </svg>
  );
}
