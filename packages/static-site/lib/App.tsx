import { ErrorHandler } from "@keybr/debug";
import { PreferredLocaleContext } from "@keybr/intl";
import { LessonType } from "@keybr/lesson";
import {
  LoadingProgress,
  type PageData,
  PageDataContext,
  type PageInfo,
  Pages,
  Root,
} from "@keybr/pages-shared";
import { PracticeHistory } from "@keybr/result-loader";
import { SettingsLoader } from "@keybr/settings-loader";
import {
  lazy,
  type ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { AppShell, isNewProfile } from "./AppShell.tsx";
import { type BuildInfo } from "./build-info.ts";
import { CardTransition } from "./card-transition.tsx";
import { FirstVisitLanguage } from "./LanguageSwitch.tsx";
import { LibraryBrowser } from "./LibraryBrowser.tsx";
import {
  applyLocaleAttributes,
  createPageData,
  initialLocale,
  setupIds,
  storeLocale,
} from "./locale.ts";
import { LocaleControlContext } from "./LocaleContext.tsx";
import { DeskAbout, DeskHelp, DeskProfile } from "./next/DeskPages.tsx";
import { CardFlow, Preferences } from "./next/Lesson.tsx";
import { NewHome } from "./next/NewHome.tsx";
import { NewShell } from "./next/NewShell.tsx";
import { Statistics } from "./next/Statistics.tsx";
import { WritingSettings } from "./next/WritingSettings.tsx";
import { lazyPages, type PageComponents } from "./pages/index.ts";
import { PracticeContent, practicePath } from "./PracticeContent.tsx";
import { CustomTextRoute, PasteAnywhere, ScratchPage } from "./ScratchPage.tsx";
import { SessionMatching } from "./SessionMatching.tsx";
import {
  BookPracticeRoute,
  readerPath,
  SharedPractice,
} from "./SharedPractice.tsx";
import { Title } from "./Title.tsx";
import { IntlLoader } from "./upstream/IntlLoader.tsx";
import { ThemeProvider } from "./upstream/ThemeProvider.tsx";

const PreferencesPage = lazy(() => import("./PreferencesPage.tsx"));

export function App({
  pages = lazyPages,
  buildInfo,
  initial = () => initialLocale(safeLocalStorage(), navigator.languages),
}: {
  readonly pages?: PageComponents;
  readonly buildInfo?: BuildInfo;
  readonly initial?: () => string;
}) {
  const [locale, setLocale] = useState(initial);
  // Before the first-visit language setup stores any settings.
  const [newProfile] = useState(isNewProfile);
  const pageData = useMemo(() => createPageData(locale), [locale]);
  // Loaders below the intl loader keep their data when only the UI locale
  // changes, so this object is created once.
  const [stablePageData] = useState<PageData>(() => createPageData(locale));
  const control = useMemo(
    () => ({
      available: setupIds,
      setLocale: (id: string) => {
        storeLocale(safeLocalStorage(), id);
        setLocale(id);
      },
    }),
    [],
  );
  useEffect(() => {
    applyLocaleAttributes(document.documentElement, locale);
  }, [locale]);
  return (
    <PageDataContext.Provider value={pageData}>
      <PreferredLocaleContext.Provider value={locale}>
        <LocaleControlContext.Provider value={control}>
          <ErrorHandler>
            <IntlLoader>
              <PageDataContext.Provider value={stablePageData}>
                <SettingsLoader>
                  <SessionMatching>
                    <ThemeProvider>
                      <FirstVisitLanguage />
                      <CardTransition />
                      <PageDataContext.Provider value={pageData}>
                        <PracticeHistory>
                          <PageRoutes
                            pages={pages}
                            buildInfo={buildInfo}
                            stablePageData={stablePageData}
                            newProfile={newProfile}
                          />
                        </PracticeHistory>
                      </PageDataContext.Provider>
                    </ThemeProvider>
                  </SessionMatching>
                </SettingsLoader>
              </PageDataContext.Provider>
            </IntlLoader>
          </ErrorHandler>
        </LocaleControlContext.Provider>
      </PreferredLocaleContext.Provider>
    </PageDataContext.Provider>
  );
}

function safeLocalStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function Frame({
  buildInfo,
  newProfile,
  children,
}: {
  readonly buildInfo?: BuildInfo;
  readonly newProfile: boolean;
  readonly children: ReactNode;
}) {
  const { pathname } = useLocation();
  return pathname === "/" ||
    pathname === "/about" ||
    pathname === "/statistics" ||
    pathname === "/preferences/lessons" ||
    pathname === Pages.profile.path ||
    pathname === Pages.help.path ||
    pathname === readerPath ||
    pathname === "/books/pick" ||
    pathname.startsWith("/books/pick/") ? (
    <NewShell>{children}</NewShell>
  ) : (
    <AppShell buildInfo={buildInfo} newProfile={newProfile}>
      {children}
    </AppShell>
  );
}

function PageRoutes({
  pages,
  buildInfo,
  stablePageData,
  newProfile,
}: {
  readonly pages: PageComponents;
  readonly buildInfo?: BuildInfo;
  readonly stablePageData: PageData;
  readonly newProfile: boolean;
}) {
  const route = (page: PageInfo, content: ReactNode) => (
    <>
      <Title page={page} />
      <PageDataContext.Provider value={stablePageData}>
        <Suspense fallback={<LoadingProgress />}>{content}</Suspense>
      </PageDataContext.Provider>
    </>
  );
  const practice = (mode?: LessonType) =>
    route(
      Pages.practice,
      <PracticeContent mode={mode} practice={pages.practice} />,
    );
  return (
    <HashRouter>
      <Frame buildInfo={buildInfo} newProfile={newProfile}>
        <PasteAnywhere />
        <Routes>
          {["share", ...setupIds].map((slug) => (
            <Route key={slug} path={`/${slug}`} element={<SharedPractice />} />
          ))}
          <Route
            path="/preferences"
            element={
              <Suspense fallback={<LoadingProgress />}>
                <PreferencesPage />
              </Suspense>
            }
          />
          <Route
            path="/profiles"
            element={<Navigate to={Pages.profile.path} replace={true} />}
          />
          <Route
            index={true}
            element={route(
              {
                ...Pages.practice,
                title: { id: "t_Home", defaultMessage: "Copytype" },
              },
              <NewHome practice={pages.customPractice} />,
            )}
          />
          <Route path={practicePath} element={practice()} />
          <Route path="/guided" element={practice(LessonType.GUIDED)} />
          <Route path="/words" element={practice(LessonType.WORDLIST)} />
          <Route
            path="/scratch"
            element={route(
              {
                ...Pages.practice,
                title: { id: "t_Custom_text", defaultMessage: "Custom text" },
              },
              <ScratchPage practice={pages.customPractice} />,
            )}
          />
          <Route
            path="/custom/:id"
            element={route(
              {
                ...Pages.practice,
                title: { id: "t_Custom_text", defaultMessage: "Custom text" },
              },
              <CustomTextRoute practice={pages.customPractice} />,
            )}
          />
          <Route
            path="/custom"
            element={<Navigate to="/books/pick" replace={true} />}
          />
          <Route
            path={readerPath}
            element={
              <BookPracticeRoute>
                <CardFlow>
                  <WritingSettings>
                    {practice(LessonType.BOOKS)}
                  </WritingSettings>
                </CardFlow>
              </BookPracticeRoute>
            }
          />
          <Route
            path="/books"
            element={
              <BookPracticeRoute>
                {practice(LessonType.BOOKS)}
              </BookPracticeRoute>
            }
          />
          <Route
            path="/books/pick/poetry/goethe"
            element={<Navigate to="/books/pick/poetry" replace={true} />}
          />
          <Route
            path="/books/pick/*"
            element={route(Pages.practice, <LibraryBrowser />)}
          />
          <Route path={Pages.profile.path} element={<DeskProfile />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/preferences/lessons" element={<Preferences />} />
          <Route path="/about" element={<DeskAbout info={buildInfo} />} />
          <Route
            path="/statistics/details"
            element={route(Pages.profile, <pages.profile />)}
          />
          <Route
            path={Pages.typingTest.path}
            element={route(Pages.typingTest, <pages.typingTest />)}
          />
          <Route path={Pages.help.path} element={<DeskHelp />} />
          <Route
            path="/help/typing"
            element={route(Pages.help, <pages.help />)}
          />
          <Route
            path={Pages.layouts.path}
            element={route(Pages.layouts, <pages.layouts />)}
          />
          <Route path="*" element={<Navigate to="/" replace={true} />} />
        </Routes>
      </Frame>
    </HashRouter>
  );
}

export function main(): void {
  createRoot(rootElement()).render(<App />);
}

/**
 * The static `index.html` has no server-rendered root element, so the app
 * creates it. The id is a css-module generated name, which is only known to
 * the bundle.
 */
function rootElement(): Element {
  let element = document.querySelector(Root.selector);
  if (element == null) {
    element = document.createElement("div");
    element.id = Root.selector.substring(1);
    document.body.append(element);
  }
  return element;
}
