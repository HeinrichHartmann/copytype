import { deepEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { readFavorites, toggleFavorite } from "./favorites.ts";

test("toggling adds a favorite, toggling again removes it", () => {
  const poems = { kind: "folder", id: "poetry" } as const;
  const added = toggleFavorite([], poems);
  deepEqual(added, [poems]);
  deepEqual(toggleFavorite(added, poems), []);
});

test("the same id of another kind is another favorite", () => {
  const a = { kind: "book", id: "x" } as const;
  const b = { kind: "custom", id: "x" } as const;
  equal(toggleFavorite([a], b).length, 2);
});

test("reading ignores damaged storage", () => {
  deepEqual(readFavorites({ getItem: () => "not json" }), []);
  deepEqual(
    readFavorites({ getItem: () => '[{"kind":"nope","id":"a"}, 3]' }),
    [],
  );
  deepEqual(readFavorites({ getItem: () => null }), []);
});
