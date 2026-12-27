import { useCommands } from "@keybr/commands";
import { type Book } from "@keybr/content";
import { type PassageRegions } from "@keybr/page-practice";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { Card } from "writing-ui";
import { finishCard } from "../card-transition.tsx";
import { getShellStrings } from "../strings.ts";
import { Imprint } from "./Imprint.tsx";
import { usePhoneReading } from "./phone-reading.ts";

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
  // SPIKE (mobile-swipe): swipe the card left for the next passage, right
  // for the previous one, on a phone.
  const go = useRef<(dir: 1 | -1) => void>(() => {});
  go.current = (dir) => {
    if (dir < 0 && !previous) return;
    entering = dir;
    if (dir > 0) next();
    else previous?.();
  };
  useEffect(() => swipe(reader.current, (dir) => go.current(dir)), []);
  useLayoutEffect(() => {
    const card = reader.current?.querySelector<HTMLElement>(".wu-card");
    const dir = entering;
    entering = 0;
    if (!card || !dir || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    card.animate(
      [
        { transform: `translateX(${dir * 70}%)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 220, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    );
  }, [position.chapter, position.number]);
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
  return (
    <div className="nx-reader" ref={reader}>
      <Card>
        <div className="nx-tap" onClick={openKeyboard}>
          {input}
        </div>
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
        <button type="button" className="nx-keyboard" onClick={openKeyboard}>
          <span aria-hidden="true">⌨ </span>
          {strings.showKeyboard}
        </button>
      </Card>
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

// SPIKE (mobile-swipe): the direction of the card coming in after a swipe.
let entering: 0 | 1 | -1 = 0;

/** Horizontal swipes on the card of a phone reader; vertical ones scroll. */
function swipe(
  root: HTMLElement | null,
  onSwipe: (dir: 1 | -1) => void,
): (() => void) | undefined {
  if (!root || !matchMedia("(max-width: 600px) and (pointer: coarse)").matches)
    return;
  let start: { x: number; y: number } | null = null;
  const down = (event: TouchEvent) => {
    const touch = event.touches[0];
    start =
      event.touches.length === 1 &&
      event.target instanceof Element &&
      event.target.closest(".wu-card") &&
      !event.target.closest("button, [role=group]")
        ? { x: touch.clientX, y: touch.clientY }
        : null;
  };
  const up = (event: TouchEvent) => {
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    start = null;
    // Mostly vertical: a scroll. A selection: leave it alone.
    if (Math.abs(dx) < 50 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    if (String(getSelection() ?? "")) return;
    onSwipe(dx < 0 ? 1 : -1);
  };
  root.addEventListener("touchstart", down, { passive: true });
  root.addEventListener("touchend", up, { passive: true });
  return () => {
    root.removeEventListener("touchstart", down);
    root.removeEventListener("touchend", up);
  };
}
