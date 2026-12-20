import { type Locator } from "@playwright/test";
import { returningTest as test } from "../returning.ts";
import { dismissGuide, expect, step } from "../support.ts";

test("a returning visitor in dark mode", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
  await step(
    page,
    "home",
    "Home for someone who has practiced before: saved settings, results, texts and a bookmark; System theme, dark.",
  );

  await page
    .getByRole("heading", { name: "Suggestions" })
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await step(
    page,
    "below-the-fold",
    "Below the fold: Suggestions with recent pastes and the book to continue.",
  );

  await page
    .getByRole("button", { name: /The Dhammapada/ })
    .first()
    .click();
  await expect(page.getByText(/Verse \d+ \/ 423/)).toBeVisible();
  await dismissGuide(page);
  await step(
    page,
    "continue-book",
    "Continuing the book where it was left: the full practice screen, with keyboard and statistics.",
  );

  await page.keyboard.type("thoughts");
  await step(page, "typing", "Typing on the practice screen.");
});

/** Not in the page, or in the page but not seen (hidden, or fully transparent). */
async function unseen(locator: Locator): Promise<boolean> {
  return locator.evaluateAll((els) =>
    els.every((el) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const style = getComputedStyle(e);
        if (style.display === "none" || style.visibility === "hidden")
          return true;
        if (Number(style.opacity) === 0) return true;
      }
      return false;
    }),
  );
}

// Product rules for Home. The metrics panel still shows on Home, so that rule
// is marked `test.fail`: the gallery still renders, and the run turns red as
// soon as the app is fixed, as a reminder to remove the marker. The toolbar
// and the title row are in the DOM but not seen (hidden until hover), which
// the rules accept.

test.describe("Home rules", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
    await page.waitForLoadState("networkidle");
  });

  test("shows no metrics or indicators", async ({ page }) => {
    test.fail(true, "Home shows the live metrics and keys indicators (known)");
    for (const word of ["Speed", "Accuracy", "Score", "All keys"]) {
      expect(await unseen(page.getByText(word, { exact: false })), word).toBe(
        true,
      );
    }
  });

  test("shows no practice toolbar without hover", async ({ page }) => {
    expect(await unseen(page.getByRole("toolbar"))).toBe(true);
  });

  test("shows no title row", async ({ page }) => {
    expect(await unseen(page.getByText("/ Chapter"))).toBe(true);
  });
});
