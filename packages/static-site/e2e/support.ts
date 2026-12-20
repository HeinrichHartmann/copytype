// Shared helpers of the journeys: a deterministic browser page and `step`,
// which takes a named screenshot with a caption for the gallery.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, type Page, test as base } from "@playwright/test";

export { expect };

const here = dirname(fileURLToPath(import.meta.url));
export const galleryOut = join(here, "..", "gallery", "out");

/** The fixed wall clock of all journeys. */
export const fixedTime = new Date("2025-01-15T10:00:00Z");

/** Replaces Math.random by a small seeded generator (mulberry32). */
const seedRandom = (seed: number) => {
  let a = seed;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Makes the page look the same on every run: no animation, no caret blink. */
const freezeCss = `
*, *::before, *::after {
  animation: none !important;
  transition: none !important;
  caret-color: transparent !important;
}
`;

export const test = base.extend({
  page: async ({ page }, run) => {
    await page.addInitScript(seedRandom, 12345);
    await page.clock.setFixedTime(fixedTime);
    await page.addInitScript((css) => {
      document.addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
      });
    }, freezeCss);
    await run(page);
  },
});

type Entry = { file: string; name: string; caption: string };
const journeys = new Map<string, Entry[]>();

/** The name of the running journey, taken from its spec file name. */
function journeyName(): string {
  return basename(test.info().file).replace(/\.spec\.ts$/, "");
}

/**
 * Takes a screenshot of the current state and records it in the gallery.
 * Pass `settle: false` to catch a transient state (no wait for the network).
 * Steps are numbered in call order: `gallery/out/<journey>/<nn>-<name>.png`.
 */
export async function step(
  page: Page,
  name: string,
  caption: string,
  { settle = true }: { settle?: boolean } = {},
): Promise<void> {
  const journey = journeyName();
  const dir = join(galleryOut, journey);
  let entries = journeys.get(journey);
  if (entries == null) {
    entries = [];
    journeys.set(journey, entries);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
  }
  await page.evaluate(() => document.fonts.ready);
  if (settle) {
    await page.waitForLoadState("networkidle");
  }
  const file = `${String(entries.length + 1).padStart(2, "0")}-${name}.png`;
  await page.screenshot({
    path: join(dir, file),
    animations: "disabled",
    caret: "hide",
    // Speeds depend on real keystroke timing, which no fake clock covers.
    mask: [page.getByText("Last lesson:").locator("..")],
  });
  entries.push({ file, name, caption });
  writeFileSync(
    join(dir, "steps.json"),
    JSON.stringify({ journey, steps: entries }, null, 2),
  );
}

/** Pastes text anywhere outside a text field, like Ctrl+V would. */
export async function pasteText(page: Page, text: string): Promise<void> {
  await page.evaluate((text) => {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    const event = new ClipboardEvent("paste", {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    });
    (document.activeElement ?? document.body).dispatchEvent(event);
  }, text);
}

/** Dismisses the getting-started guide if it is showing; never waits for it. */
export async function dismissGuide(page: Page): Promise<void> {
  const skip = page.getByRole("button", { name: "Skip guide" });
  if (await skip.isVisible()) {
    await skip.click();
  }
}
