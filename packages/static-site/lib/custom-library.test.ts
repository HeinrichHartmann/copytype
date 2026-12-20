import { test } from "node:test";
import { deepEqual, equal, isNull } from "rich-assert";
import {
  addText,
  autoTitle,
  deleteText,
  getText,
  listTexts,
  migrateHistory,
  positionKey,
  readFrontMatter,
  savePasted,
  splitPastedTitle,
  updateText,
} from "./custom-library.ts";
import { historyKey } from "./custom-text-history.ts";

test.beforeEach(async () => {
  localStorage.clear();
  await new Promise((resolve) => {
    const request = indexedDB.deleteDatabase("static-site-custom");
    request.onsuccess = request.onerror = request.onblocked = resolve;
  });
});

test("texts are added, listed newest first, updated and deleted", async () => {
  const a = await addText({ title: "A", source: "Alpha", origin: null }, 1);
  const b = await addText(
    { title: "  ", source: "Beta", origin: "https://x" },
    2,
  );
  deepEqual(
    (await listTexts()).map(({ title }) => title),
    ["Untitled", "A"],
  );
  await updateText({ ...b, source: "Beta 2" });
  equal((await getText(b.id))?.source, "Beta 2");
  localStorage.setItem(positionKey(a.id), "3");
  await deleteText(a.id);
  isNull(await getText(a.id));
  isNull(localStorage.getItem(positionKey(a.id)));
  equal((await listTexts()).length, 1);
});

test("past texts move to the shelf once", async () => {
  localStorage.setItem(
    historyKey,
    JSON.stringify([
      { id: "2", title: "New", text: "Two", savedAt: 20 },
      { id: "1", title: "Old", text: "One", savedAt: 10 },
    ]),
  );
  equal(await migrateHistory(localStorage), 2);
  isNull(localStorage.getItem(historyKey));
  equal(await migrateHistory(localStorage), 0);
  deepEqual(
    (await listTexts()).map(({ title, source }) => [title, source]),
    [
      ["New", "Two"],
      ["Old", "One"],
    ],
  );
});

test("front matter sets the title and is not part of the text", () => {
  deepEqual(readFrontMatter("---\ntitle: Rain\nauthor: R. L. S.\n---\nBody"), {
    title: "Rain",
    body: "Body",
  });
  deepEqual(readFrontMatter("No front matter"), {
    title: null,
    body: "No front matter",
  });
  deepEqual(readFrontMatter("﻿---\r\ntitle: 'Q'\r\n---\r\nB"), {
    title: "Q",
    body: "B",
  });
});

test("automatic titles use the first line, cut after a few words", () => {
  equal(autoTitle("\n\n  Hello   world \nmore"), "Hello world");
  equal(autoTitle("# Chapter one\n\ntext"), "Chapter one");
  equal(
    autoTitle(
      "The quick brown fox jumps over the lazy dog, and then runs far away.",
    ),
    "The quick brown fox jumps over the lazy…",
  );
  equal(autoTitle("   \n "), "Untitled");
});

test("pasted texts are saved once per content", async () => {
  const first = await savePasted("Hello world\n\nSecond paragraph", 1);
  equal(first.added, true);
  equal(first.text.title, "Hello world");
  await addText({ title: "Other", source: "Other", origin: null }, 2);
  const again = await savePasted("Hello world  \r\n\r\nSecond paragraph\n", 3);
  equal(again.added, false);
  equal(again.text.id, first.text.id);
  deepEqual(
    (await listTexts()).map(({ title }) => title),
    ["Hello world", "Other"],
  );
});

test("a short first line of a paste becomes its title, not a passage", async () => {
  deepEqual(splitPastedTitle("The Road Not Taken\n\nTwo roads diverged."), {
    title: "The Road Not Taken",
    body: "Two roads diverged.",
  });
  deepEqual(splitPastedTitle("Hello there.\n\nMore."), {
    title: null,
    body: "Hello there.\n\nMore.",
  });
  deepEqual(splitPastedTitle("Only a line"), {
    title: null,
    body: "Only a line",
  });
  const { text } = await savePasted("# Erlkönig\n\nWer reitet so spät", 1);
  equal(text.title, "Erlkönig");
  equal(text.source, "Wer reitet so spät");
  const again = await savePasted("Erlkönig\r\n\r\nWer reitet so spät\n", 2);
  equal(again.added, false);
});
