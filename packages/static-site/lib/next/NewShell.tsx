import "writing-ui/typewriter.css";
import "./next.less";
import { Pages, usePageData } from "@keybr/pages-shared";
import * as charsStyles from "@keybr/textinput-ui/lib/chars.module.less";
import * as textLinesStyles from "@keybr/textinput-ui/lib/TextLines.module.less";
import { createContext, type ReactNode, useState } from "react";
import { useIntl } from "react-intl";
import { Link, NavLink } from "react-router";
import { Desk } from "writing-ui";
import { TypingFontContext, useTypingFont } from "../FontMenu.tsx";
import { LanguageSelector } from "../LanguageSelector.tsx";
import { HorizontalLogo } from "../MonkLogo.tsx";
import {
  profileAvatar,
  rawStorage,
  readRegistry,
  type Registry,
} from "../profiles.ts";
import { profileName } from "../ProfilesPage.tsx";
import { getShellStrings } from "../strings.ts";
import { usePalette } from "./palette.ts";

const typingFace = `.${textLinesStyles.root}, [data-typing-band] {
  font-family: var(--wu-face) !important;
  font-style: normal !important;
  font-weight: 400 !important;
}
.nx-greeting .${charsStyles.cursor} {
  padding-block: 0.12em 0;
  color: var(--wu-paper) !important;
  background: var(--wu-ribbon);
  box-shadow: 0 0 0 0.06em var(--wu-ribbon);
}`;

export const DeskSettings = createContext<{
  theme: ReturnType<typeof usePalette>;
  updateProfiles: (registry: Registry) => void;
} | null>(null);

export function NewShell({ children }: { readonly children: ReactNode }) {
  const theme = usePalette();
  const [registry, updateProfiles] = useState(() =>
    readRegistry(rawStorage().local),
  );
  const current = registry.profiles.find(({ id }) => id === registry.current);
  const strings = getShellStrings(usePageData().locale);
  const name = profileName(current, strings);
  const fonts = useTypingFont({ allowRemote: false });
  const { formatMessage } = useIntl();
  const link = (to: string, label: string) => (
    <NavLink to={to} end={to !== "/books/pick"} className="nx-link">
      {label}
    </NavLink>
  );
  return (
    <Desk palette={theme[0]}>
      <header className="nx-mast wu-inlay">
        <Link className="nx-logo" to="/" aria-label={strings.home}>
          <HorizontalLogo />
        </Link>
        <nav className="nx-nav" aria-label={strings.menu}>
          {link("/", strings.homePage)}
          {link("/books/pick", strings.books)}
          {link(Pages.help.path, formatMessage(Pages.help.link.label))}
        </nav>
        <NavLink
          to={Pages.profile.path}
          className="nx-link nx-person"
          aria-label={`${formatMessage(Pages.profile.link.label)}: ${name}`}
        >
          <span aria-hidden="true">{profileAvatar(current)}</span>
          <span className="nx-name">{name}</span>
        </NavLink>
      </header>
      <main className="nx-main">
        <TypingFontContext.Provider value={fonts}>
          <DeskSettings.Provider value={{ theme, updateProfiles }}>
            {children}
          </DeskSettings.Provider>
        </TypingFontContext.Provider>
      </main>
      {/* The typing text is always the bundled typewriter face. */}
      <style>{typingFace}</style>
      <footer className="nx-folio wu-inlay">
        <span className="nx-language">
          <LanguageSelector />
        </span>
      </footer>
    </Desk>
  );
}
