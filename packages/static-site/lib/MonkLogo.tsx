import { useIntl } from "react-intl";
import * as styles from "./MonkLogo.module.less";
import { getShellStrings } from "./strings.ts";

/**
 * The Copytype mark at the top left of Home: a placeholder monk (a seated
 * figure) and the name. A click opens or closes the navigation menu, which
 * Home keeps out of sight.
 */
export function MonkLogo({
  open,
  toggle,
}: {
  readonly open: boolean;
  readonly toggle: () => void;
}) {
  const strings = getShellStrings(useIntl().locale);
  return (
    <button
      type="button"
      className={styles.logo}
      data-monk-logo=""
      title={strings.menu}
      aria-label={`${strings.home} · ${strings.menu}`}
      aria-expanded={open}
      onClick={toggle}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="8" r="4.5" />
        <path d="M16 14c-5 0-8 4-8.5 9.5C5 24 3.5 25.5 3.5 27h25c0-1.5-1.5-3-4-3.5C24 18 21 14 16 14z" />
      </svg>
      <span>{strings.home}</span>
    </button>
  );
}
