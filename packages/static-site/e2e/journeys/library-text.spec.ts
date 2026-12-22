import { expect, step, test } from "../support.ts";

test("pick a library text, type, go on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await expect(page).toHaveURL(/#\/books\/pick/);
  const library = page.getByRole("heading", { name: "Library", exact: true });
  await expect(library).toBeVisible();
  await step(page, "library", "The Library opens from the top navigation.");

  await page.getByRole("link", { name: /Philosophy & wisdom/ }).click();
  await page.getByRole("button", { name: /^The Dhammapada/ }).click();
  await expect(page.getByText(/Verse 1 \/ 423/)).toBeVisible();
  await step(
    page,
    "picked",
    "Picking the Dhammapada starts practice at its first verse.",
  );

  await page.keyboard.type("All that we are is the result of ");
  await step(page, "typing", "Typing the first verse; typed text is darker.");

  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/Verse 2 \/ 423/)).toBeVisible();
  await step(page, "next-passage", "Skipping ahead shows the second verse.");
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page
    .getByRole("button", { name: /Continue reading.*Dhammapada/ })
    .click();
  await expect(page.getByText(/Verse 2 \/ 423/)).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page.getByText(/Verse 1 \/ 423/)).toBeVisible();
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page
    .getByRole("button", { name: /Continue reading.*Dhammapada/ })
    .click();
  await expect(page.getByText(/Verse 1 \/ 423/)).toBeVisible();
});
