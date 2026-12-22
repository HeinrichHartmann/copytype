import { type Book } from "@keybr/content";
import { KeyboardOptions } from "@keybr/keyboard";
import { lessonProps } from "@keybr/lesson";
import { useSettings } from "@keybr/settings";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";
import { bookmarks } from "../bookmarks.ts";
import {
  childCollections,
  collectionHref,
  collectionTitle,
  inCollection,
  libraryTexts,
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
  readonly note?: string;
  readonly to?: string;
  readonly run?: () => void;
};

export type Folder = {
  readonly id: string;
  readonly title: string;
  readonly count: number;
  readonly to: string;
};

/** How many recent pastes the suggestions show. */
const recentCount = 3;

/**
 * What Home offers besides the greeting: the way to continue, the favorites,
 * a few suggestions and the library's folders. The same choices the app
 * always had, as plain data for any view to lay out.
 */
export function useShelves() {
  const { locale } = useIntl();
  const strings = getShellStrings(locale);
  const { settings, updateSettings } = useSettings();
  const { language } = KeyboardOptions.from(settings);
  const navigate = useNavigate();
  const { favorites, has, toggle } = useFavorites();
  const [recent, setRecent] = useState<readonly CustomText[]>([]);
  useEffect(() => {
    let active = true;
    listTexts().then(
      (texts) => {
        if (active) {
          setRecent(
            texts.filter(({ origin }) => origin == null).slice(0, recentCount),
          );
        }
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, []);
  const texts = libraryTexts(language);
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
  const draw = async (starter: Starter) => {
    const target = await drawStarter(texts.filter(starter.matches));
    if (target != null) open(target.book, target.index);
  };
  const date = (time: number) =>
    new Date(time).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
    });
  const starterWay = (starter: Starter): Way => ({
    favorite: { kind: "starter", id: starter.label },
    title: strings[starter.label],
    note: strings.randomSource,
    run: () => void draw(starter),
  });
  const bookWay = (book: Book, note: string): Way => ({
    favorite: { kind: "book", id: book.id },
    title: book.title,
    note,
    run: () => open(book),
  });
  const customWay = (text: CustomText): Way => ({
    favorite: { kind: "custom", id: text.id },
    title: text.title,
    note: `${strings.pasted} ${date(text.addedAt)}`,
    to: `/custom/${text.id}`,
  });
  const suggestions: Way[] = [
    ...recent.map(customWay),
    ...(resume ? [bookWay(resume, strings.continueReading)] : []),
    ...starters
      .filter((starter) => texts.some(starter.matches))
      .map(starterWay),
  ];
  // A favorite that no longer resolves (another language, a deleted text)
  // is kept quietly and just not shown.
  const resolve = ({ kind, id }: Favorite): Way | null => {
    switch (kind) {
      case "book": {
        const found = texts.find(({ book }) => book.id === id);
        return found ? bookWay(found.book, found.entry.author) : null;
      }
      case "folder":
        return {
          favorite: { kind, id },
          title: collectionTitle(id, locale),
          note: strings.folder,
          to: collectionHref(id),
        };
      case "starter": {
        const starter = starters.find(({ label }) => label === id);
        return starter && texts.some(starter.matches)
          ? starterWay(starter)
          : null;
      }
      case "custom": {
        const found = recent.find((text) => text.id === id);
        return found ? customWay(found) : null;
      }
    }
  };
  const kept = favorites.flatMap((favorite) => resolve(favorite) ?? []);
  const folders: Folder[] = childCollections(texts, "").map((id) => ({
    id,
    title: collectionTitle(id, locale),
    count: texts.filter((text) => inCollection(text, id)).length,
    to: collectionHref(id),
  }));
  return { strings, resume, kept, suggestions, folders, has, toggle };
}
