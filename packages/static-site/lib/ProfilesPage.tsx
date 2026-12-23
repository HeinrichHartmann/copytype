import { ScreenFrame, usePageData } from "@keybr/pages-shared";
import { useEffect, useRef, useState } from "react";
import {
  addProfile,
  avatars,
  canRemoveProfile,
  cleanName,
  deleteProfileData,
  type Profile,
  profileAvatar,
  rawStorage,
  readRegistry,
  type Registry,
  removeProfile,
  renameProfile,
  selectProfile,
  setAvatar,
  writeRegistry,
} from "./profiles.ts";
import * as styles from "./ProfilesPage.module.less";
import { getShellStrings, type ShellStrings } from "./strings.ts";

/** The shown name of a profile; the default profile may have no name. */
export function profileName(
  profile: Profile | undefined,
  strings: ShellStrings,
): string {
  return profile?.name || strings.defaultProfileName;
}

/** Reloads the app on the current page with the new profile's storage. */
export function reloadHere() {
  window.location.reload();
}

/** A standalone page with the profile list, used by the tests. */
export default function ProfilesPage(props: {
  readonly reload?: () => void;
  readonly confirm?: (message: string) => boolean;
}) {
  const strings = getShellStrings(usePageData().locale);
  useEffect(() => {
    document.title = strings.whoIsTyping;
  }, [strings]);
  return (
    <ScreenFrame title={strings.whoIsTyping}>
      <ProfileList {...props} />
    </ScreenFrame>
  );
}

/**
 * The top of the profile page: every profile of this browser, to switch to
 * another person, add, rename (click the name), pick an avatar (click the
 * avatar) or delete one. Switching reloads the app, so that every part of
 * it reads the storage of the new profile from the start.
 */
