import { useSettings } from "@keybr/settings";
import { PlaySounds, soundProps } from "@keybr/textinput-sounds";
import { useEffect } from "react";
import { playBell } from "./bell.ts";

/**
 * Marks the passage on screen as finished: the bell rings and its card slides
 * away. The trainer does this itself when the last character is typed; the
 * `next` command calls it before it moves on.
 */
export function finishCard(): void {
  document.dispatchEvent(new Event("copytype:passage-done"));
}

const cards =
  'html:is([data-color="typewriter"], [data-color="typewriter-dark"])';

/**
 * Rings a bell when a passage is typed and lets its card slide away: while
 * the next passage's card comes in (see entry.less), a copy of the finished
 * one leaves to the side and fades. The copy is a still picture; it is
 * removed when the move is over.
 */
export function CardTransition() {
  const { settings } = useSettings();
  const sounds = settings.get(soundProps.playSounds);
  const volume = settings.get(soundProps.soundVolume);
  useEffect(() => {
    const done = () => {
      if (document.querySelector(`${cards} [data-home]`) != null) return;
      if (document.querySelector(cards) == null) return;
      if (sounds !== PlaySounds.None) playBell(volume);
      const section = document.querySelector<HTMLElement>(
        "section:has(> header):has([data-practice-passage])",
      );
      if (section == null) return;
      // With reduced motion the card just changes.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const { left, top, width, height } = section.getBoundingClientRect();
      const ghost = document.createElement("div");
      ghost.dataset.ghost = "";
      ghost.setAttribute("aria-hidden", "true");
      ghost.setAttribute("inert", "");
      Object.assign(ghost.style, {
        position: "fixed",
        zIndex: "5",
        pointerEvents: "none",
        inset: "0",
        overflow: "hidden",
      });
      const copy = section.cloneNode(true) as HTMLElement;
      // The copy stays where the section is; the card leaves the screen.
      Object.assign(copy.style, {
        position: "absolute",
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        minBlockSize: "0",
      });
      copy.querySelectorAll("textarea").forEach((e) => e.remove());
      ghost.append(copy);
      section.setAttribute("data-entering", "");
      setTimeout(() => section.removeAttribute("data-entering"), 1000);
      document.body.append(ghost);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => ghost.setAttribute("data-leaving", ""));
      });
      setTimeout(() => ghost.remove(), 900);
    };
    document.addEventListener("copytype:passage-done", done);
    return () => document.removeEventListener("copytype:passage-done", done);
  }, [sounds, volume]);
  return null;
}
