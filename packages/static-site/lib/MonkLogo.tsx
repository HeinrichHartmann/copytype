import { useIntl } from "react-intl";
import * as styles from "./MonkLogo.module.less";
import { getShellStrings } from "./strings.ts";

/**
 * The monk mark: a hooded monk seen from the side, seated at a typewriter.
 * One color (currentColor), drawn for 20 to 24 pixels. The favicon
 * (`assets/favicon.svg`) uses the same paths.
 */
export function MonkMark({ size = 24 }: { readonly size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M2.5 30C2.5 21 4.5 13.5 7.2 9 9 5.8 11.2 3.5 13.6 3.5c2.4 0 4.2 1.8 4.9 4.4-1.6.3-2.6 1.7-2.6 3.4 0 1.4.6 2.4 1.6 3l4.6 4.6c.5.5.1 1.4-.6 1.4h-3.2l2.3 6.6c.3.8-.3 1.6-1.1 1.6H2.5z" />
      <path d="M23 19.5V12.8l5-.8v7.5z" />
      <rect x="20" y="19" width="11" height="2" rx="1" />
      <rect x="19.5" y="22" width="11.5" height="4.5" rx="1.2" />
      <rect x="17.5" y="28" width="14" height="2" rx="0.8" />
    </svg>
  );
}

/**
 * The Copytype logo, top left on every screen. On Home it floats in the
 * corner and opens the navigation; elsewhere it heads the rail and goes Home.
 */
export function MonkLogo({
  floating,
  open = false,
  onClick,
}: {
  readonly floating: boolean;
  readonly open?: boolean;
  readonly onClick: () => void;
}) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <button
      type="button"
      className={floating ? styles.floating : styles.logo}
      data-monk-logo=""
      title={floating ? strings.menu : strings.home}
      aria-label={floating ? `${strings.home} · ${strings.menu}` : strings.home}
      aria-expanded={floating ? open : undefined}
      onClick={onClick}
    >
      <MonkMark />
      <span>{strings.home}</span>
    </button>
  );
}
