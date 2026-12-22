import "writing-ui/typewriter.css";
import "./workshop.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Card,
  CardBody,
  CardHeading,
  DeckCover,
  Desk,
  Folder,
  Gallery,
  Imprint,
  paletteByMode,
  palettes,
  useWritingSound,
  type WritingSound,
} from "writing-ui";

const shelves = [
  {
    title: "Field notes",
    decks: [
      {
        title: "Between trains",
        cards: [
          "At the far end of the platform\na sparrow takes a dust bath.\n\nThe station clock advances\none small, deliberate minute.",
          "The rails begin to hum.\nBefore the train comes into view\nthe sparrow is already gone.",
          "A window seat, a paper cup,\na little of the station rain\nstill on my sleeve.",
        ],
      },
      {
        title: "The estuary",
        cards: [
          "Three white boats on a silver flat. The morning tide has left them there. From the road they look as if someone has folded them out of paper and set them down to dry.\n\nWe walk out along the causeway. Halfway across, the wind changes. A thin line of water begins to trace the shape of the channel, first on one side of the path and then on the other.\n\nBy the time we turn back, the boats are floating.",
        ],
      },
      {
        title: "Orchard",
        cards: ["An apple falls in the long grass.\nA minute later, another."],
      },
    ],
  },
  {
    title: "Correspondence",
    decks: [
      {
        title: "Dear Ada",
        cards: [
          "Dear Ada,\n\nI found the key to the garden gate.\nIt was in the pocket of your old blue coat.",
        ],
      },
      {
        title: "Postcards",
        cards: [
          "We arrived just before the last ferry.\nI wish you could hear the gulls.",
        ],
      },
    ],
  },
  {
    title: "Fragments",
    decks: [
      {
        title: "First lines",
        cards: [
          "The house had two front doors.",
          "All winter the piano stood open.",
        ],
      },
    ],
  },
];

