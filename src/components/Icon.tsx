import type { IconId } from "@/data/icons";

const SPRITE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/skill-icons.svg`;

/** Decorative: always sits beside a text label. */
export function Icon({ id, className = "size-5" }: { id: IconId; className?: string }) {
  return (
    <svg aria-hidden="true" className={className}>
      <use href={`${SPRITE}#${id}`} />
    </svg>
  );
}
