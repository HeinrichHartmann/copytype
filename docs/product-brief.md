# Product brief: Copytype, a mindful typing practice

Status: draft for discussion, 2026-12-20. This describes the target picture,
not the current state. The gap analysis at the end compares the two. UX
design (screen layouts, flows) comes after this brief is agreed; first
rough screens are in [wireframes.md](wireframes.md).

## 1. Premise

Copying a meaningful text by hand is an old contemplative practice: monks
copied scripture, students copied poems to learn them. This app brings that
practice to the keyboard. You type a verse, a psalm or a poem, slowly and
attentively, in a beautiful setting, with sound under your fingers.

Touch typing improves as a side effect, and the app measures it, but speed is
not the point. The point is a few calm, meaningful minutes in the day.

> **One sentence:** copy any text you love by typing it, in a quiet and
> beautiful setting.

Working name: **Copytype**, with a monk typing at a desk as the logo (see
section 5).

The fork started as keybr.com, a touch typing trainer: generate lessons from
your weakest keys and push your speed. That remains available, but it moves
to the second row. The front door is the text, not the drill.

### What it is

- A **daily ritual**: open it, type three to five verses, see how it went,
  close it.
- A **library** of texts worth typing: scripture, wisdom literature, poetry,
  songs, novels, plus your own texts.
- A **beautiful writing surface**: a small number of designs (Typewriter,
  Modern Classic, Gothic, Handwriting, Music...) that each combine font,
  paper, ink and sound into one coherent atmosphere.
- A way to **share a text**: the URL of what you are typing is the link.
- **For everyone in the family**, children included, without a special
  mode.

### What it is not

- Not a competitive typing test. No leaderboards, no WPM front and center
  during a session.
- Not a course. There is no curriculum to finish.
- Not an account service. Everything stays in the browser; profiles are
  local. It is static files with no backend.

### Principles

1. **The text comes first.** Every screen should make the text the most
   prominent thing. Statistics come at the end, never during typing.
2. **A session has a shape.** It begins with a greeting, contains a small,
   finite amount of text, and ends with a closing moment. Open-ended
   endless lessons are the trainer's mode, not the practice's.
3. **Atmosphere is a product feature.** A design is a whole: font, color,
   paper, caret, ink impression and sound. Few designs, each of high
   quality, rather than many knobs.
4. **One keystroke from the habit.** The morning ritual must be reachable
   in one or two actions from opening the app.
5. **Calm by default.** No alerts, badges or celebrations during typing.
   Errors are noticed quietly.
6. **Private and local.** No accounts, no tracking. Shared links carry the
   text itself or point to the public library.
7. **Simple enough for a child.** One product for everyone: if a child can
   find a song and type it without help, it is calm enough for adults too.
   Details a child does not understand (statistics) may be there, but
   nothing may get in their way. An advanced mode with more controls is
   possible later, but not planned.

## 2. Users and user stories

### Story 1: Paste a text and type it (the front door)

_Me, having just found a great text that I want to take in, or learn by
heart, by retyping it._

1. I open Copytype and paste the text, anywhere on the page.
2. I am immediately in the typing surface with that text, in the default
   design (Typewriter) or the one I chose. No dialog, no setup.
3. I type it passage by passage. When I am done, I see a short summary.
4. The text is saved to My texts automatically. If I do not want to keep
   it, I remove it later.

**Acceptance:** paste to typing in zero extra actions; the home screen says
so plainly; nothing to confirm or name before typing.

### Story 2: My morning practice (the ritual)

_Me, a competent adult typist, wanting a mindful start to the day._

1. In the morning I open the app from an icon on my desktop or dock. It
   starts like an app, not like a browser tab.
2. I am greeted by my practice: my profile, my design (say, Typewriter with
   its clicky sound on headphones), my chosen source.
3. With one action I start today's session: a random verse from the
   Dhammapada, a random Psalm, a passage from Luke, or a random paragraph
   from a book I uploaded.
