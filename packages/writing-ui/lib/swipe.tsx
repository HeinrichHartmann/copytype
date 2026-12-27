import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { classify, decide, drag } from "./swipe-math.ts";

/** Settling after a release: the longest wait for `transitionend`, in ms. */
const settleMs = 220;
/** A touch shorter than this (ms) that did not move is a tap. */
const tapMs = 500;

/**
 * A horizontal swipe track: the current card with the previous and the next
 * one already rendered beside it, off screen. The track follows the finger
 * with a transform only (passive listeners, no layout reads while moving);
 * on release it settles with a short transition (none with reduced motion),
 * and only then `onTurn` asks the app to change the card. The app swaps the
 * slots and changes `turnKey`, and the track returns to rest before the
 * browser paints, so nothing jumps. A mostly vertical move is left to the
 * browser (a tall card scrolls inside its cell), and so is any touch while
 * text is selected or on a button, link or group.
 *
 * Styles and tokens: see typewriter.css (`--wu-swipe-*`).
 */
export function SwipeTrack({
  previous = null,
  current,
  next = null,
  canPrevious = previous != null,
  canNext = next != null,
  onTurn,
  onTap,
  tapTarget,
  turnKey,
}: {
  /** The card before, or null at the start. */
  readonly previous?: ReactNode;
  readonly current: ReactNode;
  /** The card after, or null at the end. */
  readonly next?: ReactNode;
  readonly canPrevious?: boolean;
  readonly canNext?: boolean;
  /** Turn to the next (1) or previous (-1) card, after the settle. */
  readonly onTurn: (dir: 1 | -1) => void;
  /** A tap (not a swipe, not a scroll) inside `tapTarget`. */
  readonly onTap?: () => void;
  /** The elements (a CSS selector) whose tap calls `onTap`. */
  readonly tapTarget?: string;
  /** Changes with the current card; the track returns to rest on change. */
  readonly turnKey: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const latest = useRef({ canPrevious, canNext, onTurn, onTap, tapTarget });
  latest.current = { canPrevious, canNext, onTurn, onTap, tapTarget };

  // The new card is in place: back to rest, without a transition, before the
  // browser paints.
  useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    element.style.transition = "none";
    element.style.transform = "";
  }, [turnKey]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let start: {
      x: number;
      y: number;
      t: number;
      width: number;
      /** How far the track travels to bring in either neighbour. */
      step: { readonly next: number; readonly previous: number };
    } | null = null;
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

    const cell = (side: string) =>
      element.querySelector<HTMLElement>(
        `:scope > .wu-swipe-cell[data-side="${side}"]`,
      );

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
      // The only layout reads, once per gesture: the neighbours sit one gap
      // beside the track (--wu-swipe-gap), so their offsets are the travel.
      const width = element.offsetWidth;
      start = {
        x: touch.clientX,
        y: touch.clientY,
        t: event.timeStamp,
        width,
        step: {
          next: cell("next")?.offsetLeft ?? width,
          previous: -(cell("previous")?.offsetLeft ?? -width),
        },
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
      dx = drag(mx, canPrevious, canNext);
      place(dx, false);
    };

    const up = (event: TouchEvent) => {
      const { onTap, tapTarget } = latest.current;
      if (
        start &&
        !axis &&
        onTap &&
        tapTarget &&
        event.timeStamp - start.t < tapMs &&
        event.target instanceof Element &&
        event.target.closest(tapTarget)
      ) {
        start = null;
        // Keep the browser from moving the focus to the tapped element (and
        // from the click), which could undo what the tap opens.
        event.preventDefault();
        onTap();
        return;
      }
      if (!start || axis !== "x") {
        start = null;
        return;
      }
      const { width, t, step } = start;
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
      place(dir > 0 ? -step.next : step.previous, true);
      if (reduced.matches) {
        done();
      } else {
        element.addEventListener("transitionend", done);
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
  }, []);

  return (
    <div className="wu-swipe" aria-roledescription="carousel">
      <div className="wu-swipe-track" ref={track}>
        {previous != null && (
          <div
            className="wu-swipe-cell"
            data-side="previous"
            aria-hidden="true"
          >
            {previous}
          </div>
        )}
        <div className="wu-swipe-cell">{current}</div>
        {next != null && (
          <div className="wu-swipe-cell" data-side="next" aria-hidden="true">
            {next}
          </div>
        )}
      </div>
    </div>
  );
}
