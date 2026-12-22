import { expect, step, test } from "../support.ts";

test("browse shelves from Home and return to a favorite", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("heading", { name: "Library", level: 2 })
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await step(
    page,
    "home-library",
    "Home offers selected shelves, a book and a poem.",
  );

  await page.getByRole("link", { name: /Browse the library/ }).click();
  await expect(page.getByRole("searchbox")).toBeInViewport();
  await step(
    page,
    "library",
    "The complete Library with search and personal texts.",
  );
  await page.getByRole("link", { name: /Bible/ }).click();
  await expect(
    page.getByRole("heading", { name: "Bible", level: 1 }),
  ).toBeVisible();
  await step(
    page,
    "folder",
    "The Bible opens into two shelves, one for each testament.",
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

  await page.getByRole("button", { name: /^Add to favorites: .*Luke/ }).click();
  await page
    .getByRole("button", { name: /^The Gospel According to Luke/ })
    .click();
  await expect(page).toHaveURL(/#\/books\/read\?.*book=en-luke/);
  await step(page, "text", "A text opens where you left off.");
  await page.getByRole("link", { name: "Home", exact: true }).first().click();
  await expect(
    page
      .getByRole("region", { name: "Favorites" })
      .getByRole("button", { name: /^The Gospel According to Luke/ }),
  ).toBeVisible();
});

test("open an author's shelf, search, and read a single poem", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page.getByRole("link", { name: /Poetry/ }).click();
  await page.getByRole("link", { name: /William Shakespeare/ }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "William Shakespeare" }),
  ).toBeVisible();
  const search = page.getByRole("searchbox");
  await search.fill("Shakespeare 18");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await search.clear();
  await page.getByRole("button", { name: /^Sonnet 18/ }).click();
  await expect(page).toHaveURL(
    /#\/books\/read\?.*book=en-shakespeare-sonnet-18/,
  );
});
