// A returning visitor: a profile that has been used before, like an upstream
// keybr user would have. The state is built once per run, mostly through the
// app itself (pasting texts, opening a book), plus the parts that need many
// keystrokes: lesson results in IndexedDB and a few settings.

import { type Browser, type Page } from "@playwright/test";
import {
  fixedTime,
  makeDeterministic,
  pasteText,
  test as base,
} from "./support.ts";

type StorageState = Awaited<ReturnType<Page["context"]>["storageState"]>;

let cached: Promise<StorageState> | null = null;

/** Saves 40 results, 3 per day, with per-letter histograms. */
async function seedResults(page: Page, now: number): Promise<void> {
  await page.evaluate(async (now) => {
    const letters = "etaoinshrdlucmfw";
    const results = [];
    for (let i = 0; i < 40; i++) {
      const h: Record<number, { h: number; m: number; t: number }> = {};
      let n = 0;
      let e = 0;
      letters.split("").forEach((c, j) => {
        const hits = 8 + ((i + j * 3) % 7);
        const misses = (i + j) % 5 === 0 ? 1 : 0;
        n += hits + misses;
        e += misses;
        h[c.charCodeAt(0)] = {
          h: hits,
          m: misses,
          t: 260 + j * 18 - Math.min(i, 30) * 3,
        };
      });
      results.push({
        l: "en-us",
        m: "generated",
        ts: now - (40 - i) * 8 * 3600 * 1000,
        n,
        t: n * (230 - i),
        e,
        h,
      });
    }
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("history", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("history", { autoIncrement: true });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("history", "readwrite");
      for (const result of results) tx.objectStore("history").add(result);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, now);
}

async function build(browser: Browser, baseURL: string): Promise<StorageState> {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 800 },
    locale: "en-US",
    timezoneId: "UTC",
    colorScheme: "dark",
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  await makeDeterministic(page);
  await page.goto("/");
  await page.getByRole("button", { name: /^Copytype/ }).waitFor();
  await page.evaluate(() => {
    localStorage.setItem("prefs.practice.view", JSON.stringify("normal"));
    localStorage.setItem("static-site.guide.seen", JSON.stringify(true));
  });
  await seedResults(page, fixedTime.getTime());
  // Two saved texts, through the app.
  await page.goto("/");
  await pasteText(page, "Evening\n\nThe lamp is lit and the house is still.");
  await page.waitForURL(/#\/custom\//);
  await page.goto("/#/");
  await pasteText(
    page,
    "Shopping list\n\nBread, butter, two lemons and a bag of flour.",
  );
  await page.waitForURL(/#\/custom\//);
  // A book with a bookmark: open it and type a few words.
  await page.goto("/#/books?book=en-dhammapada&lang=en");
  await page.getByText(/Verse 1 \/ 423/).waitFor();
  await page.keyboard.type("All that we are is the ");
  await page.waitForTimeout(300);
  // An upstream-like look: the System theme (follows the colour scheme).
  await page.goto("/#/");
  await page
    .getByRole("combobox")
    .filter({ hasText: "Typewriter" })
    .first()
    .selectOption({ label: "System" });
  await page.waitForTimeout(500);
  const state = await context.storageState({ indexedDB: true });
  await context.close();
  return state;
}

/** Like `test`, but the browser starts as a returning visitor in dark mode. */
export const returningTest = base.extend({
  colorScheme: "dark",
  storageState: async ({ browser, baseURL }, run) => {
    cached ??= build(browser, baseURL!);
    await run(await cached);
  },
});
