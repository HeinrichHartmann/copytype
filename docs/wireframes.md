# Copytype wireframes

Rough screens for the basic flows of the [product brief](product-brief.md).
They show structure only: what is on each screen and how screens connect.
No colors, fonts or final wording. `▬▬▬` is text, `[ ]` is a button or link,
`|` is the caret.

Version 2. Changes from version 1:

- Pasted texts are always saved; you remove them later if you want.
- No share dialog and no special receiver view: the URL of the typing
  screen is the share link.
- No special kids' views: kids use favorites and the library like
  everyone, and see the same summary.
- Monk logo top left, profile avatar top right.
- Below the fold: Favorites (empty at first), then Suggestions, then the
  Library.
- Typing shows where you are in the text (book, chapter, verse) at the top
  and the session progress as dots at the bottom.
- The library is a folder tree you browse step by step, not a page of
  highlights.

## Principles for these screens

1. **Five screens are enough:** Home, Typing, Summary, Library folder, and
   the Library root. Everything else is a state of these.
2. **Every screen has a URL.** Copying the URL shares exactly what you see.
   A Typing URL opens that text at that passage for anyone.
3. **Two kinds of position, kept apart:** *where you are in the text* (top,
   for example "Luke 4:16") and *how far you are in this session* (bottom,
   dots). Nothing else while typing.
4. **Fast paths before browsing:** favorites and suggestions get you to a
   text in one click; the folder tree is for the occasional search.

## Flows at a glance

```
Paste a text (Story 1)
  Home ──paste──▶ Typing ──last passage──▶ Summary ──▶ Home
                  (the text is saved to My texts right away)

Morning practice (Story 2)
  Home ──scroll──▶ Favorites: "Dhammapada, 3 random verses"
                     └──▶ Typing ──3rd verse──▶ Summary ──[Another set]──▶ Typing
                                                       └──[Done]──▶ Home

Share a poem (Story 3)
  Typing ──copy URL (or [Copy link])──▶ message to mother
  Mother opens URL ──▶ Typing, same poem, same design
                       (reading = skipping ahead passage by passage)

Christmas songs (Story 4)
  Home ──scroll──▶ Favorites: "Christmas songs"  (set up once by a parent)
                     └──▶ Library: Songs / Christmas ──pick──▶ Typing ──▶ Summary
```

---

## 1. Home

What you see on opening. Almost empty. The greeting is the text to type,
so the first thing you do is already copy-typing. Pasting anywhere replaces
it with your text.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]                                                (☺)  │
│                                                            │
│                                                            │
│                                                            │
│       |Welcome to Copytype. Get started by pasting a       │
│        text or selecting one from the library.             │
│                                                            │
│                                                            │
│                                                            │
│                                                            │
│                          ⌄                                 │
└────────────────────────────────────────────────────────────┘
```

- [monk] logo top left: home and the menu (Library, Design, Help).
- (☺) profile avatar top right: switch person, profile, progress.
- ⌄ hints that there is more below. Nothing else on the first screen.

## 2. Home, below the fold

Scrolling down shows the fast paths, then the library.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]                                                (☺)  │
│                                                            │
│  Favorites                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │ Dhammapada   │ │ Psalms       │ │ Christmas    │        │
│  │ 3 random     │ │ continue     │ │ songs        │        │
│  │ verses       │ │ at 23        │ │ (folder)     │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                            │
│  Suggestions                                               │
│  ▬▬▬▬▬▬▬▬▬▬▬ (pasted yesterday)                        [☆] │
│  Luke · continue at 4:16                               [☆] │
│  A random poem by Goethe                               [☆] │
│                                                            │
│  Library                                                   │
│  (the library root, screen 5)                              │
└────────────────────────────────────────────────────────────┘
```

- **Favorites** start empty, with a one-line hint: "Star a text, a folder
  or a random source to keep it here." A favorite can be a text, a folder
  (Christmas songs) or a source with a rule (3 random verses).
- **Suggestions** are generated: recent pastes, books to continue, a few
  random starters. ☆ turns a suggestion into a favorite.
- On first visit, with no history, Suggestions show starters only.

## 3. Typing

