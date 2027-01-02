import { expect, test, type Page } from "@playwright/test";

/** Collects anything the browser complains about while a test runs. */
function watchConsole(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

// The loading screen has its own tests; everywhere else it counts as seen.
test.beforeEach(async ({ page }, { titlePath }) => {
  if (titlePath.includes("loading screen")) return;
  await page.addInitScript(() => sessionStorage.setItem("intro", "1"));
});

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 300) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(60);
  }
}

test("loads clean, fits the viewport and reveals everything on scroll", async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mark Harji Quine Mating");
  await scrollThrough(page);
  await expect
    .poll(() =>
      page.locator("[data-motion]").evaluateAll((nodes) => nodes.filter((n) => getComputedStyle(n).opacity !== "1").length),
    )
    .toBe(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test("hero plays in order: name, headline, then buttons", async ({ page }) => {
  await page.goto("./", { waitUntil: "commit" });
  const order = await page.evaluate(async () => {
    const opacity = (node: Element | null | undefined) => (node ? Number(getComputedStyle(node).opacity) : 0);
    const started: string[] = [];
    while (started.length < 3) {
      await new Promise(requestAnimationFrame);
      const parts: [string, Element | null | undefined][] = [
        ["name", document.querySelector("h1 [data-motion]")],
        ["headline", document.querySelector("h1 + div p [data-motion]")],
        ["buttons", document.querySelector('a[href="#work"].bg-marigold')?.closest("[data-motion]")],
      ];
      for (const [label, node] of parts) if (!started.includes(label) && opacity(node) > 0.3) started.push(label);
    }
    return started;
  });
  expect(order).toEqual(["name", "headline", "buttons"]);
});

test("scroll progress and timeline fill follow the page", async ({ page }) => {
  await page.goto("./");
  const scale = (id: string, axis: "a" | "d") =>
    page.getByTestId(id).evaluate((node, key) => {
      const { transform } = getComputedStyle(node);
      return transform === "none" ? 1 : new DOMMatrix(transform)[key];
    }, axis);
  await expect.poll(() => scale("scroll-progress", "a")).toBeLessThan(0.05);
  await expect.poll(() => scale("timeline-fill", "d")).toBeLessThan(0.05);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect.poll(() => scale("scroll-progress", "a")).toBeGreaterThan(0.95);
  await expect.poll(() => scale("timeline-fill", "d")).toBeGreaterThan(0.95);
});

test("theme toggle works and is remembered", async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  expect(problems).toEqual([]);
});

test("project filter narrows the grid", async ({ page }) => {
  await page.goto("./");
  const cards = page.locator("#work li");
  await expect(cards).toHaveCount(6);
  await page.getByRole("button", { name: "AI", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Data", exact: true }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(cards).toHaveCount(6);
});

test("case-study drawer opens, holds focus and closes from the keyboard", async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto("./");
  const opener = page.getByRole("button", { name: "Serverless microservices with automated delivery" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (const name of ["Problem", "Architecture", "Stack", "Impact"]) {
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
  }
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#site")))).toBe(false);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(problems).toEqual([]);
});

test("skill tabs move with the arrow keys", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("tab", { name: "AI and LLMs" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Frontend" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("Next.js");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Ways of working" })).toHaveAttribute("aria-selected", "true");
});

test("longer roles unfold and fold again", async ({ page }) => {
  await page.goto("./");
  const role = page.locator("#role-resman");
  await role.getByRole("button", { name: "Show 2 more about ResMan" }).click();
  await expect(role.getByText("Shape requirements and technical roadmaps")).toBeVisible();
  await role.getByRole("button", { name: "Show less about ResMan" }).click();
  await expect(role.getByText("Shape requirements and technical roadmaps")).toHaveCount(0);
});

test("every skill has an icon in the sprite", async ({ page, request }) => {
  await page.goto("./");
  const sprite = await (await request.get("skill-icons.svg")).text();
  for (const tab of await page.getByRole("tab").all()) {
    await tab.click();
    const refs = await page.locator("#skill-panel use").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href") ?? ""));
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(sprite).toContain(`id="${ref.split("#")[1]}"`);
  }
});

test("email button leans toward the pointer and springs back", async ({ page }) => {
  await page.goto("./");
  const button = page.getByRole("link", { name: "Email Mark" });
  await expect(button).toBeVisible();
  await page.waitForTimeout(2200);
  const shift = () => button.evaluate((node) => Math.abs(new DOMMatrix(getComputedStyle(node).transform).e));
  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width - 6, box.y + box.height / 2, { steps: 5 });
  await expect.poll(shift).toBeGreaterThan(8);
  await page.mouse.move(5, 5);
  await expect.poll(shift).toBeLessThan(0.5);
});

test("navbar marks the section being read", async ({ page }) => {
  await page.goto("./");
  await page.locator("#skills").evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
  await expect(page.getByRole("navigation", { name: "Main" }).locator("[aria-current]")).toHaveText("Skills");
});

test("resume can be downloaded from the hero and the footer", async ({ page }) => {
  await page.goto("./");
  const links = page.getByRole("link", { name: "Download resume" });
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) expect(await link.getAttribute("href")).toContain("export=download");
});

