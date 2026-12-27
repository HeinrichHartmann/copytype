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

Two layers: `writing-ui` holds the basics (desk, paper, card, sound, the
phone definition `phoneQuery`/`usePhone` with `@phone` in
`writing-ui/phone.less`, and `<SwipeTrack>`, a horizontal card swipe with
its gesture logic in `swipe-math.ts`). Everything that is Copytype's own
(the reader, reading mode, swipe neighbours, tuning, strings) lives in
`static-site`, which may style `.wu-*` classes directly. The library imports
no keybr or Copytype code (`lib/architecture.test.ts`).

Special Elite ships locally via Fontsource, with its notice and license
in `public/`. The texture comes from `keybr-themes/assets`, the strikes
from `keybr-textinput-sounds/assets`, and the bell adapts `static-site/lib/bell.ts`.
The workshop does not load assets from sibling workspaces at runtime.

Walnut uses a generated 3840 × 2400 WebP. To change the grain, run
`node scripts/walnut.js` from this package with ImageMagick installed.
Neither the app nor the gallery needs ImageMagick to use the saved texture.
