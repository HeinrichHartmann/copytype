import { SettingsContext, useSettings } from "@keybr/settings";
import { type ReactNode, useMemo } from "react";
import { preset, withTheme } from "../theme-presets.ts";

/** Keep the desk's typewriter settings out of the saved practice profile. */
export function WritingSettings({ children }: { children: ReactNode }) {
  const { settings, updateSettings } = useSettings();
  const writing = useMemo(
    () => withTheme(settings, preset("typewriter")),
    [settings],
  );
  return (
    <SettingsContext.Provider
      value={{
        settings: writing,
        updateSettings: (next) => updateSettings(withTheme(next, settings)),
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