test("a tapped or hovered skill card stays readable", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("tab", { name: "Frontend" }).click();
  // Let the tiles spring into place before pointing at them.
  await page.waitForTimeout(1500);
  for (const tile of await page.locator("#skill-panel li .splash").all()) {
    await tile.hover();
    await page.waitForTimeout(250);
    const ratios = await tile.evaluate((node) => {
      const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const luminance = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const flood = luminance(getComputedStyle(node.querySelector("[data-splash]")!).backgroundColor);
      return [node, node.querySelector("[data-logo]")!].map((part) => {
        const ink = luminance(getComputedStyle(part).color);
        return (Math.max(ink, flood) + 0.05) / (Math.min(ink, flood) + 0.05);
      });
    });
    for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(4.45);
  }
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("tapping a skill card floods it and recolours the logo", async ({ page }) => {
    await page.goto("./");
    await page.getByRole("tab", { name: "Frontend" }).tap();
    await page.waitForTimeout(1500);
    const tile = page.locator("#skill-panel li .splash").filter({ hasText: "TypeScript" });
    await tile.tap();
    await expect(tile.locator("[data-logo]")).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(tile).toHaveCSS("color", "rgb(255, 255, 255)");
  });
});

test("email can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./");
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("button", { name: "Email copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("@");
});

test("skill cards tilt toward the pointer and level out", async ({ page }) => {
  await page.goto("./");
  const card = page.locator("#skill-panel li .splash").first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const lean = () => card.evaluate((node) => Math.abs(new DOMMatrix(getComputedStyle(node).transform).m13));
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width - 8, box.y + 8, { steps: 4 });
  await expect.poll(lean).toBeGreaterThan(0.2);
  await page.mouse.move(2, 2);
  await expect.poll(lean).toBeLessThan(0.005);
});

test("film waits to be played, then dims the page", async ({ page, request }) => {
  const requested: string[] = [];
  page.on("request", (req) => requested.push(req.url()));
  await page.goto("./");
  const video = page.locator("#film video");
  const lights = page.getByTestId("house-lights");
  await page.locator(".film-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  expect(requested.some((url) => url.endsWith(".mp4"))).toBe(false);
  await expect(video).toBeHidden();
  const file = new URL((await video.getAttribute("src"))!, page.url());
  expect((await request.head(file.href)).ok()).toBe(true);

  await page.getByRole("button", { name: "Play film" }).click();
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("controls");
  await expect(video).toBeFocused();
  await expect(page.locator(".film-stage")).toBeInViewport({ ratio: 0.99 });
  await expect.poll(() => requested.some((url) => url.endsWith(".mp4"))).toBe(true);

  // Playback itself depends on the browser's codecs, so drive the events.
  await video.dispatchEvent("play");
  await expect(lights).toHaveCSS("opacity", "1");
  await video.dispatchEvent("ended");
  await expect(lights).toHaveCSS("opacity", "0");
  await expect(video).toBeHidden();
});

test("film layers move at their own speeds and the sail opens fully", async ({ page }) => {
  await page.goto("./");
  const read = () =>
    page.evaluate(() => {
      const shift = (name: string) => parseFloat(getComputedStyle(document.querySelector(name)!).translate) || 0;
      return { boat: shift(".film-boat"), near: shift(".film-near"), mask: getComputedStyle(document.querySelector(".film-stage")!).clipPath };
    });
  const place = (edge: ScrollLogicalPosition) =>
    page.locator(".film-stage").evaluate((node, block) => node.scrollIntoView({ block, behavior: "instant" }), edge);
  await place("end");
  await page.waitForTimeout(100);
  const before = await read();
  await place("start");
  await page.waitForTimeout(100);
  const after = await read();
  expect(after.boat).toBeGreaterThan(before.boat);
  expect(after.near).toBeLessThan(before.near);
  expect(after.mask).toBe("polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)");
});

test("spotlight follows the mouse in the dark theme only", async ({ page }) => {
  await page.goto("./");
  const light = page.getByTestId("spotlight");
  await page.mouse.move(150, 300);
  await expect(light).toHaveCSS("opacity", "1");
  const box = (await light.boundingBox())!;
  expect(Math.round(box.x + box.width / 2)).toBe(150);
  expect(Math.round(box.y + box.height / 2)).toBe(300);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(light).toBeHidden();
});

test("navbar stays in place while scrolling", async ({ page }) => {
  await page.goto("./");
  const top = () => page.locator(".glass").evaluate((node) => Math.round(node.getBoundingClientRect().top));
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
  const first = await top();
  await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" }));
  expect(await top()).toBe(first);
});

test("first Tab stop is the skip link", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("content shows without parallax or console noise", async ({ page }) => {
    const problems = watchConsole(page);
    await page.goto("./");
    await expect(page.getByRole("link", { name: "See the work" })).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
    await page.waitForTimeout(200);
    const transform = await page.getByTestId("hero-visual").evaluate((node) => getComputedStyle(node).transform);
    expect(transform).toBe("none");
    await expect(page.locator(".film-stage")).toHaveCSS("clip-path", "none");
    await expect(page.locator(".film-boat")).toHaveCSS("translate", "none");
    await scrollThrough(page);
    expect(problems).toEqual([]);
  });
});

