import { useIntlDisplayNames } from "@keybr/intl";
import { KeyboardOptions } from "@keybr/keyboard";
import { usePageData } from "@keybr/pages-shared";
import { type Settings, useSettings } from "@keybr/settings";
import { languageSetups } from "./language-setups.ts";
import { useSwitchLanguage } from "./LanguageSwitch.tsx";
import { useLocaleControl } from "./LocaleContext.tsx";
import * as styles from "./ProfileMenu.module.less";
import { getShellStrings } from "./strings.ts";

/** The dropdown choice: the setup of the typing language, else the UI locale. */
function currentSetupId(settings: Settings, locale: string): string {
  const { language } = KeyboardOptions.from(settings);
  return (
    languageSetups.find((setup) => setup.language === language)?.id ?? locale
  );
}

export function LanguageSelector() {
  const { locale } = usePageData();
  const { available } = useLocaleControl();
  const switchLanguage = useSwitchLanguage();
  const { formatLocalLanguageName } = useIntlDisplayNames();
  const { settings } = useSettings();
  if (available.length < 2) {
    return null;
  }
  const label = getShellStrings(locale).language;
  return (
    <label className={styles.setting}>
      <span>{label}</span>
      <select
        className={styles.select}
        aria-label={label}
        value={currentSetupId(settings, locale)}
        onChange={(event) => {
          switchLanguage(event.currentTarget.value);
        }}
      >
        {available.map((id) => (
          <option key={id} value={id}>
            {id === "la" ? "Latina" : formatLocalLanguageName(id)}
          </option>
        ))}
      </select>
    </label>
  );
}
