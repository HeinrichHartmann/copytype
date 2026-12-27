import { useCommands } from "@keybr/commands";
import { type Book } from "@keybr/content";
import { type PassageRegions } from "@keybr/page-practice";
import { useRef, useSyncExternalStore } from "react";
import { useIntl } from "react-intl";
import { Card } from "writing-ui";
import { finishCard } from "../card-transition.tsx";
import { MonkMark } from "../MonkLogo.tsx";
import { getShellStrings } from "../strings.ts";
import { Imprint } from "./Imprint.tsx";
import { usePhoneReading } from "./phone-reading.ts";
import { phoneQuery, useSwipeTrack } from "./swipe.ts";

export function WritingCard({
  progress: { completedCards, batchSize, label },
  passageProgress,
  book,
  jump,
  input,
  position,
  actions,
  previous,
  next,
  restart,
  random,
  isLast,
  finish,
  paragraphs,
}: PassageRegions & {
  progress: { completedCards: number; batchSize: number; label: string };
  book: Book;
  jump: (index: number) => void;
  random: () => void;
  finish: (end: boolean) => void;
}) {
  const strings = getShellStrings(useIntl().locale);
  const reader = useRef<HTMLDivElement>(null);
  const openKeyboard = usePhoneReading(reader);
  const phone = usePhone();
  const track = useRef<HTMLDivElement>(null);
  const index = paragraphs ? paragraphAt(book, position) : -1;
  const neighbour = (i: number) =>
    phone && paragraphs && index >= 0 ? (paragraphs[i] ?? null) : null;
  const before = neighbour(index - 1);
  const after = neighbour(index + 1);
  useSwipeTrack(track, {
    canPrevious: before != null,
    canNext: after != null,
    turnKey: `${position.chapter}:${position.number}`,
    onTap: openKeyboard,
    onTurn: (dir) => {
      if (dir > 0) next();
      else if (previous) previous();
      else jump(index - 1);
    },
  });
  const percent = (100 * (completedCards + passageProgress)) / batchSize;
  useCommands([
    {
      name: "next",
      leader: "nx",
      description: strings.finishPassage,
      run: () => {
        finishCard();
        if (!isLast) next();
        finish(isLast);
      },
    },
  ]);
  const card = (
    <Card>
      {input}
      <Imprint book={book} position={position} jump={jump} />
      <span className="nx-swipe-hint" aria-hidden="true">
        {strings.cardOf
          .replace("{n}", String(position.number))
          .replace("{total}", String(position.total))}
      </span>
      <span
        className="nx-batch-progress"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(percent)}
      >
        <span className="nx-batch-tip" aria-hidden="true">
          {label}
        </span>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14" opacity="0.18" />
          <circle
            cx="16"
            cy="16"
            r="14"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - percent}
            transform="rotate(-90 16 16)"
          />
        </svg>
      </span>
      {actions}
    </Card>
  );
  // The neighbours: the same card face with the plain text, so that the
  // real card can take over after a swipe without anything moving.
  const ghost = (side: "previous" | "next", text: string | null) =>
    text != null && (
      <div className="nx-cell" data-side={side} aria-hidden="true">
        <article className="wu-card wu-paper nx-ghost">
          <div className="nx-ghost-head">
            <MonkMark size={22} />
            <strong>{book.title}</strong>
          </div>
          <p>{text}</p>
          <span className="nx-swipe-hint">
            {strings.cardOf
              .replace(
                "{n}",
                String(
                  Number(position.number) + (side === "next" ? 1 : -1) || "",
                ),
              )
              .replace("{total}", String(position.total))}
          </span>
        </article>
      </div>
    );
  return (
    <div className="nx-reader" ref={reader} data-swipe={phone ? "" : undefined}>
      {phone ? (
        <div className="nx-swipe">
          <div className="nx-track" ref={track}>
            {ghost("previous", before)}
            <div className="nx-cell">{card}</div>
            {ghost("next", after)}
          </div>
        </div>
      ) : (
        card
      )}
      <div className="nx-passage-actions">
        <button
          type="button"
          disabled={!previous}
          onClick={previous ?? undefined}
        >
          <span aria-hidden="true">← </span>
          {strings.previousPassage}
        </button>
        <button type="button" onClick={restart}>
          {strings.typeAgain}
        </button>
        <button type="button" onClick={random}>
          {strings.randomSource}
        </button>
        <button type="button" onClick={next}>
          {strings.nextPassage}
          <span aria-hidden="true"> →</span>
        </button>
      </div>
    </div>
  );
}

/** Whether this is a phone (see swipe.ts); false on the server. */
function usePhone() {
  return useSyncExternalStore(
    (change) => {
      const list = matchMedia(phoneQuery);
      list.addEventListener("change", change);
      return () => list.removeEventListener("change", change);
    },
    () => matchMedia(phoneQuery).matches,
    () => false,
  );
}

/** The index (in the paragraphs of the book) of the passage on the card. */
function paragraphAt(
  book: Book,
  { chapter, number }: PassageRegions["position"],
): number {
  const { chapters, verseRefs } = book.entry;
  const start = chapters[chapter - 1]?.paragraphIndex ?? 0;
  if (verseRefs) {
    const end = chapters[chapter]?.paragraphIndex ?? verseRefs.length;
    const offset = verseRefs.slice(start, end).indexOf(String(number));
    return offset < 0 ? -1 : start + offset;
  }
  return start + Number(number) - 1;
}
