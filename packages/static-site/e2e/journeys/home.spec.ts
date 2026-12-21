import { type Page } from "@playwright/test";
import { expect, step, test } from "../support.ts";

/** Answers the "Load the typewriter font?" modal, which holds the focus. */
async function answerFontDialog(page: Page) {
  await page.getByRole("button", { name: "Use the built-in font" }).click();
}

const greeting =
  "Welcome to Copytype. You can get started right here by typing this sentence, or by pasting a text or picking one from the library.";

test("the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Copytype/ })).toBeVisible();
  await step(
    page,
    "font-dialog",
    "First visit: the modal asks whether to load the typewriter font.",
  );
  await answerFontDialog(page);
  await page.emulateMedia({ colorScheme: "dark" });
  await step(
    page,
    "first-visit-dark",
    "First visit, fresh profile, with a dark system colour scheme.",
  );
  await page.emulateMedia({ colorScheme: "light" });
  await step(
    page,
    "first-visit",
    "First visit: the Home greeting is itself the first text to type.",
  );

  await page.keyboard.type("Welcome to Copy");
  await step(
    page,
    "typing-greeting",
    "Typing the first words of the greeting.",
  );

  await page.keyboard.type(greeting.slice("Welcome to Copy".length));
  await page.waitForTimeout(800);
  await step(
    page,
    "greeting-done",
    "The whole greeting is typed: what Home shows next (today an empty statistics screen).",
  );

  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(400);
  await step(
    page,
    "after-greeting-scrolled",
    "Scrolled down after finishing the greeting.",
  );

  await page
    .getByRole("heading", { name: "Favorites" })
    .evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 330));
  await expect(
    page.getByRole("heading", { name: "Suggestions" }),
  ).toBeVisible();
  await step(
    page,
    "below-the-fold",
    "Below the fold: Favorites (empty), Suggestions as rows with a star, and the library.",
  );

  await page
    .getByRole("button", { name: /Add to favorites: A random Psalm/ })
    .click();
  await page
    .getByRole("heading", { name: "Library", level: 2 })
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await step(
    page,
    "favorite-and-library",
    "A starred suggestion moves up to Favorites as a card; the library root is a few folder cards with cover previews.",
  );

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("[data-profile-menu] button").first().click();
  await step(
    page,
    "profile-menu",
    "The avatar menu: who is typing, and the global theme and language.",
  );
  await page.keyboard.press("Escape");

  await page
    .getByRole("button", { name: /^A random verse of the Dhammapada/ })
    .click();
  await expect(page).toHaveURL(/#\/books/);
  await expect(page.getByText(/Verse \d+ \/ 423/)).toBeVisible();
  await step(
    page,
    "random-starter",
    "A random Dhammapada verse (seeded) opens on the library screen, where the getting-started guide still greets first-time users.",
  );

  await page.keyboard.type("Be not ");
  await step(page, "typing-verse", "Typing the first words of that verse.");
});

// Product rules for the Home of a fresh profile. A rule the app does not meet
// yet is marked `test.fail` with a note; the run turns red when the app
// catches up, as a reminder to remove the marker.

test.describe("Home rules (fresh profile)", () => {
  test("types the greeting in Courier Prime", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /^Copytype/ })).toBeVisible();
    const family = await page
      .getByText("Welcome", { exact: false })
      .first()
      .evaluate((e) => getComputedStyle(e).fontFamily);
    expect(family).toContain("Courier Prime");
    // `fonts.check` is true for a family that was never declared, so look for
    // the declared face itself and require that it really loads.
    const status = await page.evaluate(async () => {
      await Promise.allSettled(
        [...document.fonts]
          .filter((f) => f.family.includes("Courier Prime"))
          .map((f) => f.load()),
      );
      return [...document.fonts]
        .filter((f) => f.family.includes("Courier Prime"))
        .map((f) => f.status);
    });
    expect(status.length).toBeGreaterThan(0);
    expect(status).toContain("loaded");
    expect(
      await page.evaluate(() => document.fonts.check('16px "Courier Prime"')),
    ).toBe(true);
  });

  test.describe("after the greeting", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/");
      await expect(
        page.getByRole("button", { name: /^Copytype/ }),
      ).toBeVisible();
      await answerFontDialog(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle");
      await page.keyboard.type(greeting);
      // The greeting is finished: it is gone, replaced by what comes next.
      await expect(page.getByText("Welcome")).toHaveCount(0);
      await page.waitForTimeout(500);
    });

    test("shows no empty statistics screen", async ({ page }) => {
      await expect(page.getByText("Practice again")).toHaveCount(0);
      await expect(page.getByText("View progress")).toHaveCount(0);
    });

    test("shows a scroll-down cue", async ({ page }) => {
      await expect(
        page.getByText(/scroll down/i).filter({ visible: true }),
      ).toBeVisible();
    });
  });
});
