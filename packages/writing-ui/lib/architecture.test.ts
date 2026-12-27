// writing-ui is a library of basics, shared with other apps: it must not
// import keybr or Copytype code.
import { deepEqual } from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

test("writing-ui imports no keybr or app code", () => {
  const lib = import.meta.dirname;
  const offending = readdirSync(lib, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.(tsx?|css|less)$/.test(name))
    .filter((name) =>
      /from\s+["'](@keybr\/|.*static-site)|@import\s+["'](@keybr\/|.*static-site)/.test(
        readFileSync(join(lib, name), "utf8"),
      ),
    );
  deepEqual(offending, []);
});
