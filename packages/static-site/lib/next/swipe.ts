import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { phoneQuery } from "writing-ui";
import { classify, decide, drag } from "./swipe-math.ts";

/** The gap between the cards on the track, in px (`--cell-gap`, next.less). */
const gap = 16;
/** Settling after a release: the longest wait for `transitionend`, in ms. */
const settleMs = 220;

/**
 * Swipes the track of a phone reader: the current card with the previous
 * and the next one already rendered on either side. The track follows the
 * finger with a transform only (no layout reads while moving, passive
 * listeners); on release it settles with a short transition, and only then
 * `onTurn` changes the passage. React is not involved until the settle.
 * A mostly vertical move is left to the browser (the card scrolls), and so
 * is any touch while text is selected.
 */
export function useSwipeTrack(
  track: RefObject<HTMLElement | null>,
  {
    canPrevious,
    canNext,
    onTurn,
    onTap,
    turnKey,
  }: {
    readonly canPrevious: boolean;
    readonly canNext: boolean;
    readonly onTurn: (dir: 1 | -1) => void;
    /** A tap on the text (not a swipe, not a scroll). */
    readonly onTap: () => void;
    /** Changes with the passage; the track returns to rest on change. */
    readonly turnKey: string;
  },
) {
  const latest = useRef({ canPrevious, canNext, onTurn, onTap });
  latest.current = { canPrevious, canNext, onTurn, onTap };

  // The new passage is in place: back to rest, without a transition, before
  // the browser paints.
  useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    element.style.transition = "none";
    element.style.transform = "";
  }, [track, turnKey]);

  useEffect(() => {
    const element = track.current;
    if (!element || !matchMedia(phoneQuery).matches) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let start: { x: number; y: number; t: number; width: number } | null = null;
    let axis: "x" | "y" | null = null;
    let dx = 0;
    let busy = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const place = (x: number, animate: boolean) => {
      element.style.transition =
        animate && !reduced.matches
          ? `transform ${settleMs}ms cubic-bezier(0.2, 0.8, 0.3, 1)`
          : "none";
      element.style.transform = x ? `translate3d(${x}px, 0, 0)` : "";
    };

    const down = (event: TouchEvent) => {
      const target = event.target;
      start = null;
      if (
        busy ||
        event.touches.length !== 1 ||
        !(target instanceof Element) ||
        target.closest("button, [role=group], a") ||
        String(getSelection() ?? "")
      )
        return;
      const touch = event.touches[0];
      // The only layout read, once per gesture.
      start = {
        x: touch.clientX,
        y: touch.clientY,
        t: event.timeStamp,
        width: element.offsetWidth,
      };
      axis = null;
      dx = 0;
    };

    const move = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      const mx = touch.clientX - start.x;
      const my = touch.clientY - start.y;
      if (!axis) {
        axis = classify(mx, my);
        if (!axis) return;
        if (axis === "y") {
          start = null;
          return;
        }
      }
      const { canPrevious, canNext } = latest.current;
      // Resist where there is no card to come.
      dx = drag(mx, canPrevious, canNext);
      place(dx, false);
    };

    const up = (event: TouchEvent) => {
      // A tap: open the soft keyboard here, inside the touch handler, which
      // the browser counts as a user gesture (a click may never come: the
      // tap moves the focus away from the input first).
      if (
        start &&
        !axis &&
        event.timeStamp - start.t < 500 &&
        event.target instanceof Element &&
        event.target.closest("[data-practice-passage]")
      ) {
        start = null;
        // Keep the browser from moving the focus to the tapped text (and
        // from the click), which would close the keyboard again at once.
        event.preventDefault();
        latest.current.onTap();
        return;
      }
      if (!start || axis !== "x") {
        start = null;
        return;
      }
      const { width, t } = start;
      start = null;
      const { canPrevious, canNext, onTurn } = latest.current;
      const dir = decide({
        dx,
        dt: event.timeStamp - t,
        width,
        canPrevious,
        canNext,
      });
      if (!dir) {
        place(0, true);
        return;
      }
      busy = true;
      const done = () => {
        clearTimeout(timer);
        element.removeEventListener("transitionend", done);
        busy = false;
        onTurn(dir);
      };
      place(-dir * (width + gap), true);
      if (reduced.matches) {
        done();
      } else {
        element.addEventListener("transitionend", done);
        // An interrupted transition never ends: do not stay busy for ever.
        timer = setTimeout(done, settleMs + 80);
      }
    };

    element.addEventListener("touchstart", down, { passive: true });
    element.addEventListener("touchmove", move, { passive: true });
    // Not passive: a tap cancels the default focus change (see `up`).
    element.addEventListener("touchend", up, { passive: false });
    element.addEventListener("touchcancel", up, { passive: true });
    return () => {
      clearTimeout(timer);
      element.removeEventListener("touchstart", down);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("touchend", up);
      element.removeEventListener("touchcancel", up);
    };
  }, [track]);
}
