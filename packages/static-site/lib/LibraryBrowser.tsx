import { useEffect } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import {
  childCollections,
  collectionHref,
  collectionPath,
  collectionTitle,
  searchLibrary,
} from "./collections.ts";
import { CustomShelf } from "./CustomShelf.tsx";
import { KeyboardHelp } from "./KeyboardHelp.tsx";
import { Volumes } from "./next/Volumes.tsx";
import { useCatalog } from "./next/ways.ts";

export function LibraryBrowser() {
  const { locale, strings, texts, resume, open, bookWay, folderWay } =
    useCatalog();
  const collection = (useParams()["*"] ?? "").replace(/\/$/, "");
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const searching = query.trim().length > 0;
  const all = collection === "all";
  const root = !collection && !searching;
  const { state } = useLocation();
  const custom = root && (state?.shelf || state?.saved != null);
  useEffect(() => {
    if (custom) {
      document
        .getElementById("custom-shelf")
        ?.scrollIntoView?.({ block: "start" });
    } else {
      document.documentElement.scrollTop = 0;
    }
  }, [collection, custom, state]);
  const path = all ? [] : collectionPath(collection, locale);
  const works = searching
    ? searchLibrary(texts, query, locale)
    : all
      ? texts
      : texts.filter(({ entry }) => entry.collection === collection);
  const items = [
    ...(!searching && !all
      ? childCollections(texts, collection).map(folderWay)
      : []),
    ...works.map(bookWay),
  ];
  return (
    <div className="nx-catalog">
      <header>
        <div>
          {!root && (
            <nav aria-label={strings.libraryLocation}>
              <Link to={collectionHref()}>{strings.library}</Link>
              {(searching ? path : path.slice(0, -1)).map(({ id, title }) => (
                <span key={id}>
                  {" "}
                  / <Link to={collectionHref(id)}>{title}</Link>
                </span>
              ))}
            </nav>
          )}
          <h1>
            {searching
              ? strings.searchResults
              : all
                ? strings.allTexts
                : collection
                  ? collectionTitle(collection, locale)
                  : strings.library}
          </h1>
        </div>
        <input
          type="search"
          aria-label={strings.searchLibrary}
          placeholder={strings.searchHint}
          title={strings.searchLibrary}
          value={query}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setParams(value ? { q: value } : {}, { replace: true });
          }}
        />
        {!all && (
          <Link to={collectionHref("all")}>
            {strings.allTexts} ({texts.length}) ↗
          </Link>
        )}
        {root && (
          <Link to={collectionHref()} state={{ shelf: true }}>
            {strings.myTexts} ↓
          </Link>
        )}
      </header>
      {root && resume && (
        <button className="nx-resume" onClick={() => open(resume)}>
          {strings.continueReading}: {resume.title} →
        </button>
      )}
      {items.length ? (
        <Volumes items={items} />
      ) : (
        <p>{searching ? strings.noSearchResults : strings.emptyLibrary}</p>
      )}
      {root && <CustomShelf />}
      <div className="nx-library-help">
        <KeyboardHelp />
      </div>
    </div>
  );
}
