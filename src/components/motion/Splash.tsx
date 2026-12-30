import type { PointerEvent } from "react";

/** Records where the pointer crossed the edge so the colour starts there. */
export function trackSplash(event: PointerEvent<HTMLElement>) {
  const target = event.currentTarget;
  const box = target.getBoundingClientRect();
  target.style.setProperty("--splash-x", `${event.clientX - box.left}px`);
  target.style.setProperty("--splash-y", `${event.clientY - box.top}px`);
}

/** Put inside an element with the `splash` class. */
export function Splash() {
  return <span aria-hidden="true" data-splash className="splash-fill" />;
}
