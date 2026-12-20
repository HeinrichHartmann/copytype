import { expect, step, test } from "../support.ts";

test("the leader menu", async ({ page }) => {
  await page.goto("/#/books?book=en-dhammapada&lang=en");
  await page.getByRole("button", { name: "Skip guide" }).click();
  await expect(page.getByText("Chapter 1 / 26 - Verse 1 / 423")).toBeVisible();
  await step(page, "practice", "A library text before opening the menu.");

  await page.keyboard.press("Control+j");
  await expect(
    page.getByRole("dialog", { name: "Command tree" }),
  ).toBeVisible();
  await step(
    page,
    "root",
    "Ctrl+J opens the leader menu with its five groups.",
  );

  await page.keyboard.press("r");
  await expect(
    page
      .getByRole("dialog", { name: "Command tree" })
      .getByText("Random passage in this text"),
  ).toBeVisible();
  await step(page, "random", "Pressing r lists the random commands.");

  await page.keyboard.press("v");
  await expect(page.getByRole("dialog", { name: "Command tree" })).toBeHidden();
  await expect(page.getByText("Verse 1 / 423")).toHaveCount(0);
  await step(
    page,
    "random-verse",
    "r v jumps to a random verse; the menu closes.",
  );
});
