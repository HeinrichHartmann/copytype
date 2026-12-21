import { type Book } from "@keybr/content";
import { KeyboardOptions } from "@keybr/keyboard";
import { lessonProps } from "@keybr/lesson";
import { View } from "@keybr/page-practice";
import { useSettings } from "@keybr/settings";
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { Link, useNavigate } from "react-router";
import { bookmarks } from "./bookmarks.ts";
import {
  collectionHref,
  collectionTitle,
  type LibraryText,
  libraryTexts,
} from "./collections.ts";
import { type CustomText, listTexts } from "./custom-library.ts";
import { useDesk } from "./desk.tsx";
import { type Favorite, useFavorites } from "./favorites.ts";
import * as styles from "./Home.module.less";
import { selectBook, selectedBook } from "./library.ts";
import { FolderGrid } from "./LibraryFolders.tsx";
import { Letterhead } from "./MonkLogo.tsx";
import {
  type CustomPracticeProps,
  type PracticeResult,
} from "./pages/custom-text.tsx";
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
  useDesk();
  const strings = getShellStrings(useIntl().locale);
  const [round, setRound] = useState(0);
  return (
    <div className={styles.home} data-home="">
      <section className={styles.first}>
        <div className={styles.card}>
          <div className={styles.letterhead} aria-hidden="true">
            <Letterhead width={200} />
          </div>
          <div className={styles.greeting}>
            <TextPractice
              key={`${strings.greeting}:${round}`}
              source={strings.greeting}
              title=""
              context={null}
              practice={practice}
              view={View.Bare}
              finish={(result) => (
                <Finish
                  strings={strings}
                  result={result}
                  again={() => setRound(round + 1)}
                />
              )}
            />
          </div>
        </div>
        <ScrollCue className={styles.cue} label={strings.scrollCue} />
      </section>
      <div id="home-below" className={styles.below}>
        <Shelves strings={strings} />
      </div>
    </div>
  );
}

function scrollBelow() {
  document.getElementById("home-below")?.scrollIntoView({ behavior: "smooth" });
}

/** A link to the part below the fold: a click or Enter scrolls there. */
function ScrollCue({
  className,
  label,
  autoFocus = false,
}: {
  readonly className: string;
  readonly label: string;
  readonly autoFocus?: boolean;
}) {
  return (
    <a
      className={className}
      href="#home-below"
      autoFocus={autoFocus}
      onClick={(event) => {
        event.preventDefault();
        scrollBelow();
      }}
    >
      {label} <span aria-hidden="true">↓</span>
    </a>
  );
}

/** Words (five characters) per minute. */
export function wordsPerMinute({ time, length }: PracticeResult): number {
  return time > 0 ? Math.round(length / 5 / (time / 60000)) : 0;
}

export function accuracyPercent({ length, errors }: PracticeResult): number {
  return length > 0
    ? Math.max(0, Math.round((1 - errors / length) * 100))
    : 100;
}

/** Replaces the statistics after the greeting: a few numbers and the way on. */
export function Finish({
  strings,
  result,
  again,
}: {
  readonly strings: ShellStrings;
  readonly result: PracticeResult | null;
  readonly again: () => void;
}) {
  return (
    <div className={styles.finish}>
      <p className={styles.wellDone}>{strings.wellDone}</p>
      {result != null && (
        <dl className={styles.numbers}>
          <div>
            <dt>{strings.time}</dt>
            <dd>
              {strings.seconds.replace(
                "{n}",
                String(Math.round(result.time / 1000)),
              )}
            </dd>
          </div>
          <div>
            <dt>{strings.speed}</dt>
            <dd>
              {strings.wpm.replace("{n}", String(wordsPerMinute(result)))}
            </dd>
          </div>
          <div>
            <dt>{strings.accuracy}</dt>
            <dd>{accuracyPercent(result)} %</dd>
          </div>
        </dl>
      )}
      <ScrollCue
        className={styles.onward}
        label={strings.scrollToLibrary}
        autoFocus={true}
      />
      <button type="button" className={styles.again} onClick={again}>
        {strings.typeAgain}
      </button>
    </div>
  );
}

