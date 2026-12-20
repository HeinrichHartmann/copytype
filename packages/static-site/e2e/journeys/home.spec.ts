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
