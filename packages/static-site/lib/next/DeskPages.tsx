import { Pages } from "@keybr/pages-shared";
import { type ReactNode, useContext } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { palettes } from "writing-ui";
import { ProfileList } from "../ProfilesPage.tsx";
import { getShellStrings } from "../strings.ts";
import { DeskSettings } from "./NewShell.tsx";

function DeskSheet({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="nx-desk-sheet">
      <article className="wu-paper">
        <h1>{title}</h1>
        {children}
      </article>
    </div>
  );
}

export function DeskProfile() {
  const { locale, formatMessage } = useIntl();
  const de = locale.startsWith("de");
  const settings = useContext(DeskSettings);
  if (!settings) throw new Error("Missing desk settings");
  const [palette, choose] = settings.theme;
  const handleProfilesChange = settings.updateProfiles;
  return (
    <DeskSheet title={formatMessage(Pages.profile.link.label)}>
      <fieldset className="nx-themes">
        <legend>{de ? "Design" : "Theme"}</legend>
        {palettes.map((name) => (
          <label key={name} className="nx-choice">
            <span
              className="wu-desk nx-sample"
              data-palette={name}
              aria-hidden="true"
            >
              <span className="nx-sample-paper">Aa</span>
            </span>
            <input
              type="radio"
              name="palette"
              checked={palette === name}
              onChange={() => choose(name)}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <ProfileList onChange={handleProfilesChange} />
      <div className="nx-related">
        <Link to="/statistics">{de ? "Statistik" : "Detailed statistics"}</Link>
        <Link to="/preferences">
          {de ? "Weitere Einstellungen" : "Advanced settings"}
        </Link>
      </div>
    </DeskSheet>
  );
}

export function DeskHelp() {
  const { locale, formatMessage } = useIntl();
  const strings = getShellStrings(locale);
  const de = locale.startsWith("de");
  return (
    <DeskSheet title={formatMessage(Pages.help.link.label)}>
      <section>
        <h2>{de ? "Einen Text auswählen" : "Choose a text"}</h2>
        <p>
          {de ? "Öffne die " : "Open the "}
          <Link to="/books/pick">{strings.books}</Link>
          {de
            ? " und wähle ein Buch oder ein Gedicht. Mit dem Stern legst du Texte und Sammlungen auf der Startseite ab."
            : " and pick a book or poem. Star a text or collection to keep it on your Home shelf."}
        </p>
      </section>
      <section>
        <h2>{de ? "Eigene Texte" : "Bring your own text"}</h2>
        <p>
          {de
            ? "Kopiere einen Text und füge ihn auf der Startseite mit Strg+V oder ⌘V ein. Du findest ihn danach in der Bibliothek unter „Eigene Texte“."
            : "Copy a passage and paste it on Home with Ctrl+V or ⌘V. Copytype saves it in the Library under My texts."}
        </p>
      </section>
      <section>
        <h2>{de ? "In Ruhe schreiben" : "Type at your own pace"}</h2>
        <p>
          {de
            ? "Folge dem Unterstrich. Standardmäßig kannst du Satzzeichen auslassen und Kleinbuchstaben statt Großbuchstaben tippen. Nach einem Abschnitt geht es automatisch weiter."
            : "Follow the underline. By default you can skip punctuation and type lowercase letters for capitals. The next passage comes up automatically."}
        </p>
      </section>
      <section>
        <h2>{de ? "Später weiterlesen" : "Pick up where you left off"}</h2>
        <p>
          {de
            ? "Auf der Startseite kannst du weiterlesen. Über dein Profil oben rechts wechselst du das Design oder die Person. Texte und Fortschritt bleiben in diesem Browser. Wenn du die Websitedaten löschst, gehen sie verloren."
            : "Choose Continue reading on Home. Open your profile at the top right to change the theme or switch people. Texts and progress stay in this browser. Clearing site data deletes them."}
        </p>
      </section>
      <div className="nx-related">
        <Link to={Pages.profile.path}>
          {formatMessage(Pages.profile.link.label)}
        </Link>
        <Link to="/help/typing">
          {de ? "Zehnfingersystem" : "Touch typing guide"}
        </Link>
        <Link to="/guided">{de ? "Geführte Lektionen" : "Guided lessons"}</Link>
      </div>
    </DeskSheet>
  );
}
