import { type RefObject, useCallback, useLayoutEffect } from "react";

/** A phone: a small touch screen, where the soft keyboard covers half of it. */
const phone = "(max-width: 600px) and (pointer: coarse)";

/**
 * The reading view of a card on a phone. The typing input stays focused, so
 * that a hardware keyboard types as usual, but with `inputmode="none"`: no
 * soft keyboard, and no caret until the first key (`data-reading` on the
 * root). The returned `open` switches to the soft keyboard (call it from a
 * tap on the text); leaving the input returns to reading. Elsewhere it does nothing.
 */
export function usePhoneReading(
  root: RefObject<HTMLElement | null>,
): () => void {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !matchMedia(phone).matches) return;
    const read = () => {
      element.setAttribute("data-reading", "");
      for (const input of element.querySelectorAll("textarea")) {
        input.inputMode = "none";
      }
    };
    const typed = () => {
      element.removeAttribute("data-reading");
    };
    const left = (event: FocusEvent) => {
      if (event.target instanceof HTMLTextAreaElement) read();
    };
    // A new passage brings a new input.
    const observer = new MutationObserver(() => {
      for (const input of element.querySelectorAll("textarea")) {
        if (input.inputMode !== "text") input.inputMode = "none";
      }
    });
    read();
    observer.observe(element, { childList: true, subtree: true });
    element.addEventListener("keydown", typed, true);
    element.addEventListener("focusout", left, true);
    return () => {
      observer.disconnect();
      element.removeEventListener("keydown", typed, true);
      element.removeEventListener("focusout", left, true);
      element.removeAttribute("data-reading");
    };
  }, [root]);
  return useCallback(() => {
    const element = root.current;
    const input = element?.querySelector("textarea");
    if (!element || !input || !matchMedia(phone).matches) return;
    // The soft keyboard opens on a focus that follows a tap; the blur first
    // returns to reading, then the input is switched to text.
    input.blur();
    input.inputMode = "text";
    element.removeAttribute("data-reading");
    input.focus();
  }, [root]);
}
