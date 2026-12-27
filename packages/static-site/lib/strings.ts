import { type LocaleId } from "@keybr/intl";

/**
 * Texts added by the static app shell. These are deliberately not react-intl
 * messages, see design decision D8.
 */
export type ShellStrings = {
  readonly help: string;
  readonly about: string;
  readonly profile: string;
  readonly theme: string;
  readonly statistics: string;
  readonly preferences: string;
  readonly batchSize: string;
  readonly batchProgress: string;
  readonly batchHint: string;
  readonly batchDone: string;
  readonly typedWords: string;
  readonly errorRate: string;
  readonly finishPassage: string;
  readonly today: string;
  readonly allTime: string;
  readonly practiceTime: string;
  readonly daysPracticed: string;
  readonly passages: string;
  readonly week: string;
  readonly emptyStats: string;
  readonly chooseText: string;
  readonly nothingTypeable: string;
  readonly removeText: string;
  readonly copyText: string;
  /** `{name}` is replaced by the title of the text. */
  readonly copiedText: string;
  readonly copyFailed: string;
  readonly practiceAgain: string;
  readonly textDone: string;
  readonly passage: string;
  readonly guided: string;
  readonly books: string;
  readonly words: string;
  readonly emptyLibrary: string;
  readonly libraryIntro: string;
  readonly libraryLocation: string;
  readonly allTexts: string;
  readonly searchLibrary: string;
  readonly searchHint: string;
  readonly searchResults: string;
  readonly noSearchResults: string;
  readonly continueReading: string;
  readonly resume: string;
  readonly seeAll: string;
  readonly chapter: string;
  readonly chapterLabel: string;
  readonly contents: string;
  readonly verse: string;
  readonly verses: string;
  readonly paragraph: string;
  readonly stanza: string;
  readonly sourceCode: string;
  readonly modification: string;
  readonly language: string;
  readonly anonymous: string;
  readonly whoIsTyping: string;
  readonly manageProfiles: string;
  readonly pickAvatar: string;
  /** `{name}` is replaced by the name of the profile. */
  readonly hello: string;
  readonly switchTo: string;
  readonly defaultProfileName: string;
  readonly profilesNote: string;
  readonly profileInUse: string;
  readonly switchProfile: string;
  readonly renameProfile: string;
  readonly saveName: string;
  readonly cancel: string;
  readonly removeProfile: string;
  /** `{name}` is replaced by the name of the profile. */
  readonly confirmRemoveProfile: string;
  readonly newProfileName: string;
  readonly addProfile: string;
  readonly scratchPad: string;
  readonly scratchEmpty: string;
  readonly saveToLibrary: string;
  readonly back: string;
  readonly backToLibrary: string;
  readonly textName: string;
  readonly savedToLibrary: string;
  readonly customShelf: string;
  readonly customShelfNote: string;
  readonly noCustomTexts: string;
  readonly importTexts: string;
  readonly importFile: string;
  readonly importLink: string;
  readonly linkPlaceholder: string;
  readonly importAction: string;
  readonly importing: string;
  /** `{count}` is replaced by the number of texts. */
  readonly imported: string;
  /** `{name}` is replaced by the title. */
  readonly updated: string;
  readonly importBlocked: string;
  /** `{message}` is replaced by the error. */
  readonly importFailed: string;
  readonly formatHelp: string;
  readonly formatHelpText: string;
  readonly updateText: string;
  /** `{name}` is replaced by the title. */
  readonly confirmDeleteText: string;
  /** The typeable greeting on Home. */
  readonly greeting: string;
  readonly home: string;
  readonly menu: string;
  readonly homePage: string;
  readonly myTexts: string;
  readonly design: string;
  readonly training: string;
  readonly favorites: string;
  readonly favoritesHint: string;
  readonly addFavorite: string;
  readonly removeFavorite: string;
  readonly folder: string;
  readonly pasteOrImport: string;
  readonly continueLabel: string;
  readonly library: string;
  readonly browseLibrary: string;
  readonly randomSource: string;
  readonly previousPassage: string;
  readonly nextPassage: string;
  readonly suggestions: string;
  readonly pasted: string;
  /** `{place}` is replaced by the reading position. */
  readonly continueAt: string;
  readonly randomDhammapada: string;
  readonly randomPsalm: string;
  readonly randomGoethe: string;
  readonly wellDone: string;
  readonly time: string;
  readonly speed: string;
  readonly accuracy: string;
  /** `{n}` is replaced by the number. */
  readonly wpm: string;
  /** `{n}` is replaced by the number. */
  readonly seconds: string;
  readonly scrollToLibrary: string;
  readonly scrollCue: string;
  readonly typeAgain: string;
  /** Opens the on-screen keyboard on a phone. */
  readonly showKeyboard: string;
  /** `{n}` and `{total}`: the card and the number of cards (phone swipe hint). */
  readonly cardOf: string;
};

