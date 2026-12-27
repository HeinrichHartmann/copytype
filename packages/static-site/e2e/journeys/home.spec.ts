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
  await expect(page.getByRole("textbox")).toBeFocused();
  const profile = page.getByRole("button", { name: "Profile: Default" });
  const before = await profile.boundingBox();
  await profile.click();
  const choices = page.locator("summary").filter({ hasText: "Theme" });
  await choices.click();
  expect(await profile.boundingBox()).toEqual(before);
  const theme = page.getByRole("radio", { name: "Midnight" });
  await theme.check();
  await page.reload();
  await expect(page.getByRole("textbox")).toBeFocused();
  await profile.click();
  await choices.click();
  await expect(theme).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(theme).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.getByRole("button", { name: /^Copytype/ }).click();
  await page.getByRole("link", { name: "Help" }).click();
  await expect(page.locator("[data-palette]")).toHaveAttribute(
    "data-palette",
    "Midnight",
  );
});

test("a new profile starts with its own statistics", async ({ page }) => {
  await page.goto("/#/statistics");
  const profile = page.getByRole("button", { name: "Profile: Default" });
  await profile.click();
  await page.getByRole("link", { name: "Add profile" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill("Anna");
  await page.getByRole("button", { name: "Save" }).click();
  await profile.click();
  await page.locator(".nx-menu").getByRole("button", { name: "Anna" }).click();
  const anna = page.getByRole("button", { name: "Profile: Anna" });
  await expect(anna).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveCount(0);
  await anna.click();
  await page.getByRole("link", { name: "Statistics" }).click();
  await expect(page.getByText(/Your practice time/)).toBeVisible();
});

test("legacy typewriter themes never add a second sheet to Home", async ({
  page,
}) => {
  await openHome(page);
  for (const color of ["typewriter", "typewriter-dark"]) {
    await page
      .locator("html")
      .evaluate((html, value) => (html.dataset.color = value), color);
    await expect(page.locator(".nx-greeting header")).toBeHidden();
    await expect(
      page.locator(".nx-greeting section > div:has([data-practice-passage])"),
    ).toHaveCSS("box-shadow", "none");
  }
});

test("type the greeting, open a suggested text and return Home", async ({
  page,
}) => {
  await openHome(page);
  const card = page.locator(".nx-first .wu-card");
  const bounds = await card.boundingBox();
  await page.keyboard.type(greeting);
  await expect(page.getByText("Well done.")).toBeVisible();
  await expect(page.locator(".nx-summary .wu-card")).toContainText(
    "Words typed",
  );
  expect(await page.locator(".nx-summary .wu-card").boundingBox()).toEqual(
    bounds,
  );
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
  await expect(imprint).toContainText(/Verse \d+/);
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

test("a lesson pauses after the chosen number of cards and resumes at the bookmark", async ({
  page,
}) => {
  await openHome(page);
  await page.getByRole("button", { name: "Profile: Default" }).click();
  await page.getByRole("link", { name: "Preferences" }).click();
  const size = page.getByLabel("Cards per lesson");
  await expect(size).toHaveValue("3");
  await size.selectOption("2");
  await page.reload();
  await expect(size).toHaveValue("2");
  await page.goto("/#/books/read?book=en-psalms&verse=4");
  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAccessibleName("Card 1/2");
  await progress.hover();
  await expect(progress.getByText("Card 1/2")).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(progress.getByText("Card 1/2")).toBeHidden();
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("textbox")).toBeFocused();
  const text = (await page.locator("[data-poem-page] [dir]").allTextContents())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const halfway = Math.floor(text.length / 2);
  await page.keyboard.type(text.slice(0, halfway), { delay: 20 });
  await expect(progress).toHaveAttribute("aria-valuenow", /^2\d$/);
  await page.keyboard.type(text.slice(halfway), { delay: 20 });
  await expect(page).toHaveURL(/verse=5$/);
  await expect(progress).toHaveAccessibleName("Card 2/2");
  await expect(progress).toHaveAttribute("aria-valuenow", "50");
  const bounds = await page.locator(".nx-reader .wu-card").boundingBox();
  await page.keyboard.press("Control+p");
  await page.getByRole("combobox").fill("next");
  await expect(page.getByRole("option").first()).toContainText(
    "Finish this card",
  );
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Lesson complete" }),
  ).toBeVisible();
  const totals = page.locator("main dd");
  expect(await page.locator(".nx-summary .wu-card").boundingBox()).toEqual(
    bounds,
  );
  await expect(totals.nth(0)).toHaveText(String(text.split(" ").length));
  await expect(totals.nth(1)).toHaveText(/^[1-9]/);
  await expect(totals.nth(2)).toHaveText("0%");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/verse=6$/);
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("textbox")).toBeFocused();
});

test("a poem runs through every stanza before pausing", async ({ page }) => {
  await page.goto("/#/books/read?book=en-shakespeare-sonnet-18");
  const ring = page.getByRole("progressbar");
  for (let card = 1; card <= 4; card++) {
    await expect(ring).toHaveAccessibleName(`Card ${card}/4`);
    await expect(ring).toHaveAttribute(
      "aria-valuenow",
      String((card - 1) * 25),
    );
    await page.keyboard.press("Control+p");
    await page.getByRole("combobox").fill("next");
    await expect(page.getByRole("option").first()).toContainText(
      "Finish this card",
    );
    await page.keyboard.press("Enter");
  }
  await page.getByRole("button", { name: "Practice again" }).click();
  await expect(ring).toHaveAccessibleName("Card 1/4");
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

test("Previous and Next work from a verse a random draw landed on", async ({
  page,
}) => {
  // A fresh lesson at verse 4, like after a random draw: it has shown no
  // passage yet, so Previous must step back through the book.
  await page.goto(
    "/#/books/read?book=en-psalms&lang=en&chapter=psalm-30&verse=4",
  );
  const verse = page.getByRole("button", { name: /^Verse \d+/ });
  await expect(verse).toContainText("Verse 4");
  const previous = page.getByRole("button", { name: /Previous/ });
  await expect(previous).toBeEnabled();
  await previous.click();
  await expect(verse).toContainText("Verse 3");
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(verse).toContainText("Verse 4");
  await previous.click();
  await previous.click();
  await expect(verse).toContainText("Verse 2");
});
