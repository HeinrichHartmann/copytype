// Playwright global teardown: writes gallery/out/index.html from the steps
// the journeys recorded.
import { existsSync } from "node:fs";
import { galleryOutDir, writeIndex } from "../scripts/gallery.js";

export default function teardown() {
  if (existsSync(galleryOutDir)) {
    writeIndex();
  }
}
