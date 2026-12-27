import { useSyncExternalStore } from "react";

/**
 * What counts as a phone, once: a small touch screen, where the soft keyboard
 * covers half of it. Keep in sync with `@phone` in phone.less.
 */
export const phoneQuery = "(max-width: 600px) and (pointer: coarse)";

/** Whether this is a phone; false on the server. */
export function usePhone(): boolean {
  return useSyncExternalStore(
    (change) => {
      const list = matchMedia(phoneQuery);
      list.addEventListener("change", change);
      return () => list.removeEventListener("change", change);
    },
    () => matchMedia(phoneQuery).matches,
    () => false,
  );
}
