# Copytype wireframes

Rough screens for the basic flows of the [product brief](product-brief.md).
They show structure only: what is on each screen and how screens connect.
No colors, fonts or final wording. `▬▬▬` is text, `[ ]` is a button or link,
`|` is the caret.

## Flows at a glance

```
Paste a text (Story 1)
  Home ──paste──▶ Typing ──last passage──▶ Summary ──▶ Home
                    │
                    └──[Save]──▶ My texts

Morning practice (Story 2)
  Home ──favorite "Dhammapada, 3 verses"──▶ Typing ──3rd verse──▶ Summary
                                                                   │
                                     [Another set] ◀───────────────┤
                                     [Done] ──▶ Home ◀─────────────┘

Poem for my mother (Story 3)
  Typing ──[Share]──▶ Share dialog ──link──▶ Shared poem (receiver)
                                               ├─[Read]──▶ stanza by stanza
                                               └─[Type it]──▶ Typing ──▶ Summary

Christmas songs (Story 4)
  Kids' home (song shelf) ──pick song──▶ Typing (whole song) ──▶ Celebration
        ▲                                                           │
        └───────────────────────────────────────────────────────────┘
```

---

## 1. Home

What you see on opening. Almost empty. The greeting is the text to type,
so the first thing you do is already copy-typing. Pasting anywhere replaces
it with your text.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)                                                  [monk] │
│                                                            │
│                                                            │
│                                                            │
│       |Welcome to Copytype. Get started by pasting a       │
│        text or selecting one from the library.             │
│                                                            │
│                                                            │
│                                                            │
│                                                            │
│                 Library ↓     Design: Typewriter ▾         │
└────────────────────────────────────────────────────────────┘
```

- (☺) profile avatar, top left. [monk] logo, top right; it also opens Help.
- Typing the greeting works like any text and ends in a tiny summary.
- "Library ↓" scrolls down to screen 2. The design menu changes the look
  right here, live.

## 2. Home, scrolled down

Below the greeting: what to type next. Favorites first, one click each.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)                                                  [monk] │
│                                                            │
│  Favorites                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │ ☆ Dhammapada │ │ ☆ Psalms     │ │ ☆ Luke       │        │
│  │ random verse │ │ random psalm │ │ continue 4:16│        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                            │
│  Something random                                          │
│  [A Bible verse]  [A wisdom verse]  [A poem]               │
│                                                            │
│  My texts                                                  │
│  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬ (pasted 2 days ago)              [☆]       │
│  ▬▬▬▬▬▬▬▬▬▬                                      [☆]       │
│                                                            │
│  Library                                                   │
│  Scripture · Wisdom · Poetry · Songs · Fiction · Classics  │
│                                         Language: [EN|DE]  │
└────────────────────────────────────────────────────────────┘
```

- A favorite is a text, a collection or a random source. ☆ adds one.
- Favorites show what they do: "random verse", "continue at 4:16".

## 3. Typing

The same surface for pasted texts, verses, poems and songs. Only the text,
and a quiet sign of where you are in the session.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)                                                  [monk] │
│                                                            │
│   The Dhammapada · Chapter 1                               │
│                                                            │
│                                                            │
│       All that we are is the result of what we have        │
│       thought: it is founded on our thoughts, it is |      │
│       made up of our thoughts.                             │
│                                                            │
│                                                            │
│                                                            │
│                                                            │
│                         ● ● ○                              │
└────────────────────────────────────────────────────────────┘
```

- ● ● ○ = verse 2 of 3. No speed, no accuracy while typing.
- Toolbar (share, save, skip, design) appears only on mouse move or Ctrl+P
  and Ctrl+J; it fades when typing resumes.
- A pasted text that is not saved yet shows [Save] in that toolbar.

## 4. Session summary

The ending. Calm, short, and two ways out.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)                                                  [monk] │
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
│   Dhammapada 1:1  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                          │
│   Dhammapada 1:2  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                          │
│   Dhammapada 1:3  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬                          │
│                                                            │
│              [Another set]        [Done]                   │
└────────────────────────────────────────────────────────────┘
```

