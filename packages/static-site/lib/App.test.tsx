import { test } from "node:test";
import { Book, libraryEntries } from "@keybr/content";
import { lessonProps, matchingProps, practiceMatching } from "@keybr/lesson";
import { type PracticeFrame } from "@keybr/page-practice";
import { ScreenFrame } from "@keybr/pages-shared";
import { FakePhoneticModel } from "@keybr/phonetic-model";
import { PhoneticModelLoader } from "@keybr/phonetic-model-loader";
import { useSettings } from "@keybr/settings";
import { cleanup, render, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { type ComponentType, useState } from "react";
import { equal, isNotNull, isNull } from "rich-assert";
import { App } from "./App.tsx";
import { bookmarks } from "./bookmarks.ts";
import { listTexts } from "./custom-library.ts";
import { historyKey } from "./custom-text-history.ts";
import { localeStorageKey } from "./locale.ts";
import { lazyPages } from "./pages/index.ts";

const buildInfo = { repositoryUrl: "https://example.com/repo", commit: "abc" };

/** A practice page mock that renders the frame regions supplied by the host. */
function inFrame(Content: ComponentType) {
  return function Page({
    title,
    titleActions,
    context,
    toolbar,
    navigation,
    status,
  }: PracticeFrame) {
    return (
      <ScreenFrame
        title={title ?? "Practice"}
        titleActions={titleActions}
        context={context}
        toolbar={
          <>
            {toolbar}
            {navigation}
          </>
        }
        bottomBar={status}
      >
        <Content />
      </ScreenFrame>
    );
  };
}

const pages = {
  practice: inFrame(() => <div>practice-page</div>),
  customPractice: inFrame(() => <div>custom-practice-page</div>),
  profile: () => <div>profile-page</div>,
  typingTest: () => <div>typing-test-page</div>,
  help: () => <div>help-page</div>,
  layouts: () => <div>layouts-page</div>,
};

const training = [
  "Guided lessons",
  "Common words",
  "Typing Test",
  "Layouts",
  "Preferences",
];

/** Opens the logo menu (and Training if needed) and picks an entry. */
async function go(r: ReturnType<typeof render>, name: string) {
  if (r.queryByRole("menu") == null) {
    await userEvent.click(r.getByRole("button", { name: /^Copytype/ }));
  }
  if (training.includes(name) && r.queryByRole("menuitem", { name }) == null) {
    await userEvent.click(r.getByRole("menuitem", { name: /Training/ }));
  }
  await userEvent.click(r.getByRole("menuitem", { name }));
}

test.beforeEach(async () => {
  await new Promise((resolve) => {
    const request = indexedDB.deleteDatabase("static-site-custom");
    request.onsuccess = request.onerror = request.onblocked = resolve;
  });
  window.matchMedia = (query) => {
    return new (class extends EventTarget {
      matches = false;
      media = query;
    })() as MediaQueryList;
  };
  localStorage.clear();
  sessionStorage.clear();
});

test.afterEach(() => {
  cleanup();
  window.location.hash = "";
});

test("excluded fragments show Home", async () => {
  for (const hash of ["#/account", "#/multiplayer", "#/nonsense"]) {
    window.location.hash = hash;
    localStorage.setItem("settings", "{}");
    const r = render(
      <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
    );
    await waitFor(() => equal(window.location.hash, "#/"));
    isNotNull(await r.findByText("Favorites"));
    r.unmount();
  }
});

test("fragment selects the page", async () => {
  window.location.hash = "#/help";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await r.findByRole("heading", { name: "Choose a text" });
  await userEvent.click(r.getByRole("link", { name: "About Copytype" }));
  await r.findByRole("heading", { name: "About Copytype" });
  isNotNull(r.getByRole("link", { name: "Source code" }));
  r.unmount();
});

test("Preferences opens on the active test and keeps appearance controls out of input rules", async (t) => {
  t.mock.method(PhoneticModelLoader, "loader", FakePhoneticModel.loader);
  window.location.hash = "#/typing-test";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await r.findByRole("button", { name: /^Copytype/ });
  await go(r, "Preferences");
  await r.findByText("Choose what text to type in the test.");
  await userEvent.click(r.getByText("Input", { exact: true }));
  isNotNull(r.queryByText("Stop cursor on error"));
  isNull(r.queryByText("Colored keys"));
  isNull(r.queryByText("Play sounds:"));
  isNotNull(r.queryByRole("button", { name: "Appearance" }));
});

test("the rail has no Custom Text page; the old address opens the library", async () => {
  window.location.hash = "#/custom";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await r.findByRole("heading", { name: "Library", level: 1 });
  isNull(r.queryByRole("link", { name: "Custom Text" }));
  isNotNull(await r.findByRole("heading", { name: /Custom/, level: 2 }));
});

test("corner help keeps question marks typable and restores focus on Escape", async () => {
  window.location.hash = "#/books/pick";
  const r = render(<App pages={pages} initial={() => "en"} />);
  const editor = await r.findByRole("searchbox", {
    name: "Search the library by title, author or collection…",
  });
  await userEvent.type(editor, "?");
  equal((editor as HTMLTextAreaElement).value, "?");
  isNull(r.queryByRole("dialog"));
  const help = r.getByRole("button", { name: "Keyboard shortcuts" });
  // jsdom does not implement native modal dialogs.
  const dialog = r.container.querySelector<HTMLDialogElement>(
    "dialog[aria-labelledby=keyboard-help-title]",
  )!;
  dialog.showModal = () => {
    dialog.open = true;
    dialog.querySelector("button")!.focus();
  };
  dialog.close = () => {
    dialog.open = false;
    dialog.dispatchEvent(new window.Event("close"));
  };
  await userEvent.click(help);
  isNotNull(r.getByRole("dialog", { name: "Keyboard shortcuts" }));
  await userEvent.keyboard("{Escape}");
  await waitFor(() => equal(document.activeElement === editor, true));
  help.focus();
  await userEvent.keyboard("{Control>}h{/Control}");
  isNotNull(r.getByRole("dialog", { name: "Keyboard shortcuts" }));
  await userEvent.click(r.getByRole("button", { name: "Close" }));
  await waitFor(() => equal(document.activeElement === help, true));
});

test("Home greets with a typeable text, favorites, suggestions and the library", async () => {
  window.location.hash = "#/";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await r.findByText("custom-practice-page");
  isNotNull(r.getByRole("link", { name: "Home", current: "page" }));
  isNotNull(r.getByRole("link", { name: "Library" }));
  isNull(r.queryByRole("dialog"));
  isNotNull(r.getByRole("heading", { name: "Favorites" }));
  isNotNull(
    r.getByText("Star a text, a folder or a random source to keep it here."),
  );
  isNotNull(r.getByRole("heading", { name: "Suggestions" }));
  isNotNull(r.getByRole("button", { name: /^A random Psalm/ }));
  isNotNull(await r.findByRole("heading", { name: "Library", level: 2 }));
  isNull(r.queryByRole("combobox", { name: "Theme" }));
  await userEvent.click(r.getByRole("button", { name: "Profile: Default" }));
  await userEvent.click(r.getByText("Theme"));
  await userEvent.click(await r.findByRole("radio", { name: "Walnut" }));
  equal(localStorage.getItem("copytype:palette"), "Walnut");
  await userEvent.click(r.getByRole("link", { name: "Statistics" }));
  await r.findByRole("heading", { name: "Statistics" });
  await r.findByText(/Your practice time/);
});

test("pasting anywhere saves the text to My texts and types it", async () => {
  window.location.hash = "#/practice";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await r.findByText("practice-page");
  document.body.focus();
  await userEvent.paste("\u{1F33B}");
  await waitFor(() => equal(window.location.hash, "#/scratch"));
  isNotNull(await r.findByText(/Nothing to type/));

  await userEvent.paste("\u201cHello\u201d \u{1F33B} world");
  await waitFor(() =>
    equal(window.location.hash.startsWith("#/custom/"), true),
  );
  await waitFor(() => isNotNull(r.queryByText("custom-practice-page")));
  isNotNull(r.queryByRole("heading", { name: "“Hello” 🌻 world" }));
  isNull(r.queryByRole("combobox", { name: "Jump to chapter…" }));
  equal((await listTexts()).length, 1);
  const first = window.location.hash;

  // The same text again does not add a copy.
  document.body.focus();
  await userEvent.paste("\u201cHello\u201d \u{1F33B} world\n");
  await new Promise((resolve) => setTimeout(resolve, 50));
  equal(window.location.hash, first);
  equal((await listTexts()).length, 1);

  // The scratch pad (no storage, or nothing typeable) can still save.
  sessionStorage.setItem("static-site.scratch", "Other text");
  window.location.hash = "#/scratch";
  await waitFor(() =>
    isNotNull(r.queryByRole("button", { name: "Save to library" })),
  );
  await userEvent.click(r.getByRole("button", { name: "Save to library" }));
  const name = r.getByRole("textbox", { name: "Name of the text" });
  await userEvent.clear(name);
  await userEvent.type(name, "Greeting");
  await userEvent.click(r.getByRole("button", { name: "Save" }));
  isNotNull(await r.findByText("Saved to the Custom shelf of the library."));
  const saved = await listTexts();
  equal(saved.length, 2);
  equal(saved[0].title, "Greeting");

  // A paste into a text field stays in the field.
  window.location.hash = "#/books/pick";
  const search = await r.findByRole("searchbox", {
    name: "Search the library by title, author or collection…",
  });
  await userEvent.click(search);
  await userEvent.paste("Alice");
  equal((search as HTMLInputElement).value, "Alice");
  equal(window.location.hash.startsWith("#/books/pick"), true);
});

test("the scratch pad jumps to the first passage of each chapter", async () => {
  window.location.hash = "#/practice";
  const r = render(<App pages={pages} initial={() => "en"} />);
  await r.findByText("practice-page");
  document.body.focus();
  await userEvent.paste(
    "A title\n\nFirst\n\nsecond paragraph\n\n\nNext chapter\n\nlast paragraph",
  );
  const jump = () => r.getByRole("combobox", { name: "Jump to chapter…" });
  await waitFor(() => jump());
  await userEvent.selectOptions(jump(), "2. Next chapter");
  isNotNull(r.queryByText("Passage 3/4 · 2/2"));
  await userEvent.selectOptions(jump(), "1. First");
  isNotNull(r.queryByText("Passage 1/4 · 1/2"));
});

test("past texts of the former Custom Text page move to the Custom shelf", async () => {
  localStorage.setItem(
    historyKey,
    JSON.stringify([{ id: "1", title: "Old text", text: "Old", savedAt: 1 }]),
  );
  window.location.hash = "#/books/pick";
  const r = render(<App pages={pages} initial={() => "en"} />);
  await userEvent.click(await r.findByRole("button", { name: /Old text/ }));
  await waitFor(() => isNotNull(r.queryByText("custom-practice-page")));
  equal(localStorage.getItem(historyKey), null);
  equal(window.location.hash.startsWith("#/custom/"), true);
});

test("sidebar modes, book selection and language-specific resume", async () => {
  window.location.hash = "#/practice";
  function Trainer() {
    const { settings } = useSettings();
    return <output>{settings.get(lessonProps.type).id}</output>;
  }
  const r = render(
    <App
      pages={{ ...pages, practice: inFrame(Trainer) }}
      buildInfo={buildInfo}
      initial={() => "en"}
    />,
  );
  await r.findByText("guided");
  await go(r, "Common words");
  await r.findByText("wordlist");
  await go(r, "Library");
  // The library root shows folders; the text is one level down.
  await userEvent.click(
    await r.findByRole("link", { name: /Stories & novels/ }),
  );
  const pick = await r.findByRole("button", { name: /^The Call of the Wild/ });
  equal(r.queryByRole("button", { name: /Wunderland/ }), null);
  await userEvent.click(pick);
  await r.findByText("books");
  await userEvent.click(
    within(r.getByRole("navigation", { name: "Menu" })).getByRole("link", {
      name: "Library",
    }),
  );
  const resume = await r.findByRole("button", {
    name: /Continue reading.*The Call of the Wild/,
  });
  await userEvent.click(resume);
  await r.findByText("books");
  await userEvent.click(r.getByRole("button", { name: "Profile: Default" }));
  await userEvent.selectOptions(r.getByLabelText("Language"), "de");
  await userEvent.click(
    await r.findByRole("link", { name: /Geschichten & Romane/ }),
  );
  await userEvent.click(
    await r.findByRole("button", { name: /^Alice.*Wunderland/ }),
  );
  await r.findByText(Book.DE_ALICE_WONDERLAND.title);
  // German Alice has an English translation: switching the language opens it
  // at the same place instead of the last English book.
  await userEvent.click(r.getByRole("button", { name: /: Standard$/ }));
  await userEvent.selectOptions(r.getByLabelText("Sprache"), "en");
  await r.findByText(Book.EN_ALICE_WONDERLAND.title);
  const location = within(
    r.getByRole("navigation", { name: "Library location" }),
  );
  await userEvent.click(
    location.getByRole("link", { name: "Stories & novels" }),
  );
  await r.findByRole("button", { name: /^Alice.*Wonderland/ });
  r.unmount();
});

test("the Goethe folder has four groups and search uses the typing language", async () => {
  window.location.hash = "#/books/pick/poetry/goethe";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "de"} />,
  );
  await r.findByRole("heading", {
    name: "Johann Wolfgang von Goethe",
    level: 1,
  });
  const main = within(r.getByRole("main"));
  // The typing language is applied on the first visit, shortly after the
  // first render.
  for (const name of [/Hymnen/, /Liebe & Lieder/, /Balladen/, /Spätes/]) {
    await main.findByRole("link", { name });
  }
  equal(window.location.hash, "#/books/pick/poetry/goethe");
  const search = main.getByRole("searchbox");
  await userEvent.type(search, "erlkonig");
  await main.findByRole("heading", { name: "Suchergebnisse" });
  equal(main.getAllByRole("listitem").length, 1);
  isNotNull(main.queryByRole("button", { name: /^Erlkönig/ }));
  await userEvent.clear(search);
  await userEvent.type(search, "weihnachtslieder");
  equal(main.getAllByRole("listitem").length, 5);
  await userEvent.clear(search);
  await userEvent.type(search, "not a title");
  await main.findByText(/Keine passenden Texte/);
  equal(main.queryAllByRole("listitem").length, 0);
  await userEvent.clear(search);
  isNotNull(main.queryByRole("link", { name: /Balladen/ }));
});

