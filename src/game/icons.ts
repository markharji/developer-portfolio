import type { IconId } from "@/data/icons";
import { legs } from "./legs";

const SPRITE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/skill-icons.svg`;
const COLOR = "#0b2529";

function toImage(symbol: Element): Promise<HTMLImageElement> {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const { name, value } of symbol.attributes) if (name !== "id") svg.setAttribute(name, value);
  svg.setAttribute("width", "96");
  svg.setAttribute("height", "96");
  svg.setAttribute("color", COLOR);
  svg.innerHTML = symbol.innerHTML;
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  return image.decode().then(() => image);
}

/** Draws each skill's logo from the page's own sprite, keyed by skill name. */
export async function loadIcons(into: Map<string, HTMLImageElement>): Promise<void> {
  const response = await fetch(SPRITE);
  const sprite = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
  const loading = new Map<IconId, Promise<HTMLImageElement>>();
  const skills = legs.flatMap((leg) => leg.skills);
  await Promise.allSettled(
    skills.map(async ({ name, icon }) => {
      const symbol = icon && sprite.getElementById(icon);
      if (!icon || !symbol) return;
      const image = loading.get(icon) ?? toImage(symbol);
      loading.set(icon, image);
      into.set(name, await image);
    }),
  );
}
