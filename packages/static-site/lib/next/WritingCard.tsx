import { type PassageRegions } from "@keybr/page-practice";
import { useIntl } from "react-intl";
import { Card } from "writing-ui";
import { MonkMark } from "../MonkLogo.tsx";
import { getShellStrings } from "../strings.ts";

export function WritingCard({
  title,
  input,
  reference,
  actions,
  previous,
  next,
  restart,
  random,
}: PassageRegions & { title: string; random: () => void }) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <div className="nx-reader">
      <Card>
        {input}
        <h1 className="nx-imprint">
          <MonkMark size={36} />
          <strong>{title}</strong>
          <span>{reference}</span>
        </h1>
        {actions}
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
