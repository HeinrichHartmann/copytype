import "writing-ui/typewriter.css";
import "./next.less";
import { CommandLine } from "@keybr/commands";
import { Pages, usePageData } from "@keybr/pages-shared";
import * as charsStyles from "@keybr/textinput-ui/lib/chars.module.less";
import * as textLinesStyles from "@keybr/textinput-ui/lib/TextLines.module.less";
import {
  createContext,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Desk, palettes } from "writing-ui";
import { TypingFontContext, useTypingFont } from "../FontMenu.tsx";
import { LanguageSelector } from "../LanguageSelector.tsx";
import { HorizontalLogo } from "../MonkLogo.tsx";
import {
  profileAvatar,
  rawStorage,
  readRegistry,
  type Registry,
  selectProfile,
  writeRegistry,
} from "../profiles.ts";
import { profileName, reloadHere } from "../ProfilesPage.tsx";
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
  updateProfiles: (registry: Registry) => void;
} | null>(null);

function Dropdown({
  label,
  trigger,
  children,
}: {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [location.key]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const dismiss = () => {
    setOpen(false);
    const target = previous.current;
    if (target?.isConnected && target.closest("main"))
      target.focus({ preventScroll: true });
    else button.current?.focus({ preventScroll: true });
  };
  return (
    <div
      className="nx-dropdown"
      ref={root}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.stopPropagation();
        const details =
          root.current?.querySelector<HTMLDetailsElement>("details[open]");
        if (details) {
          details.open = false;
          details.querySelector("summary")?.focus();
        } else dismiss();
      }}
    >
      <button
        type="button"
        className="nx-trigger"
        ref={button}
        aria-label={label}
        aria-expanded={open}
        onPointerDown={() => {
          if (!open)
            previous.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        }}
        onClick={(event) => {
          if (open) dismiss();
          else {
            if (event.detail === 0) previous.current = null;
            button.current?.focus();
            setOpen(true);
          }
        }}
      >
        {trigger}
        <span aria-hidden="true" className="nx-chevron" />
      </button>
      {open && <div className="nx-menu wu-paper">{children}</div>}
    </div>
  );
}

export function NewShell({ children }: { readonly children: ReactNode }) {
  const [palette, choose] = usePalette();
  const [registry, updateProfiles] = useState(() =>
    readRegistry(rawStorage().local),
  );
  const current = registry.profiles.find(({ id }) => id === registry.current);
  const { locale } = usePageData();
  const strings = getShellStrings(locale);
  const name = profileName(current, strings);
  const fonts = useTypingFont({ allowRemote: false });
  const themeName = (item: typeof palette) =>
    locale === "la"
      ? {
          Linen: "Linum",
          Walnut: "Nux",
          Midnight: "Media nox",
          Graphite: "Graphites",
        }[item]
      : item;
  const link = (to: string, label: string) => (
    <NavLink to={to} end={to !== "/books/pick"} className="nx-link">
      {label}
    </NavLink>
  );
  return (
    <Desk palette={palette}>
      <header className="nx-mast wu-inlay">
        <Dropdown
          label={`Copytype · ${strings.menu}`}
          trigger={
            <span className="nx-logo">
              <HorizontalLogo />
            </span>
          }
        >
          <Link to="/">{strings.homePage}</Link>
          <Link to="/books/pick">{strings.books}</Link>
          <Link to="/books/pick" state={{ shelf: true }}>
            {strings.myTexts}
          </Link>
          <hr />
          <Link to={Pages.help.path}>{strings.help}</Link>
          <Link to="/about">{strings.about}</Link>
        </Dropdown>
        <nav className="nx-nav" aria-label={strings.menu}>
          {link("/", strings.homePage)}
          {link("/books/pick", strings.books)}
        </nav>
        <Dropdown
          label={`${strings.profile}: ${name}`}
          trigger={
            <span className="nx-person">
              <span aria-hidden="true">{profileAvatar(current)}</span>
              <span className="nx-name">{name}</span>
            </span>
          }
        >
          {registry.profiles.map((profile) => (
            <button
              type="button"
              key={profile.id}
              aria-current={profile.id === current?.id}
              disabled={profile.id === current?.id || !rawStorage().local}
              onClick={() => {
                const { local } = rawStorage();
                if (local) {
                  writeRegistry(local, selectProfile(registry, profile.id));
                  reloadHere();
                }
              }}
            >
              <span aria-hidden="true">{profileAvatar(profile)}</span>
              <span className="nx-profile-name">
                {profileName(profile, strings)}
              </span>
              {profile.id === current?.id && <span aria-hidden="true">✓</span>}
            </button>
          ))}
          <Link to={Pages.profile.path} state={{ addProfile: true }}>
            <span aria-hidden="true">+</span>
            {strings.addProfile}
          </Link>
          <hr />
          <details>
            <summary>
              {strings.theme}
              <span className="nx-value">{themeName(palette)}</span>
            </summary>
            <div className="nx-themes">
              {palettes.map((item) => (
                <label key={item} className="nx-choice">
                  <span
                    className="wu-desk nx-sample"
                    data-palette={item}
                    aria-hidden="true"
                  >
                    <span className="nx-sample-paper">Aa</span>
                  </span>
                  <input
                    type="radio"
                    name="palette"
                    checked={palette === item}
                    onChange={() => choose(item)}
                  />
                  {themeName(item)}
                </label>
              ))}
            </div>
          </details>
          <LanguageSelector />
          <hr />
          <Link to="/preferences/lessons">{strings.preferences}</Link>
          <Link to="/statistics">{strings.statistics}</Link>
          <Link to={Pages.profile.path}>{strings.manageProfiles}</Link>
        </Dropdown>
      </header>
      <main className="nx-main">
        <TypingFontContext.Provider value={fonts}>
          <DeskSettings.Provider value={{ updateProfiles }}>
            {children}
          </DeskSettings.Provider>
        </TypingFontContext.Provider>
      </main>
      <CommandLine
        placeholder={
          locale === "la"
            ? "Mandatum inscribe"
            : locale === "de"
              ? "Befehl eingeben"
              : "Type a command"
        }
        noMatch={
          locale === "la"
            ? "Mandatum non inventum"
            : locale === "de"
              ? "Kein passender Befehl"
              : "No such command"
        }
        description={
          locale === "la"
            ? "Mandatum exsequi"
            : locale === "de"
              ? "Befehl ausführen"
              : "Run a command by name"
        }
      />
      {/* The typing text is always the bundled typewriter face. */}
      <style>{typingFace}</style>
    </Desk>
  );
}
