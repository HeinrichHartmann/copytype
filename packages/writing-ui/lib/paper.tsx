import { type ReactNode } from "react";

export const paletteByMode = { light: "Linen", dark: "Walnut" } as const;
export const palettes = [
  paletteByMode.light,
  paletteByMode.dark,
  "Midnight",
  "Graphite",
] as const;

export function Desk({
  children,
  palette = paletteByMode.light,
}: {
  children: ReactNode;
  palette?: (typeof palettes)[number];
}) {
  return (
    <div className="wu-desk" data-palette={palette}>
      {children}
    </div>
  );
}

/**
 * A card. `ghost` renders the same face as a stand-in (for example the
 * neighbours on a swipe track): hidden from assistive technology and marked
 * `data-ghost` for styling.
 */
export function Card({
  children,
  ghost = false,
}: {
  children: ReactNode;
  ghost?: boolean;
}) {
  return (
    <article
      className="wu-card wu-paper"
      data-ghost={ghost ? "" : undefined}
      aria-hidden={ghost ? true : undefined}
    >
      {children}
    </article>
  );
}

export function CardHeading({ children }: { children: ReactNode }) {
  return <h2 className="wu-heading">{children}</h2>;
}

export function CardBody({
  children,
  centered = false,
}: {
  children: ReactNode;
  centered?: boolean;
}) {
  return (
    <div className="wu-body" data-centered={centered}>
      {children}
    </div>
  );
}

export function Imprint({ children }: { children: ReactNode }) {
  return <footer className="wu-imprint">{children}</footer>;
}

export function Gallery({
  children,
  folders = false,
}: {
  children: ReactNode;
  folders?: boolean;
}) {
  return (
    <div className="wu-gallery" data-folders={folders}>
      {children}
    </div>
  );
}

type CoverProps = {
  title: string;
  detail: string;
  onOpen: () => void;
};

export function DeckCover({ title, detail, onOpen }: CoverProps) {
  return (
    <button type="button" className="wu-cover wu-paper" onClick={onOpen}>
      <span className="wu-title">{title}</span>
      <span className="wu-detail">{detail}</span>
    </button>
  );
}

export function Folder({ title, detail, onOpen }: CoverProps) {
  return (
    <button type="button" className="wu-folder" onClick={onOpen}>
      <span className="wu-title">{title}</span>
      <span className="wu-detail">{detail}</span>
    </button>
  );
}
