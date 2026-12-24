import { type Book } from "@keybr/content";
import { type ReadingPosition } from "@keybr/lesson";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { MonkMark } from "../MonkLogo.tsx";
import { getShellStrings } from "../strings.ts";

type Picker = "chapter" | "passage";

export function Imprint({
  book,
  position,
  jump,
}: {
  book: Book;
  position: ReadingPosition;
  jump: (index: number) => void;
}) {
  const strings = getShellStrings(useIntl().locale);
  const { chapters, verseRefs } = book.entry;
  const { chapter, number, total, unit } = position;
  const current = chapters[chapter - 1];
  const start = current?.paragraphIndex ?? 0;
  const end =
    chapters[chapter]?.paragraphIndex ??
    verseRefs?.length ??
    start + Number(total);
  const numbered = chapters.every(({ title }) =>
    /^(Chapter|Kapitel|Caput|Psalm|Psalmus) \d+$/.test(title),
  );
  const chapterLabel =
    numbered && current ? current.title : `${strings.chapterLabel} ${chapter}`;
  const passageLabel =
    unit === "verse" && String(number).includes("-")
      ? strings.verses
      : strings[unit];
  const [open, setOpen] = useState<Picker | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const dismiss = () => {
    setOpen(null);
    root.current
      ?.closest("article")
      ?.querySelector("textarea")
      ?.focus({ preventScroll: true });
  };

  useLayoutEffect(() => {
    if (!open || !panel.current || !root.current) return;
    const slip = panel.current;
    const anchor = root.current;
    const place = () => {
      const box = anchor.getBoundingClientRect();
      const trigger = anchor.querySelector('[aria-expanded="true"]');
      if (!trigger) return;
      const left = trigger.getBoundingClientRect().left - box.left;
      slip.style.left = `${Math.max(0, Math.min(left, box.width - slip.offsetWidth))}px`;
      slip.style.maxHeight = `${Math.max(100, Math.min(420, box.top - 76))}px`;
    };
    place();
    const selected = slip.querySelector<HTMLButtonElement>(
      '[aria-current="true"]',
    );
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: "nearest" });
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  const trigger = (kind: Picker, label: string) => (
    <button
      type="button"
      aria-expanded={open === kind}
      aria-controls={open === kind ? id : undefined}
      onClick={() => {
        if (open === kind) dismiss();
        else setOpen(kind);
      }}
    >
      {label}
      <span aria-hidden="true" className="nx-chevron" />
    </button>
  );
  const list = open === "chapter" && !numbered;
  const atStart = String(number) === String(verseRefs?.[start] ?? 1);
  const heading = open === "chapter" ? strings.contents : chapterLabel;
  return (
    <div
      className="nx-address"
      ref={root}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <h1 className="nx-imprint">
        <MonkMark size={36} />
        <strong>{book.title}</strong>
        {chapters.length > 1 && trigger("chapter", chapterLabel)}
        {end - start > 1
          ? trigger("passage", `${passageLabel} ${number}`)
          : unit === "verse" && (
              <span>
                {passageLabel} {number}
              </span>
            )}
      </h1>
      {open && (
        <div
          ref={panel}
          id={id}
          role="group"
          aria-label={heading}
          className="nx-slip wu-paper"
        >
          <div className="nx-slip-title">{heading}</div>
          <div className={list ? "nx-contents" : "nx-numbers"}>
            {Array.from(
              { length: open === "chapter" ? chapters.length : end - start },
              (_, i) => {
                const isChapter = open === "chapter";
                const index = isChapter
                  ? chapters[i].paragraphIndex
                  : start + i;
                const ref = isChapter ? i + 1 : (verseRefs?.[index] ?? i + 1);
                const active = isChapter
                  ? i + 1 === chapter
                  : String(ref) === String(number);
                return (
                  <button
                    key={index}
                    type="button"
                    aria-current={active}
                    onClick={() => {
                      dismiss();
                      if (!active || (isChapter && !atStart)) jump(index);
                    }}
                  >
                    {list ? (
                      <>
                        <span>{i + 1}</span>
                        {chapters[i].title}
                      </>
                    ) : (
                      ref
                    )}
                  </button>
                );
              },
            )}
          </div>
        </div>
      )}
    </div>
  );
}