test("chapter jumps reach late chapters and restart previously read chapters", async () => {
  function Trainer() {
    const { settings } = useSettings();
    return <output>{settings.get(lessonProps.books.paragraphIndex)}</output>;
  }
  window.location.hash = "#/books/pick/all?q=Peter";
  const r = render(
    <App
      pages={{ ...pages, practice: inFrame(Trainer) }}
      buildInfo={buildInfo}
      initial={() => "en"}
    />,
  );
  await userEvent.click(await r.findByRole("button", { name: /^Peter Pan/ }));
  const chapter = libraryEntries
    .find(({ id }) => id === Book.EN_PETER_PAN.id)!
    .chapters.at(-1)!;
  const position = {
    book: Book.EN_PETER_PAN,
    paragraphIndex: chapter.paragraphIndex,
    wordIndex: 75,
    wordList: Array<string>(100).fill("word"),
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const select = await r.findByRole("combobox", { name: "Jump to chapter…" });
    bookmarks.save(position);
    await userEvent.selectOptions(select, chapter.id);
    await waitFor(() =>
      equal(r.getByRole("status").textContent, String(chapter.paragraphIndex)),
    );
    equal(bookmarks.restore(position), 0);
    equal(
      (
        r.getByRole("combobox", {
          name: "Jump to chapter…",
        }) as HTMLSelectElement
      ).value,
      "",
    );
  }
  equal(
    within(r.getByRole("navigation", { name: "Library location" }))
      .getByRole("link", { name: "Stories & novels" })
      .getAttribute("href"),
    "#/books/pick/fiction",
  );
});

