import { expect, step, test } from "../support.ts";

test("the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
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

  await page.keyboard.type(
    "type. Get started by pasting a text or selecting one from the library.",
  );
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
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await expect(
    page.getByRole("heading", { name: "Suggestions" }),
  ).toBeVisible();
  await step(
    page,
    "below-the-fold",
    "Below the fold: Favorites (empty) and Suggestions with random starters.",
  );

  await page
    .getByRole("button", { name: "A random verse of the Dhammapada" })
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

const greeting =
  "Welcome to Copytype. Get started by pasting a text or selecting one from the library.";

test.describe("Home rules (fresh profile)", () => {
  test("types the greeting in Courier Prime", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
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
      await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle");
      await page.keyboard.type(greeting);
      // The greeting is finished: it is gone, replaced by what comes next.
      await expect(page.getByText("Welcome")).toHaveCount(0);
      await page.waitForTimeout(500);
    });

    test("shows no empty statistics screen", async ({ page }) => {
      test.fail(true, "Finishing shows an empty statistics screen");
      await expect(page.getByText("Practice again")).toHaveCount(0);
      await expect(page.getByText("View progress")).toHaveCount(0);
    });

    test("shows a scroll-down cue", async ({ page }) => {
      test.fail(true, "There is no visible scroll-down cue yet");
      await expect(page.getByText(/scroll down/i)).toBeVisible();
    });
  });
});
