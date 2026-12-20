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
- A way to **share a text** with someone in a form that looks good.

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

## 2. Users and user stories

### Story 1: Paste a text and type it (the front door)

*Me, having just found a great text that I want to take in, or learn by
heart, by retyping it.*

1. I open Copytype and paste the text, anywhere on the page.
2. I am immediately in the typing surface with that text, in the default
   design (Typewriter) or the one I chose. No dialog, no setup.
3. I type it passage by passage. When I am done, I see a short summary.
4. If I want to keep it, I save it to My texts (and can favorite it); else
   it is gone when I close the tab.

**Acceptance:** paste to typing in zero extra actions; the home screen says
so plainly ("Paste any text to copy-type it"); the design can be changed
right there.

### Story 2: My morning practice (the ritual)

*Me, a competent adult typist, wanting a mindful start to the day.*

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

*Me, sharing; my mother or a friend, receiving. The receiver is not a
typist and has never seen the app.*

1. I find or paste a poem, for example Goethe's "Wandrers Nachtlied" or
   Schiller.
2. I pick a design that suits it (Handwriting, Gothic, Modern Classic).
3. I copy a link and send it.
4. My mother opens the link. She sees the poem in that design, ready to be
   **read** one stanza at a time, with an invitation (not a requirement) to
   **type** it.
5. If she types it, she copies the whole poem; only at the end does she see
   a short, friendly summary.

**Acceptance:** the link opens directly on the text in the chosen design,
with no setup, profile or language choice; reading works without a keyboard
(including on a phone); typing is one click away; it works for my own
pasted texts, not only for library texts.

### Story 4: Christmas songs for my kids (family)

*My children, beginning typists, who know and love the songs.*

1. I open the app on the kids' profile. The songs/christmas library is
   their home screen: a grid of songs with titles and pictures.
2. A child clicks the song they want.
3. They type the lyrics, the whole song, with the playful Music design: a
   childlike font, colorful, and a musical sound on each key.
4. Only when the song is completely typed do they see a result, presented
   as a celebration (stars, "you typed the whole song!"), not as numbers.
5. They go back to the song grid and pick the next one.

**Acceptance:** a profile can have a curated shelf as its home; a song is
one unit to be completed (no splitting into word-count lessons); no
statistics before the end; the end is joyful and simple.

### Secondary: the trainer (kept)

The original keybr experience (guided lessons on weak keys, word lists,
typing test, layouts) stays as a "Training" area for people who want to
work on speed and accuracy. It shares statistics with the practice: every
verse typed also feeds the per-key statistics.

## 3. Core concepts

| Concept | Meaning |
| --- | --- |
| **Text** | A work in the library or one of your own: a book, a collection of verses, a poem, a song. Has a language, author and source. |
| **Passage** | The unit you type at once: a verse, a stanza, a paragraph. Texts are split into passages. |
| **Source** | Where today's passages come from: one text ("the Dhammapada"), a collection ("Psalms", "Christmas songs"), or "my uploads". Random or sequential. |
| **Session** | A finite set of passages typed in one sitting (for example 3 verses, or 1 whole poem). Begins with a greeting, ends with a summary. |
| **Design** | A coherent atmosphere: font, colors, paper, caret, ink impression and sound theme. Chosen per profile; a shared link can carry one. |
| **Profile** | A person on this device: name, avatar, design, home view, preferred source, statistics. |
| **Practice / Training** | The two modes. Practice: sessions of texts. Training: keybr's adaptive drills. |

The central new concept is the **session**. Today the app has lessons
(word-count chunks) and passages, but nothing with a beginning and an end.

## 4. Core views (target)