test("switching the language changes shell texts and applies the setup", async () => {
  window.location.hash = "#/";
  localStorage.setItem("settings", '{"marker":1}');
  localStorage.setItem(localeStorageKey, "en");
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "en"} />,
  );
  await userEvent.click(
    await r.findByRole("button", { name: "Profile: Default" }),
  );
  await userEvent.selectOptions(await r.findByLabelText("Language"), "de");
  await r.findByRole("link", { name: "Bibliothek" });
  equal(localStorage.getItem(localeStorageKey), "de");
  await waitFor(() => {
    const settings = JSON.parse(localStorage.getItem("settings") ?? "{}");
    equal(settings.marker, 1);
    equal(settings["keyboard.layout"], "de-de");
  });
  equal(document.documentElement.getAttribute("lang"), "de");
  isNotNull(r.queryByText("Favoriten"));

  r.unmount();
});

test("Latin switches the desk, library and stored locale together", async () => {
  window.location.hash = "#/";
  const r = render(<App pages={pages} initial={() => "en"} />);
  await userEvent.click(
    await r.findByRole("button", { name: "Profile: Default" }),
  );
  await userEvent.selectOptions(r.getByLabelText("Language"), "la");
  await r.findByRole("heading", { name: "Dilecta" });
  equal(document.documentElement.lang, "la");
  equal(localStorage.getItem(localeStorageKey), "la");
  await userEvent.click(r.getByRole("link", { name: "Bibliotheca" }));
  await r.findByRole("heading", { name: "Bibliotheca", level: 1 });
  await userEvent.click(r.getByRole("button", { name: "Persona: Hospes" }));
  await userEvent.click(r.getByRole("link", { name: "Progressus" }));
  await r.findByRole("heading", { name: "Progressus" });
  r.unmount();
});

