# Copytype navigation and settings

Design proposal for the writing desk, 23 December 2026. See the
[product brief](product-brief.md) and [practice wireframes](wireframes.md).
This describes the target experience, not the current implementation.

Choosing a text and typing it are the primary activities. Keep **Home** and
**Library** visible. Put other destinations in the Copytype menu, personal
choices in the profile menu and actions on the current text beside its
imprint. Remove the permanent practice toolbar and settings footer.

## Header

```text
Copytype ▾                  Home    Library                 🐻 Heinrich ▾
```

The wordmark opens the application menu. Home remains a direct link.
The active avatar and name open the profile menu, even with one profile.
Help, Preferences and Statistics are not top-level destinations.

### Copytype menu

```text
Home
Library
My texts
─────────────────────
Training            ›
─────────────────────
Keyboard shortcuts
Help
About Copytype
```

**My texts** jumps to the personal shelf in the Library. **Training** opens
Guided lessons, Common words, Typing test and Keyboard layouts. Keep trainer
options with the activity that uses them: target speed, generated lesson
length, word lists, source code and number exercises are not reading
preferences. Keep source, license and modification notices reachable from
About Copytype.

### Profile menu

```text
🐻 Heinrich                     ✓
🐱 Anna
🦊 Sophie
+  Add profile
────────────────────────────────
Theme                   Linen  ›
Language              English  ›
────────────────────────────────
Appearance
Preferences
Statistics
────────────────────────────────
Manage profiles
```

- Select a person directly to switch profiles. Mark the active person.
  Keep each person's settings, texts, favorites, progress and bookmarks
  separate in this browser.
- **Add profile** opens a name and picture editor. **Manage profiles** opens
  the full card for adding, renaming, changing pictures and deleting. Explain
  that profiles are local, not password-protected accounts. Confirm deletion.
- **Theme** and **Language** show their current values and expand inside the
  menu. Apply a selection without a trip to a settings page. The theme
  selector here and the one in Appearance edit the same profile setting.
- Language selects the interface, typing language, library and default
  keyboard layout together. Preserve reading positions by language. Allow
  an independent keyboard layout override in advanced preferences.

## Personal settings cards

### Appearance: how the desk looks and sounds

| Control | Scope |
| --- | --- |
| Theme | Desk material, writing surface, colors and contrast. Linen, Walnut, Midnight and Graphite. |
| Writing style | Typing font, ink, cursor and keystroke sound. Start with Typewriter. Classic and Handwriting are future possibilities. |
| Text size | Automatic, S, M, L, XL. |
| Sound | Keyboard sounds, volume and end-of-passage bell. |

Show a live writing preview. Keep theme and writing style independent:
changing the desk should not change how a person types. Leave font weights,
whitespace marks, cursor details, impression strength, outlines, individual
colors and custom sound schemes to the style. Defer a custom style editor.

### Preferences: how practice works

Keep the everyday choices on one card. The values below illustrate the
controls, not final defaults.

```text
SESSION
Passages per session             3   5   10   Continuous
Continue automatically                              On

TYPING
Skip punctuation                                    On
Accept lowercase for capitals                       On
Stop on mistakes                                   Off

READING
Focus on the current word                          Off
Show on-screen keyboard                            Off

Advanced                                             ›
```

A session counts natural passages such as verses, stanzas or paragraphs.
It does not change the length of a passage or split a poem to meet a word
count. Design the stopping point and continuation together with the closing
card. Punctuation and capitalization change what must be typed, not the
printed text. Save these choices per profile rather than resetting each tab.

Keep keyboard layout and emulation, forgiveness of corrected mistakes,
space to skip words, restart on error, additional capitalization modes,
speed units and motion controls under **Advanced**.

### Statistics: a record of practice

Lead with today's passages, time and accuracy, then activity over the last
week and lifetime totals such as texts completed. Make daily goals optional.
Keep live metrics off the writing card by default.

Link to **Detailed typing statistics** for speed and accuracy trends,
per-key analysis, histograms and streaks. Retain data export and a clearly
separated, confirmed reset. Reuse the detailed charts rather than redesigning
them for the first release.

## On the writing card

Keep passage navigation below the card: **Previous**, **Type again**,
**Random passage**, **Next**. A small menu beside the imprint holds actions
specific to the text:

```text
The Psalms · Psalm 88                            ···
                              Table of contents
                              Go to passage
                              Start over
                              Add to favorites
                              Share
                              About this text
```

Show only applicable actions. Keep the passage URL shareable for library
texts and source information accessible. Do not expose personal texts via
public links. A mute shortcut can remain available without a toolbar.

## Menu and card design

- **Menu:** a compact sheet anchored to its trigger, with a slight shadow,
  fine rules and the current choice marked. Opening it must not move the
  writing card or lose the typing position. Support keyboard navigation.
  Escape closes the innermost choice first, then the menu. Restore focus to
  the writing surface when interrupted, otherwise to the trigger.
- **Settings card:** a larger sheet on the same desk, using the current
  theme's paper or metal surface. Use ribbon color for actions and selection.
- **Typography:** bundled Source Sans 3 for controls and spaced uppercase
  section labels; Source Serif 4 for titles, personal names and small-cap
  imprints. Only the text being typed uses the writing style's face.

## Implementation order

1. Build the shared menu, application navigation and profile switcher.
   Move theme and language into the profile menu, then remove the footer.
2. Consolidate typing and reading preferences before retiring the toolbar.
   Add session length when the closing card can honor it.
3. Bring Appearance onto the desk with a live preview.
4. Add the practice overview above the existing detailed statistics.
