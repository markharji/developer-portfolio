import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
  return () => observer.disconnect();
}

/** False while the loading screen covers the page, so entrances wait for it. */
export const usePageRevealed = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.intro !== "build",
    () => false,
  );
