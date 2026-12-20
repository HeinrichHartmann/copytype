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

/** How long the two cards take to change places (see entry.less). */
const moveMs = 700;

/**
 * Rings a bell when a passage is typed and lets its card go: the next passage
 * is already on screen and its card rises in from below, while a copy of the
 * finished one leaves upwards, off the screen (see entry.less). The copy is a
 * still picture in a layer of its own. There is only ever one such change
 * going on: a new one ends the one before at once.
 */
export function CardTransition() {
  const { settings } = useSettings();
  const sounds = settings.get(soundProps.playSounds);
  const volume = settings.get(soundProps.soundVolume);
  useEffect(() => {
    let ghost: HTMLElement | null = null;
    let entering: HTMLElement | null = null;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const settle = () => {
      timers.forEach(clearTimeout);
      timers = [];
      ghost?.remove();
      ghost = null;
      entering?.removeAttribute("data-entering");
      entering = null;
    };
    const done = () => {
      if (document.querySelector(`${cards} [data-home]`) != null) return;
      if (document.querySelector(cards) == null) return;
      if (sounds !== PlaySounds.None) playBell(volume);
      // With reduced motion the card just changes.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = document.querySelector<HTMLElement>(
        "section:has(> header):has([data-practice-passage])",
      );
      const card = section?.querySelector<HTMLElement>(
        ":scope > div:has([data-practice-passage])",
      );
      if (section == null || card == null) return;
      settle();
      const { left, top, width, height } = section.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      // The copy stays where the section is, as a layer of its own.
      const copy = section.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("textarea").forEach((e) => e.remove());
      Object.assign(copy.style, {
        position: "absolute",
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        minBlockSize: "0",
      });
      const layer = document.createElement("div");
      layer.dataset.ghost = "";
      layer.setAttribute("aria-hidden", "true");
      layer.setAttribute("inert", "");
      Object.assign(layer.style, {
        position: "fixed",
        zIndex: "5",
        pointerEvents: "none",
        inset: "0",
        overflow: "hidden",
      });
      // How far the cards travel: the old one until it is off the screen, the
      // new one from just below it. They move together, with the same timing,
      // and the new one never starts closer than the old one goes, so they
      // do not overlap.
      const leave = cardBox.bottom + 40;
      const enter = Math.max(leave, window.innerHeight - cardBox.top + 8);
      layer.style.setProperty("--exit", `${-leave}px`);
      section.style.setProperty("--enter", `${enter}px`);
      layer.append(copy);
      document.body.append(layer);
      ghost = layer;
      // Both moves start in this frame; the layout is read once, here.
      void layer.offsetHeight;
      layer.setAttribute("data-leaving", "");
      section.setAttribute("data-entering", "");
      entering = section;
      timers.push(setTimeout(settle, moveMs + 100));
    };
    // The last passage of a text: the bell, but the card stays where it is.
    const last = () => {
      if (sounds !== PlaySounds.None) playBell(volume);
    };
    document.addEventListener("copytype:passage-done", done);
    document.addEventListener("copytype:text-done", last);
    return () => {
      document.removeEventListener("copytype:passage-done", done);
      document.removeEventListener("copytype:text-done", last);
      settle();
    };
  }, [sounds, volume]);
  return null;
}
