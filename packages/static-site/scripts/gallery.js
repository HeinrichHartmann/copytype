// Builds the journey gallery: runs the Playwright journeys against the built
// static site and writes `gallery/out/index.html` with every step.
//
// The index is written by the Playwright global teardown (e2e/teardown.js),
// so `npm run e2e` produces it too.
//
// Usage: node scripts/gallery.js [--build] [--index-only]
//        node scripts/gallery.js --publish <build-dir> [--failed]
//
// The site is built first when `build/` is missing (or with --build).

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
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
  "mobile-home",
];

const escape = (text) =>
  String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Renders the gallery page for `[{ journey, steps: [{ file, name, caption }] }]`. */
export function renderIndex(
  journeys,
  {
    banner = "",
    baselineLink = false,
    title = "Copytype journey gallery",
  } = {},
) {
  const sorted = [...journeys].sort((a, b) => {
    const ia = journeyOrder.indexOf(a.journey);
    const ib = journeyOrder.indexOf(b.journey);
    return (
      (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) ||
      a.journey.localeCompare(b.journey)
    );
  });
  const sections = sorted.map(
    ({
      journey,
      steps,
    }) => `<section${journey.startsWith("mobile") ? ' class="phone"' : ""}>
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
<title>${escape(title)}</title>
<style>
body { font: 15px/1.4 system-ui, sans-serif; max-width: 1320px; margin: 0 auto; padding: 1rem; }
figure { margin: 0 0 2rem; }
figcaption { margin-bottom: .4rem; }
code { color: #666; margin-left: .5rem; }
img { max-width: 100%; border: 1px solid #ccc; }
section.phone { display: flex; flex-wrap: wrap; gap: 1.5rem 1rem; align-items: flex-start; }
section.phone h2 { flex-basis: 100%; margin: 0; }
section.phone figure { width: 300px; margin: 0; }
section.phone figcaption { min-height: 2.8em; font-size: 13px; }
section.phone figcaption code { display: block; margin: 0; }
</style>
<h1>${escape(title)}</h1>
${banner ? `<p><b>${escape(banner)}</b></p>\n` : ""}${baselineLink ? '<p><a href="baseline/index.html">Before the redesign</a></p>\n' : ""}${sections.join("\n")}
</html>
`;
}

export function writeIndex(dir = out, options = {}) {
  const journeys = readdirSync(dir, { withFileTypes: true })
    .filter(
      (d) => d.isDirectory() && existsSync(join(dir, d.name, "steps.json")),
    )
    .map((d) =>
      JSON.parse(readFileSync(join(dir, d.name, "steps.json"), "utf8")),
    );
  writeFileSync(join(dir, "index.html"), renderIndex(journeys, options));
  return journeys.length;
}

/**
 * Copies the gallery and the baseline into `<buildDir>/gallery/` so that they
 * are published with the site. A missing or partial gallery (the journeys
 * failed) never fails the publication: a note takes its place.
 */
export function publish(buildDir, { failed = false } = {}) {
  const target = join(buildDir, "gallery");
  mkdirSync(target, { recursive: true });
  const baseline = join(root, "gallery", "baseline");
  const hasBaseline = existsSync(baseline);
  if (hasBaseline) {
    cpSync(baseline, join(target, "baseline"), { recursive: true });
    writeIndex(join(target, "baseline"), { title: "Before the redesign" });
  }
  if (existsSync(join(out, "index.html"))) {
    cpSync(out, target, {
      recursive: true,
      filter: (src) => !src.includes(".test-results"),
    });
    writeIndex(target, {
      baselineLink: hasBaseline,
      banner: failed
        ? "The journeys failed on this build; this gallery may be incomplete."
        : "",
    });
  } else {
    writeFileSync(
      join(target, "index.html"),
      `<!doctype html>
<meta charset="utf-8">
<title>Gallery</title>
<p>The gallery is not available for this build.${failed ? " The journeys failed." : ""}</p>
${hasBaseline ? '<p><a href="baseline/index.html">Before the redesign</a></p>' : ""}
`,
    );
  }
  return target;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes("--publish")) {
    const dir = args[args.indexOf("--publish") + 1] ?? join(root, "build");
    console.log(
      `gallery published to ${publish(dir, { failed: args.includes("--failed") })}`,
    );
    process.exit(0);
  }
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
