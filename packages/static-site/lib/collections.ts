import { Book, libraryEntries, type LibraryEntry } from "@keybr/content";
import { type Language } from "@keybr/keyboard";

const collections = [
  ["fiction", "Stories & novels", "Geschichten & Romane", "Fabulae"],
  ["poetry", "Poetry", "Gedichte", "Carmina"],
  [
    "poetry/goethe",
    "Johann Wolfgang von Goethe",
    "Johann Wolfgang von Goethe",
    "Ioannes Wolfgang Goethe",
  ],
  ["poetry/goethe/hymns", "Hymns", "Hymnen", "Hymni"],
  ["poetry/goethe/songs", "Love & songs", "Liebe & Lieder", "Amor et carmina"],
  ["poetry/goethe/ballads", "Ballads", "Balladen", "Fabulae cantatae"],
  [
    "poetry/goethe/late",
    "Late & reflective",
    "Spätes & Nachdenkliches",
    "Sera et meditata",
  ],
  ["songs", "Songs", "Lieder", "Cantica"],
  [
    "songs/christmas",
    "Christmas songs",
    "Weihnachtslieder",
    "Cantica natalicia",
  ],
  ["bible", "Bible", "Bibel", "Biblia Sacra"],
  [
    "bible/old-testament",
    "Old Testament",
    "Altes Testament",
    "Vetus Testamentum",
  ],
  [
    "bible/new-testament",
    "New Testament",
    "Neues Testament",
    "Novum Testamentum",
  ],
  [
    "wisdom",
    "Philosophy & wisdom",
    "Philosophie & Weisheit",
    "Philosophia et sapientia",
  ],
  ["other", "More texts", "Weitere Texte", "Alia scripta"],
] as const;

export type LibraryText = {
  readonly book: Book;
  readonly entry: LibraryEntry;
};

/** Group repeated poets only when a shelf would otherwise mix authors. */
export function catalogTexts(language: Language): LibraryText[] {
  const texts = libraryTexts(language);
  const counts = new Map<string, number>();
  for (const { entry } of texts) {
    if (entry.collection === "poetry" && entry.author) {
      counts.set(entry.author, (counts.get(entry.author) ?? 0) + 1);
    }
  }
  if (counts.size < 2) return texts;
  return texts.map(({ book, entry }) =>
    entry.collection === "poetry" && (counts.get(entry.author) ?? 0) > 1
      ? { book, entry: { ...entry, collection: `poetry/${entry.author}` } }
      : { book, entry },
  );
}

export function libraryTexts(language: Language): LibraryText[] {
  return [...Book.ALL]
    .filter((book) => book.language === language)
    .map((book) => ({
      book,
      entry: libraryEntries.find(({ id }) => id === book.id) ?? {
        id: book.id,
        language: language.id,
        title: book.title,
        author: book.author,
        collection: "other",
        chapters: [],
      },
    }))
    .filter(({ entry }) => !entry.hidden);
}

/** The catalog entry of a book, or undefined for books outside the catalog. */
export function findEntry(id: string): LibraryEntry | undefined {
  return libraryEntries.find((entry) => entry.id === id);
}

export function collectionTitle(id: string, locale: string): string {
  const definition = collections.find(([key]) => key === id);
  return (
    definition?.[locale === "la" ? 3 : locale.startsWith("de") ? 2 : 1] ??
    id.split("/").at(-1) ??
    id
  );
}

export function collectionPath(id: string, locale: string) {
  return id
    .split("/")
    .filter(Boolean)
    .map((_, index, parts) => {
      const path = parts.slice(0, index + 1).join("/");
      return { id: path, title: collectionTitle(path, locale) };
    });
}

export function collectionHref(id = "") {
  return `/books/pick${id ? `/${id}` : ""}`;
}

export function inCollection(text: LibraryText, id: string) {
  return (
    text.entry.collection === id || text.entry.collection.startsWith(`${id}/`)
  );
}

export function childCollections(texts: readonly LibraryText[], parent = "") {
  const ids = new Set<string>();
  const prefix = parent ? `${parent}/` : "";
  for (const { entry } of texts) {
    if (entry.collection.startsWith(prefix)) {
      const child = entry.collection.slice(prefix.length).split("/")[0];
      if (child) ids.add(`${prefix}${child}`);
    }
  }
  const order = (id: string) => {
    const index = collections.findIndex(([key]) => key === id);
    return index < 0 ? collections.length : index;
  };
  return [...ids].sort((a, b) => order(a) - order(b) || a.localeCompare(b));
}

export function searchLibrary(
  texts: readonly LibraryText[],
  query: string,
  locale: string,
) {
  const normalize = (value: string) =>
    value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase(locale);
  const words = normalize(query).trim().split(/\s+/);
  return texts.filter(({ entry }) => {
    const value = normalize(
      [
        entry.title,
        entry.author,
        entry.edition ?? "",
        ...collectionPath(entry.collection, locale).map(({ title }) => title),
      ].join(" "),
    );
    return words.every((word) => value.includes(word));
  });
}
