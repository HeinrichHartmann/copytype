import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import * as styles from "./PoemPage.module.less";

/**
 * Marks every row where a verse carries on because it did not fit the line,
 * so that a wrapped verse never looks like two verses. A verse ends at a
 * `<br>`; any later row before the next `<br>` gets a mark in the hanging
 * indent on the left.
 */
export function VerseWrapMarks({
  page,
}: {
  page: RefObject<HTMLDivElement | null>;
}): ReactNode {
  const layer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = page.current!;
    const marks = layer.current!;
    const place = () => {
      const origin = marks.getBoundingClientRect();
      const rows: { x: number; y: number; h: number; rtl: boolean }[] = [];
      for (const text of root.querySelectorAll<HTMLElement>("[dir]")) {
        if (!text.querySelector(":scope > br")) continue;
        const rtl = getComputedStyle(text).direction === "rtl";
        let top: number | null = null;
        for (const node of text.children) {
          if (node instanceof HTMLBRElement) {
            top = null;
            continue;
          }
          if (!(node instanceof HTMLElement)) continue;
          const box = node.getBoundingClientRect();
          if (box.height === 0) continue;
          if (top != null && box.top > top + box.height / 2) {
            rows.push({
              x: (rtl ? box.right : box.left) - origin.left,
              y: box.top - origin.top,
              h: box.height,
              rtl,
            });
          }
          if (top == null || box.top > top + box.height / 2) top = box.top;
        }
      }
      while (marks.children.length > rows.length) marks.lastChild!.remove();
      rows.forEach(({ x, y, h, rtl }, i) => {
        const mark =
          (marks.children[i] as HTMLElement | undefined) ??
          marks.appendChild(document.createElement("span"));
        mark.textContent = rtl ? "↩" : "↪";
        mark.style.top = `${y}px`;
        mark.style.left = `${x}px`;
        mark.style.lineHeight = `${h}px`;
        mark.style.transform = rtl ? "translateX(0.4em)" : "translateX(-1.4em)";
      });
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(root);
    const mutation = new MutationObserver(place);
    mutation.observe(root, { childList: true, subtree: true });
    document.fonts.addEventListener("loadingdone", place);
    return () => {
      resize.disconnect();
      mutation.disconnect();
      document.fonts.removeEventListener("loadingdone", place);
    };
  }, [page]);
  return <div ref={layer} className={styles.wrapMarks} aria-hidden="true" />;
}