test("first visit applies the setup of the browser language", async () => {
  window.location.hash = "#/";
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "de"} />,
  );

  await waitFor(() => equal(localStorage.getItem(localeStorageKey), "de"));
  await waitFor(() => {
    const settings = JSON.parse(localStorage.getItem("settings") ?? "{}");
    equal(settings["keyboard.language"], "de");
    equal(settings["keyboard.layout"], "de-de");
    equal(settings["typingTest.textSource.language"], "de");
  });

  r.unmount();
});

test("a shared passage overrides the browser language and old bookmark without losing the theme", async () => {
  const book = Book.ALL.get("de-song-o-du-froehliche");
  const position = {
    book,
    paragraphIndex: 1,
    wordIndex: 4,
    wordList: ["a", "b", "c", "d"],
  };
  bookmarks.save(position);
  window.location.hash =
    "#/de?book=de-song-o-du-froehliche&verse=2&theme=modern-classic";
  const r = render(<App pages={pages} initial={() => "en"} />);
  await r.findByRole("heading", { name: book.title });
  await waitFor(() => equal(document.documentElement.lang, "de"));
  equal(window.location.hash, "#/books");
  equal(document.documentElement.getAttribute("data-color"), "modern-classic");
  equal(bookmarks.restore(position), 0);
  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem("settings") ?? "{}");
    equal(saved["lesson.books.paragraphIndex"], 1);
    equal(saved["keyboard.language"], "de");
  });
  r.unmount();
  const again = render(<App pages={pages} initial={() => "de"} />);
  await again.findByRole("heading", { name: book.title });
});

