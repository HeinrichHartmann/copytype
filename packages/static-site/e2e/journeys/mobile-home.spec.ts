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

      await page.goto("/#/en?book=en-shakespeare-sonnet-18");
      await expect(page.getByRole("textbox")).toBeVisible();
      const builtIn = page.getByRole("button", {
        name: "Use the built-in font",
      });
      if (await builtIn.isVisible()) await builtIn.click();
      await step(page, `${tag}-practice`, `Practicing a sonnet (${tag}).`);
      console.log(
        `[mobile ${tag}] horizontal overflow on Practice: ${await overflow()}px`,
      );

      // With the on-screen keyboard up only about 400px of the screen are
      // left: the card shrinks to fit above it.
      await page.setViewportSize({ width: 390, height: 400 });
      await step(
        page,
        `${tag}-practice-keyboard`,
        `The sonnet above the on-screen keyboard (${tag}).`,
      );

      await page.goto("/#/en?book=en-alice-wonderland");
      await expect(page.getByRole("textbox")).toBeVisible();
      await step(
        page,
        `${tag}-practice-prose`,
        `A prose passage above the on-screen keyboard (${tag}).`,
      );
    });
  });
}
