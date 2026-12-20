import { expect, step, test } from "../support.ts";

test("pick a library text, type, go on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Copytype/ }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await step(
    page,
    "menu",
    "The logo opens the menu, the only navigation: Home, Library, My texts, Design, Profile, Help.",
  );
  await page.getByRole("menuitem", { name: /Training/ }).click();
  await step(
    page,
    "menu-training",
    "Training unfolds the keybr trainer: guided lessons, common words, typing test, layouts.",
  );
  await page.getByRole("menuitem", { name: "Library", exact: true }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page).toHaveURL(/#\/books\/pick/);
  await expect(page.locator("[data-home]")).toHaveCount(0);
  const library = page.getByRole("heading", { name: "Library", exact: true });
  await expect(library).toBeVisible();
  await step(
    page,
    "library",
    "The library, opened from the menu: texts in collections, with covers.",
  );

  await page.getByRole("button", { name: /The Dhammapada/ }).click();
  await expect(page.getByText("Chapter 1 / 26 - Verse 1 / 423")).toBeVisible();
  await step(
    page,
    "picked",
    "Picking the Dhammapada starts practice at its first verse.",
  );

  await page.keyboard.type("All that we are is the result of ");
  await step(page, "typing", "Typing the first verse; typed text is darker.");

  await page.getByRole("button", { name: /Skip to the next passage/ }).click();
  await expect(page.getByText("Verse 2 / 423")).toBeVisible();
  await step(page, "next-passage", "Skipping ahead shows the second verse.");
});
