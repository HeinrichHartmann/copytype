import { type Book } from "@keybr/content";
import { KeyboardOptions } from "@keybr/keyboard";
import { lessonProps } from "@keybr/lesson";
import { View } from "@keybr/page-practice";
import { useSettings } from "@keybr/settings";
import { type ComponentType, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { Link, useNavigate } from "react-router";
import { bookmarks } from "./bookmarks.ts";
import { type LibraryText, libraryTexts } from "./collections.ts";
import { type CustomText, listTexts } from "./custom-library.ts";
import * as styles from "./Home.module.less";
import { selectBook, selectedBook } from "./library.ts";
import { LibraryBrowser } from "./LibraryBrowser.tsx";
import { type CustomPracticeProps } from "./pages/custom-text.tsx";
import { passageCount, randomIn, shortText } from "./random-passage.ts";
import { getShellStrings, type ShellStrings } from "./strings.ts";
import { TextPractice } from "./TextPractice.tsx";

/** A random starter: a source in the library to draw a passage from. */
export type Starter = {
  readonly label: keyof ShellStrings;
  readonly matches: (text: LibraryText) => boolean;
};

export const starters: readonly Starter[] = [
  {
    label: "randomDhammapada",
    matches: ({ book }) => book.id.includes("dhammapada"),
  },
  { label: "randomPsalm", matches: ({ book }) => book.id.includes("psalm") },
  {
    label: "randomGoethe",
    matches: ({ entry }) => /goethe/i.test(entry.author),
  },
];

/** A random passage of one of the texts: a short one from its start. */
export async function drawStarter(
  candidates: readonly LibraryText[],
  rng: () => number = Math.random,
): Promise<{ readonly book: Book; readonly index: number } | null> {
  if (candidates.length === 0) return null;
  const { book, entry } = candidates[Math.floor(rng() * candidates.length)];
  const total = await passageCount(book, entry);
  const short = entry.chapters.length <= 1 && total <= shortText;
  return { book, index: short ? 0 : randomIn([0, total], rng, -1) };
}

/** How many recent pastes Suggestions show. */
const recentCount = 3;

/**
 * The entry of the app: a calm first screen whose greeting is already a text
 * to type, and below the fold Favorites, Suggestions and the library.
 */
export function Home({
  practice,
}: {
  readonly practice: ComponentType<CustomPracticeProps>;
}) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <div className={styles.home} data-home="">
      <section className={styles.first}>
        <div className={styles.greeting}>
          <TextPractice
            key={strings.greeting}
            source={strings.greeting}
            title=""
            context={null}
            practice={practice}
            view={View.Bare}
          />
        </div>
        <a
          className={styles.more}
          href="#below"
          title={strings.moreBelow}
          aria-label={strings.moreBelow}
          onClick={(event) => {
            event.preventDefault();
            document
              .getElementById("home-below")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          ⌄
        </a>
      </section>
      <div id="home-below" className={styles.below}>
        <section className={styles.section} aria-labelledby="home-favorites">
          <h2 id="home-favorites">{strings.favorites}</h2>
          <p className={styles.hint}>{strings.favoritesHint}</p>
        </section>
        <Suggestions strings={strings} />
        <section className={styles.library}>
          <LibraryBrowser />
        </section>
      </div>
    </div>
  );
}

function Suggestions({ strings }: { readonly strings: ShellStrings }) {
  const { locale } = useIntl();
  const { settings, updateSettings } = useSettings();
  const { language } = KeyboardOptions.from(settings);
  const navigate = useNavigate();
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
  const available = starters.filter((starter) => texts.some(starter.matches));
  const open = (book: Book, index?: number) => {
    let next = selectBook(settings, book);
    if (index != null) {
      bookmarks.reset(book, index);
      next = next.set(lessonProps.books.paragraphIndex, index);
    }
    updateSettings(next);
    navigate("/books");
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
  return (
    <section className={styles.section} aria-labelledby="home-suggestions">
      <h2 id="home-suggestions">{strings.suggestions}</h2>
      <ul className={styles.suggestions}>
        {recent.map((text) => (
          <li key={text.id}>
            <Link className={styles.suggestion} to={`/custom/${text.id}`}>
              <strong>{text.title}</strong>
              <small>
                {strings.pasted} {date(text.addedAt)}
              </small>
            </Link>
          </li>
        ))}
        {resume && (
          <li>
            <button
              type="button"
              className={styles.suggestion}
              onClick={() => open(resume)}
            >
              <strong>{resume.title}</strong>
              <small>{strings.continueReading}</small>
            </button>
          </li>
        )}
        {available.map((starter) => (
          <li key={starter.label}>
            <button
              type="button"
              className={styles.suggestion}
              onClick={() => void draw(starter)}
            >
              <strong>{strings[starter.label]}</strong>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