1. **Home.** An almost empty, calm page: the typing surface in the
   default design (Typewriter), with a greeting as the text to type:
   "Welcome to Copytype. Get started by pasting a text or selecting one
   from the library." The greeting is typeable, so the first thing you do
   is already copy-typing. Pasting anywhere replaces it with your text.
   Chrome is minimal: the monk logo top right, the profile avatar top left,
   and a quiet link to the library. Nothing else is visible.
   - *Scrolling down* (or one key) reveals what to choose from:
     **favorites** first (one click into typing, for example "random
     Dhammapada verse" or "random Psalm"), then random starters, then the
     library collections and My texts. A favorite can be a text, a
     collection or a random source.
   - *Kids and other languages:* the Christmas songs live in the library
     (Songs), so a child picks a song from there or from the profile's
     favorites; a kids' profile can make the song shelf its home. The
     language switch must be reachable from home, because the songs and
     Goethe are German.
2. **Session (typing surface).** The text in the chosen design, session
   progress (verse 2 of 3) as a quiet indicator, nothing else by default.
   Toolbar and commands on demand (Ctrl+P, Ctrl+J), as today.
3. **Session summary.** The closing screen: today's accuracy, speed, time,
   weak keys, trend against recent sessions, the passages you typed (with
   references). Actions: another set, done.
4. **Library.** Browse texts by collection (Scripture, Wisdom, Poetry,
   Songs, Fiction, My texts), pick a text or set it as the source.
   Includes the Custom shelf for your own texts and import.
5. **Shared text view.** What a link receiver sees: the text, read mode
   (one stanza at a time, arrows or swipe), an invitation to type, and a
   minimal frame with no navigation clutter.
6. **Designs.** Choose and preview a design with the real typing surface,
   including its sound.
7. **Progress.** Long-term statistics: sessions per day (a calm calendar),
   speed and accuracy over time, per-key heat map. Mostly the existing
   profile statistics, reframed.
8. **Profiles.** Who is practicing; per profile: avatar, design, home view
   and source.
9. **Training.** The keybr trainer, typing test and layouts, grouped as one
   secondary area.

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
- **Lectio**: from *lectio divina*, slow meditative reading; short,
  distinctive, religiously tinted.

Branding work also covers the app icon, the installable web app name, the
landing copy (README and Help), and the first-visit experience.

## 6. Gap analysis

What exists today (December 2026) against the target.

| Area | Target | Today | Gap |
| --- | --- | --- | --- |
| Library | Scripture, wisdom, poetry, songs, fiction | 73 texts: 4 Gospels and Psalms (en, de), Dhammapada and other wisdom, 25 poems (Goethe...), 6 Christmas songs, classics and fiction; translations linked by `work` | Small: Schiller is missing; curation by mood or theme (no "wisdom" home row yet) |
| Own texts | Paste is the front door; upload, link | Scratch pad on paste, Custom shelf, `.md`/`.txt` and link import, IndexedDB per profile | Done |
| Favorites | One click from home into typing | None | **Missing** |
| Random passage | One action | `random-*` commands, `Ctrl+J r v` | Exists, but only as a command; not offered on a home screen |
| Passage splitting | Verse, stanza, paragraph | Verses, stanzas, paragraphs within a 10×80 box | Done |
| **Session** | Finite set with start and end | Lessons by word count (5–50); passages follow one after another without an end | **Missing**: session length, progress indicator, end |
| **Session summary** | Calm closing screen | Per-lesson results and the profile statistics page; daily goal alerts | **Missing** as a closing moment; statistics exist and can be reused |
| **Home / greeting** | Begin today's practice | App opens on the practice page in the last state | **Missing** |
| Designs | Few, polished, with sound | 8 designs with light/dark pairs (Typewriter, Modern Classic, Gothic, Handwriting, Music, Code, Terminal, Light), each with font, paper, impression and sound | Mostly done; review which ones belong in the product |
| Sound | Clicky on headphones | Default, mechanical, typewriter and music sound themes | Done |
| Calm typing | No stats while typing | Indicators bar shows speed and accuracy in the normal view; event alerts | Partial: a practice mode should hide them |
| **Installable app** | Desktop icon, opens like an app | No web app manifest or service worker | **Missing**: manifest, icons, offline cache |
| Profiles | Per person, own home and design | Local profiles with avatars, separate storage and theme | Partial: no per-profile home view or default source |
| Kids' mode | Shelf home, whole song, celebration at end | Songs exist; Music design exists | **Missing**: whole-text unit, shelf home, celebration ending |
| **Sharing** | Link opens text in a design, readable, typeable | Shareable passage URLs for library texts | Partial: no sharing of own texts (they live only in IndexedDB), no design in the link, no read-only mode, no phone reading |
| Trainer | Kept, secondary | Guided, words, typing test and layouts are first-class in navigation | Needs regrouping under Training |
| Commands | Keyboard-first | Ctrl+P command line, Ctrl+J leader menu | Done |
| Name and branding | Own name, icon, copy | Still "keybr" in titles; README is upstream's | **Missing** |
| README / docs | Describe the product | Upstream README; fork notes in `docs/fork.md` | **Missing** |
| Testing | Journeys verified visually | Unit tests and jsdom; no browser journeys | Missing: gallery of journeys (planned separately) |

### Summary

The ingredients are mostly there: the library, own texts, passages, designs,
sound, profiles and commands. What is missing is the **shape around them**:
a home that begins the ritual, a session with an end, a closing summary, an
installable app, sharing that works for anyone, and a name that says what it
is.

## 7. Suggested order

1. Agree on this brief: premise, stories, concepts, name direction.
2. **Home with paste first, design picker and favorites** (Story 1).
3. **Session + summary**: the core loop of Story 2. Biggest impact on how
   the product feels.
4. **Installable app** (manifest, icons, offline): small, and essential for
   the morning habit.
5. **Navigation regrouping**: Practice first, Training second; calm mode
   without live statistics.
6. **Sharing** of own texts with a design and read mode (Story 3).
7. **Kids' profile home** and whole-text sessions with a celebration
   (Story 4).
8. **Name, icon, README, Help**: once the shape is settled, rebrand.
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
