import { expect, step, test } from "../support.ts";

test("jump within Mark, resume the bookmark or open the cover at the start", async ({
  page,
}) => {
  await page.goto("/#/books/read?book=en-mark");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.keyboard.type("The");
  const bounds = await page.locator(".wu-card").boundingBox();
  const imprint = await button("Chapter 1").boundingBox();
  await button("Chapter 1").click();
  await expect(button("1")).toHaveAttribute("aria-current", "true");
  expect(await page.locator(".wu-card").boundingBox()).toEqual(bounds);
  expect(await button("Chapter 1").boundingBox()).toEqual(imprint);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox")).toBeFocused();
  await button("Chapter 1").click();
  await button("8").click();
  await expect(page).toHaveURL(/chapter=chapter-8&verse=1$/);
  await page.getByRole("button", { name: /^Verses? 1\b/ }).click();
  await button("21-22").click();
  await expect(page).toHaveURL(/chapter=chapter-8&verse=21$/);
  await expect(page.getByRole("textbox")).toBeFocused();
  const library = page.getByRole("link", { name: "Library", exact: true });
  await library.click();
  await page.getByRole("button", { name: /Continue reading.*Mark/ }).click();
  await expect(page).toHaveURL(/chapter=chapter-8&verse=21$/);
  await library.click();
  await page.getByRole("searchbox").fill("Mark");
  await page
    .getByRole("button", { name: /^The Gospel According to Mark/ })
    .click();
  await expect(page).toHaveURL(/chapter=chapter-1&verse=1$/);
});

test("Alice uses titled chapters and chapter-relative paragraphs", async ({
  page,
}) => {
  await page.goto("/#/books/read?book=en-alice-wonderland");
  await page.getByRole("button", { name: "Chapter 1", exact: true }).click();
  await page.getByRole("button", { name: /The Pool of Tears/ }).click();
  await page.getByRole("button", { name: "Paragraph 1", exact: true }).click();
  await page
    .getByRole("group", { name: "Chapter 2" })
    .getByRole("button", { name: "3", exact: true })
    .click();
  await expect(page).toHaveURL(/chapter=the-pool-of-tears&verse=3$/);
});

test("pick a library text, type, go on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await expect(page).toHaveURL(/#\/books\/pick/);
  const library = page.getByRole("heading", { name: "Library", exact: true });
  await expect(library).toBeVisible();
  await step(page, "library", "The Library opens from the top navigation.");

  await page.getByRole("link", { name: /Philosophy & wisdom/ }).click();
  await page.getByRole("button", { name: /^The Dhammapada/ }).click();
  await expect(
    page.getByRole("button", { name: "Verse 1", exact: true }),
  ).toBeVisible();
  await step(
    page,
    "picked",
    "Picking the Dhammapada starts practice at its first verse.",
  );

  await page.keyboard.type("All that we are is the result of ");
  await step(page, "typing", "Typing the first verse; typed text is darker.");

  await page.getByRole("button", { name: "Next" }).click();
  await expect(
    page.getByRole("button", { name: "Verse 2", exact: true }),
  ).toBeVisible();
  await step(page, "next-passage", "Skipping ahead shows the second verse.");
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page
    .getByRole("button", { name: /Continue reading.*Dhammapada/ })
    .click();
  await expect(
    page.getByRole("button", { name: "Verse 2", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(
    page.getByRole("button", { name: "Verse 1", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page
    .getByRole("button", { name: /Continue reading.*Dhammapada/ })
    .click();
  await expect(
    page.getByRole("button", { name: "Verse 1", exact: true }),
  ).toBeVisible();
});
