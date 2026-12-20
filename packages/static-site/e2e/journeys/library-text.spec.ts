import { expect, step, test } from "../support.ts";

test("pick a library text, type, go on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Skip guide" }).click();
  await page.getByRole("link", { name: "Library" }).click();
  await expect(page.getByRole("heading", { name: "Library" })).toBeVisible();
  await step(
    page,
    "library",
    "The library: texts in collections, with covers.",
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
