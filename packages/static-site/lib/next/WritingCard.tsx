import { useCommands } from "@keybr/commands";
import { type Book } from "@keybr/content";
import { type PassageRegions } from "@keybr/page-practice";
import { type ReactNode, useRef } from "react";
import { useIntl } from "react-intl";
import { Card, usePhone } from "writing-ui";
import { finishCard } from "../card-transition.tsx";
import { MonkMark } from "../MonkLogo.tsx";
import { getShellStrings } from "../strings.ts";
import { Imprint } from "./Imprint.tsx";
import { usePhoneReading } from "./phone-reading.ts";
import { useSwipeTrack } from "./swipe.ts";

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
  // The lesson only remembers the passages it has shown itself. After a random
  // draw (or a chapter jump) it starts in the middle of the book, so step back
  // through the book itself.
  const back = previous ?? (index > 0 ? () => jump(index - 1) : null);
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
      else back?.();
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
  const hint = (n: number) =>
    strings.cardOf
      .replace("{n}", String(n || ""))
      .replace("{total}", String(position.total));
  const card = (
    <ReaderFace
      head={<Imprint book={book} position={position} jump={jump} />}
      hint={hint(Number(position.number))}
      text={input}
    >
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
    </ReaderFace>
  );
  // The neighbours: the same face with the plain text, so that the real card
  // can take over after a swipe without anything moving.
  const ghost = (side: "previous" | "next", text: string | null) =>
    text != null && (
      <div className="nx-cell" data-side={side}>
        <ReaderFace
          ghost={true}
          head={
            <div className="nx-ghost-head">
              <MonkMark size={22} />
              <strong>{book.title}</strong>
            </div>
          }
          hint={hint(Number(position.number) + (side === "next" ? 1 : -1))}
          text={<p className="nx-ghost-text">{text}</p>}
        />
      </div>
    );
  return (
    <div className="nx-reader" ref={reader} data-swipe={phone ? "" : undefined}>
      {phone ? (
        <div className="nx-swipe" aria-roledescription="carousel">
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
        <button type="button" disabled={!back} onClick={back ?? undefined}>
          <span aria-hidden="true">← </span>
          {strings.previousPassage}
        </button>
        <button type="button" onClick={restart}>
          <span className="nx-icon" aria-hidden="true">
            ↻
          </span>
          {strings.typeAgain}
        </button>
        <button type="button" onClick={random}>
          <span className="nx-icon" aria-hidden="true">
            ⚄
          </span>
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

/**
 * The face of a reader card, real or ghost: the text (or the typing input),
 * the header strip (first on screen, see next.less) and the position hint,
 * in one order for both.
 */
function ReaderFace({
  ghost = false,
  text,
  head,
  hint,
  children,
}: {
  ghost?: boolean;
  text: ReactNode;
  head: ReactNode;
  hint: string;
  children?: ReactNode;
}) {
  return (
    <Card ghost={ghost}>
      {text}
      {head}
      <span className="nx-swipe-hint" role={ghost ? undefined : "status"}>
        {hint}
      </span>
      {children}
    </Card>
  );
}
