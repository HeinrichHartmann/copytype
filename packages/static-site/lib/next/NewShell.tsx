import "writing-ui/typewriter.css";
import "./next.less";
import { Pages, usePageData } from "@keybr/pages-shared";
import * as charsStyles from "@keybr/textinput-ui/lib/chars.module.less";
import * as textLinesStyles from "@keybr/textinput-ui/lib/TextLines.module.less";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";
import { Link, NavLink } from "react-router";
import { Desk, palettes } from "writing-ui";
import { TypingFontContext, useTypingFont } from "../FontMenu.tsx";
import { LanguageSelector } from "../LanguageSelector.tsx";
import { HorizontalLogo } from "../MonkLogo.tsx";
import { getShellStrings } from "../strings.ts";
import { usePalette } from "./palette.ts";

const typingFace = `.${textLinesStyles.root}, [data-typing-band] {
  font-family: "Special Elite", "Courier New", monospace !important;
  font-style: normal !important;
  font-weight: 400 !important;
}
.nx-greeting .${charsStyles.cursor} {
  padding-block: 0.12em 0;
  color: var(--wu-paper) !important;
  background: var(--wu-ribbon);
  box-shadow: 0 0 0 0.06em var(--wu-ribbon);
}`;

/**
 * The desk of the new look: a strip on top for the places, a strip below for
 * the desk itself (palette and language), and the view between them. Nothing
 * here knows how a view works; every view only brings its card or shelves.
 */
export function NewShell({ children }: { readonly children: ReactNode }) {
  const [palette, choose] = usePalette();
  const strings = getShellStrings(usePageData().locale);
  const fonts = useTypingFont({ allowRemote: false });
  const { formatMessage } = useIntl();
  const link = (to: string, label: string) => (
    <NavLink to={to} end={to !== "/books/pick"} className="nx-link">
      {label}
    </NavLink>
  );
  return (
    <Desk palette={palette}>
      <header className="nx-mast wu-inlay">
        <Link className="nx-logo" to="/" aria-label={strings.home}>
          <HorizontalLogo />
        </Link>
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
