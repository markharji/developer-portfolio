import type { MouseEvent, PointerEvent } from "react";

/** Records where the pointer crossed the edge so the colour starts there. */
export function trackSplash(event: PointerEvent<HTMLElement>) {
  const target = event.currentTarget;
  const box = target.getBoundingClientRect();
  target.style.setProperty("--splash-x", `${event.clientX - box.left}px`);
  target.style.setProperty("--splash-y", `${event.clientY - box.top}px`);
}

const FLOOD_MS = 1400;

/** Touch has no hover, so a tap floods the element for a moment instead. */
export function tapSplash(event: MouseEvent<HTMLElement>) {
  if (!window.matchMedia("(hover: none)").matches) return;
  const target = event.currentTarget;
  target.dataset.flooded = "";
  window.setTimeout(() => delete target.dataset.flooded, FLOOD_MS);
}

/** Put inside an element with the `splash` class. */
export function Splash() {
  return <span aria-hidden="true" data-splash className="splash-fill" />;
}