- Done returns to Home. Another set starts the next verses from the same
  source.
- Open: is a streak ("5 days in a row") encouraging or pressure?

## 5. Library

All texts, grouped. Reached from Home ("Library ↓") or the monk menu.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)  Library                                         [monk] │
│                                          Language: [EN|DE]  │
│                                                            │
│   Scripture                                                │
│     Gospels · Matthew  Mark  Luke  John                    │
│     Psalms                                                 │
│   Wisdom                                                   │
│     Dhammapada · ▬▬▬▬▬▬ · ▬▬▬▬▬▬                           │
│   Poetry                                                   │
│     Goethe (12) · ▬▬▬▬▬▬ (8)                               │
│   Songs                                                    │
│     Christmas (6)                                          │
│   Fiction · Classics                                       │
│   My texts                     [Paste] [Import file/link]  │
│                                                            │
│   Each text:  [Start]  [Random passage]  [☆ Favorite]      │
└────────────────────────────────────────────────────────────┘
```

## 6. Shared poem (what the receiver sees)

Opened from a link. No setup, no navigation clutter; works on a phone.

```
┌────────────────────────────────────────────────────────────┐
│                                                    Copytype │
│                                                            │
│   Wandrers Nachtlied                                       │
│   Johann Wolfgang von Goethe                               │
│                                                            │
│       Über allen Gipfeln                                   │
│       Ist Ruh,                                             │
│       In allen Wipfeln                                     │
│       Spürest du                                           │
│       Kaum einen Hauch; ...                                │
│                                                            │
│   Sent to you by Heinrich                                  │
│                                                            │
│            [Read it slowly]      [Type it]                 │
└────────────────────────────────────────────────────────────┘
```

- Read it slowly: one stanza at a time, arrows or swipe.
- Type it: the Typing screen with this poem; summary only at the end.
- The link carries the design chosen by the sender.

## 7. Kids' home: song shelf

The home of a kids' profile. Big cards, one click to start.

```
┌────────────────────────────────────────────────────────────┐
│ (☺)                                                  [monk] │
│                                                            │
│   Which song do you want to type?                          │
│                                                            │
│   ┌────────────┐  ┌────────────┐  ┌────────────┐           │
│   │   [pic]    │  │   [pic]    │  │   [pic]    │           │
│   │ Stille     │  │ O du       │  │ Leise      │           │
│   │ Nacht   ★  │  │ fröhliche  │  │ rieselt    │           │
│   └────────────┘  └────────────┘  └────────────┘           │
│   ┌────────────┐  ┌────────────┐  ┌────────────┐           │
│   │   [pic]    │  │   [pic]    │  │   [pic]    │           │
│   │ Morgen,    │  │ Es ist ein │  │ ▬▬▬▬▬▬     │           │
│   │ Kinder     │  │ Ros        │  │            │           │
│   └────────────┘  └────────────┘  └────────────┘           │
└────────────────────────────────────────────────────────────┘
```

- ★ = already typed once.
- The song is typed on screen 3 as a whole; no session dots, no stats.

## 8. Song finished

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│                     ★   ★   ★                              │
│                                                            │
│          You typed all of "Stille Nacht"!                  │
│                                                            │
│                 3 verses · 9 minutes                       │
│                                                            │
│              [Another song]      [Type it again]           │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Not drawn yet

Design picker, Profiles, Progress (long-term statistics), Training (the
keybr trainer), Share dialog. They follow once these flows feel right.

## Questions these raise

1. Home: is the design menu on the empty screen too much, or exactly the
   "choose your theme" moment?
2. Typing: session dots only, or also the verse reference?
3. Summary: are speed and accuracy calm enough, or should the default be
   just "3 verses · 4 min" with details on demand?
4. Is the Library a separate screen, or only the lower part of Home?
5. Kids: does the kids' profile ever see Home, or only the song shelf?