type Deck = (typeof shelves)[number]["decks"][number];
const views = ["Cards", "Writing", "Library", "Materials", "Sound"] as const;
const layouts = [
  "Headline and body",
  "Continuous",
  "Vertically centered",
] as const;
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function Workshop() {
  const [layout, setLayout] = useState<(typeof layouts)[number]>(
    "Vertically centered",
  );
  const [palette, setPalette] = useState<(typeof palettes)[number]>(
    paletteByMode.light,
  );
  const [view, setView] = useState<(typeof views)[number]>("Cards");
  const [folder, setFolder] = useState<(typeof shelves)[number]>();
  const [deck, setDeck] = useState(shelves[0].decks[0]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("The first sound of morning was ");
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  const play = useWritingSound(muted ? 0 : volume);
  function strike(event: WritingSound) {
    setError("");
    void play(event).catch((cause: Error) =>
      setError(`Audio unavailable: ${cause.message}`),
    );
  }
  function openDeck(item: Deck) {
    setDeck(item);
    setIndex(0);
    setView("Cards");
  }
  function turn(step: number) {
    strike("card-complete");
    setIndex((index + step + deck.cards.length) % deck.cards.length);
  }
  return (
    <Desk palette={palette}>
      <header className="mast wu-inlay">
        <h1>
          <svg
            className="mark"
            viewBox="0 0 28 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M6 5.5V3.5h18.5v14H22.5" opacity="0.5" />
            <rect x="2.5" y="6.5" width="19" height="14" rx="0.8" />
            <path d="M6.5 11.5h7.5" strokeLinecap="round" />
            <path
              d="M16.2 10v3.8"
              stroke="var(--wu-desk-accent)"
              strokeWidth="2"
            />
          </svg>
          Writing UI
        </h1>
        <nav aria-label="Specimens">
          {views.map((name) => (
            <button
              key={name}
              aria-current={name === view ? "page" : undefined}
              onClick={() => setView(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <button
          className="mute"
          aria-pressed={muted}
          onClick={() => setMuted(!muted)}
        >
          {muted ? "Unmute" : "Mute"}
        </button>
      </header>
      <main>
        {view === "Cards" && (
          <Card>
            {layout === "Headline and body" && (
              <CardHeading>{deck.title}</CardHeading>
            )}
            <CardBody centered={layout === "Vertically centered"}>
              <p className="passage" aria-live="polite">
                {deck.cards[index]}
              </p>
            </CardBody>
            <Imprint>
              {layout === "Headline and body" ? "Card" : deck.title} /{" "}
              {String(index + 1).padStart(2, "0")}
            </Imprint>
          </Card>
        )}
        {view === "Writing" && (
          <Card>
            <textarea
              aria-label="Try the typewriter"
              spellCheck={false}
              value={draft}
              onChange={(event) => {
                setDraft(event.currentTarget.value);
                strike("keystroke");
              }}
            />
            <Imprint>Draft</Imprint>
          </Card>
        )}
        {view === "Library" && (
          <section className="shelf">
            <div className="shelf-label">
              {folder && (
                <button onClick={() => setFolder(undefined)}>
                  ← All folders
                </button>
              )}
              <h2>{folder?.title ?? "Folders"}</h2>
            </div>
            {!folder && (
              <>
                <Gallery folders={true}>
                  {shelves.map((item) => (
                    <Folder
                      key={item.title}
                      title={item.title}
                      detail={count(item.decks.length, "deck")}
                      onOpen={() => setFolder(item)}
                    />
                  ))}
                </Gallery>
                <div className="shelf-label">
                  <h2>All decks</h2>
                </div>
              </>
            )}
            <Gallery>
              {(folder?.decks ?? shelves.flatMap((item) => item.decks)).map(
                (item) => (
                  <DeckCover
                    key={item.title}
                    title={item.title}
                    detail={count(item.cards.length, "card")}
                    onOpen={() => openDeck(item)}
                  />
                ),
              )}
            </Gallery>
          </section>
        )}
        {view === "Materials" && (
          <Card>
            <CardHeading>Typewriter</CardHeading>
            <div className="swatches">
              {["desk", "folder", "paper", "ink", "ribbon"].map((name) => (
                <div key={name}>
                  <div style={{ backgroundColor: `var(--wu-${name})` }} />
                  {name}
                </div>
              ))}
            </div>
            <p>
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
              <br />
              abcdefghijklmnopqrstuvwxyz
              <br />
              0123456789 · Äpfel, Öl & süßer Tee.
            </p>
            <Imprint>Special Elite / 20 on 34 / 50 px margin</Imprint>
          </Card>
        )}
        {view === "Sound" && (
          <Card>
            <CardHeading>Typewriter sounds</CardHeading>
            <p>Try a few strikes, then ring the bell.</p>
            <div className="sound-controls">
              <button disabled={muted} onClick={() => strike("keystroke")}>
                Keystroke
              </button>
              <button disabled={muted} onClick={() => strike("card-complete")}>
                Card bell
              </button>
              <label>
                Volume{" "}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(event) =>
                    setVolume(event.currentTarget.valueAsNumber)
                  }
                />
              </label>
            </div>
            <Imprint>
              {muted ? "Muted" : `Volume ${Math.round(volume * 100)}%`}
            </Imprint>
          </Card>
        )}
        {error && (
          <p className="wu-inlay" role="alert">
            {error}
          </p>
        )}
      </main>
      <footer className="folio wu-inlay">
        <label>
          Typewriter /{" "}
          <select
            aria-label="Palette"
            value={palette}
            onChange={(event) =>
              setPalette(palettes[event.currentTarget.selectedIndex])
            }
          >
            {palettes.map((name) => (
              <option key={name} value={name}>
                {name}
                {name === paletteByMode.light
                  ? " (default)"
                  : name === paletteByMode.dark
                    ? " (dark)"
                    : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          {view === "Writing" &&
            "Click the paper to write. This draft lasts until reload."}
          {view === "Cards" &&
            (deck.cards.length > 1 ? (
              <>
                <button onClick={() => turn(-1)}>← Previous</button>
                <span>
                  {index + 1} of {deck.cards.length}
                </span>
                <button onClick={() => turn(1)}>Next card →</button>
              </>
            ) : (
              <button onClick={() => setView("Library")}>
                ← Back to library
              </button>
            ))}
        </div>
        {view === "Cards" ? (
          <label>
            Layout /{" "}
            <select
              aria-label="Layout"
              value={layout}
              onChange={(event) =>
                setLayout(layouts[event.currentTarget.selectedIndex])
              }
            >
              {layouts.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        ) : (
          <span>Specimen 0{views.indexOf(view) + 1} / 05</span>
        )}
      </footer>
    </Desk>
  );
}

createRoot(document.getElementById("root")!).render(<Workshop />);
