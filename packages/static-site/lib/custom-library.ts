import { historyKey, readHistory } from "./custom-text-history.ts";

/**
 * The Custom shelf of the library: texts the user saved from the scratch pad
 * or imported from a file or a link. They are stored only in this browser,
 * in IndexedDB, which the profile layer keeps per profile (see profiles.ts).
 */
export type CustomText = {
  readonly id: string;
  readonly title: string;
  /** The text, Markdown: `# Heading` starts a chapter, a blank line a paragraph. */
  readonly source: string;
  /** Where an imported text came from, to update it later. */
  readonly origin: string | null;
  readonly addedAt: number;
};

const dbName = "static-site-custom";
const storeName = "texts";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const request = action(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** All custom texts, newest first. */
export async function listTexts(): Promise<CustomText[]> {
  const texts = await run("readonly", (store) => store.getAll());
  return (texts as CustomText[]).sort((a, b) => b.addedAt - a.addedAt);
}

export async function getText(id: string): Promise<CustomText | null> {
  return ((await run("readonly", (store) => store.get(id))) ??
    null) as CustomText | null;
}

export async function addText(
  text: Pick<CustomText, "title" | "source" | "origin">,
  now = Date.now(),
): Promise<CustomText> {
  const entry: CustomText = {
    id: `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    title: text.title.trim() || "Untitled",
    source: text.source,
    origin: text.origin,
    addedAt: now,
  };
  await run("readwrite", (store) => store.put(entry));
  return entry;
}

/** The content of a text for comparing pastes: line endings and outer space ignored. */
export function contentKey(source: string): string {
  return source
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

/**
 * An automatic title for a pasted text: its first line (or Markdown
 * heading), cut after a few words when it is long.
 */
export function autoTitle(source: string, maxLength = 40): string {
  for (const line of source.split(/\r\n?|\n|\u2028|\u2029/)) {
    const title = line
      .replace(/^\s{0,3}#{1,6}\s+/, "")
      .trim()
      .replace(/\s+/g, " ");
    if (title === "") continue;
    if (title.length <= maxLength) return title;
    const words = title.split(" ");
    let short = "";
    for (const word of words) {
      const next = short ? `${short} ${word}` : word;
      if (next.length > maxLength) break;
      short = next;
    }
    return `${(short || title.slice(0, maxLength)).replace(/[\s,;:.!?-]+$/, "")}…`;
  }
  return "Untitled";
}

/**
 * Splits a leading title off a pasted text: a first paragraph that is one
 * short line without a sentence end, followed by more text (a poem's title).
 * The title then names the text and is not typed as its own passage.
 */
export function splitPastedTitle(source: string): {
  readonly title: string | null;
  readonly body: string;
} {
  const match = /^\s*([^\n]+?)[ \t]*\r?\n[ \t]*\r?\n(?=[\s\S]*\S)/.exec(source);
  if (match != null) {
    const line = match[1].replace(/^\s{0,3}#{1,6}\s+/, "").trim();
    if (line.length <= 60 && !/[.!?,;:]["'”’»)]*$/.test(line)) {
      return { title: line, body: source.slice(match[0].length) };
    }
  }
  return { title: null, body: source };
}

/**
 * Keeps a pasted text in My texts (the Custom shelf). The same content pasted
 * again does not add a copy: the existing text moves to the front instead.
 */
export async function savePasted(
  source: string,
  now = Date.now(),
): Promise<{ readonly text: CustomText; readonly added: boolean }> {
  const { title, body } = splitPastedTitle(source);
  const key = contentKey(body);
  const existing = (await listTexts()).find(
    (text) => text.origin == null && contentKey(text.source) === key,
  );
  if (existing != null) {
    const text = { ...existing, addedAt: now };
    await updateText(text);
    return { text, added: false };
  }
  const text = await addText(
    { title: title ?? autoTitle(body), source: body, origin: null },
    now,
  );
  return { text, added: true };
}

export async function updateText(text: CustomText): Promise<void> {
  await run("readwrite", (store) => store.put(text));
}

export async function deleteText(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
  try {
    localStorage.removeItem(positionKey(id));
  } catch {
    // Storage can be disabled.
  }
}

/** Where the reading position of a custom text is kept. */
export function positionKey(id: string): string {
  return `static-site.custom.position.${id}`;
}

/**
 * Moves the texts of the former Custom Text page ("Past texts") to the Custom
 * shelf, once. The old list is removed afterwards.
 */
export async function migrateHistory(
  storage: Storage | null = safeLocalStorage(),
): Promise<number> {
  const entries = readHistory(storage);
  if (storage == null || storage.getItem(historyKey) == null) {
    return 0;
  }
  for (const entry of [...entries].reverse()) {
    await addText(
      { title: entry.title, source: entry.text, origin: null },
      entry.savedAt,
    );
  }
  storage.removeItem(historyKey);
  return entries.length;
}

function safeLocalStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Splits optional front matter (`---` lines with `title: ...`) off a text in
 * the library format. Other keys are ignored.
 */
export function readFrontMatter(source: string): {
  readonly title: string | null;
  readonly body: string;
} {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(
    source,
  );
  if (match == null) {
    return { title: null, body: source };
  }
  let title: string | null = null;
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^title:\s*(.*?)\s*$/.exec(line);
    if (field != null) {
      title = field[1].replace(/^(["'])(.*)\1$/, "$2").trim() || null;
    }
  }
  return { title, body: source.slice(match[0].length) };
}