test("the address follows the live passage without restarting practice or adding history", async () => {
  function Reader({ passageAction }: PracticeFrame) {
    const { settings } = useSettings();
    const [verse, setVerse] = useState(
      () => settings.get(lessonProps.books.paragraphIndex) + 1,
    );
    return (
      <>
        {passageAction?.({
          chapter: 1,
          chapters: 1,
          number: verse,
          total: 3,
          unit: "stanza",
        })}
        <button onClick={() => setVerse(verse + 1)}>Advance {verse}</button>
      </>
    );
  }
  const props = { pages: { ...pages, practice: Reader }, initial: () => "en" };
  window.location.hash =
    "#/de?book=de-song-o-du-froehliche&verse=1&theme=modern-classic";
  const r = render(<App {...props} />);
  const next = await r.findByRole("button", { name: "Advance 1" });
  await waitFor(() => equal(window.location.hash.startsWith("#/books?"), true));
  const length = window.history.length;
  await userEvent.click(next);
  const fragment =
    "#/books?book=de-song-o-du-froehliche&lang=de&chapter=o-du-frohliche&verse=2&theme=modern-classic";
  await waitFor(() => equal(window.location.hash, fragment));
  equal(r.getByRole("button", { name: "Advance 2" }), next);
  equal(window.history.length, length);
  r.unmount();
  const reopened = render(<App {...props} />);
  await reopened.findByRole("button", { name: "Advance 2" });
  await waitFor(() => equal(window.location.hash, fragment));
});