const en: ShellStrings = {
  help: "Help",
  about: "About Copytype",
  profile: "Profile",
  theme: "Theme",
  statistics: "Statistics",
  preferences: "Preferences",
  batchSize: "Cards per lesson",
  batchProgress: "Card {current}/{total}",
  batchHint:
    "Each verse, stanza or paragraph counts as one card. Poems are always a single lesson, however many stanzas they have.",
  batchDone: "Lesson complete",
  typedWords: "Words typed",
  errorRate: "Error rate",
  finishPassage: "Finish this card without recording a typing result",
  today: "Today",
  allTime: "All time",
  practiceTime: "Practice time",
  daysPracticed: "Days practiced",
  passages: "Passages",
  week: "Last 7 days",
  emptyStats:
    "Your practice time and accuracy will appear here after you type your first passage.",
  chooseText: "Choose a text",
  nothingTypeable:
    "Nothing to type in this text. Check that it has letters your keyboard can type, then paste again.",
  removeText: "Remove",
  copyText: "Copy",
  copiedText:
    "Copied {name}. Paste it anywhere in the app, in any profile, to open it on the scratch pad.",
  copyFailed:
    "Could not copy: the browser did not allow access to the clipboard.",
  practiceAgain: "Practice again",
  textDone: "You have typed the whole text.",
  passage: "Passage",
  guided: "Guided lessons",
  books: "Library",
  words: "Common words",
  emptyLibrary: "No texts are available here for this typing language.",
  libraryIntro: "Books, poems and songs. Choose a text and start typing.",
  libraryLocation: "Library location",
  allTexts: "All texts",
  searchLibrary: "Search the library by title, author or collection…",
  searchHint: "Title, author or collection…",
  searchResults: "Search results",
  noSearchResults:
    "No matching texts. Try another title, author or collection.",
  continueReading: "Continue reading",
  resume: "Resume",
  seeAll: "See all",
  chapter: "Jump to chapter…",
  chapterLabel: "Chapter",
  contents: "Contents",
  verse: "Verse",
  verses: "Verses",
  paragraph: "Paragraph",
  stanza: "Stanza",
  sourceCode: "Source code",
  modification: "Modified version of keybr.com · AGPL-3.0",
  language: "Language",
  anonymous: "Anonymous",
  whoIsTyping: "Who is typing?",
  manageProfiles: "Manage profiles",
  hello: "Hi, {name}!",
  switchTo: "Switch to",
  pickAvatar: "Pick a picture",
  defaultProfileName: "Default",
  profilesNote:
    "Each profile has its own settings and progress. Anyone using this browser can switch profiles. Clearing site data deletes them all.",
  profileInUse: "Typing now",
  switchProfile: "Switch",
  renameProfile: "Click to rename",
  saveName: "Save",
  cancel: "Cancel",
  removeProfile: "Delete",
  confirmRemoveProfile:
    "Delete the profile {name} with all its settings and progress? This cannot be undone.",
  newProfileName: "Name",
  addProfile: "Add profile",
  scratchPad: "Scratch pad",
  scratchEmpty:
    "Paste a text anywhere in the app to type it here, one paragraph at a time.",
  saveToLibrary: "Save to library",
  back: "Back",
  backToLibrary: "Back to the library",
  textName: "Name of the text",
  savedToLibrary: "Saved to the Custom shelf of the library.",
  customShelf: "Custom",
  customShelfNote:
    "Your own texts. They are stored only in this browser, for this profile; clearing the browser data deletes them.",
  noCustomTexts:
    "No texts yet. Import a file or a link, or paste a text anywhere and save it to the library.",
  importTexts: "Import…",
  importFile: "From a file",
  importLink: "From a link",
  linkPlaceholder: "https://gist.github.com/… or a GitHub file or folder",
  importAction: "Import",
  importing: "Importing…",
  imported: "{count} added to the Custom shelf.",
  updated: "{name} is up to date.",
  importBlocked:
    "This site does not let other sites read its files. Download the file and import it from your computer.",
  importFailed: "Could not import: {message}",
  formatHelp: "Text format",
  formatHelpText:
    "Plain text or Markdown (.md, .txt). A line starting with # begins a chapter, a blank line separates paragraphs, and long paragraphs are split at sentence ends. Optional front matter between two --- lines sets the title. A link can point to a file, a GitHub file or folder, a gist, or a GitHub Pages site.",
  updateText: "Update",
  confirmDeleteText: "Delete {name} from the Custom shelf?",
  greeting:
    "Welcome to Copytype. Get started by pasting a text or picking one from the library.",
  home: "Copytype",
  menu: "Menu",
  homePage: "Home",
  myTexts: "My texts",
  design: "Design",
  training: "Training",
  favorites: "Favorites",
  favoritesHint: "Star a text, a folder or a random source to keep it here.",
  addFavorite: "Add to favorites",
  removeFavorite: "Remove from favorites",
  folder: "Folder",
  pasteOrImport: "Paste a text anywhere, or import a file",
  continueLabel: "Continue",
  library: "Library",
  browseLibrary: "Browse the library",
  randomSource: "Random passage",
  previousPassage: "Previous",
  nextPassage: "Next",
  suggestions: "Suggestions",
  pasted: "pasted",
  continueAt: "continue at {place}",
  randomDhammapada: "A random verse of the Dhammapada",
  randomPsalm: "A random Psalm",
  randomGoethe: "A random poem by Goethe",
  wellDone: "Well done.",
  time: "Time",
  speed: "Speed",
  accuracy: "Accuracy",
  wpm: "{n} words per minute",
  seconds: "{n} seconds",
  scrollToLibrary: "Scroll down for the library",
  scrollCue: "Scroll down for texts to type",
  typeAgain: "Type it again",
  showKeyboard: "Keyboard",
  cardOf: "{n} / {total}",
};