export function ProfileList({
  reload = reloadHere,
  initiallyAdding = false,
  onCloseAdd,
  onChange,
  confirm = (message: string) => window.confirm(message),
}: {
  readonly reload?: () => void;
  readonly onChange?: (registry: Registry) => void;
  readonly initiallyAdding?: boolean;
  readonly onCloseAdd?: () => void;
  readonly confirm?: (message: string) => boolean;
}) {
  const strings = getShellStrings(usePageData().locale);
  const raw = rawStorage();
  const [registry, setRegistry] = useState(() => readRegistry(raw.local));
  const [editing, setEditing] = useState<string | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(initiallyAdding);
  const addButton = useRef<HTMLButtonElement>(null);

  const save = (next: Registry) => {
    if (raw.local != null) {
      writeRegistry(raw.local, next);
    }
    setRegistry(next);
    onChange?.(next);
  };

  const switchTo = (id: string) => {
    save(selectProfile(registry, id));
    reload();
  };

  const rename = (id: string) => {
    if (cleanName(draft) !== "") {
      save(renameProfile(registry, id, draft));
    }
    setEditing(null);
  };

  const remove = async (profile: Profile) => {
    const name = profileName(profile, strings);
    if (!confirm(strings.confirmRemoveProfile.replace("{name}", name))) {
      return;
    }
    save(removeProfile(registry, profile.id));
    await deleteProfileData(profile.id, {
      ...raw,
      cookies: { set: (cookie) => (document.cookie = cookie) },
    });
  };

  const closeAdd = () => {
    setAdding(false);
    onCloseAdd?.();
    addButton.current?.focus();
  };

  return (
    <section className={styles.profiles} aria-label={strings.whoIsTyping}>
      <h2 className={styles.heading}>{strings.whoIsTyping}</h2>
      <ul className={styles.list}>
        {registry.profiles.map((profile) => {
          const current = profile.id === registry.current;
          const name = profileName(profile, strings);
          return (
            <li
              key={profile.id}
              className={styles.profile}
              aria-current={current ? "true" : undefined}
            >
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.avatar}
                  title={strings.pickAvatar}
                  aria-label={`${strings.pickAvatar}: ${name}`}
                  aria-expanded={picking === profile.id}
                  onClick={() =>
                    setPicking(picking === profile.id ? null : profile.id)
                  }
                >
                  {profileAvatar(profile)}
                </button>
                {editing === profile.id ? (
                  <form
                    className={styles.editor}
                    onSubmit={(event) => {
                      event.preventDefault();
                      rename(profile.id);
                    }}
                  >
                    <input
                      className={styles.rename}
                      size={16}
                      maxLength={40}
                      value={draft}
                      title={strings.renameProfile}
                      autoFocus={true}
                      onChange={(event) => setDraft(event.currentTarget.value)}
                      onBlur={() => rename(profile.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setEditing(null);
                        }
                      }}
                    />
                  </form>
                ) : (
                  <button
                    type="button"
                    className={styles.name}
                    title={strings.renameProfile}
                    onClick={() => {
                      setDraft(name);
                      setEditing(profile.id);
                    }}
                  >
                    {name}
                    <svg
                      aria-hidden="true"
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <path d="M2 14l1-4 9-9 3 3-9 9-4 1ZM10 3l3 3" />
                    </svg>
                  </button>
                )}
                {current ? (
                  <span className={styles.current}>{strings.profileInUse}</span>
                ) : (
                  <button
                    className={styles.action}
                    type="button"
                    onClick={() => switchTo(profile.id)}
                  >
                    {strings.switchProfile}
                  </button>
                )}
                {canRemoveProfile(registry, profile.id) && (
                  <button
                    className={styles.action}
                    type="button"
                    onClick={() => void remove(profile)}
                  >
                    {strings.removeProfile}
                  </button>
                )}
              </div>
              {picking === profile.id && (
                <AvatarChoices
                  selected={profileAvatar(profile)}
                  onPick={(avatar) => {
                    save(setAvatar(registry, profile.id, avatar));
                    setPicking(null);
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
      <button
        ref={addButton}
        className={styles.add}
        type="button"
        aria-expanded={adding}
        onClick={() => {
          setPicking(null);
          if (adding) closeAdd();
          else setAdding(true);
        }}
      >
        <span aria-hidden="true">{adding ? "−" : "+"}</span>
        {strings.addProfile}
      </button>
      {adding && (
        <NewProfile
          strings={strings}
          registry={registry}
          onCancel={closeAdd}
          onSave={(next) => {
            save(next);
            closeAdd();
          }}
        />
      )}
      <p className={styles.note}>{strings.profilesNote}</p>
    </section>
  );
}

function NewProfile({
  strings,
  registry,
  onCancel,
  onSave,
}: {
  strings: ShellStrings;
  registry: Registry;
  onCancel: () => void;
  onSave: (next: Registry) => void;
}) {
  const [name, setName] = useState("");
  const [avatar, setPicture] = useState(
    () =>
      avatars.find(
        (picture) =>
          !registry.profiles.some(
            (profile) => profileAvatar(profile) === picture,
          ),
      ) ?? avatars[0],
  );
  const [picking, setPicking] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  return (
    <form
      className={styles.newProfile}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (picking) {
            setPicking(false);
            field.current?.focus();
          } else {
            onCancel();
          }
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (cleanName(name)) {
          const next = addProfile(registry, name);
          onSave(
            setAvatar(next, next.profiles[next.profiles.length - 1].id, avatar),
          );
        }
      }}
    >
      <div className={styles.row}>
        <button
          type="button"
          className={styles.avatar}
          aria-label={strings.pickAvatar}
          title={strings.pickAvatar}
          aria-expanded={picking}
          onClick={() => setPicking(!picking)}
        >
          {avatar}
        </button>
        <input
          ref={field}
          className={styles.newName}
          autoFocus={true}
          maxLength={40}
          value={name}
          placeholder={strings.newProfileName}
          aria-label={strings.newProfileName}
          onChange={(event) => setName(event.currentTarget.value)}
        />
        <div className={styles.row}>
          <button type="button" className={styles.action} onClick={onCancel}>
            {strings.cancel}
          </button>
          <button
            type="submit"
            className={styles.save}
            disabled={!cleanName(name)}
          >
            {strings.saveName}
          </button>
        </div>
      </div>
      {picking && (
        <AvatarChoices
          selected={avatar}
          onPick={(picture) => {
            setPicture(picture);
            setPicking(false);
            field.current?.focus();
          }}
        />
      )}
    </form>
  );
}

function AvatarChoices({
  selected,
  onPick,
}: {
  selected: string;
  onPick: (avatar: string) => void;
}) {
  return (
    <div className={styles.avatars} role="group">
      {avatars.map((avatar) => (
        <button
          key={avatar}
          type="button"
          className={styles.avatar}
          aria-pressed={selected === avatar}
          onClick={() => onPick(avatar)}
        >
          {avatar}
        </button>
      ))}
    </div>
  );
}
