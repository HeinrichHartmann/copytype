import { type Locator, type Page } from "@playwright/test";
import { returningTest as test } from "../returning.ts";
import { expect, step } from "../support.ts";

test("a returning visitor in dark mode", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Copytype/ })).toBeVisible();
  await step(
    page,
    "home",
    "Home for someone who has practiced before: saved settings, results, texts and a bookmark; System theme, dark.",
  );

  await hoverHome(page);
  await step(
    page,
    "home-hovered",
    "Home with the mouse over the page: no toolbar and no title row may appear.",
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
  await expect(page.getByRole("button", { name: /^Verse \d+$/ })).toBeVisible();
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

/** Moves the mouse over the top area, then the centre of the page. */
async function hoverHome(page: Page): Promise<void> {
  await page.mouse.move(640, 60);
  await page.mouse.move(640, 300, { steps: 5 });
  await page.mouse.move(640, 420, { steps: 5 });
  await page.waitForTimeout(400);
}

// Product rules for Home, checked with the mouse over the page (not even on
// hover may the practice chrome show). The chrome may stay in the DOM as long
// as it is never seen.

test.describe("Home rules", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /^Copytype/ })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await hoverHome(page);
  });

  test("shows no metrics or indicators", async ({ page }) => {
    for (const word of ["Speed", "Accuracy", "Score", "All keys"]) {
      expect(await unseen(page.getByText(word, { exact: false })), word).toBe(
        true,
      );
    }
  });

  test("shows no practice toolbar, even on hover", async ({ page }) => {
    expect(await unseen(page.getByRole("toolbar"))).toBe(true);
  });

  test("shows no title row, even on hover", async ({ page }) => {
    expect(await unseen(page.getByText("/ Chapter"))).toBe(true);
  });

  test("shows no on-screen keyboard", async ({ page }) => {
    expect(await unseen(page.getByText("Backspace", { exact: true }))).toBe(
      true,
    );
  });
});