4. I type it. Nothing distracts me: no statistics, no menus, just the text,
   the caret and the sound.
5. After a verse, the next verse follows. The session holds a fixed number
   of verses (say three or five, my choice).
6. After the last verse, the session ends with a closing screen: "This is
   how you did today": accuracy, speed, time spent, which keys were weak,
   how today compares with recent days. Calm, not a scoreboard.
7. From there I either begin another set, or I stop. Stopping is a valid,
   designed ending.

**Acceptance:** from cold start to typing the first verse in at most two
actions; a session has a visible length and progress; a session ends with a
summary; nothing about speed is shown while I type.

### Story 3: A poem for my mother (sharing)

_Me, sharing; my mother or a friend, receiving. The receiver is not a
typist and has never seen the app._

1. I find or paste a poem, for example Goethe's "Wandrers Nachtlied" or
   Schiller, and pick a design that suits it.
2. I copy the URL of the typing screen and send it. There is no share
   dialog: the URL is the link.
3. My mother opens it and sees the same poem in the same design. She can
   read it by skipping ahead stanza by stanza, or type it.

**Acceptance:** the link opens directly on the text in the chosen design,
with no setup; it works for my own pasted texts, not only for library
texts.

### Story 4: Christmas songs for my kids (family)

_My children, beginning typists, who know and love the songs._

Children are a user group for the whole product, not a separate mode. If
Copytype is a calm, simple typing experience, it works for them as it is.

1. Once, I star the Christmas songs folder in their profile.
2. A child opens the app, scrolls to Favorites and clicks Christmas songs,
   or finds them in the library under Songs.
3. They pick a song and type all of it, perhaps in the playful Music design
   with a musical sound on each key.
4. At the end they see the same summary as everyone: what they typed and
   how long it took. Numbers they do not understand yet are fine.
5. They go back and pick the next song.

**Acceptance:** no kids' mode needed; a child can find and start a song
without help after it was starred once; a whole song is one session; no
statistics while typing.

### Secondary: the trainer (kept)

The original keybr experience (guided lessons on weak keys, word lists,
typing test, layouts) stays as a "Training" area for people who want to
work on speed and accuracy. It shares statistics with the practice: every
verse typed also feeds the per-key statistics.

## 3. Core concepts

| Concept                 | Meaning                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Text**                | A work in the library or one of your own: a book, a collection of verses, a poem, a song. Has a language, author and source.                      |
| **Passage**             | The unit you type at once: a verse, a stanza, a paragraph. Texts are split into passages.                                                         |
| **Source**              | Where today's passages come from: one text ("the Dhammapada"), a collection ("Psalms", "Christmas songs"), or "my uploads". Random or sequential. |
| **Session**             | A finite set of passages typed in one sitting (for example 3 verses, or 1 whole poem). Begins with a greeting, ends with a summary.               |
| **Design**              | A coherent atmosphere: font, colors, paper, caret, ink impression and sound theme. Chosen per profile; a shared link can carry one.               |
| **Profile**             | A person on this device: name, avatar, design, favorites, statistics.                                                                             |
| **Practice / Training** | The two modes. Practice: sessions of texts. Training: keybr's adaptive drills.                                                                    |

The central new concept is the **session**. Today the app has lessons
(word-count chunks) and passages, but nothing with a beginning and an end.

## 4. Core views (target)

Five screens; everything else is a state of these. Every screen has a URL,
and copying it shares exactly what you see. See [wireframes.md](wireframes.md).

1. **Home.** An almost empty, calm page: the typing surface in the
   default design (Typewriter), with a greeting as the text to type:
   "Welcome to Copytype. Get started by pasting a text or selecting one
   from the library." Pasting anywhere replaces it with your text. The monk
   logo top left (home and menu), the profile avatar top right. Below the
   fold: **Favorites** (empty at first), **Suggestions** (recent pastes,
   books to continue, random starters), then the Library.
2. **Typing.** The text in the chosen design. Top: where you are in the
   text, in its own terms ("Luke › 4 › 16–18"). Bottom: the session as
   dots. Nothing else while typing; a quiet toolbar on demand. Reading is
   skipping ahead passage by passage.