test("matching defaults reset for a new tab session, not a reload", async () => {
  function Matching() {
    const { settings, updateSettings } = useSettings();
    const { skipPunctuation, acceptLowercase, showCapitals } =
      practiceMatching(settings);
    return (
      <button
        onClick={() =>
          updateSettings(
            settings
              .set(matchingProps.skipPunctuation, false)
              .set(matchingProps.acceptLowercase, false),
          )
        }
      >
        {[skipPunctuation, acceptLowercase, showCapitals].map(String).join("/")}
      </button>
    );
  }
  const open = () =>
    render(
      <App pages={{ ...pages, practice: Matching }} initial={() => "en"} />,
    );
  window.location.hash = "#/guided";
  localStorage.setItem(
    "settings",
    '{"practice.skipPunctuation":false,"practice.acceptLowercase":false,"practice.showCapitals":true}',
  );
  const r = open();
  await userEvent.click(
    await r.findByRole("button", { name: "true/true/false" }),
  );
  await r.findByRole("button", { name: "false/false/false" });
  r.unmount();
  const reload = open();
  await reload.findByRole("button", { name: "false/false/false" });
  reload.unmount();
  sessionStorage.clear();
  await open().findByRole("button", { name: "true/true/false" });
});

test("a stored choice leaves the settings unchanged", async () => {
  window.location.hash = "#/";
  localStorage.setItem("settings", '{"marker":1}');
  localStorage.setItem(localeStorageKey, "de");
  const r = render(
    <App pages={pages} buildInfo={buildInfo} initial={() => "de"} />,
  );

  await r.findByRole("link", { name: "Bibliothek" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  equal(localStorage.getItem("settings"), '{"marker":1}');

  r.unmount();
});

test("the legacy shell stays mounted across training routes and each screen has one title", async (t) => {
  t.mock.method(PhoneticModelLoader, "loader", FakePhoneticModel.loader);
  window.location.hash = "#/guided";
  const r = render(
    <App
      pages={{ ...pages, help: lazyPages.help, layouts: lazyPages.layouts }}
      buildInfo={buildInfo}
      initial={() => "en"}
    />,
  );
  await r.findByRole("heading", { name: "Guided lessons", level: 1 });
  const main = r.getByRole("main");
  const logo = r.getByRole("button", { name: /^Copytype/ });
  for (const [link, title] of [
    ["Common words", "Common words"],
    ["Guided lessons", "Guided lessons"],
    ["Layouts", "Layouts"],
  ]) {
    await go(r, link);
    await within(main).findByRole("heading", { name: title, level: 1 });
    equal(within(main).getAllByRole("heading", { level: 1 }).length, 1);
    equal(r.getByRole("main"), main);
    equal(r.getByRole("button", { name: /^Copytype/ }), logo);
  }
  r.unmount();
});

test("the legacy shell offers the Typewriter font to a new profile and respects a chosen design", async () => {
  const clear = () => {
    for (const name of document.cookie.split(";").map((c) => c.split("=")[0]))
      document.cookie = `${name.trim()}=; max-age=0`;
  };
  clear();
  window.location.hash = "#/help/typing";
  let r = render(<App pages={pages} initial={() => "en"} />);
  await waitFor(() => equal(document.cookie.includes("typewriter"), true));
  // The real typewriter face is offered in a dialog with a sample, again on
  // every load until it is answered.
  await r.findByRole("dialog", { name: "Load the typewriter font?" });
  r.unmount();
  r = render(<App pages={pages} initial={() => "en"} />);
  const dialog = await r.findByRole("dialog", {
    name: "Load the typewriter font?",
  });
  isNotNull(
    within(dialog).getByRole("img", { name: "Sample in Special Elite" }),
  );
  // Enter is "Load font".
  equal(
    document.activeElement,
    within(dialog).getByRole("button", { name: "Load font" }),
  );
  await userEvent.keyboard("{Enter}");
  isNull(r.queryByRole("dialog", { name: "Load the typewriter font?" }));
  equal(localStorage.getItem("static-site.remoteFonts.consent"), "yes");
  r.unmount();
  r = render(<App pages={pages} initial={() => "en"} />);
  await r.findByText("help-page");
  await new Promise((resolve) => setTimeout(resolve, 100));
  isNull(r.queryByRole("dialog", { name: "Load the typewriter font?" }));
  equal(
    JSON.parse(
      localStorage.getItem("static-site.remoteFonts.selection") ?? "{}",
    ).family,
    "Special Elite",
  );
  r.unmount();

  clear();
  localStorage.setItem("settings", '{"marker":1}');
  r = render(<App pages={pages} initial={() => "en"} />);
  await r.findByText("help-page");
  await new Promise((resolve) => setTimeout(resolve, 100));
  equal(document.cookie.includes("typewriter"), false);
  isNull(r.queryByRole("dialog", { name: "Load the typewriter font?" }));
  r.unmount();
  clear();
});
