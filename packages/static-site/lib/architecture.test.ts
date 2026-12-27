// Architecture: static-site (Copytype) uses writing-ui only through its public
// API. It shapes library cards with tokens, never by overriding their rules,
// keeps its phone styles free of !important, and never defines a phone itself.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { deepEqual } from "rich-assert";

const lib = import.meta.dirname;
const repo = join(lib, "../../..");

function files(dir: string, pattern: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, pattern);
    return pattern.test(entry.name) ? [path] : [];
  });
}

const where = (file: string, i: number) => `${relative(repo, file)}:${i + 1}`;

function lines(pattern: RegExp, test: (line: string) => boolean): string[] {
  return files(lib, pattern)
    .filter((file) => !file.endsWith("architecture.test.ts"))
    .flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => (test(line) ? [where(file, i)] : [])),
    );
}

// Copytype's own elements that wear the paper surface of writing-ui (class
// "wu-paper" next to their own); the compound selector is how they outrank
// the library's `.wu-paper` rule without !important. Each style rule on them
// is about the app's element, not the library's card.
const ownPaper = new Set([
  "packages/static-site/lib/next/next.less: .nx-menu.wu-paper",
  "packages/static-site/lib/next/next.less: article.wu-paper",
  "packages/static-site/lib/next/next.less: .nx-slip.wu-paper",
  // Not a style: the summary card measures the library card it replaces
  // (desktop, Lesson.tsx), to keep its height.
  "packages/static-site/lib/next/Lesson.tsx: .wu-card",
]);

test("no style rule reaches into the library's cards", () => {
  const offending = files(lib, /\.(less|css|tsx?)$/)
    .filter((file) => !file.endsWith("architecture.test.ts"))
    .flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => {
          if (/^\s*\/\//.test(line)) return [];
          const isStyle = /\.(less|css)$/.test(file);
          // In scripts, only selectors (querySelector, closest, :is(...)).
          const selectors = isStyle
            ? line
            : (line.match(/["'`][^"'`]*\.wu-[^"'`]*["'`]/g) ?? []).join(" ");
          const hits = selectors.match(/[\w.-]*\.wu-(card|paper)\b/g) ?? [];
          return hits
            .filter((hit) => !ownPaper.has(`${relative(repo, file)}: ${hit}`))
            .map((hit) => `${where(file, i)} ${hit}`);
        }),
    );
  deepEqual(offending, []);
});

test("the phone styles use no !important", () => {
  const offending = files(lib, /\.less$/).flatMap((file) => {
    const text = readFileSync(file, "utf8").split("\n");
    const found: string[] = [];
    let depth = 0;
    let inPhone = false;
    text.forEach((line, i) => {
      if (!inPhone && /@media\s+@phone\b/.test(line)) {
        inPhone = true;
        depth = 0;
      }
      if (inPhone) {
        if (line.includes("!important")) found.push(where(file, i));
        depth += (line.match(/\{/g) ?? []).length;
        depth -= (line.match(/\}/g) ?? []).length;
        if (depth === 0 && line.includes("}")) inPhone = false;
      }
    });
    return found;
  });
  deepEqual(offending, []);
});

test("static-site never defines a phone itself", () => {
  deepEqual(
    lines(/\.(less|css|tsx?)$/, (line) =>
      /max-width:\s*600px|pointer:\s*coarse/.test(line),
    ),
    [],
  );
});

test("writing-ui is used through its package entry points only", () => {
  const pkg = JSON.parse(
    readFileSync(join(repo, "packages/writing-ui/package.json"), "utf8"),
  );
  const entries = Object.keys(pkg.exports).map((key) =>
    key.replace(/^\./, "writing-ui").replace(/\*$/, ""),
  );
  const offending = lines(/\.(less|css|tsx?)$/, (line) => {
    for (const [, request] of line.matchAll(
      /(?:from\s+|import\s+|@import\s+|url\()\s*["']([^"']*writing-ui[^"']*)["']/g,
    )) {
      const ok = entries.some((entry) =>
        entry.endsWith("/") ? request.startsWith(entry) : request === entry,
      );
      if (!ok) return true;
    }
    return false;
  });
  deepEqual(offending, []);
});
