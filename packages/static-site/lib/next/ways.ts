import { type Book } from "@keybr/content";
import { KeyboardOptions } from "@keybr/keyboard";
import { lessonProps } from "@keybr/lesson";
import { useSettings } from "@keybr/settings";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";
import { bookmarks } from "../bookmarks.ts";
import {
  catalogTexts,
  childCollections,
  collectionHref,
  collectionTitle,
  inCollection,
  type LibraryText,
} from "../collections.ts";
import { type CustomText, listTexts } from "../custom-library.ts";
import { type Favorite, useFavorites } from "../favorites.ts";
import { drawStarter, type Starter, starters } from "../Home.tsx";
import { selectBook, selectedBook } from "../library.ts";
import { readerPath } from "../SharedPractice.tsx";
import { getShellStrings } from "../strings.ts";

/** One way to a text: a place to go or an action, and what to star for it. */
export type Way = {
  readonly favorite: Favorite;
  readonly title: string;
  readonly note: string;
  readonly form: "shelf" | "book" | "page";
  readonly category?: string;
} & ({ readonly to: string } | { readonly run: () => void });

/** How many recent pastes the suggestions show. */
const recentCount = 3;

export function useCatalog() {
  const { locale } = useIntl();
  const strings = getShellStrings(locale);
  const { settings, updateSettings } = useSettings();
  const { language } = KeyboardOptions.from(settings);
  const navigate = useNavigate();
  const texts = catalogTexts(language);
  const resume = selectedBook(settings, language);
  const open = (book: Book, index?: number) => {
    let next = selectBook(settings, book);
    if (index != null) {
      bookmarks.reset(book, index);
      next = next.set(lessonProps.books.paragraphIndex, index);
    }
    updateSettings(next);
    navigate(readerPath);
  };
  const bookWay = ({ book, entry }: LibraryText): Way => {
    const category = entry.collection.split("/")[0];
    return {
      favorite: { kind: "book", id: book.id },
      title: book.title,
      note: entry.edition ?? entry.author,
      category,
      form:
        book.isPoem || (category === "songs" && entry.chapters.length <= 1)
          ? "page"
          : "book",
      run: () => open(book, book.isPoem ? 0 : undefined),
    };
  };
  const folderWay = (id: string): Way => ({
    favorite: { kind: "folder", id },
    form: "shelf",
    title: collectionTitle(id, locale),
    note: String(texts.filter((text) => inCollection(text, id)).length),
    to: collectionHref(id),
  });
  return { locale, strings, texts, resume, open, bookWay, folderWay };
}

export function useShelves() {
  const { locale, strings, texts, resume, open, bookWay, folderWay } =
    useCatalog();
  const { favorites } = useFavorites();
  const [saved, setSaved] = useState<readonly CustomText[]>([]);
  useEffect(() => {
    let active = true;
    listTexts().then(
      (texts) => {
        if (active) setSaved(texts);
      },
      (error: unknown) => console.error(error),
    );
    return () => {
      active = false;
    };
  }, []);
  const draw = async (starter: Starter) => {
    const target = await drawStarter(texts.filter(starter.matches));
    if (target != null) open(target.book, target.index);
  };
  const date = (time: number) =>
    new Date(time).toLocaleDateString(locale, {
      day: "numeric",
      month: locale === "la" ? "numeric" : "short",
    });
  const starterWay = (starter: Starter): Way => ({
    form: "page",
    favorite: { kind: "starter", id: starter.label },
    title: strings[starter.label],
    note: strings.randomSource,
    run: () => void draw(starter),
  });
  const customWay = (text: CustomText): Way => ({
    form: "page",
    favorite: { kind: "custom", id: text.id },
    title: text.title,
    note: `${strings.pasted} ${date(text.addedAt)}`,
    to: `/custom/${text.id}`,
  });
  const current = texts.find(({ book }) => book === resume);
  const suggestions: Way[] = [
    ...(current
      ? [
          {
            ...bookWay(current),
            note: strings.continueReading,
            run: () => open(current.book),
          },
        ]
      : []),
    ...starters
      .filter((starter) => texts.some(starter.matches))
      .map(starterWay),
    ...saved
      .filter(({ origin }) => origin == null)
      .slice(0, recentCount)
      .map(customWay),
  ];
  // A favorite that no longer resolves (another language, a deleted text)
  // is kept quietly and just not shown.
  const resolve = ({ kind, id }: Favorite): Way | null => {
    switch (kind) {
      case "book": {
        const found = texts.find(({ book }) => book.id === id);
        return found ? bookWay(found) : null;
      }
      case "folder":
        return texts.some((text) => inCollection(text, id))
          ? folderWay(id)
          : null;
      case "starter": {
        const starter = starters.find(({ label }) => label === id);
        return starter && texts.some(starter.matches)
          ? starterWay(starter)
          : null;
      }
      case "custom": {
        const found = saved.find((text) => text.id === id);
        return found ? customWay(found) : null;
      }
    }
  };
  const kept = favorites.flatMap((favorite) => resolve(favorite) ?? []);
  const works = texts.map(bookWay);
  const highlights = [
    works.find(({ favorite }) => favorite.id === "en-dhammapada") ??
      works.find(({ form }) => form === "book"),
    works.find(({ favorite }) => favorite.id === "en-shakespeare-sonnet-18") ??
      works.find(({ form }) => form === "page"),
  ];
  const samples = [
    ...childCollections(texts, "").slice(0, 4).map(folderWay),
    ...highlights.filter((way) => way != null),
  ];
  return { strings, kept, suggestions, samples };
}
