import { expect, step, test } from "../support.ts";

test("pick a library text, type, go on", async ({ page }) => {
  await page.goto("/");
  const library = page.getByRole("heading", { name: "Library", exact: true });
  await library.evaluate((e) => e.scrollIntoView({ block: "start" }));
  await expect(library).toBeVisible();
  await step(
    page,
    "library",
    "The library below Home: texts in collections, with covers.",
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
