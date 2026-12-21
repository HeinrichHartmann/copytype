import { useCallback, useEffect, useState } from "react";

/**
 * What a favorite points to: a text of the library, a text of the person, a
 * folder of the library, or a random source (see `starters` on Home).
 */
export type Favorite = {
  readonly kind: "book" | "custom" | "folder" | "starter";
  readonly id: string;
};

const storageKey = "static-site.favorites";
const changed = "static-site:favorites";

export const favoriteKey = ({ kind, id }: Favorite) => `${kind}:${id}`;

export function readFavorites(
  storage: Pick<Storage, "getItem"> | null = safeStorage(),
): Favorite[] {
  try {
    const value: unknown = JSON.parse(storage?.getItem(storageKey) ?? "[]");
    return Array.isArray(value)
      ? value.filter(
          (item): item is Favorite =>
            item != null &&
            typeof item.id === "string" &&
            ["book", "custom", "folder", "starter"].includes(item.kind),
        )
      : [];
  } catch {
    return [];
  }
}

/** Adds the favorite, or removes it when it is there already. */
export function toggleFavorite(
  favorites: readonly Favorite[],
  favorite: Favorite,
): Favorite[] {
  const key = favoriteKey(favorite);
  return favorites.some((item) => favoriteKey(item) === key)
    ? favorites.filter((item) => favoriteKey(item) !== key)
    : [...favorites, favorite];
}

/** The favorites of this profile (the profile layer scopes `localStorage`). */
export function useFavorites(): {
  readonly favorites: readonly Favorite[];
  readonly has: (favorite: Favorite) => boolean;
  readonly toggle: (favorite: Favorite) => void;
} {
  const [favorites, setFavorites] = useState(() => readFavorites());
  useEffect(() => {
    const reload = () => setFavorites(readFavorites());
    window.addEventListener(changed, reload);
    return () => window.removeEventListener(changed, reload);
  }, []);
  const toggle = useCallback((favorite: Favorite) => {
    const next = toggleFavorite(readFavorites(), favorite);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Storage is full or blocked: the star just does not stick.
    }
    window.dispatchEvent(new Event(changed));
  }, []);
  const has = useCallback(
    (favorite: Favorite) =>
      favorites.some((item) => favoriteKey(item) === favoriteKey(favorite)),
    [favorites],
  );
  return { favorites, has, toggle };
}

function safeStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
