import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { preview } from "vite";

const out = "gallery/out";
await mkdir(out, { recursive: true });
const server = await preview({
  build: { outDir: "build" },
  preview: { host: "127.0.0.1", port: 0 },
});
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("requestfailed", (request) => errors.push(request.url()));
    await page.goto(server.resolvedUrls.local[0]);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const shots = [];
    async function capture(id, caption) {
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.screenshot({
        path: `${out}/${id}.png`,
        fullPage: true,
        animations: "disabled",
      });
      shots.push(
        `<button class="shot" id="${id}"><img src="${id}.png" alt=""><span>${caption}</span></button>`,
      );
    }
    await page.getByText(/At the far end/).waitFor();
    assert.ok(
      await page.evaluate(
        async () =>
          (await document.fonts.load('20px "Special Elite"', "A")).length,
      ),
    );
    const palette = page.getByRole("combobox", { name: "Palette" });
    const initialPalette = await palette.inputValue();
    for (const label of await palette.getByRole("option").allTextContents()) {
      const [name] = await palette.selectOption({ label });
      await page.waitForLoadState("networkidle");
      await capture(name.toLowerCase(), label);
    }
    const studies = shots.splice(0);
    await palette.selectOption(initialPalette);
    const layout = page.getByRole("combobox", { name: "Layout" });
    for (const name of await layout.getByRole("option").allTextContents()) {
      await layout.selectOption({ label: name });
      await capture(`layout-${name.toLowerCase().replaceAll(" ", "-")}`, name);
    }
    await button("Library").click();
    await button(/The estuary/).click();
    await layout.selectOption({ label: "Continuous" });
    await capture("layout-prose", "Continuous · Long prose");
    const layouts = shots.splice(0);
    await button("Library").click();
    await button(/Between trains/).click();
    await layout.selectOption({ label: "Vertically centered" });
    await capture("desk", "01 · Reading card");
    await button(/Next card/).click();
    await page.getByText(/The rails begin/).waitFor();
    await capture("next", "02 · Next card, same imprint position");
    await button("Writing").click();
    await page.getByRole("textbox").press("End");
    await page.keyboard.type("a bicycle on the gravel.");
    assert.match(
      await page.getByRole("textbox").inputValue(),
      /a bicycle on the gravel\.$/,
    );
    await capture("draft", "03 · Writing on the same paper");
    await button("Library").click();
    await capture("library", "04 · Folders and decks");
    await button(/Field notes/).click();
    await capture("folder", "05 · Inside Field notes");
    await button(/The estuary/).click();
    await page.getByText(/Three white boats/).waitFor();
    await capture("single", "06 · A single sheet");
    await button("Materials").click();
    await capture("materials", "07 · Paper, ink and type");
    await button("Sound").click();
    await button("Keystroke").click();
    await button("Card bell").click();
    await capture("sound", "08 · Sound controls");
    await page.setViewportSize({ width: 2560, height: 1440 });
    await button("Library").click();
    await button(/All folders/).click();
    await capture("wide-library", "09 · Library at 2560 × 1440");
    await button(/Between trains/).click();
    await capture("wide-desk", "10 · Desk at 2560 × 1440");
    assert.equal(await page.getByRole("alert").count(), 0);
    assert.deepEqual(errors, []);
    const template = await readFile("scripts/index.html", "utf8");
    const index = resolve(out, "index.html");
    await writeFile(
      index,
      template
        .replaceAll("{{palette}}", initialPalette)
        .replace("<!-- layouts -->", layouts.join("\n"))
        .replace("<!-- palettes -->", studies.join("\n"))
        .replace("<!-- specimens -->", shots.join("\n")),
    );
    await page.goto(pathToFileURL(index).href);
    const viewer = page.getByRole("dialog");
    await page.locator("#walnut").click();
    await viewer.getByRole("button", { name: "Actual pixels" }).click();
    assert.equal(
      await viewer.locator("img").evaluate((image) => image.clientWidth),
      2560,
    );
    await viewer.locator("img").click();
    await viewer.waitFor({ state: "hidden" });
    assert.equal(page.url(), pathToFileURL(index).href);
    console.log(
      `${layouts.length} layouts, ${studies.length} palettes, ${shots.length} specimens: ${out}/index.html`,
    );
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