3. **Session summary.** The same closing screen for everyone: "This is how
   you did today", passages, time, accuracy, speed, keys to watch.
   Actions: another set, done.
4. **Library root.** A few big folders (Scripture, Wisdom, Poetry, Songs,
   Stories, My texts) with small previews of what is inside.
5. **Library folder.** The same view at every depth: folders and texts as
   cards, a breadcrumb back. Any folder can be a favorite.

Later, not drawn yet: Designs, Profiles, Progress (long-term statistics),
and Training (the keybr trainer, typing test and layouts, as a secondary
area).

## 5. Name and branding

Working name: **Copytype**. It is both the activity and the name, it covers
pasting your own text as well as the library, and it says text, not speed.
The logo is a monk typing at a desk: it carries the contemplative story
(monks copying texts) without saying it, and it works for children too.
Abschrift (German for a copy) is a possible German subtitle or easter egg.

Domains (checked by whois on 2026-12-20): **copytype.de is free**, as are
copytype.org, copytype.io, copytype.net and copy-type.com; copytype.app
shows no registration either. **copytype.com is taken** (registered since
1997). Recommendation: register copytype.de and copytype.org (and .app or
.io if wanted) before announcing the name.

Still to check before committing: trademarks, and
distance from existing typing products (avoid anything close to
"Monkeytype", the well-known speed-typing site).

Earlier candidates, for the record:

- **Scriptorium**: the room where monks copied texts. Strong image, fits
  the Gothic design; a bit long.
- **Copyist**: what you are doing; plain, a little dry.
- **Verse a Day** or **Daily Verse**: says the habit; too narrow for novels
  and songs.
- **Stillschrift** / **Quiet Keys** / **Slow Type**: calm, but generic.
- **Lectio**: from _lectio divina_, slow meditative reading; short,
  distinctive, religiously tinted.

Branding work also covers the app icon, the installable web app name, the
landing copy (README and Help), and the first-visit experience.

## 6. Gap analysis

What exists today (December 2026) against the target.

