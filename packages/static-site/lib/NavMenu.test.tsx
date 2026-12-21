import { test } from "node:test";
import { FakeIntlProvider } from "@keybr/intl";
import { keyboardProps, Language, Layout } from "@keybr/keyboard";
import { PageDataContext } from "@keybr/pages-shared";
import {
  FakeSettingsContext,
  type Settings,
  useSettings,
} from "@keybr/settings";
import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { equal, isNotNull, isNull } from "rich-assert";
import { typingTestProps } from "./language-setups.ts";
import { createPageData } from "./locale.ts";
import { LocaleControlContext } from "./LocaleContext.tsx";
import { NavMenu } from "./NavMenu.tsx";

const buildInfo = {
  repositoryUrl: "https://example.com/repo/",
  commit: "abc123",
};

let currentSettings: Settings;
let chosenLocales: string[];

function SettingsProbe() {
  currentSettings = useSettings().settings;
  return null;
}

function renderMenu(locale: string, available = ["en", "de"]) {
  chosenLocales = [];
  return render(
    <PageDataContext.Provider value={createPageData(locale)}>
      <LocaleControlContext.Provider
        value={{
          available,
          setLocale: (id) => {
            chosenLocales.push(id);
          },
        }}
      >
        <FakeIntlProvider>
          <FakeSettingsContext>
            <SettingsProbe />
            <MemoryRouter>
              <NavMenu buildInfo={buildInfo} close={() => {}} />
            </MemoryRouter>
          </FakeSettingsContext>
        </FakeIntlProvider>
      </LocaleControlContext.Provider>
    </PageDataContext.Provider>,
  );
}

test("offers the expected entries, training folded", async () => {
  const r = renderMenu("en");

  for (const name of ["Home", "Library", "My texts", "Profile", "Help"]) {
    isNotNull(r.getByRole("menuitem", { name }));
  }
  isNotNull(r.getByRole("menuitem", { name: "Design" }));
  isNull(r.queryByText("Guided lessons"));
  await userEvent.click(r.getByRole("menuitem", { name: /Training/ }));
  isNotNull(r.queryByText("Guided lessons"));
  isNotNull(r.queryByText("Common words"));
  isNotNull(r.queryByText("Typing Test"));
  isNotNull(r.queryByText("Layouts"));

  r.unmount();
});

test("excludes server features", () => {
  const r = renderMenu("en");

  isNull(r.queryByText("Account"));
  isNull(r.queryByText("Sign-In"));
  isNull(r.queryByText("High Scores"));
  isNull(r.queryByText("Multiplayer"));
  isNull(r.queryByText("Remove Ads"));
  equal(r.container.querySelector('a[href="/account"]'), null);

  r.unmount();
});

test("source link points to the injected commit", () => {
  const r = renderMenu("en");

  const link = r.getByText("Source code") as HTMLAnchorElement;
  equal(link.getAttribute("href"), "https://example.com/repo/tree/abc123");
  isNotNull(r.queryByText("Modified version of keybr.com · AGPL-3.0"));

  r.unmount();
});

test("german shell texts", () => {
  const r = renderMenu("de");

  isNotNull(r.queryByText("Quellcode"));
  isNotNull(r.queryByText("Geänderte Version von keybr.com · AGPL-3.0"));
  isNull(r.queryByText("Source code"));

  r.unmount();
});