test.describe("loading screen", () => {
  const stage = (page: Page) => page.evaluate(() => document.documentElement.dataset.intro ?? "done");

  test("builds the vinta, sails off, then the name comes in", async ({ page }) => {
    const problems = watchConsole(page);
    await page.goto("./");
    const intro = page.getByTestId("intro");
    await expect(intro).toBeVisible();
    expect(await stage(page)).toBe("build");
    const word = page.locator("h1 [data-motion]").first();
    expect(Number(await word.evaluate((node) => getComputedStyle(node).opacity))).toBe(0);
    await expect.poll(() => stage(page)).toBe("done");
    await expect(intro).toBeHidden();
    await expect(word).toHaveCSS("opacity", "1");
    expect(problems).toEqual([]);
  });

  test("shows once per visit", async ({ page }) => {
    await page.goto("./");
    await expect.poll(() => stage(page)).toBe("done");
    await page.reload();
    expect(await stage(page)).toBe("done");
    await expect(page.getByTestId("intro")).toBeHidden();
  });

  test("any key skips it", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByTestId("intro")).toBeVisible();
    await page.keyboard.press("Escape");
    expect(await stage(page)).not.toBe("build");
  });

  test("stays away from section links and reduced motion", async ({ page }) => {
    await page.goto("./#skills");
    await expect(page.getByTestId("intro")).toBeHidden();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => sessionStorage.clear());
    await page.goto("./?still");
    await expect(page.getByTestId("intro")).toBeHidden();
    await expect(page.getByRole("link", { name: "See the work" })).toBeVisible();
  });
});

test.describe("sailing game", () => {
  const openGame = async (page: Page) => {
    await page.goto("./");
    await page.locator("#play").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Set sail" }).click();
    await expect(page.locator(".voyage")).toHaveAttribute("data-phase", "sailing");
  };

  test("steering with the arrow keys reaches the finish line", async ({ page }) => {
    test.setTimeout(150_000);
    const problems = watchConsole(page);
    await openGame(page);
    const finish = page.getByRole("heading", { name: "You sailed all the way to today" });
    await page.keyboard.down("ArrowRight");
    for (let turn = 0; turn < 170 && !(await finish.isVisible()); turn += 1) {
      await page.keyboard.press(turn % 2 ? "ArrowUp" : "ArrowDown", { delay: 600 });
    }
    await page.keyboard.up("ArrowRight");
    await expect(finish).toBeVisible();
    await expect(page.getByRole("button", { name: "Sail again" })).toBeFocused();
    await expect(page.locator(".voyage-log[data-done]")).toHaveCount(5);
    await page.getByRole("button", { name: "Sail again" }).click();
    await expect(page.locator(".voyage-log[data-done]")).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test("arrow keys steer the boat and do not scroll the page", async ({ page }) => {
    await openGame(page);
    await page.waitForTimeout(600);
    const before = await page.evaluate(() => scrollY);
    await page.keyboard.press("ArrowDown", { delay: 300 });
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });

  test("pauses with Escape and when focus or the view leaves", async ({ page }) => {
    await openGame(page);
    const stage = page.locator(".voyage");
    await page.keyboard.press("Escape");
    await expect(stage).toHaveAttribute("data-phase", "paused");
    await expect(page.getByRole("button", { name: "Keep sailing" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(stage).toHaveAttribute("data-phase", "sailing");
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(stage).toHaveAttribute("data-phase", "paused");
  });

  test("a held pointer pulls the boat along", async ({ page }) => {
    await openGame(page);
    await page.waitForTimeout(600);
    const box = (await page.locator(".voyage").boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.65);
    await page.mouse.down();
    await expect(page.locator(".voyage-top")).toContainText(/[1-9]\d*\/\d+/, { timeout: 15_000 });
    await page.mouse.up();
  });
});
