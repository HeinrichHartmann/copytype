# Writing UI

A desktop Typewriter workshop for Copytype and Deckr. Run it on its own,
without either application's router, storage or typing engine.

Linen is the light default: woven cloth, paper cards, and strips a shade
darker than the desk. Walnut is the dark theme: wood desk, dark brushed-metal
cards with bright type, and metal strips. Use `wu-inlay` on controls and labels
outside the card. Midnight and Graphite are alternate palettes. Use
`<Desk palette={paletteByMode.dark}>` to request the dark theme explicitly.

From the repository root after `npm install`:

```sh
npm run dev -w writing-ui       # interactive workshop
npm run gallery -w writing-ui   # build and photograph the workshop
```

The gallery needs Chromium (`npx playwright install chromium` once). Open
[the contact sheet](gallery/out/index.html). Click to enlarge or close,
use the arrow keys to compare, and choose **Actual pixels** for the grain.
The lossless 2× PNGs stay local. The gallery walks the
real controls at 1280 × 800 and revisits the library and desk at 2560 × 1440.
It checks navigation, writing and font loading, not pixel equality.

For sound and live palette changes, use the interactive workshop. Pick
a palette in the lower left corner. In Cards, switch between headline and
body, continuous text and vertical centering without changing the passage.
Turn a card, type
on the Writing sheet, browse a folder and open a deck. Materials shows
the type and palette. Sound lets you compare the key strikes and bell.
Drafts are in memory only.

## Component boundary

```tsx
import { Card, CardBody, CardHeading, Desk, Imprint } from "writing-ui";
import "writing-ui/typewriter.css";

<Desk>
  <Card>
    <CardHeading>Between trains</CardHeading>
    <CardBody>At the far end of the platform</CardBody>
    <Imprint>Card / 01</Imprint>
  </Card>
</Desk>;
```

`lib/` owns the surfaces, layout primitives and `useWritingSound(volume)`
(volume from 0 to 1). The caller selects content, handles navigation,
and triggers `keystroke` or `card-complete` from user actions. `playground/`
uses the public exports. Its sample library, draft and review controls are
not part of the package API.

## Phones, card tokens, swipe track, reading mode

The library knows nothing about the apps that use it (Copytype, Deckr): it
imports no keybr or Copytype package. `lib/architecture.test.ts` checks that
(`npm test -w writing-ui`), and Copytype's own architecture test checks that
it uses only these entry points: `writing-ui`, `writing-ui/typewriter.css`,
`writing-ui/phone.less` and `writing-ui/assets/*`.

**Phone.** One definition: `phoneQuery`
(`"(max-width: 600px) and (pointer: coarse)"`) and `usePhone()` from
`writing-ui`; the style side is `@phone` in `writing-ui/phone.less`
(`@media @phone { … }`), which must mirror the string.

**Card tokens.** `Card` is a 5:3 postcard by default. An app reshapes it by
setting tokens on the card's ancestors, never by overriding `.wu-card`:
`--wu-card-inline-size`, `--wu-card-aspect` (`auto` for a fluid card whose
height follows its text), `--wu-card-min-block-size`,
`--wu-card-pad-start` / `-inline` / `-end`, `--wu-card-gap`,
`--wu-card-justify`, `--wu-card-flex`, `--wu-card-part-shrink` (0 keeps
every part whole so a tall card scrolls) and `--wu-card-container`;
`--wu-paper-fill` tints one sheet. `<Card ghost>` renders the same face as a
stand-in (aria-hidden, `data-ghost`), for example a neighbour on a swipe
track, so real and ghost cards share their markup.

**SwipeTrack.**

```tsx
<SwipeTrack
  previous={<Card ghost>…</Card>}
  current={<Card>…</Card>}
  next={<Card ghost>…</Card>}
  turnKey={id}
  onTurn={(dir) => (dir > 0 ? goNext() : goBack())}
  onTap={openKeyboard}
  tapTarget="[data-text]"
/>
```

The neighbours are rendered up front; the track follows the finger with a
transform only and settles in 220 ms (instantly with reduced motion); only
then `onTurn` asks the app to change the card, and a new `turnKey` puts the
track back to rest before the next paint. Vertical moves scroll a tall card
inside its cell; a tap inside `tapTarget` calls `onTap` from the touch
handler (so it counts as a user gesture). `canPrevious` / `canNext` default
to the presence of the neighbours. Tokens: `--wu-swipe-gap` (16px),
`--wu-swipe-inset` (12px), `--wu-swipe-pad-block` (20px),
`--wu-swipe-cell-height`. The gesture rules are pure functions in
`swipe-math.ts`, with tests.

**Reading mode.** Mark an element `data-wu-reading` while it is read rather
than typed: inside it `--wu-caret-scale` is 0, and a typing component scales
its caret by it.

Special Elite ships locally via Fontsource, with its notice and license
in `public/`. The texture comes from `keybr-themes/assets`, the strikes
from `keybr-textinput-sounds/assets`, and the bell adapts `static-site/lib/bell.ts`.
The workshop does not load assets from sibling workspaces at runtime.

Walnut uses a generated 3840 × 2400 WebP. To change the grain, run
`node scripts/walnut.js` from this package with ImageMagick installed.
Neither the app nor the gallery needs ImageMagick to use the saved texture.