| Area                      | Target                                             | Today                                                                                                                                                              | Gap                                                                                               |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Library                   | Scripture, wisdom, poetry, songs, fiction          | 73 texts: 4 Gospels and Psalms (en, de), Dhammapada and other wisdom, 25 poems (Goethe...), 6 Christmas songs, classics and fiction; translations linked by `work` | Small: Schiller is missing; curation by mood or theme (no "wisdom" home row yet)                  |
| Own texts                 | Paste is the front door, always saved              | Every paste is saved to My texts (Custom shelf) with an automatic title, deduplicated by content; `.md`/`.txt` and link import, IndexedDB per profile              | Done                                                                                              |
| Favorites and suggestions | One click from home into typing                    | Home shows Suggestions (recent pastes, book to continue, random starters) and an empty Favorites section                                                           | Partial: starring and favorites missing                                                           |
| Random passage            | One action                                         | `random-*` commands, `Ctrl+J r v`                                                                                                                                  | Exists, but only as a command; to be offered as favorites and suggestions                         |
| **Library as folders**    | Folder tree, one view at every depth               | Library root with highlights and collections                                                                                                                       | Partial: needs the simpler folder view                                                            |
| Position in the text      | "Luke › 4 › 16–18" while typing                    | Chapter jump in the title area                                                                                                                                     | Partial                                                                                           |
| Passage splitting         | Verse, stanza, paragraph                           | Verses, stanzas, paragraphs within a 10×80 box                                                                                                                     | Done                                                                                              |
| **Session**               | Finite set with start and end                      | Lessons by word count (5–50); passages follow one after another without an end                                                                                     | **Missing**: session length, progress indicator, end                                              |
| **Session summary**       | Calm closing screen                                | Per-lesson results and the profile statistics page; daily goal alerts                                                                                              | **Missing** as a closing moment; statistics exist and can be reused                               |
| **Home / greeting**       | Begin today's practice                             | `#/` is Home: a typeable greeting, monk logo, avatar, Favorites, Suggestions, Library below the fold; the old practice page is `#/practice`                        | Done (placeholder logo)                                                                           |
| Designs                   | Few, polished, with sound                          | 8 designs with light/dark pairs (Typewriter, Modern Classic, Gothic, Handwriting, Music, Code, Terminal, Light), each with font, paper, impression and sound       | Mostly done; review which ones belong in the product                                              |
| Sound                     | Clicky on headphones                               | Default, mechanical, typewriter and music sound themes                                                                                                             | Done                                                                                              |
| Calm typing               | No stats while typing                              | Indicators bar shows speed and accuracy in the normal view; event alerts                                                                                           | Partial: a practice mode should hide them                                                         |
| **Installable app**       | Desktop icon, opens like an app                    | No web app manifest or service worker                                                                                                                              | **Missing**: manifest, icons, offline cache                                                       |
| Profiles                  | Per person, own design and favorites               | Local profiles with avatars, separate storage and theme                                                                                                            | Partial: favorites per profile missing                                                            |
| Kids                      | Same product, simple enough for children           | Songs and the Music design exist                                                                                                                                   | Covered by the stories above; check each screen with a child                                      |
| **Sharing**               | The URL is the share link, for any text and design | Shareable passage URLs for library texts                                                                                                                           | Partial: own texts are not in the URL (they live only in IndexedDB), the design is not in the URL |
| Trainer                   | Kept, secondary                                    | Guided, words, typing test and layouts are first-class in navigation                                                                                               | Needs regrouping under Training                                                                   |
| Commands                  | Keyboard-first                                     | Ctrl+P command line, Ctrl+J leader menu                                                                                                                            | Done                                                                                              |
| Name and branding         | Own name, icon, copy                               | Repository renamed to `copytype`, README rewritten (2026-12-20); app titles still say keybr                                                                        | Partial: in-app name, icon, Help                                                                  |
| Testing                   | Journeys verified visually                         | Unit tests and jsdom; no browser journeys                                                                                                                          | Missing: gallery of journeys (planned separately)                                                 |

### Summary

The ingredients are mostly there: the library, own texts, passages, designs,
sound, profiles and commands. What is missing is the **shape around them**:
a home that begins the ritual, a session with an end, a closing summary, a
simple folder library, favorites, an installable app, and links that carry
any text.

## 7. Suggested order

1. Agree on this brief and the [wireframes](wireframes.md).
2. **Home**: typeable greeting, paste as the front door, favorites and
   suggestions below the fold (Story 1).
3. **Session + summary**: the core loop of Story 2. Biggest impact on how
   the product feels.
4. **Library as folders**, with favorites on any folder (Stories 2 and 4).
5. **Typing position line** (where you are in the text) and calm typing
   without live statistics.
6. **Installable app** (manifest, icons, offline): small, and essential for
   the morning habit.
7. **Sharing by URL** for own texts and with the design (Story 3).
8. **Name, icon, Help**: once the shape is settled, finish the rebrand.
9. The **journey gallery** runs alongside from step 2, so each step can be
   seen and reviewed.

## 8. Open questions

- Paste: does a pasted text keep the scratch pad behavior (gone on close
  unless saved), or is every paste kept in a recent list?
- Session length: number of passages, minutes, or characters? Fixed per
  profile, or chosen at the start?
- Does a whole poem or song count as one passage-sized session, regardless
  of length?
- Random versus sequential: should the morning practice continue a book in
  order (lectio continua) as well as offer random verses?
- Summary content: how much statistics is calm? Is a streak or calendar
  motivating or pressuring?
- Sharing own texts without a backend: encode the text in the URL (limits
  length to a few kilobytes), or a gist-style link via import?
- Which designs are in the product, and which stay experimental?
- Is the trainer still visible in navigation, or only reachable from
  Settings or Help?
- Languages of the UI: English and German today; is that the target?
