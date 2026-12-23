import { View } from "@keybr/page-practice";
import { type ComponentType, useState } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "writing-ui";
import { collectionHref } from "../collections.ts";
import { Letterhead } from "../MonkLogo.tsx";
import {
  type CustomPracticeProps,
  type PracticeResult,
} from "../pages/custom-text.tsx";
import { getShellStrings } from "../strings.ts";
import { TextPractice } from "../TextPractice.tsx";
import { CardFlow, greetingBatch, SummaryCard } from "./Lesson.tsx";
import { Volumes } from "./Volumes.tsx";
import { useShelves } from "./ways.ts";
import { WritingSettings } from "./WritingSettings.tsx";

/**
 * The first screen of the new look: the greeting, already a text to type, on
 * a card; below it what the app offers, as covers on the same desk.
 */
export function NewHome({
  practice,
}: {
  readonly practice: ComponentType<CustomPracticeProps>;
}) {
  const strings = getShellStrings(useIntl().locale);
  return <HomeCards key={strings.greeting} practice={practice} />;
}

function HomeCards({
  practice,
}: {
  practice: ComponentType<CustomPracticeProps>;
}) {
  const strings = getShellStrings(useIntl().locale);
  const [result, setResult] = useState<PracticeResult | null>();
  const cue = (
    <a
      className="nx-cue"
      href="#home-below"
      onClick={(event) => {
        event.preventDefault();
        document
          .getElementById("home-below")
          ?.scrollIntoView({ behavior: "smooth" });
      }}
    >
      {result === undefined ? strings.scrollCue : strings.scrollToLibrary}{" "}
      <span aria-hidden="true">↓</span>
    </a>
  );
  return (
    <div className="nx-home">
      <CardFlow>
        {result !== undefined ? (
          <SummaryCard
            title={strings.wellDone}
            batch={greetingBatch(result, strings.greeting)}
          >
            <button type="button" onClick={() => setResult(undefined)}>
              {strings.typeAgain}
            </button>
            {cue}
          </SummaryCard>
        ) : (
          <section className="nx-first">
            <Card>
              <div className="nx-letterhead" aria-hidden="true">
                <Letterhead width={180} />
              </div>
              <div className="nx-greeting">
                <WritingSettings>
                  <TextPractice
                    source={strings.greeting}
                    title=""
                    context={null}
                    practice={practice}
                    view={View.Bare}
                    onFinish={setResult}
                  />
                </WritingSettings>
              </div>
            </Card>
            {cue}
          </section>
        )}
      </CardFlow>
      <div id="home-below" className="nx-below">
        <Shelves />
      </div>
    </div>
  );
}

function Shelves() {
  const { strings, kept, suggestions, samples } = useShelves();
  return (
    <>
      <section className="nx-shelf" aria-labelledby="nx-favorites">
        <h2 id="nx-favorites">{strings.favorites}</h2>
        {kept.length > 0 ? (
          <Volumes items={kept} />
        ) : (
          <p className="nx-hint">{strings.favoritesHint}</p>
        )}
      </section>
      {suggestions.length > 0 && (
        <section className="nx-shelf" aria-labelledby="nx-suggestions">
          <h2 id="nx-suggestions">{strings.suggestions}</h2>
          <Volumes items={suggestions} />
        </section>
      )}
      <section className="nx-shelf" aria-labelledby="nx-library">
        <div className="nx-shelf-title">
          <h2 id="nx-library">{strings.library}</h2>
          <Link to={collectionHref()}>{strings.browseLibrary} →</Link>
        </div>
        <Volumes items={samples} />
      </section>
    </>
  );
}
