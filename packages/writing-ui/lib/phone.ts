import { useSyncExternalStore } from "react";

/**
 * What counts as a phone, once: a small touch screen, where the soft keyboard
 * covers half of it. The style side is `@phone` in
 * phone.less (`writing-ui/phone.less`), which must mirror this string.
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
