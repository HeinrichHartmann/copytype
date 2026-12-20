import { expect, pasteText, step, test } from "../support.ts";

const text =
  "The quick brown fox jumps over the lazy dog.\n\nSecond passage here.";

test("paste a text and type it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Library" })).toBeVisible();
  await expect(page.getByText("Getting started")).toBeVisible();
  await step(
    page,
    "first-visit",
    "First visit: the guided lessons with the getting-started guide.",
  );

  await page.getByRole("button", { name: "Skip guide" }).click();
  await expect(page).toHaveURL(/#\/guided/);
  await step(
    page,
    "guided",
    "The guide is dismissed; guided lessons are ready.",
  );

  await pasteText(page, text);
  await expect(page.getByText("Scratch pad")).toBeVisible();
  await expect(page.getByText("Passage 1/2")).toBeVisible();
  await step(
    page,
    "pasted",
    "A pasted text opens the scratch pad, one paragraph at a time.",
  );

  await page.keyboard.type("The quick ");
  await step(page, "typing", "Two words typed correctly.");

  await page.keyboard.type("x");
  await step(
    page,
    "mistake",
    "A wrong key (x for b) is ignored: the caret stays and nothing is marked (a finding for the redesign).",
    { settle: false },
  );

  await page.keyboard.type("brown fox jumps over the lazy dog.");
  await expect(page.getByText("Passage 2/2")).toBeVisible();
  await step(
    page,
    "next-passage",
    "The first passage is finished; the next one follows on its own.",
  );
});
