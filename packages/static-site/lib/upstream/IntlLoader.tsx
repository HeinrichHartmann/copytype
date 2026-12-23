// Copied from packages/keybr-pages-browser/lib/loader/IntlLoader.tsx at upstream commit a5b1c67a.
// Copytype can supply shell translations without an upstream message catalog.
import { catchError } from "@keybr/debug";
import { loadIntl } from "@keybr/intl";
import { LoadingProgress, usePageData } from "@keybr/pages-shared";
import { type ReactNode, useEffect, useState } from "react";
import { type IntlShape, RawIntlProvider } from "react-intl";
import { findSetup } from "../language-setups.ts";

export function IntlLoader({
  children,
  fallback = <LoadingProgress />,
}: {
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
}) {
  const result = useIntlLoader();
  if (result == null) {
    return fallback;
  } else {
    return <RawIntlProvider value={result}>{children}</RawIntlProvider>;
  }
}

export function useIntlLoader(): IntlShape | null {
  const { locale } = usePageData();
  const [intl, setIntl] = useState<IntlShape | null>(null);

  useEffect(() => {
    let didCancel = false;

    const catalog = findSetup(locale)?.locale ?? locale;
    loadIntl(catalog)
      .then((intl) => {
        if (!didCancel) {
          setIntl(catalog === locale ? intl : { ...intl, locale });
        }
      })
      .catch(catchError);

    return () => {
      didCancel = true;
    };
  }, [locale]);

  return intl;
}