const de: ShellStrings = {
  help: "Hilfe",
  about: "Über Copytype",
  profile: "Profil",
  theme: "Design",
  statistics: "Statistik",
  preferences: "Einstellungen",
  batchSize: "Karten pro Lektion",
  batchProgress: "Karte {current}/{total}",
  batchHint:
    "Jeder Vers, jede Strophe und jeder Absatz zählt als eine Karte. Ein Gedicht bildet immer eine ganze Lektion, unabhängig von der Zahl der Strophen.",
  batchDone: "Lektion abgeschlossen",
  typedWords: "Getippte Wörter",
  errorRate: "Fehlerquote",
  finishPassage: "Karte abschließen, ohne ein Ergebnis zu speichern",
  today: "Heute",
  allTime: "Insgesamt",
  practiceTime: "Übungszeit",
  daysPracticed: "Übungstage",
  passages: "Abschnitte",
  week: "Letzte 7 Tage",
  emptyStats:
    "Hier siehst du deine Übungszeit und Genauigkeit, sobald du deinen ersten Abschnitt getippt hast.",
  chooseText: "Text auswählen",
  nothingTypeable:
    "In diesem Text gibt es nichts zu schreiben. Prüfe, ob er Buchstaben enthält, die deine Tastatur kennt, und füge ihn erneut ein.",
  removeText: "Entfernen",
  copyText: "Kopieren",
  copiedText:
    "{name} kopiert. Irgendwo in der App einfügen, in jedem Profil, um den Text auf dem Notizblock zu öffnen.",
  copyFailed:
    "Kopieren fehlgeschlagen: Der Browser erlaubt keinen Zugriff auf die Zwischenablage.",
  practiceAgain: "Nochmal üben",
  textDone: "Du hast den ganzen Text geschrieben.",
  passage: "Abschnitt",
  guided: "Geführte Lektionen",
  books: "Bibliothek",
  words: "Häufige Wörter",
  emptyLibrary: "Hier sind keine Texte für diese Schreibsprache verfügbar.",
  libraryIntro: "Bücher, Gedichte und Lieder. Text auswählen und losschreiben.",
  libraryLocation: "Bibliothekspfad",
  allTexts: "Alle Texte",
  searchLibrary: "Bibliothek nach Titel, Autor oder Sammlung durchsuchen…",
  searchHint: "Titel, Autor oder Sammlung…",
  searchResults: "Suchergebnisse",
  noSearchResults:
    "Keine passenden Texte. Versuche einen anderen Titel, Autor oder eine Sammlung.",
  continueReading: "Weiterlesen",
  resume: "Fortsetzen",
  seeAll: "Alle anzeigen",
  chapter: "Zu Kapitel springen…",
  chapterLabel: "Kapitel",
  contents: "Inhalt",
  verse: "Vers",
  verses: "Verse",
  paragraph: "Absatz",
  stanza: "Strophe",
  sourceCode: "Quellcode",
  modification: "Geänderte Version von keybr.com · AGPL-3.0",
  language: "Sprache",
  anonymous: "Anonym",
  whoIsTyping: "Wer tippt?",
  manageProfiles: "Profile verwalten",
  hello: "Hallo, {name}!",
  switchTo: "Wechseln zu",
  pickAvatar: "Bild wählen",
  defaultProfileName: "Standard",
  profilesNote:
    "Jedes Profil hat eigene Einstellungen und Fortschritte. Wer diesen Browser nutzt, kann das Profil wechseln. Beim Löschen der Websitedaten gehen alle Profile verloren.",
  profileInUse: "Tippt gerade",
  switchProfile: "Wechseln",
  renameProfile: "Zum Umbenennen klicken",
  saveName: "Speichern",
  cancel: "Abbrechen",
  removeProfile: "Löschen",
  confirmRemoveProfile:
    "Das Profil {name} mit allen Einstellungen und allem Fortschritt löschen? Das lässt sich nicht rückgängig machen.",
  newProfileName: "Name",
  addProfile: "Profil hinzufügen",
  scratchPad: "Notizblock",
  scratchEmpty:
    "Füge irgendwo in der App einen Text ein, um ihn hier Absatz für Absatz abzutippen.",
  saveToLibrary: "In die Bibliothek",
  back: "Zurück",
  backToLibrary: "Zurück zur Bibliothek",
  textName: "Name des Textes",
  savedToLibrary: "Im Regal „Eigene Texte“ der Bibliothek gespeichert.",
  customShelf: "Eigene Texte",
  customShelfNote:
    "Deine eigenen Texte. Sie bleiben nur in diesem Browser, für dieses Profil; wenn die Browserdaten gelöscht werden, sind sie weg.",
  noCustomTexts:
    "Noch keine Texte. Importiere eine Datei oder einen Link, oder füge irgendwo einen Text ein und speichere ihn in der Bibliothek.",
  importTexts: "Importieren…",
  importFile: "Aus einer Datei",
  importLink: "Von einem Link",
  linkPlaceholder:
    "https://gist.github.com/… oder eine GitHub-Datei oder ein Ordner",
  importAction: "Importieren",
  importing: "Wird importiert…",
  imported: "{count} zu „Eigene Texte“ hinzugefügt.",
  updated: "{name} ist aktuell.",
  importBlocked:
    "Diese Seite erlaubt anderen Seiten nicht, ihre Dateien zu lesen. Lade die Datei herunter und importiere sie von deinem Computer.",
  importFailed: "Import fehlgeschlagen: {message}",
  formatHelp: "Textformat",
  formatHelpText:
    "Text oder Markdown (.md, .txt). Eine Zeile mit # am Anfang beginnt ein Kapitel, eine Leerzeile trennt Absätze, lange Absätze werden an Satzenden geteilt. Ein optionaler Kopf zwischen zwei Zeilen mit --- setzt den Titel. Ein Link kann auf eine Datei, eine GitHub-Datei oder einen Ordner, ein Gist oder eine GitHub-Pages-Seite zeigen.",
  updateText: "Aktualisieren",
  confirmDeleteText: "{name} aus „Eigene Texte“ löschen?",
  greeting:
    "Willkommen bei Copytype. Füge einen Text ein oder wähle einen aus der Bibliothek.",
  home: "Copytype",
  menu: "Menü",
  homePage: "Start",
  myTexts: "Meine Texte",
  design: "Design",
  training: "Training",
  favorites: "Favoriten",
  favoritesHint:
    "Markiere einen Text, einen Ordner oder eine Zufallsquelle mit einem Stern, um sie hier zu behalten.",
  addFavorite: "Zu den Favoriten",
  removeFavorite: "Aus den Favoriten entfernen",
  folder: "Ordner",
  pasteOrImport: "Füge irgendwo einen Text ein oder importiere eine Datei",
  continueLabel: "Weiterlesen",
  library: "Bibliothek",
  browseLibrary: "Bibliothek öffnen",
  randomSource: "Zufälliger Abschnitt",
  previousPassage: "Zurück",
  nextPassage: "Weiter",
  suggestions: "Vorschläge",
  pasted: "eingefügt",
  continueAt: "weiter bei {place}",
  randomDhammapada: "Ein zufälliger Vers aus dem Dhammapada",
  randomPsalm: "Ein zufälliger Psalm",
  randomGoethe: "Ein zufälliges Gedicht von Goethe",
  wellDone: "Gut gemacht.",
  time: "Zeit",
  speed: "Tempo",
  accuracy: "Genauigkeit",
  wpm: "{n} Wörter pro Minute",
  seconds: "{n} Sekunden",
  scrollToLibrary: "Weiter unten geht es zur Bibliothek",
  scrollCue: "Weiter unten findest du Texte zum Abtippen",
  typeAgain: "Noch einmal tippen",
  showKeyboard: "Tastatur",
  cardOf: "{n} von {total}",
};

