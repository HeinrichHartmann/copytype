import { devices } from "@playwright/test";
import { expect, step, test } from "../support.ts";

// The phone gallery: Home, its shelves, the menu and a library page at phone
// size, to see what breaks on a small touch screen. Steps only photograph; the
// checks are the horizontal overflow and the reachable controls.

const { defaultBrowserType: _unused, ...phone } = devices["iPhone 13"];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`phone ${colorScheme}`, () => {
    test.use({ ...phone, colorScheme });

    test("home, shelves, menu and library", async ({ page }) => {
      const tag = colorScheme;
      const overflow = () =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );

      await page.goto("/");
      await expect(page.getByRole("article").first()).toBeVisible();
      await step(page, `${tag}-welcome`, `Home on a phone (${tag}).`);
      console.log(
        `[mobile ${tag}] horizontal overflow on Home: ${await overflow()}px`,
      );

      await page.evaluate(() => window.scrollTo(0, window.innerHeight));
      await step(page, `${tag}-shelves`, `Shelves below the fold (${tag}).`);

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await step(page, `${tag}-bottom`, `Bottom of Home (${tag}).`);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole("button", { name: /^Copytype/ }).click();
      await step(page, `${tag}-menu`, `Main menu open (${tag}).`);
      await page.keyboard.press("Escape");

      await page.goto("/#/books");
      await expect(page.getByRole("heading").first()).toBeVisible();
      await step(page, `${tag}-library`, `Library overview (${tag}).`);
      console.log(
        `[mobile ${tag}] horizontal overflow on Library: ${await overflow()}px`,
      );

      // The real practice screen (Lesson.tsx), as opened from the Library.
      const read = async (query: string) => {
        await page.setViewportSize({ width: 390, height: 664 });
        await page.goto(`/#/books/read?${query}`);
        await expect(page.locator(".wu-card").first()).toBeVisible();
      };
      const keyboard = (name: string, caption: string) =>
        page
          .setViewportSize({ width: 390, height: 400 })
          .then(() => step(page, name, caption));

      await read("book=en-shakespeare-sonnet-18&lang=en&verse=1");
      // The reading view: no caret, no soft keyboard until a tap on the text.
      await expect(page.locator(".nx-reader[data-wu-reading]")).toBeVisible();
      await expect(page.locator(".nx-reader textarea")).toHaveAttribute(
        "inputmode",
        "none",
      );
      await step(page, `${tag}-practice`, `Reading a sonnet (${tag}).`);
      console.log(
        `[mobile ${tag}] horizontal overflow on Practice: ${await overflow()}px`,
      );
      // A tap on the text opens the soft keyboard; with it up only about
      // 400px of the screen are left.
      await page
        .locator(".wu-swipe-cell:not([data-side]) [data-practice-passage]")
        .tap();
      await expect(page.locator(".nx-reader textarea")).toHaveAttribute(
        "inputmode",
        "text",
      );
      await keyboard(
        `${tag}-practice-keyboard`,
        `The sonnet above the on-screen keyboard (${tag}).`,
      );

      // A horizontal swipe on the card goes to the
      // next stanza. Playwright has no touch drag, so the touches are sent
      // through CDP (Chromium only).
      if (colorScheme === "light") {
        await read("book=en-shakespeare-sonnet-18&lang=en&verse=1");
        const cdp = await page.context().newCDPSession(page);
        const touch = (type: string, x: number) =>
          cdp.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: type === "touchEnd" ? [] : [{ x, y: 300 }],
          });
        await touch("touchStart", 330);
        for (const x of [280, 220, 160, 100, 60]) await touch("touchMove", x);
        await touch("touchEnd", 60);
        await expect(
          page.locator(".wu-swipe-cell:not([data-side]) .nx-swipe-hint"),
        ).toHaveText("2 / 4");
        // A swipe is not a tap: no soft keyboard.
        await expect(page.locator(".nx-reader textarea")).toHaveAttribute(
          "inputmode",
          "none",
        );
        await page.waitForTimeout(400);
        await step(page, `${tag}-swipe`, `After a swipe: stanza 2 (${tag}).`);
      }

      await read("book=de-psalms&lang=de&chapter=psalm-30&verse=4");
      await step(page, `${tag}-psalm`, `Psalm 30, verse 4 (${tag}).`);
      await keyboard(
        `${tag}-psalm-keyboard`,
        `Psalm 30 above the on-screen keyboard (${tag}).`,
      );

      await read("book=en-alice-wonderland&lang=en");
      await step(page, `${tag}-practice-prose`, `A prose passage (${tag}).`);
      await keyboard(
        `${tag}-practice-prose-keyboard`,
        `A prose passage above the on-screen keyboard (${tag}).`,
      );
    });
  });
}

// The phone layout is for phones only: a desktop window gets the plain card.
test("a desktop window has no swipe track", async ({ page }) => {
  await page.goto(
    "/#/books/read?book=en-shakespeare-sonnet-18&lang=en&verse=1",
  );
  await expect(page.locator(".wu-card").first()).toBeVisible();
  await expect(page.locator(".wu-swipe")).toHaveCount(0);
  await expect(page.locator(".nx-reader[data-wu-reading]")).toHaveCount(0);
  await expect(page.locator(".nx-icon").first()).toBeHidden();
});
