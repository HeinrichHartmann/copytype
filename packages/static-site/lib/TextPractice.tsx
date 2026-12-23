import { focusTyping, useCommands } from "@keybr/commands";
import { KeyboardProvider, useKeyboard } from "@keybr/keyboard";
import { lessonProps, LessonType } from "@keybr/lesson";
import { LessonReview } from "@keybr/lesson-ui";
import { type View } from "@keybr/page-practice";
import { ScreenFrame } from "@keybr/pages-shared";
import { SettingsContext, useSettings } from "@keybr/settings";
import {
  type ComponentType,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIntl } from "react-intl";
import { Link, useNavigate } from "react-router";
import { finishCard } from "./card-transition.tsx";
import { ChapterJump } from "./ChapterJump.tsx";
import { buildPassages, titleOf } from "./custom-text.ts";
import { BatchSummary, useBatch } from "./next/Lesson.tsx";
import {
  type CustomPracticeProps,
  type PracticeResult,
} from "./pages/custom-text.tsx";
import { randomInText } from "./random-passage.ts";
import { getShellStrings } from "./strings.ts";
import * as styles from "./TextPractice.module.less";

export type TextPracticeProps = {
  /** The text, Markdown: `# Heading` starts a chapter, a blank line a paragraph. */
  readonly source: string;
  readonly title?: string;
  readonly context: ReactNode;
  readonly practice: ComponentType<CustomPracticeProps>;
  /** More buttons next to the chapter jump. */
  readonly actions?: ReactNode;
  /** Main actions at the end of the text, before "Practice again". */
  readonly doneActions?: ReactNode;
  /** A message in the status bar. */
  readonly notice?: string | null;
  /** Where to remember the position; none for the scratch pad. */
  readonly positionKey?: string;
  /** Shows this practice view instead of the saved one (Home's greeting). */
  readonly view?: View;
  /**
   * Replaces the end screen (the statistics) once the whole text is typed;
   * gets the numbers of the last passage, or null if it was skipped.
   */
  readonly finish?: (result: PracticeResult | null) => ReactNode;
  readonly onFinish?: (result: PracticeResult | null) => void;
};

/**
 * Types a text one paragraph at a time in the normal trainer, as a scoped
 * custom lesson: the scratch pad and the texts of the Custom shelf.
 */
export function TextPractice(props: TextPracticeProps) {
  return (
    <KeyboardProvider>
      <Content {...props} />
    </KeyboardProvider>
  );
}

