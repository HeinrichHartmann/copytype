import { splitParagraph } from "@keybr/content";
import { type ReadingPosition } from "@keybr/lesson";
import { numberProp, useSettings } from "@keybr/settings";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "writing-ui";
import { wordsPerMinute } from "../Home.tsx";
import { MonkMark } from "../MonkLogo.tsx";
import { type PracticeResult } from "../pages/custom-text.tsx";
import { getShellStrings } from "../strings.ts";
import { DeskSheet } from "./DeskPages.tsx";

const cardsPerLesson = numberProp("static-site.cardsPerLesson", 3, {
  min: 1,
  max: 20,
});

export function Preferences() {
  const strings = getShellStrings(useIntl().locale);
  const { settings, updateSettings } = useSettings();
  return (
    <DeskSheet title={strings.preferences}>
      <label className="nx-batch-size">
        {strings.batchSize}
        <select
          value={settings.get(cardsPerLesson)}
          onChange={(event) =>
            updateSettings(
              settings.set(cardsPerLesson, Number(event.target.value)),
            )
          }
        >
          {Array.from({ length: 20 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
      </label>
      <p>{strings.batchHint}</p>
    </DeskSheet>
  );
}

const empty = { cards: 0, words: 0, length: 0, errors: 0, time: 0, end: false };

function addCard(
  previous: typeof empty,
  result: PracticeResult | undefined,
  text: string,
  end: boolean,
) {
  return {
    cards: previous.cards + 1,
    words: previous.words + (result ? splitParagraph(text.trim()).length : 0),
    length: previous.length + (result?.length ?? 0),
    errors: previous.errors + (result?.errors ?? 0),
    time: previous.time + (result?.time ?? 0),
    end,
  };
}

export function useBatch(wholePoem = false) {
  const { settings } = useSettings();
  const strings = getShellStrings(useIntl().locale);
  const size = settings.get(cardsPerLesson);
  const [batch, setBatch] = useState(empty);
  const complete = (
    result: PracticeResult | undefined,
    text: string,
    end: boolean,
  ) => {
    setBatch((previous) => addCard(previous, result, text, end));
  };
  return {
    complete,
    progress(position?: ReadingPosition) {
      const stanza = wholePoem && position?.unit === "stanza";
      const completedCards = stanza ? Number(position.number) - 1 : batch.cards;
      const batchSize = stanza ? Number(position.total) : size;
      return {
        completedCards,
        batchSize,
        label: strings.batchProgress
          .replace("{current}", String(completedCards + 1))
          .replace("{total}", String(batchSize)),
      };
    },
    paused: batch.end || (!wholePoem && batch.cards >= size),
    batch,
    resume: () => setBatch(empty),
  };
}

export function BatchSummary({ batch }: { batch: typeof empty }) {
  const { locale, formatNumber } = useIntl();
  const strings = getShellStrings(locale);
  return (
    <dl className="nx-totals" aria-label={strings.batchDone}>
      <div>
        <dt>{strings.typedWords}</dt>
        <dd>{formatNumber(batch.words)}</dd>
      </div>
      <div>
        <dt>{strings.speed} (WPM)</dt>
        <dd>{batch.time ? formatNumber(wordsPerMinute(batch)) : "–"}</dd>
      </div>
      <div>
        <dt>{strings.errorRate}</dt>
        <dd>
          {batch.length
            ? formatNumber(batch.errors / batch.length, {
                style: "percent",
                maximumFractionDigits: 1,
              })
            : "–"}
        </dd>
      </div>
    </dl>
  );
}

// On narrow screens the writing can make a card taller than its aspect ratio.
export function CardFlow({ children }: { children: ReactNode }) {
  const flow = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = flow.current!;
    const observer = new ResizeObserver((entries) => {
      for (const { target, borderBoxSize } of entries) {
        if (!target.isConnected) continue;
        const name = target.classList.contains("wu-card") ? "card" : "actions";
        root.style.setProperty(
          `--previous-${name}`,
          `${borderBoxSize[0].blockSize}px`,
        );
      }
    });
    const watch = () => {
      observer.disconnect();
      root
        .querySelectorAll(
          ":scope > :not(.nx-summary) > :is(.wu-card, .nx-cue, .nx-passage-actions)",
        )
        .forEach((element) => observer.observe(element, { box: "border-box" }));
    };
    const changes = new MutationObserver(watch);
    changes.observe(root, { childList: true });
    watch();
    return () => {
      changes.disconnect();
      observer.disconnect();
    };
  }, []);
  return <div ref={flow}>{children}</div>;
}

export function SummaryCard({
  title,
  batch,
  children,
}: {
  title: string;
  batch: typeof empty;
  children: ReactNode;
}) {
  return (
    <div className="nx-reader nx-summary">
      <Card>
        <div className="nx-summary-body">
          <MonkMark size={48} />
          <h1>{title}</h1>
          <BatchSummary batch={batch} />
        </div>
      </Card>
      <div className="nx-passage-actions">{children}</div>
    </div>
  );
}

export function greetingBatch(result: PracticeResult | null, text: string) {
  return addCard(empty, result ?? undefined, text, true);
}

export function LessonPause({
  batch,
  resume,
}: Pick<ReturnType<typeof useBatch>, "batch" | "resume">) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <SummaryCard title={strings.batchDone} batch={batch}>
      <button type="button" onClick={resume}>
        {batch.end ? strings.practiceAgain : strings.continueLabel}
      </button>
      <Link to="/">{strings.homePage}</Link>
    </SummaryCard>
  );
}
