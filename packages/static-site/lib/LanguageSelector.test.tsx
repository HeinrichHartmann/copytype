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
import { equal } from "rich-assert";
import { typingTestProps } from "./language-setups.ts";
import { LanguageSelector } from "./LanguageSelector.tsx";
import { createPageData } from "./locale.ts";
import { LocaleControlContext } from "./LocaleContext.tsx";

let currentSettings: Settings;
let chosenLocales: string[];

function SettingsProbe() {
  currentSettings = useSettings().settings;
  return null;
}

function renderSelector(locale: string, available = ["en", "de"]) {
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
            <LanguageSelector />
          </FakeSettingsContext>
        </FakeIntlProvider>
      </LocaleControlContext.Provider>
    </PageDataContext.Provider>,
  );
}

test("language selector offers exactly english and german", () => {
  const r = renderSelector("en");

  const select = r.getByLabelText("Language") as HTMLSelectElement;
  equal(select.options.length, 2);
  equal(select.options[0].textContent, "English");
  equal(select.options[1].textContent, "Deutsch");

  r.unmount();
});

test("selecting german switches settings and locale", async () => {
  const r = renderSelector("en");

  await userEvent.selectOptions(r.getByLabelText("Language"), "de");

  equal(currentSettings.get(keyboardProps.language), Language.DE);
  equal(currentSettings.get(keyboardProps.layout), Layout.DE_DE);
  equal(currentSettings.get(typingTestProps.language), Language.DE);
  equal(chosenLocales.join(), "de");

  r.unmount();
});

test("language selector hidden with a single language", () => {
  const r = renderSelector("en", ["en"]);

  equal(r.queryByLabelText("Language"), null);

  r.unmount();
});
