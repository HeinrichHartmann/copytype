import "writing-ui/typewriter.css";
import "./next.less";
import { Pages, usePageData } from "@keybr/pages-shared";
import { useSettings } from "@keybr/settings";
import * as textLinesStyles from "@keybr/textinput-ui/lib/TextLines.module.less";
import { type ReactNode, useEffect } from "react";
import { useIntl } from "react-intl";
import { NavLink } from "react-router";
import { Desk, palettes } from "writing-ui";
import { TypingFontContext, useTypingFont } from "../FontMenu.tsx";
import { LanguageSelector } from "../LanguageSelector.tsx";
import { getShellStrings } from "../strings.ts";
import { preset, withTheme } from "../theme-presets.ts";
import { usePalette } from "./palette.ts";

const typingFace = `.${textLinesStyles.root}, [data-typing-band] {
  font-family: "Special Elite", "Courier New", monospace !important;
  font-style: normal !important;
  font-weight: 400 !important;
}`;

/**
 * The desk of the new look: a strip on top for the places, a strip below for
 * the desk itself (palette and language), and the view between them. Nothing
 * here knows how a view works; every view only brings its card or shelves.
 */
export function NewShell({ children }: { readonly children: ReactNode }) {
  const [palette, choose] = usePalette();
  const strings = getShellStrings(usePageData().locale);
  const fonts = useTypingFont();
  const { formatMessage } = useIntl();
  const link = (to: string, label: string) => (
    <NavLink to={to} end={true} className="nx-link">
      {label}
    </NavLink>
  );
  return (
    <Desk palette={palette}>
      <TypingDefaults />
      <header className="nx-mast wu-inlay">
        <span className="nx-name">Copytype</span>
        <nav className="nx-nav" aria-label={strings.menu}>
          {link("/", strings.homePage)}
          {link("/books/pick", strings.books)}
          {link(Pages.profile.path, formatMessage(Pages.profile.link.label))}
          {link(Pages.help.path, formatMessage(Pages.help.link.label))}
        </nav>
        <span />
      </header>
      <main className="nx-main">
        <TypingFontContext.Provider value={fonts}>
          {children}
        </TypingFontContext.Provider>
      </main>
      {/* The typing text is always the bundled typewriter face. */}
      <style>{typingFace}</style>
      <footer className="nx-folio wu-inlay">
        <label>
          Theme /{" "}
          <select
            aria-label="Theme"
            value={palette}
            onChange={(event) =>
              choose(palettes[event.currentTarget.selectedIndex])
            }
          >
            {palettes.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <span />
        <span className="nx-language">
          <LanguageSelector />
        </span>
      </footer>
    </Desk>
  );
}

const defaultsKey = "copytype:typing-defaults";

/**
 * The new look decides how the text is shown while typing: the typewriter
 * settings (spaces left blank, an underline caret, key sounds), once per
 * browser, so the old appearance choices no longer matter.
 */
function TypingDefaults() {
  const { settings, updateSettings } = useSettings();
  useEffect(() => {
    try {
      if (localStorage.getItem(defaultsKey) != null) return;
      localStorage.setItem(defaultsKey, "1");
    } catch {
      return;
    }
    updateSettings(withTheme(settings, preset("typewriter")));
  }, []);
  return null;
}
