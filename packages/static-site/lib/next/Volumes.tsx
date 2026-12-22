import "./library.less";
import {
  mdiFeather,
  mdiFlowerTulipOutline,
  mdiMusicNote,
  mdiSailBoat,
  mdiStarFourPointsOutline,
  mdiWeatherSunset,
} from "@mdi/js";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { favoriteKey, useFavorites } from "../favorites.ts";
import { getShellStrings } from "../strings.ts";
import { type Way } from "./ways.ts";

const stamps: Record<string, string> = {
  fiction: mdiSailBoat,
  poetry: mdiFeather,
  songs: mdiMusicNote,
  bible: mdiStarFourPointsOutline,
  wisdom: mdiWeatherSunset,
};

export function Volumes({ items }: { readonly items: readonly Way[] }) {
  const { has, toggle } = useFavorites();
  const strings = getShellStrings(useIntl().locale);
  return (
    <ul className="nx-volumes">
      {items.map((way) => {
        const { favorite, title, note, form, category } = way;
        const starred = has(favorite);
        const label = `${starred ? strings.removeFavorite : strings.addFavorite}: ${title}`;
        const content = (
          <>
            {form === "shelf" ? (
              <span className="nx-spines" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <span
                className={
                  form === "page" ? "wu-card wu-paper nx-sheet" : "nx-binding"
                }
                aria-hidden="true"
              >
                <strong>{title}</strong>
                <svg viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d={stamps[category ?? ""] ?? mdiFlowerTulipOutline}
                  />
                </svg>
              </span>
            )}
            <span>{title}</span>
            <small>{note}</small>
          </>
        );
        return (
          <li key={favoriteKey(favorite)}>
            {"to" in way ? (
              <Link className="nx-object" to={way.to}>
                {content}
              </Link>
            ) : (
              <button
                type="button"
                className="nx-object"
                onClick={() => way.run()}
              >
                {content}
              </button>
            )}
            <button
              type="button"
              className="nx-star"
              aria-label={label}
              title={label}
              aria-pressed={starred}
              onClick={() => toggle(favorite)}
            >
              {starred ? "★" : "☆"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
