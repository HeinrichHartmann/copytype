import { useCommands } from "@keybr/commands";
import { type Book } from "@keybr/content";
import { type PassageRegions } from "@keybr/page-practice";
import { useRef } from "react";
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
