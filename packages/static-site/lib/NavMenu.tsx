import { useExecute } from "@keybr/commands";
import { useIntlDisplayNames } from "@keybr/intl";
import { KeyboardOptions } from "@keybr/keyboard";
import { type PageInfo, Pages, usePageData } from "@keybr/pages-shared";
import { type Settings, useSettings } from "@keybr/settings";
import { clsx } from "clsx";
import { useState } from "react";
import { useIntl } from "react-intl";
import { NavLink, useLocation } from "react-router";
import {
  type BuildInfo,
  buildInfo as defaultBuildInfo,
  sourceUrl,
} from "./build-info.ts";
import { languageSetups } from "./language-setups.ts";
import { useSwitchLanguage } from "./LanguageSwitch.tsx";
import { useLocaleControl } from "./LocaleContext.tsx";
import * as extra from "./NavMenu.module.less";
import { getShellStrings } from "./strings.ts";

/**
 * The menu under the logo, the only navigation: the places of Copytype, then
 * the trainer kept from keybr under "Training", then language and license.
 */
export function NavMenu({
  buildInfo = defaultBuildInfo,
  close,
}: {
  readonly buildInfo?: BuildInfo;
  readonly close: () => void;
}) {
  const strings = getShellStrings(usePageData().locale);
  const de = useIntl().locale.startsWith("de");
  const execute = useExecute();
  const [training, setTraining] = useState(false);
  const { pathname } = useLocation();
  const item = (to: string, label: string, state?: object) => (
    <NavLink
      role="menuitem"
      className={({ isActive }) => clsx(extra.link, isActive && extra.active)}
      to={to}
      end={true}
      state={state}
      onClick={close}
    >
      {label}
    </NavLink>
  );
  return (
    <div className={extra.menu} role="menu" aria-label={strings.menu}>
      {item("/", strings.homePage)}
      {item("/books/pick", strings.books)}
      {item("/books/pick", strings.myTexts, { shelf: true })}
      <button
        type="button"
        role="menuitem"
        className={extra.link}
        onClick={() => {
          close();
          execute("open-appearance");
        }}
      >
        {strings.design}
      </button>
      <MenuItemLink page={Pages.profile} close={close} />
      <MenuItemLink page={Pages.help} close={close} />
      <hr className={extra.divider} />
      <button
        type="button"
        role="menuitem"
        className={extra.link}
        aria-expanded={training}
        onClick={() => setTraining(!training)}
      >
        {strings.training}{" "}
        <span aria-hidden="true">{training ? "⌄" : "›"}</span>
      </button>
      {training && (
        <div className={extra.sub}>
          {item("/guided", strings.guided)}
          {item("/words", strings.words)}
          <MenuItemLink page={Pages.typingTest} close={close} />
          <MenuItemLink page={Pages.layouts} close={close} />
          {item("/preferences", de ? "Einstellungen" : "Preferences", {
            from: pathname,
          })}
        </div>
      )}
      <Footer buildInfo={buildInfo} />
    </div>
  );
}

function MenuItemLink({
  page: {
    path,
    link: { label },
  },
  close,
}: {
  readonly page: PageInfo;
  readonly close: () => void;
}) {
  const { formatMessage } = useIntl();
  return (
    <NavLink
      role="menuitem"
      className={({ isActive }) => clsx(extra.link, isActive && extra.active)}
      to={path}
      onClick={close}
    >
      {formatMessage(label)}
    </NavLink>
  );
}

function Footer({ buildInfo }: { readonly buildInfo: BuildInfo }) {
  const { locale } = usePageData();
  const strings = getShellStrings(locale);
  return (
    <div className={extra.footer}>
      <LanguageSelector />
      <a href={sourceUrl(buildInfo)} target="_blank" rel="noreferrer">
        {strings.sourceCode}
      </a>
      <span className={extra.notice}>{strings.modification}</span>
    </div>
  );
}

/** The dropdown choice: the setup of the typing language, else the UI locale. */
function currentSetupId(settings: Settings, locale: string): string {
  const { language } = KeyboardOptions.from(settings);
  return (
    languageSetups.find((setup) => setup.language === language)?.id ?? locale
  );
}

function LanguageSelector() {
  const { locale } = usePageData();
  const { available } = useLocaleControl();
  const switchLanguage = useSwitchLanguage();
  const { formatLocalLanguageName } = useIntlDisplayNames();
  const { settings } = useSettings();
  if (available.length < 2) {
    return null;
  }
  const label = getShellStrings(locale).language;
  return (
    <label className={extra.language}>
      <span>{label}</span>
      <select
        className={extra.select}
        aria-label={label}
        value={currentSetupId(settings, locale)}
        onChange={(event) => {
          switchLanguage(event.currentTarget.value);
        }}
      >
        {available.map((id) => (
          <option key={id} value={id}>
            {formatLocalLanguageName(id)}
          </option>
        ))}
      </select>
    </label>
  );
}
