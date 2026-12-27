/** How far (share of the card width) a release must have moved to turn. */
export const threshold = 0.22;
/** A fast flick turns the card even when short (px per ms). */
export const flick = 0.45;
/** Movement (px) before a touch counts as a gesture and not as a tap. */
export const slop = 8;

/**
 * The axis of a touch that has moved `dx`, `dy` px: `null` while it is still
 * within the slop, "x" for a clearly sideways move, "y" otherwise (the card
 * scrolls).
 */
export function classify(dx: number, dy: number): "x" | "y" | null {
  if (Math.abs(dx) < slop && Math.abs(dy) < slop) return null;
  return Math.abs(dx) > Math.abs(dy) * 1.5 ? "x" : "y";
}

/** The offset of the track while dragging: it resists where no card is. */
export function drag(
  dx: number,
  canPrevious: boolean,
  canNext: boolean,
): number {
  return (dx > 0 && !canPrevious) || (dx < 0 && !canNext) ? dx / 4 : dx;
}

/**
 * What a release does: 1 for the next card, -1 for the previous one, 0 to
 * settle back. `dt` is the duration of the gesture in ms.
 */
export function decide({
  dx,
  dt,
  width,
  canPrevious,
  canNext,
}: {
  readonly dx: number;
  readonly dt: number;
  readonly width: number;
  readonly canPrevious: boolean;
  readonly canNext: boolean;
}): 1 | -1 | 0 {
  const dir = dx < 0 ? 1 : -1;
  const far =
    Math.abs(dx) > width * threshold || Math.abs(dx) / Math.max(1, dt) > flick;
  if (!far || (dir > 0 ? !canNext : !canPrevious)) return 0;
  return dir;
}
