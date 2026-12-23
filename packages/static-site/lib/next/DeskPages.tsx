import { Pages } from "@keybr/pages-shared";
import { type ReactNode, useContext, useEffect } from "react";
import { useIntl } from "react-intl";
import { Link, useLocation, useNavigate } from "react-router";
import { type BuildInfo, buildInfo, sourceUrl } from "../build-info.ts";
import { ProfileList } from "../ProfilesPage.tsx";
import { getShellStrings } from "../strings.ts";
import { DeskSettings } from "./NewShell.tsx";

export function DeskSheet({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} | Copytype`;
  }, [title]);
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
  const { locale } = useIntl();
  const location = useLocation();
  const navigate = useNavigate();
  const adding = location.state?.addProfile === true;
  const settings = useContext(DeskSettings);
  if (!settings) throw new Error("Missing desk settings");
  const handleProfilesChange = settings.updateProfiles;
  return (
    <DeskSheet title={getShellStrings(locale).manageProfiles}>
      <ProfileList
        key={location.key}
        initiallyAdding={adding}
        onCloseAdd={
          adding
            ? () => void navigate(Pages.profile.path, { replace: true })
            : undefined
        }
        onChange={handleProfilesChange}
      />
    </DeskSheet>
  );
}

export function DeskAbout({ info = buildInfo }: { info?: BuildInfo }) {
  const { locale } = useIntl();
  const de = locale.startsWith("de");
  const la = locale === "la";
  const strings = getShellStrings(locale);
  return (
    <DeskSheet title={strings.about}>
      <p>
        {la
          ? "Describe quae amas, unum locum post alterum. Elige carmen, psalmum vel paucos libri versus et tuo commodo scribe."
          : de
            ? "Schreibe Texte ab, die dir etwas bedeuten. Ein Gedicht, einen Psalm oder ein paar Zeilen aus einem Buch, in deinem eigenen Tempo."
            : "Type a text you love, one passage at a time. Choose a poem, a psalm or a few lines from a book and go at your own pace."}
      </p>
      <section>
        <h2>{la ? "Data tua" : de ? "Deine Daten" : "Your data"}</h2>
        <p>
          {la
            ? "Copytype scripta tua, personas et progressus in hoc solo navigatro servat. Si data huius situs deles, omnia pereunt."
            : de
              ? "Copytype speichert deine Texte, Profile und Statistiken nur in diesem Browser. Wenn du die Websitedaten löschst, gehen sie verloren."
              : "Copytype stores your texts, profiles and statistics in this browser only. Clearing site data deletes them."}
        </p>
      </section>
      <section>
        <h2>
          {la ? "Programma liberum" : de ? "Freie Software" : "Open source"}
        </h2>
        <p>{strings.modification}</p>
        <p>
          {la ? "Ex opere " : de ? "Basierend auf " : "Based on "}
          <a href="https://github.com/aradzie/keybr.com">keybr.com</a>
          {la ? ", cuius auctor est " : de ? " von " : " by "}Aliaksandr
          Radzivanovich.
        </p>
      </section>
      <div className="nx-related">
        <a href={sourceUrl(info)}>{strings.sourceCode}</a>
        <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL-3.0</a>
      </div>
    </DeskSheet>
  );
}

export function DeskHelp() {
  const { locale } = useIntl();
  const strings = getShellStrings(locale);
  const de = locale.startsWith("de");
  const la = locale === "la";
  return (
    <DeskSheet title={strings.help}>
      <section>
        <h2>{de ? "Einen Text auswählen" : strings.chooseText}</h2>
        <p>
          {la ? "In " : de ? "Öffne die " : "Open the "}
          <Link to="/books/pick">{la ? "bibliotheca" : strings.books}</Link>
          {la
            ? " librum aut carmen elige. Quae stella notaveris, in pagina prima invenies."
            : de
              ? " und wähle ein Buch oder ein Gedicht. Mit dem Stern legst du Texte und Sammlungen auf der Startseite ab."
              : " and pick a book or poem. Star a text or collection to keep it on your Home shelf."}
        </p>
      </section>
      <section>
        <h2>
          {la ? "Scripta tua" : de ? "Eigene Texte" : "Bring your own text"}
        </h2>
        <p>
          {la
            ? "Locum exscribe et in pagina prima clavibus Ctrl+V vel ⌘V insere. Eum in bibliotheca inter «Scripta mea» invenies."
            : de
              ? "Kopiere einen Text und füge ihn auf der Startseite mit Strg+V oder ⌘V ein. Du findest ihn danach in der Bibliothek unter „Eigene Texte“."
              : "Copy a passage and paste it on Home with Ctrl+V or ⌘V. Copytype saves it in the Library under My texts."}
        </p>
      </section>
      <section>
        <h2>
          {la
            ? "Festina lente"
            : de
              ? "In Ruhe schreiben"
              : "Type at your own pace"}
        </h2>
        <p>
          {la
            ? "Lineolam sequere. Licet tibi interpunctiones omittere et litteras minusculas pro maiusculis scribere. Uno loco descripto, proximus statim apparet."
            : de
              ? "Folge dem Unterstrich. Standardmäßig kannst du Satzzeichen auslassen und Kleinbuchstaben statt Großbuchstaben tippen. Nach einem Abschnitt geht es automatisch weiter."
              : "Follow the underline. By default you can skip punctuation and type lowercase letters for capitals. The next passage comes up automatically."}
        </p>
      </section>
      <section>
        <h2>
          {la
            ? "Unde destitisti, perge"
            : de
              ? "Später weiterlesen"
              : "Pick up where you left off"}
        </h2>
        <p>
          {la
            ? "In pagina prima elige «Perge legere». Imaginem tuam supra ad dextram preme ut speciem vel personam mutes. Scripta et progressus in hoc solo navigatro servantur. Si data huius situs deles, omnia pereunt."
            : de
              ? "Auf der Startseite kannst du weiterlesen. Über dein Profil oben rechts wechselst du das Design oder die Person. Texte und Fortschritt bleiben in diesem Browser. Wenn du die Websitedaten löschst, gehen sie verloren."
              : "Choose Continue reading on Home. Open your profile at the top right to change the theme or switch people. Texts and progress stay in this browser. Clearing site data deletes them."}
        </p>
      </section>
      <div className="nx-related">
        <Link to={Pages.profile.path}>{strings.profile}</Link>
        <Link to="/about">{strings.about}</Link>
      </div>
    </DeskSheet>
  );
}
