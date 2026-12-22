// Bake once with `node scripts/walnut.js` and ImageMagick. No runtime filters.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const width = 3840;
const height = 2400;
const grainScale = 0.5;
const pixels = new Uint8ClampedArray(width * height * 3);
let seed = 157;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const field = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const p = i + j * 317;
  const t = smooth(x - i);
  return mix(
    mix(field[p & 65535], field[(p + 1) & 65535], t),
    mix(field[(p + 317) & 65535], field[(p + 318) & 65535], t),
    smooth(y - j),
  );
}

for (let j = 0; j < height; j++) {
  for (let i = 0; i < width; i++) {
    const x = (i / width - 0.5) / grainScale + 0.5;
    const y = (j / height - 0.5) / grainScale + 0.5;
    // A lengthwise cut through a slightly tapering trunk. Vary the ring
    // spacing independently from the fine fibres that follow the grain.
    const grain =
      y +
      0.024 * noise(x * 3, y * 4) +
      0.004 * noise(x * 8, y * 12) +
      0.0008 * noise(x * 26, y * 38);
    const radius = Math.hypot(
      grain - 0.42,
      0.21 + 0.09 * x + 0.012 * noise(4 * x, grain * 3),
    );
    const rings =
      53 * radius +
      0.72 * noise(radius * 20, 8) +
      0.13 * noise(x * 6, grain * 21) +
      0.04 * noise(x * 28, grain * 120);
    const phase = rings - Math.floor(rings);
    const early = Math.exp(-((phase - 0.21) ** 2) * 56);
    const fibre = grain + 0.0003 * noise(55 * x, 142 * y);
    const pores = Math.max(0, noise(x * 220, fibre * 1550) - 0.38);
    const figure =
      11 * noise(x * 1.6, grain * 8) + 7 * noise(x * 3, grain * 30);
    const value =
      figure +
      5 * noise(x * 4, rings) -
      early * 9 +
      4 * noise(x * 16, fibre * 380) +
      5 * noise(x * 42, fibre * 1150) -
      (22 + 28 * early) * pores +
      5 * (random() - 0.5);
    const offset = (j * width + i) * 3;
    pixels[offset] = 76 + value;
    pixels[offset + 1] = 51 + value * 0.79;
    pixels[offset + 2] = 38 + value * 0.63;
  }
}

const target = fileURLToPath(
  new URL("../lib/assets/walnut.webp", import.meta.url),
);
execFileSync(
  "magick",
  [
    "-size",
    `${width}x${height}`,
    "-depth",
    "8",
    "rgb:-",
    "-quality",
    "92",
    target,
  ],
  { input: pixels },
);
