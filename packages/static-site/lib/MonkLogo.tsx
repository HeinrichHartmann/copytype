import { useIntl } from "react-intl";
import { horizontal, type LogoShape, mark, stacked } from "./logo.generated.ts";
import * as styles from "./MonkLogo.module.less";
import { getShellStrings } from "./strings.ts";

/**
 * Draws one of the logos of `assets/logo/` inline, in the ink of the design
 * (currentColor). `height` in pixels; the width follows the shape.
 */
function Logo({
  shape,
  height,
  className,
}: {
  readonly shape: LogoShape;
  readonly height: number;
  readonly className?: string;
}) {
  const [, , w, h] = shape.viewBox.split(" ").map(Number);
  return (
    <svg
      className={className}
      viewBox={shape.viewBox}
      width={Math.round((height * w) / h)}
      height={height}
      fill="currentColor"
      aria-hidden="true"
    >
      {shape.word ? (
        <>
          <path className={styles.markInk} fillRule="evenodd" d={shape.mark} />
          <path className={styles.wordInk} fillRule="evenodd" d={shape.word} />
        </>
      ) : (
        <path className={styles.markInk} fillRule="evenodd" d={shape.d} />
      )}
    </svg>
  );
}

/** The monk at the typewriter alone (bold lines, for small sizes). */
export function MonkMark({ size = 24 }: { readonly size?: number }) {
  return <Logo shape={mark} height={size} />;
}

export function HorizontalLogo() {
  return <Logo shape={horizontal} height={30} />;
}

/** The monk above the wordmark: the head of the letter on Home. */
export function Letterhead({ width = 240 }: { readonly width?: number }) {
  const [, , w, h] = stacked.viewBox.split(" ").map(Number);
  return (
    <span className={styles.letterhead}>
      <Logo shape={stacked} height={Math.round((width * h) / w)} />
      <span className={styles.rule} />
    </span>
  );
}

/**
 * The Copytype logo, fixed top left on every screen, also while typing. It
 * opens the menu, the only navigation.
 */
export function MonkLogo({
  open = false,
  onClick,
}: {
  readonly open?: boolean;
  readonly onClick: () => void;
}) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <button
      type="button"
      className={styles.logo}
      data-monk-logo=""
      title={strings.menu}
      aria-label={`${strings.home} · ${strings.menu}`}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={onClick}
    >
      <HorizontalLogo />
    </button>
  );
}
