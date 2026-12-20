// Playwright global setup: starts every run with an empty gallery.
import { rmSync } from "node:fs";
import { galleryOutDir } from "../scripts/gallery.js";

export default function setup() {
  rmSync(galleryOutDir, { recursive: true, force: true });
}
