import { type Book } from "@keybr/content";
import { KeyboardOptions } from "@keybr/keyboard";
import { useSettings } from "@keybr/settings";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import {
  childCollections,
  collectionHref,
  collectionTitle,
  inCollection,
  libraryTexts,
} from "./collections.ts";
import { useFavorites } from "./favorites.ts";
import * as styles from "./LibraryFolders.module.less";
import { getShellStrings } from "./strings.ts";

/** How many covers a folder card previews. */
const previewCount = 4;

/**
 * The content of one folder, the same at every depth: its subfolders as
 * cards with a few covers as a preview (the whole card is the link), then its
 * texts as cover cards. On the library root, "My texts" is one folder among
 * the others.
 */
export function FolderGrid({
  parent = "",
  onOpen,
  withMine = false,
}: {
  readonly parent?: string;
  readonly onOpen: (book: Book) => void;
  readonly withMine?: boolean;
}) {
  const { locale } = useIntl();
  const strings = getShellStrings(locale);
  const { settings } = useSettings();
  const { language } = KeyboardOptions.from(settings);
  const { has, toggle } = useFavorites();
  const texts = libraryTexts(language);
  const folders = childCollections(texts, parent);
  const direct = texts.filter((text) => text.entry.collection === parent);
  return (
    <ul className={styles.grid}>
      {folders.map((id) => {
        const members = texts.filter((text) => inCollection(text, id));
        const title = collectionTitle(id, locale);
        const favorite = { kind: "folder", id } as const;
        const starred = has(favorite);
        const label = `${starred ? strings.removeFavorite : strings.addFavorite}: ${title}`;
        return (
          <li key={id} className={styles.item}>
            <Link className={styles.folder} to={collectionHref(id)}>
              <span className={styles.covers} aria-hidden="true">
                {members.slice(0, previewCount).map(({ book }) => (
                  <img
                    key={book.id}
                    src={book.coverImage}
                    alt=""
                    loading="lazy"
                  />
                ))}
              </span>
              <span className={styles.heading}>
                <strong>{title}</strong>
                <small>{members.length}</small>
              </span>
            </Link>
            <button
              type="button"
              className={styles.star}
              aria-pressed={starred}
              aria-label={label}
              title={label}
              onClick={() => toggle(favorite)}
            >
              <span aria-hidden="true">{starred ? "★" : "☆"}</span>
            </button>
          </li>
        );
      })}
      {withMine && (
        <li className={styles.item}>
          <Link
            className={`${styles.folder} ${styles.mine}`}
            to={collectionHref()}
            state={{ shelf: true }}
          >
            <span className={styles.heading}>
              <strong>{strings.myTexts}</strong>
            </span>
            <small>{strings.pasteOrImport}</small>
          </Link>
        </li>
      )}
      {direct.map(({ book, entry }) => (
        <li key={book.id} className={styles.item}>
          <button
            type="button"
            className={`${styles.folder} ${styles.text}`}
            onClick={() => onOpen(book)}
          >
            <img src={book.coverImage} alt="" loading="lazy" />
            <span className={styles.heading}>
              <strong>{entry.title}</strong>
              <small>{entry.edition ?? entry.author}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