function Content({
  source,
  title = titleOf(source),
  context,
  practice: Practice,
  actions,
  doneActions,
  notice = null,
  positionKey,
  view,
  finish,
  onFinish,
}: TextPracticeProps) {
  const strings = getShellStrings(useIntl().locale);
  const navigate = useNavigate();
  const { settings, updateSettings } = useSettings();
  const keyboard = useKeyboard();
  const [index, setIndex] = useState(() => readPosition(positionKey));
  const [restart, setRestart] = useState(0);
  const { batch, complete, paused, progress, resume } = useBatch();
  const trainer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    writePosition(positionKey, index);
  }, [positionKey, index]);
  // Focus the asynchronously loaded passage once, not while a toolbar is open.
  useEffect(() => {
    if (paused) return;
    let attempts = 0;
    const timer = setInterval(() => {
      const target = trainer.current?.querySelector("textarea");
      if (target != null) {
        const active = document.activeElement;
        if (active !== target && !active?.closest(".nx-dropdown"))
          target.focus();
        clearInterval(timer);
      }
      if (++attempts >= 30) {
        clearInterval(timer);
      }
    }, 100);
    return () => {
      clearInterval(timer);
    };
  }, [source, index, restart, paused]);

  const options = useMemo(
    () => ({ codePoints: keyboard.getCodePoints() }),
    [keyboard],
  );
  const passages = useMemo(
    () => buildPassages(source, options),
    [source, options],
  );
  const chapters = useMemo(
    () =>
      passages.flatMap(({ chapter, text }, paragraphIndex) =>
        passages[paragraphIndex - 1]?.chapter === chapter
          ? []
          : [
              {
                id: String(chapter + 1),
                title: `${chapter + 1}. ${titleOf(text)}`,
                paragraphIndex,
              },
            ],
      ),
    [passages],
  );
  const [last, setLast] = useState<PracticeResult | null>(null);
  const onPracticed = (result?: PracticeResult) => {
    if (onFinish && index + 1 === passages.length) {
      onFinish(result ?? null);
      return;
    }
    if (!finish && result) complete(result, passages[index].text, false);
    setLast(result ?? null);
    setIndex((index) => index + 1);
  };

  const jump = (scope: "book" | "chapter" | "chapters") => {
    if (index >= passages.length) resume();
    const next = randomInText(
      scope,
      Math.min(index, passages.length - 1),
      chapters.map(({ paragraphIndex }) => paragraphIndex),
      passages.length,
    );
    if (next === index) setRestart((n) => n + 1);
    setIndex(next);
    focusTyping();
  };
  const de = useIntl().locale.startsWith("de");
  // The same random jumps as in the books of the library.
  useCommands([
    {
      name: "next",
      leader: "nx",
      description: strings.finishPassage,
      enabled: !finish && !paused && index < passages.length,
      run: () => {
        finishCard();
        complete(undefined, "", false);
        onPracticed();
        focusTyping();
      },
    },
    {
      name: "random-verse",
      leader: "rv",
      description: de
        ? "Zufälliger Abschnitt in diesem Text"
        : "Random passage in this text",
      keys: ["Ctrl+D"],
      enabled: !paused && passages.length > 1,
      run: () => jump("book"),
    },
    {
      name: "random-verse-in-chapter",
      leader: "ri",
      description: de
        ? "Zufälliger Abschnitt in diesem Kapitel"
        : "Random passage in this chapter",
      enabled: !paused && chapters.length > 1,
      run: () => jump("chapter"),
    },
    {
      name: "random-chapter",
      leader: "rc",
      description: de
        ? "Zufälliges Kapitel dieses Texts, von Anfang an"
        : "Start a random chapter of this text",
      enabled: !paused && chapters.length > 1,
      run: () => jump("chapters"),
    },
  ]);
  const passage = passages[Math.min(index, passages.length)];
  const titleActions = (
    <>
      <ChapterJump
        chapters={chapters}
        onChapter={(start) => {
          if (index >= passages.length) resume();
          if (index === start) setRestart((n) => n + 1);
          setIndex(start);
        }}
      />
      {actions}
    </>
  );
  const status = (passage != null || notice != null) && (
    <div className={styles.status}>
      {passage != null && (
        <span role="status">
          {strings.passage} {Math.min(index, passages.length - 1) + 1}/
          {passages.length}
          {chapters.length > 1
            ? ` · ${passage.chapter + 1}/${chapters.length}`
            : ""}
        </span>
      )}
      {passage && !finish && !onFinish && <span>{progress().label}</span>}
      {notice != null && <span role="alert">{notice}</span>}
    </div>
  );
  if (passages.length === 0) {
    return (
      <ScreenFrame
        title={title}
        context={context}
        titleActions={titleActions}
        bottomBar={status}
      >
        <p role="alert">{strings.nothingTypeable}</p>
      </ScreenFrame>
    );
  }
  if ((passage == null || index >= passages.length) && finish != null) {
    // On the same paper as the text (see the writing themes).
    return (
      <ScreenFrame title={title} context={context}>
        <div data-practice-passage="">{finish(last)}</div>
      </ScreenFrame>
    );
  }
  if (paused && passage) {
    return (
      <ScreenFrame title={title} context={context}>
        <p role="status">{strings.batchDone}</p>
        <BatchSummary batch={batch} />
        <div className={styles.doneActions}>
          <button type="button" onClick={resume}>
            {strings.continueLabel}
          </button>
          <Link to="/">{strings.homePage}</Link>
        </div>
      </ScreenFrame>
    );
  }
  if (passage == null || index >= passages.length) {
    return (
      <ScreenFrame
        title={title}
        context={context}
        titleActions={titleActions}
        bottomBar={status}
      >
        <p role="status">{strings.textDone}</p>
        {batch.cards > 0 && <BatchSummary batch={batch} />}
        <div className={styles.doneActions}>
          {doneActions}
          <button
            type="button"
            onClick={() => {
              resume();
              setIndex(0);
            }}
          >
            {strings.practiceAgain}
          </button>
        </div>
        <section className={styles.review}>
          <LessonReview
            mode={LessonType.CUSTOM.id}
            layout={keyboard.layout.id}
          />
        </section>
      </ScreenFrame>
    );
  }
  const scoped = settings.set(lessonProps.type, LessonType.CUSTOM);
  return (
    <SettingsContext.Provider
      value={{
        settings: scoped,
        updateSettings: (next) => {
          updateSettings(
            next.get(lessonProps.type) === LessonType.CUSTOM
              ? next.set(lessonProps.type, settings.get(lessonProps.type))
              : next,
          );
          if (next.get(lessonProps.type) !== LessonType.CUSTOM) {
            navigate("/practice");
          }
        },
      }}
    >
      <div ref={trainer}>
        <Practice
          key={`${index}:${restart}`}
          readingParagraph={passage.text}
          jumpToChapter={(chapter) =>
            setIndex(chapters[chapter - 1].paragraphIndex)
          }
          readingPosition={{
            chapter: passage.chapter + 1,
            chapters: chapters.length,
            unit: "paragraph",
            number: index - chapters[passage.chapter].paragraphIndex + 1,
            total:
              (chapters[passage.chapter + 1]?.paragraphIndex ??
                passages.length) - chapters[passage.chapter].paragraphIndex,
          }}
          onPracticed={onPracticed}
          view={view}
          previousPassage={index > 0 ? () => setIndex(index - 1) : null}
          title={title}
          context={context}
          titleActions={titleActions}
          status={status}
        />
      </div>
    </SettingsContext.Provider>
  );
}

function readPosition(key: string | undefined): number {
  if (key == null) return 0;
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function writePosition(key: string | undefined, index: number): void {
  if (key == null) return;
  try {
    localStorage.setItem(key, String(index));
  } catch {
    // Storage can be disabled.
  }
}
