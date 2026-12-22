import { View } from "@keybr/page-practice";
import { type ComponentType, useState } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { Card } from "writing-ui";
import { collectionHref } from "../collections.ts";
import { Finish } from "../Home.tsx";
import { Letterhead } from "../MonkLogo.tsx";
import { type CustomPracticeProps } from "../pages/custom-text.tsx";
import { getShellStrings } from "../strings.ts";
import { TextPractice } from "../TextPractice.tsx";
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
  const [round, setRound] = useState(0);
  return (
    <div className="nx-home">
      <section className="nx-first">
        <Card>
          <div className="nx-letterhead" aria-hidden="true">
            <Letterhead width={180} />
          </div>
          <div className="nx-greeting">
            <WritingSettings>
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
            </WritingSettings>
          </div>
        </Card>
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
          {strings.scrollCue} <span aria-hidden="true">↓</span>
        </a>
      </section>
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