The same surface for pasted texts, verses, poems and songs.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]                                                (☺)  │
│   Dhammapada › 1 The Twin-Verses › 2                       │
│                                                            │
│                                                            │
│       If a man speaks or acts with an evil thought,        │
│       pain follows him, as the wheel follows the foot |    │
│       of the ox that draws the carriage.                   │
│                                                            │
│                                                            │
│                                                            │
│                                                            │
│                         ● ● ○                              │
└────────────────────────────────────────────────────────────┘
```

**Top: where you are in the text.** A breadcrumb of the text's own
structure, in its own terms:

| Text | Top line |
| --- | --- |
| Gospel | Luke › 4 › 16–18 |
| Psalms | Psalms › 23 |
| Dhammapada | Dhammapada › 1 The Twin-Verses › 2 |
| Novel | Alice in Wonderland › II The Pool of Tears › ¶ 14 |
| Poem | Goethe › Erlkönig › stanza 3 of 8 |
| Pasted text | My texts › "Untitled, 20 Dec" › ¶ 2 of 5 |

Each part is a link: the book name opens its folder in the library, the
chapter opens a chapter list.

**Bottom: how far you are in this session.** Dots, one per passage in the
session: ● done, ○ to come. A whole poem or song counts as its own session,
with one dot per stanza.

**Everything else is hidden while typing.** On mouse move, or with Ctrl+P
and Ctrl+J, a quiet toolbar appears: previous / next passage, ☆ favorite,
[Copy link], design. It fades when typing resumes.

**Reading** is skipping: next passage (Ctrl+→) moves on without typing.
That is how someone who only wants to read a shared poem reads it.

## 4. Session summary

The same summary for everyone, adults and kids, after the last passage.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]                                                (☺)  │
│                                                            │
│   This is how you did today                                │
│                                                            │
│   3 verses · 4 min                                         │
│                                                            │
│   Accuracy   97 %        ▁▂▃▅▆  (last 7 days)              │
│   Speed      52 wpm      ▃▃▄▄▅                             │
│   Keys to watch   ö  q  ,                                  │
│                                                            │
│   You typed                                                │
│   Dhammapada 1:1–3   ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬               │
│                                                            │
│              [Another set]        [Done]                   │
└────────────────────────────────────────────────────────────┘
```

- Done returns to Home. Another set continues with the same source.
- After a whole song: "You typed all of Stille Nacht · 3 verses · 9 min".

## 5. Library root

Step one of two: a few big folders. Each folder shows what is inside as
small previews, but the previews are not clickable; the whole folder is.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]   Library                                      (☺)  │
│                                          Language: [EN|DE] │
│  ┌───────────────────┐ ┌───────────────────┐               │
│  │ Scripture      17 │ │ Wisdom          4 │               │
│  │ ┌──┐┌──┐┌──┐┌──┐  │ │ ┌──┐┌──┐┌──┐      │               │
│  │ │Lk││Jn││Ps││..│  │ │ │Dh││..││..│      │               │
│  │ └──┘└──┘└──┘└──┘  │ │ └──┘└──┘└──┘      │               │
│  └───────────────────┘ └───────────────────┘               │
│  ┌───────────────────┐ ┌───────────────────┐               │
│  │ Poetry         25 │ │ Songs           6 │               │
│  │ ┌──┐┌──┐┌──┐      │ │ ┌──┐              │               │
│  │ │Gö││Sc││..│      │ │ │Xm│              │               │
│  │ └──┘└──┘└──┘      │ │ └──┘              │               │
│  └───────────────────┘ └───────────────────┘               │
│  ┌───────────────────┐ ┌───────────────────┐               │
│  │ Stories        22 │ │ My texts        3 │               │
│  └───────────────────┘ └───────────────────┘               │
└────────────────────────────────────────────────────────────┘
```

- The language switch filters the whole library (German shows Goethe and
  the Christmas songs).
- My texts is one folder among the others, with [Paste] and [Import] inside.

## 6. Library folder

Step two, and every level below: a folder holds subfolders and texts. Works
the same at any depth, like a file explorer, with a breadcrumb to go back.

```
┌────────────────────────────────────────────────────────────┐
│ [monk]   Library › Songs › Christmas                  (☺)  │
│                                                  [☆ folder]│
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │  [cover]   │  │  [cover]   │  │  [cover]   │            │
│  │ Stille     │  │ O du       │  │ Leise      │            │
│  │ Nacht      │  │ fröhliche  │  │ rieselt    │            │
│  └────────────┘  └────────────┘  └────────────┘            │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │  [cover]   │  │  [cover]   │  │  [cover]   │            │
│  │ Morgen,    │  │ Es ist ein │  │ ▬▬▬▬▬▬     │            │
│  │ Kinder     │  │ Ros        │  │            │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└────────────────────────────────────────────────────────────┘
```

A larger folder, with subfolders first and then texts as a list:

```
┌────────────────────────────────────────────────────────────┐
│ [monk]   Library › Poetry › Goethe                    (☺)  │
│                                                  [☆ folder]│
│   ▸ Balladen (6)                                           │
│   ▸ Lieder (9)                                             │
│     Erlkönig                       8 stanzas        [☆]    │
│     Wandrers Nachtlied             1 stanza         [☆]    │
│     Heidenröslein                  3 stanzas        [☆]    │
│     ▬▬▬▬▬▬▬▬▬▬▬▬▬▬                 ▬▬▬▬▬▬▬▬         [☆]    │
│                                                            │
│   [Random poem from this folder]                           │
└────────────────────────────────────────────────────────────┘
```

- Small folders (songs) show covers; large ones (a poet, the Psalms) show a
  list. Same screen, two densities.
- Clicking a text opens Typing at its start or where you left off.
- Every folder can be a favorite, and offers "random from this folder".

---

## Not drawn yet

Design picker, Profiles, Progress (long-term statistics), Training (the
keybr trainer). They follow once these flows feel right.

## Questions these raise

1. Favorites with a rule ("3 random verses"): set when starring, or always
   the profile's default session length?
2. Typing top line: always visible, or does it fade while typing like the
   toolbar?
3. Pasted texts: saved untitled with the date, or named from their first
   line?
4. Library root: should the language switch live here, or in the profile
   (a German-speaking child never wants English texts)?
