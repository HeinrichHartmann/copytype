// Architecture: writing-ui is a library shared by several apps (Copytype,
// Deckr). It must not know any of them: no imports of keybr or Copytype
// packages, no dependency on them, and one definition of a phone.
import { deepEqual, equal } from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === "assets" ? [] : sources(path);
    return /\.(tsx?|css|less)$/.test(entry.name) ? [path] : [];
  });
}

const forbidden = /(@keybr\/|static-site|@fastr\/)/;

test("writing-ui imports no app package", () => {
  const offending = sources(join(root, "lib"))
    .concat(sources(join(root, "playground")))
    .flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => ({ line, at: `${file}:${i + 1}` }))
        .filter(
          ({ line }) =>
            /^\s*(import|export)\b.*\bfrom\s|^\s*import\s+["']|@import|require\(|import\(/.test(
              line,
            ) && forbidden.test(line),
        )
        .map(({ at }) => at),
    );
  deepEqual(offending, []);
});

test("writing-ui depends on no app package", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const names = Object.keys({
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.peerDependencies,
  });
  deepEqual(
    names.filter((name) => forbidden.test(name)),
    [],
  );
});

test("the phone is defined once, in phone.ts and phone.less", () => {
  const query = "(max-width: 600px) and (pointer: coarse)";
  const ts = readFileSync(join(root, "lib/phone.ts"), "utf8");
  const less = readFileSync(join(root, "lib/phone.less"), "utf8");
  equal(ts.includes(`"${query}"`), true, "phone.ts defines phoneQuery");
  equal(less.includes(`~"${query}"`), true, "phone.less mirrors it");
  const elsewhere = sources(join(root, "lib")).filter(
    (file) =>
      !/phone\.(ts|less)$|architecture\.test\.ts$/.test(file) &&
      readFileSync(file, "utf8").includes("600px"),
  );
  deepEqual(elsewhere, []);
});

test("the index exports the phone pieces, the card and the swipe track", () => {
  const index = readFileSync(join(root, "lib/index.ts"), "utf8");
  for (const name of ["Card", "SwipeTrack", "usePhone", "phoneQuery"])
    equal(new RegExp(`\\b${name}\\b`).test(index), true, `exports ${name}`);
});
