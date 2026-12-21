import { expect, step, test } from "../support.ts";

test("browse the library as folders", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Use the built-in font" }).click();

  await page
    .getByRole("heading", { name: "Library", level: 2 })
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await step(
    page,
    "home-library",
    "The library on Home: a few big folders, each previewing its first texts. The whole card is the link.",
  );

  await page.getByRole("link", { name: /Bible/ }).first().click();
  await expect(
    page.getByRole("heading", { name: "Bible", level: 1 }),
  ).toBeVisible();
  await step(
    page,
    "folder",
    "A folder: its subfolders first, then its texts as cover cards, with a breadcrumb back.",
  );

  await page
    .getByRole("link", { name: /New Testament/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "New Testament", level: 1 }),
  ).toBeVisible();
  await step(
    page,
    "subfolder",
    "One level further down: the same view at every depth.",
  );

  await page.getByRole("button", { name: /Luke/ }).first().click();
  await expect(page).toHaveURL(/#\/books$/);
  await step(page, "text", "A text opens where you left off.");
});
