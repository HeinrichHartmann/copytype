import { type Page } from "@playwright/test";
import { expect, step, test } from "../support.ts";

const greeting =
  "Welcome to Copytype. Get started by pasting a text or picking one from the library.";

async function openHome(page: Page) {
  const remoteFonts: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (
      url.hostname === "fonts.googleapis.com" ||
      (request.resourceType() === "font" &&
        url.origin !== new URL(page.url()).origin)
    ) {
      remoteFonts.push(url.href);
    }
  });
  await page.goto("/");
  const text = page.getByRole("article").getByText("Welcome").first();
  await expect(text).toBeVisible();
  await expect(text).toHaveCSS("font-family", /^"Special Elite"/);
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(
        (face) =>
          face.family.includes("Special Elite") && face.status === "loaded",
      );
    }),
  ).toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(remoteFonts).toEqual([]);
}

async function showShelves(page: Page, name: string) {
  await expect(page.getByRole("link", { name: /^Scroll down/ })).toHaveCount(1);
  const cue = page.getByRole("link", { name });
  await expect(cue).toBeInViewport({ ratio: 1 });
  await cue.click();
  await page.waitForFunction(
    () =>
      Math.ceil(window.scrollY + window.innerHeight) >=
        document.documentElement.scrollHeight ||
      document.getElementById("home-below")!.getBoundingClientRect().top <= 0,
  );
  for (const title of ["Favorites", "Suggestions", "Library"]) {
    await expect(page.getByRole("heading", { name: title })).toBeInViewport();
  }
  const mast = await page.getByRole("banner").boundingBox();
  const favorites = await page
    .getByRole("heading", { name: "Favorites" })
    .boundingBox();
  expect(favorites!.y).toBeGreaterThanOrEqual(mast!.y + mast!.height);
}

for (const [colorScheme, palette] of [
  ["light", "Linen"],
  ["dark", "Walnut"],
] as const) {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 2560, height: 1440 },
  ]) {
    const id = `${colorScheme}-${viewport.width}`;
    test.describe(id, () => {
      test.use({ colorScheme, viewport });
      test("first visit and shelves", async ({ page }) => {
        await openHome(page);
        await expect(page.locator(".wu-desk").first()).toHaveAttribute(
          "data-palette",
          palette,
        );
        if (palette === "Linen" && viewport.width === 1280) {
          await step(page, "welcome", "Welcome to Copytype in Linen.");
        }
        await showShelves(page, "Scroll down for texts to type");
      });
    });
  }
}

test("a chosen theme survives reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Profile: Default" }).click();
  const theme = page.getByRole("radio", { name: "Midnight" });
  await theme.check();
  await page.reload();
  await expect(theme).toBeChecked();
  await page.getByRole("link", { name: "Help" }).click();
  await expect(page.locator("[data-palette]")).toHaveAttribute(
    "data-palette",
    "Midnight",
  );
});

test("type the greeting, open a suggested text and return Home", async ({
  page,
}) => {
  await openHome(page);
  await page.keyboard.type(greeting);
  await expect(page.getByText("Well done.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Type it again" }),
  ).toBeVisible();
  await expect(page.getByText("Practice again")).toHaveCount(0);
  await expect(page.getByText("View progress")).toHaveCount(0);
  await showShelves(page, "Scroll down for the library");
  await page
    .getByRole("button", { name: /^A random verse of the Dhammapada/ })
    .click();
  await expect(page).toHaveURL(/#\/books\/read\?book=en-dhammapada/);
  const imprint = page.getByRole("heading", { name: /The Dhammapada/ });
  await expect(imprint).toContainText(/Verse \d+ \/ 423/);
  const verse = page.locator("[data-poem-page] [dir]");
  await expect(verse.first()).toHaveCSS("font-family", /^"Special Elite"/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("textbox")).toBeFocused();
  const first = page.url();
  const text = (await verse.allTextContents())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  await page.keyboard.type(text);
  await expect(page).not.toHaveURL(first);
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(page).toHaveURL(first);
  await page.getByRole("button", { name: "Random passage" }).click();
  await expect(page).not.toHaveURL(first);
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("link", { name: "Home" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByText("Welcome").first()).toBeVisible();
});

test("a random Psalm reopens at the same verse", async ({ page }) => {
  await openHome(page);
  await page.getByRole("button", { name: /^A random Psalm/ }).click();
  await expect(page).toHaveURL(/#\/books\/read\?book=en-psalms.*&verse=/);
  const heading = page.getByRole("heading", { name: /The Psalms/ });
  await expect(heading).toContainText(/Psalm \d+/);
  const reference = await heading.innerText();
  await page.reload();
  await expect(heading).toHaveText(reference, { useInnerText: true });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("textbox")).toBeFocused();
});