const la: ShellStrings = {
  help: "Auxilium",
  about: "De Copytype",
  profile: "Persona",
  theme: "Species",
  statistics: "Progressus",
  preferences: "Praeferentiae",
  batchSize: "Chartae per lectionem",
  batchProgress: "Charta {current}/{total}",
  batchHint:
    "Quisque versus, stropha vel paragraphus pro una charta numeratur. Carmen integrum, quotcumque strophas habet, semper unam lectionem efficit.",
  batchDone: "Lectio finita",
  typedWords: "Verba scripta",
  errorRate: "Ratio errorum",
  finishPassage: "Chartam absolve sine eventu servando",
  today: "Hodie",
  allTime: "Ab initio",
  practiceTime: "Tempus scribendi",
  daysPracticed: "Dies quibus scripsisti",
  passages: "Loci",
  week: "Septem dies proximi",
  emptyStats:
    "Cum primum locum descripseris, hic videbis quam diu et quam accurate scripseris.",
  chooseText: "Scriptum elige",
  nothingTypeable: "Nihil hic est quod hac claviatura scribere possis.",
  removeText: "Amove",
  copyText: "Exscribe",
  copiedText: "Exscriptum est: {name}. Ubivis insere ut in tabella aperiatur.",
  copyFailed:
    "Exscribere non licet: navigatrum aditum ad memoriam temporariam negavit.",
  practiceAgain: "Iterum exerce te",
  textDone: "Totum opus descripsisti.",
  passage: "Locus",
  guided: "Exercitationes cum magistro",
  books: "Bibliotheca",
  words: "Vocabula usitata",
  emptyLibrary: "Nulla hic scripta hac lingua exstant.",
  libraryIntro: "Libri, carmina, cantica. Elige quod describas.",
  libraryLocation: "Locus in bibliotheca",
  allTexts: "Omnia scripta",
  searchLibrary: "Quaere in bibliotheca ex titulo, auctore vel collectione…",
  searchHint: "Titulus, auctor vel collectio…",
  searchResults: "Quae inventa sunt",
  noSearchResults:
    "Nihil inventum est. Alium titulum, auctorem vel collectionem quaere.",
  continueReading: "Perge legere",
  resume: "Perge",
  seeAll: "Omnia vide",
  chapter: "Ad caput transi…",
  chapterLabel: "Caput",
  contents: "Index",
  verse: "Versus",
  verses: "Versus",
  paragraph: "Paragraphus",
  stanza: "Stropha",
  sourceCode: "Codex fontanus",
  modification: "Versio mutata operis keybr.com · AGPL-3.0",
  language: "Lingua",
  anonymous: "Anonymus",
  whoIsTyping: "Quis scribit?",
  manageProfiles: "Personas administra",
  hello: "Salve, {name}!",
  switchTo: "Transi ad",
  pickAvatar: "Imaginem elige",
  defaultProfileName: "Hospes",
  profilesNote:
    "Sua cuique personae sunt optiones et progressus. Quivis hoc navigatro utens personam mutare potest. Si data huius situs deles, omnes personae delentur.",
  profileInUse: "Nunc scribit",
  switchProfile: "Muta",
  renameProfile: "Preme ut nomen mutes",
  saveName: "Serva",
  cancel: "Omitte",
  removeProfile: "Dele",
  confirmRemoveProfile:
    "Visne personam {name} cum omnibus optionibus et progressu delere? Quod deleveris restitui non potest.",
  newProfileName: "Nomen",
  addProfile: "Personam adde",
  scratchPad: "Tabella",
  scratchEmpty: "Scriptum ubivis insere ut hic singulas paragraphos describas.",
  saveToLibrary: "In bibliotheca serva",
  back: "Redi",
  backToLibrary: "Ad bibliothecam redi",
  textName: "Titulus scripti",
  savedToLibrary: "Inter scripta tua servatum est.",
  customShelf: "Scripta mea",
  customShelfNote:
    "Scripta tua huic soli personae in hoc navigatro servantur. Si data navigatri deles, haec quoque delentur.",
  noCustomTexts:
    "Nondum habes scripta. Ex fasciculo vel nexu importa aut scriptum ubivis insere.",
  importTexts: "Importa…",
  importFile: "Ex fasciculo",
  importLink: "Ex nexu",
  linkPlaceholder:
    "https://gist.github.com/… vel fasciculus aut scrinium in GitHub",
  importAction: "Importa",
  importing: "Importatur…",
  imported: "Numerus scriptorum additorum: {count}.",
  updated: "{name} iam renovatum est.",
  importBlocked:
    "Hic situs aliis sitibus fasciculos suos legere non permittit. Fasciculum depone et ex computatro tuo importa.",
  importFailed: "Importari non potuit: {message}",
  formatHelp: "Forma scripti",
  formatHelpText:
    "Textus simplex vel Markdown (.md, .txt). Linea a signo # incipiens caput novum indicat. Linea vacua paragraphos separat. Longae paragraphi post sententias dividuntur. Titulum inter duas lineas --- initio ponere potes. Nexus ad fasciculum, scrinium in GitHub, gist vel paginam GitHub Pages ducere potest.",
  updateText: "Renova",
  confirmDeleteText: "Visne {name} e scriptis tuis delere?",
  greeting:
    "Salve! Ut incipias, scriptum tuum insere aut librum e bibliotheca elige.",
  home: "Copytype",
  menu: "Index",
  homePage: "Initium",
  myTexts: "Scripta mea",
  design: "Species",
  training: "Exercitatio",
  favorites: "Dilecta",
  favoritesHint:
    "Stella nota librum, collectionem vel fontem locorum fortuitorum ut hic appareat.",
  addFavorite: "Inter dilecta adde",
  removeFavorite: "E dilectis amove",
  folder: "Collectio",
  pasteOrImport: "Scriptum ubivis insere aut fasciculum importa",
  continueLabel: "Perge",
  library: "Bibliotheca",
  browseLibrary: "Bibliothecam explora",
  randomSource: "Locus sorte lectus",
  previousPassage: "Prior",
  nextPassage: "Proximus",
  suggestions: "Commendata",
  pasted: "insertum",
  continueAt: "perge a loco {place}",
  randomDhammapada: "Versus e Dhammapada sorte lectus",
  randomPsalm: "Psalmus sorte lectus",
  randomGoethe: "Carmen Goethii sorte lectum",
  wellDone: "Euge!",
  time: "Tempus",
  speed: "Celeritas",
  accuracy: "Accuratio",
  wpm: "{n} verba per minutum",
  seconds: "{n} secunda",
  scrollToLibrary: "Infra bibliothecam invenies",
  scrollCue: "Infra invenies quae describas",
  typeAgain: "Iterum describe",
  showKeyboard: "Claviatura",
  cardOf: "{n} ex {total}",
};

const table: Readonly<Record<LocaleId, ShellStrings>> = { en, de, la };

/** Returns the shell texts for the locale, falling back to English. */
export function getShellStrings(locale: LocaleId): ShellStrings {
  return table[locale] ?? en;
}
