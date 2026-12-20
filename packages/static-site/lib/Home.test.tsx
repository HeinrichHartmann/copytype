import { test } from "node:test";
import { render } from "@testing-library/react";
import { equal, isNotNull } from "rich-assert";
import { accuracyPercent, Finish, wordsPerMinute } from "./Home.tsx";
import { getShellStrings } from "./strings.ts";

test("finish numbers", () => {
  const result = { time: 30000, length: 100, errors: 3 };
  equal(wordsPerMinute(result), 40);
  equal(accuracyPercent(result), 97);
  equal(wordsPerMinute({ ...result, time: 0 }), 0);
  equal(accuracyPercent({ ...result, length: 0 }), 100);
});

test("the finish says well done and points to the library", () => {
  const r = render(
    <Finish
      strings={getShellStrings("en")}
      result={{ time: 12000, length: 85, errors: 1 }}
      again={() => {}}
    />,
  );
  isNotNull(r.getByText("Well done."));
  isNotNull(r.getByText("85 words per minute"));
  isNotNull(r.getByText("99 %"));
  isNotNull(r.getByRole("link", { name: /Scroll down for the library/ }));
  r.unmount();
});
