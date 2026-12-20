import { dismissGuide, expect, pasteText, step, test } from "../support.ts";

const text =
  "The quick brown fox jumps over the lazy dog.\n\nSecond passage here.";

test("paste a text and type it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Copytype", { exact: true })).toBeVisible();
  await step(
    page,
    "first-visit",
    "First visit: the Home page waits for a paste.",
  );

  await pasteText(page, text);
  await expect(page).toHaveURL(/#\/custom\//);
  await expect(page.getByText("Passage 1/2")).toBeVisible();
  await step(
    page,
    "pasted",
    "A pasted text is saved to My texts and opens at its own address; no guide gets in the way.",
  );

  await dismissGuide(page);
  await expect(page.getByText("Passage 1/2")).toBeVisible();
  await step(page, "ready", "The caret waits at the first letter.");

  await page.keyboard.type("The quick ");
  await step(page, "typing", "Two words typed correctly.");

  await page.keyboard.type("x");
  await step(
    page,
    "mistake",
    "A wrong key (x for b) is ignored: the caret stays and nothing is marked.",
    { settle: false },
  );

  await page.keyboard.type("brown fox jumps over the lazy dog.");
  await expect(page.getByText("Passage 2/2")).toBeVisible();
  await step(
    page,
    "next-passage",
    "The first passage is finished; the next one follows on its own. The first paragraph was also the title.",
  );

  const url = page.url();
  await pasteText(page, text);
  await expect(page).toHaveURL(url);
  await page.goto("/#/");
  await expect(
    page.getByRole("heading", { name: "Suggestions" }),
  ).toBeVisible();
  await page
    .getByRole("heading", { name: "Suggestions" })
    .evaluate((e) => e.scrollIntoView({ block: "start" }));
  await expect(
    page.getByRole("link", { name: /The quick brown fox/ }),
  ).toHaveCount(1);
  await step(
    page,
    "pasted-again",
    "The same text pasted again: Suggestions still list it once (dedupe by content).",
  );

  await pasteText(
    page,
    "The Road Not Taken\n\nTwo roads diverged in a yellow wood,\nAnd sorry I could not travel both",
  );
  await expect(page).toHaveURL(/#\/custom\//);
  await expect(page.getByText("The Road Not Taken")).toBeVisible();
  await page.keyboard.type("Two roads ");
  await step(
    page,
    "title-line",
    "A short first line becomes the title in the header; typing starts at the poem itself.",
  );
});
