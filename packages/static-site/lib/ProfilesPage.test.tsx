import { test } from "node:test";
import { PageDataContext } from "@keybr/pages-shared";
import { cleanup, render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { deepEqual, equal, isNull } from "rich-assert";
import { createPageData } from "./locale.ts";
import { ProfileStorage, readRegistry } from "./profiles.ts";
import ProfilesPage from "./ProfilesPage.tsx";

test.beforeEach(() => {
  localStorage.clear();
});

test.afterEach(() => {
  cleanup();
});

function renderPage(confirmed = true) {
  const reloads: number[] = [];
  const r = render(
    <PageDataContext.Provider value={createPageData("en")}>
      <ProfilesPage reload={() => reloads.push(1)} confirm={() => confirmed} />
    </PageDataContext.Provider>,
  );
  return { r, reloads };
}

test("add a profile, switch to it, rename the default one", async () => {
  const { r, reloads } = renderPage();
  r.getByText("Default");
  r.getByText("Typing now");
  await userEvent.click(r.getByRole("button", { name: "Add profile" }));
  await userEvent.type(r.getByRole("textbox", { name: "Name" }), "Anna");
  await userEvent.click(r.getByRole("button", { name: "Pick a picture" }));
  await userEvent.click(r.getByRole("button", { name: "🦄" }));
  await userEvent.keyboard("{Enter}");
  equal(readRegistry(localStorage).profiles[1].avatar, "🦄");
  r.getByText("Anna");
  equal(reloads.length, 0);
  await userEvent.click(r.getByRole("button", { name: "Switch" }));
  equal(reloads.length, 1);
  const registry = readRegistry(localStorage);
  equal(
    registry.profiles.find(({ id }) => id === registry.current)?.name,
    "Anna",
  );
  // Rename the default profile.
  await userEvent.click(r.getByRole("button", { name: "Default" }));
  const field = r.getByRole("textbox", { name: "Click to rename" });
  await userEvent.clear(field);
  await userEvent.type(field, "Dad{Enter}");
  deepEqual(
    readRegistry(localStorage).profiles.map(({ name }) => name),
    ["Dad", "Anna"],
  );
});

test("cancel a new profile without saving its draft", async () => {
  const { r } = renderPage();
  const add = r.getByRole("button", { name: "Add profile" });
  isNull(r.queryByRole("textbox"));
  await userEvent.click(add);
  await userEvent.keyboard("Anna{Escape}");
  equal(document.activeElement === add, true);
  equal(readRegistry(localStorage).profiles.length, 1);
  await userEvent.click(add);
  equal(r.getByDisplayValue(""), r.getByRole("textbox"));
});

test("delete another profile with its data", async () => {
  const { r } = renderPage();
  await userEvent.click(r.getByRole("button", { name: "Add profile" }));
  await userEvent.keyboard("Ben{Enter}");
  const ben = readRegistry(localStorage).profiles[1];
  new ProfileStorage(localStorage, ben.id).setItem("settings", "{}");
  localStorage.setItem("settings", "dad");
  await userEvent.click(r.getByRole("button", { name: "Delete" }));
  isNull(r.queryByText("Ben"));
  equal(readRegistry(localStorage).profiles.length, 1);
  isNull(new ProfileStorage(localStorage, ben.id).getItem("settings"));
  equal(localStorage.getItem("settings"), "dad");
});

test("nothing is deleted without confirmation", async () => {
  const { r } = renderPage(false);
  await userEvent.click(r.getByRole("button", { name: "Add profile" }));
  await userEvent.keyboard("Ben{Enter}");
  await userEvent.click(r.getByRole("button", { name: "Delete" }));
  r.getByText("Ben");
});

test("pick an avatar", async () => {
  const { r } = renderPage();
  await userEvent.click(
    r.getByRole("button", { name: "Pick a picture: Default" }),
  );
  await userEvent.click(r.getByRole("button", { name: "🦄" }));
  equal(readRegistry(localStorage).profiles[0].avatar, "🦄");
});
