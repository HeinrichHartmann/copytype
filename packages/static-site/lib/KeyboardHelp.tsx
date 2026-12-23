import { formatKey, useCommandList, useCommands } from "@keybr/commands";
import { useRef } from "react";
import { useIntl } from "react-intl";
import * as styles from "./AppShell.module.less";

export function KeyboardHelp() {
  const { locale } = useIntl();
  const de = locale.startsWith("de");
  const la = locale === "la";
  const label = la
    ? "Compendia clavium"
    : de
      ? "Tastenkürzel"
      : "Keyboard shortcuts";
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const list = useCommandList();
  function open() {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
  }
  useCommands([
    {
      name: "show-shortcuts",
      leader: "oh",
      description: la
        ? "Compendia clavium ostende"
        : de
          ? "Tastenkürzel anzeigen"
          : "Show the keyboard shortcuts",
      keys: ["Ctrl+H"],
      keepFocus: true,
      run: () => {
        returnTo.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        open();
      },
    },
  ]);
  // The cheat sheet is generated from the key bindings of the commands.
  const rows = [
    ...list
      .filter(({ keys }) => keys?.length)
      .map(({ name, keys, description, scope }) => [
        keys!.map(formatKey).join(" / "),
        scope === "typing"
          ? `${description} (${la ? "in campo scribendi" : de ? "im Schreibfeld" : "in the typing area"})`
          : description,
        name,
      ]),
    [
      "Ctrl+P",
      la
        ? "Mandatum nomine exsequere"
        : de
          ? "Befehl ausführen"
          : "Run a command by name",
      "execute-command",
    ],
    [
      "Tab / Shift+Tab",
      la
        ? "Ad proximum vel priorem locum transi"
        : de
          ? "Nächstes / vorheriges Bedienelement"
          : "Focus the next / previous control",
      "",
    ],
  ].filter(
    (row, index, all) =>
      all.findIndex((other) => other[2] === row[2]) === index,
  );
  return (
    <>
      <button
        ref={trigger}
        className={styles.helpButton}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        title={`${label} (?)`}
        onPointerDown={() => {
          returnTo.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
        }}
        onClick={(event) => {
          if (event.detail === 0) returnTo.current = trigger.current;
          open();
        }}
      >
        ?
      </button>
      <dialog
        ref={dialog}
        className={styles.helpDialog}
        aria-labelledby="keyboard-help-title"
        onClose={() => {
          (returnTo.current?.isConnected
            ? returnTo.current
            : trigger.current
          )?.focus({ preventScroll: true });
          returnTo.current = null;
        }}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Escape") {
            event.preventDefault();
            dialog.current?.close();
          }
        }}
      >
        <h2 id="keyboard-help-title">{label}</h2>
        <dl>
          {rows.map(([key, description, name]) => (
            <div key={name || description} title={name}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => dialog.current?.close()}>
          {la ? "Claude" : de ? "Schließen" : "Close"}
        </button>
      </dialog>
    </>
  );
}