/** One way to a text: a link or an action, and what to star for it. */
type Way = {
  readonly favorite: Favorite;
  readonly title: string;
  readonly note?: string;
  readonly cover?: string;
  readonly to?: string;
  readonly state?: object;
  readonly run?: () => void;
};

/** Favorites, Suggestions and the library: the fast paths, then browsing. */
function Shelves({ strings }: { readonly strings: ShellStrings }) {
  const { locale } = useIntl();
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
    cover: book.coverImage,
    run: () => open(book),
  });
  const suggestions: Way[] = [
    ...recent.map((text): Way => ({
      favorite: { kind: "custom", id: text.id },
      title: text.title,
      note: `${strings.pasted} ${date(text.addedAt)}`,
      to: `/custom/${text.id}`,
    })),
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
        return found
          ? {
              favorite: { kind, id },
              title: found.title,
              note: `${strings.pasted} ${date(found.addedAt)}`,
              to: `/custom/${id}`,
            }
          : null;
      }
    }
  };
  const kept = favorites.flatMap((favorite) => resolve(favorite) ?? []);
  const card = (way: Way, starred: boolean) => (
    <li key={favoriteId(way.favorite)} className={styles.cardItem}>
      <WayLink className={styles.wayCard} way={way}>
        {way.cover && <img src={way.cover} alt="" loading="lazy" />}
        <span className={styles.cardText}>
          <strong>{way.title}</strong>
          {way.note && <small>{way.note}</small>}
        </span>
      </WayLink>
      <Star
        strings={strings}
        way={way}
        starred={starred}
        toggle={toggle}
        className={styles.cardStar}
      />
    </li>
  );
  return (
    <>
      {resume && (
        <section className={styles.section} aria-labelledby="home-continue">
          <h2 id="home-continue">{strings.continueLabel}</h2>
          <button
            type="button"
            className={styles.continueCard}
            onClick={() => open(resume)}
          >
            <img src={resume.coverImage} alt="" />
            <span className={styles.cardText}>
              <strong>{resume.title}</strong>
              <small>{resume.author}</small>
            </span>
            <span className={styles.go} aria-hidden="true">
              →
            </span>
          </button>
        </section>
      )}
      <section className={styles.section} aria-labelledby="home-favorites">
        <h2 id="home-favorites">{strings.favorites}</h2>
        <ul className={styles.cards}>
          {kept.map((way) => card(way, true))}
          {kept.length === 0 && (
            <li className={styles.emptySlot}>{strings.favoritesHint}</li>
          )}
        </ul>
      </section>
      <section className={styles.section} aria-labelledby="home-suggestions">
        <h2 id="home-suggestions">{strings.suggestions}</h2>
        <ul className={styles.cards}>
          {suggestions.map((way) => card(way, has(way.favorite)))}
        </ul>
      </section>
      <section className={styles.library} aria-labelledby="home-library">
        <h2 id="home-library">{strings.library}</h2>
        <FolderGrid onOpen={open} withMine={true} />
      </section>
    </>
  );
}

const favoriteId = ({ kind, id }: Favorite) => `${kind}:${id}`;

function WayLink({
  way,
  className,
  children,
}: {
  readonly way: Way;
  readonly className: string;
  readonly children: ReactNode;
}) {
  return way.to != null ? (
    <Link className={className} to={way.to} state={way.state}>
      {children}
    </Link>
  ) : (
    <button type="button" className={className} onClick={() => way.run?.()}>
      {children}
    </button>
  );
}

function Star({
  strings,
  way,
  starred,
  toggle,
  className,
}: {
  readonly strings: ShellStrings;
  readonly way: Way;
  readonly starred: boolean;
  readonly toggle: (favorite: Favorite) => void;
  readonly className: string;
}) {
  const label = `${starred ? strings.removeFavorite : strings.addFavorite}: ${way.title}`;
  return (
    <button
      type="button"
      className={className}
      aria-pressed={starred}
      aria-label={label}
      title={label}
      onClick={() => toggle(way.favorite)}
    >
      <span aria-hidden="true">{starred ? "★" : "☆"}</span>
    </button>
  );
}
