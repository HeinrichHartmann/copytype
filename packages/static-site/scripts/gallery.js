// Builds the journey gallery: runs the Playwright journeys against the built
// static site and writes `gallery/out/index.html` with every step.
//
// The index is written by the Playwright global teardown (e2e/teardown.js),
// so `npm run e2e` produces it too.
//
// Usage: node scripts/gallery.js [--build] [--index-only]
//
// The site is built first when `build/` is missing (or with --build).

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "gallery", "out");
export const galleryOutDir = out;

/** Journeys in the order of the gallery; others follow alphabetically. */
export const journeyOrder = [
  "home",
  "paste-and-type",
  "library-text",
  "leader-menu",
];

const escape = (text) =>
  String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Renders the gallery page for `[{ journey, steps: [{ file, name, caption }] }]`. */
export function renderIndex(journeys) {
  const sorted = [...journeys].sort((a, b) => {
    const ia = journeyOrder.indexOf(a.journey);
    const ib = journeyOrder.indexOf(b.journey);
    return (
      (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) ||
      a.journey.localeCompare(b.journey)
    );
  });
  const sections = sorted.map(
    ({ journey, steps }) => `<section>
<h2>${escape(journey)}</h2>
${steps
  .map(
    (s, i) => `<figure>
<figcaption><b>${i + 1}.</b> ${escape(s.caption)} <code>${escape(s.name)}</code></figcaption>
<a href="${escape(journey)}/${escape(s.file)}"><img src="${escape(journey)}/${escape(s.file)}" alt="${escape(s.caption)}" loading="lazy"></a>
</figure>`,
  )
  .join("\n")}
</section>`,
  );
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Copytype journey gallery</title>
<style>
body { font: 15px/1.4 system-ui, sans-serif; max-width: 1320px; margin: 0 auto; padding: 1rem; }
figure { margin: 0 0 2rem; }
figcaption { margin-bottom: .4rem; }
code { color: #666; margin-left: .5rem; }
img { max-width: 100%; border: 1px solid #ccc; }
</style>
<h1>Copytype journey gallery</h1>
${sections.join("\n")}
</html>
`;
}

export function writeIndex() {
  const journeys = readdirSync(out, { withFileTypes: true })
    .filter(
      (d) => d.isDirectory() && existsSync(join(out, d.name, "steps.json")),
    )
    .map((d) =>
      JSON.parse(readFileSync(join(out, d.name, "steps.json"), "utf8")),
    );
  writeFileSync(join(out, "index.html"), renderIndex(journeys));
  return journeys.length;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (!args.includes("--index-only")) {
    if (
      args.includes("--build") ||
      !existsSync(join(root, "build", "index.html"))
    ) {
      run("npm", ["run", "build-static"]);
    }
    const test = spawnSync("npx", ["playwright", "test"], {
      cwd: root,
      stdio: "inherit",
    });
    console.log(`gallery: ${join(out, "index.html")}`);
    process.exit(test.status ?? 1);
  }
  writeIndex();
}
