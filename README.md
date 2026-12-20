# Copytype

A mindful copy-typing practice. Type the texts you love, a verse at a time.

Paste any text and start typing it, or pick one from the library: a verse
from the Dhammapada, a Psalm, a passage from the Gospels, a poem by Goethe,
a Christmas song. Choose a design, such as a typewriter with its clicky
sound, and type slowly and attentively. Your touch typing improves along
the way, and you see how you did at the end.

Copytype runs entirely in the browser as static files. There are no
accounts, and your texts and statistics stay on your device.

- Try it: https://copytype.heinrichhartmann.com
- Product direction: [docs/product-brief.md](docs/product-brief.md)
- How this fork differs from upstream: [docs/fork.md](docs/fork.md)

## Built on keybr.com

Copytype is a fork of [keybr.com](https://github.com/aradzie/keybr.com) by
Aliaksandr Radzivanovich, the smart touch typing trainer with per-key
statistics and adaptive lessons. Its typing engine, statistics and trainer
are the foundation of this project. Thank you.

## Development

```shell
npm install
npm run build-static -w @keybr/static-site   # build the static site
npm test                                     # run the tests
```

See [docs/getting_started.md](docs/getting_started.md) and
[packages/static-site/README.md](packages/static-site/README.md).

## License

GNU Affero General Public License v3.0, like keybr.com. See
[LICENSE](LICENSE).
