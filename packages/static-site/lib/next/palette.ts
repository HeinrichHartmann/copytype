import { useCallback, useState } from "react";
import { paletteByMode, palettes } from "writing-ui";

export type Palette = (typeof palettes)[number];

const storageKey = "copytype:palette";

function stored(): Palette | null {
  try {
    const value = globalThis.localStorage?.getItem(storageKey);
    return palettes.find((name) => name === value) ?? null;
  } catch {
    return null;
  }
}

/** The saved palette, else the one that matches the system's color scheme. */
function initial(): Palette {
  return (
    stored() ??
    (globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? paletteByMode.dark
      : paletteByMode.light)
  );
}

export function usePalette(): readonly [Palette, (next: Palette) => void] {
  const [palette, setPalette] = useState<Palette>(initial);
  const choose = useCallback((next: Palette) => {
    try {
      globalThis.localStorage?.setItem(storageKey, next);
    } catch {
      // The choice then only lasts for this visit.
    }
    setPalette(next);
  }, []);
  return [palette, choose] as const;
}
