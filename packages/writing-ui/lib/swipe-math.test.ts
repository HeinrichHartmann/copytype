import { equal } from "node:assert/strict";
import { test } from "node:test";
import { classify, decide, drag } from "./swipe-math.ts";

test("classify: a tap, a sideways move and a scroll", () => {
  equal(classify(3, 2), null);
  equal(classify(40, 10), "x");
  equal(classify(20, 20), "y");
  equal(classify(2, -60), "y");
});

test("drag: resists where there is no card", () => {
  equal(drag(40, true, true), 40);
  equal(drag(40, false, true), 10);
  equal(drag(-40, true, false), -10);
  equal(drag(-40, false, true), -40);
});

test("decide: far or fast turns, otherwise settle back", () => {
  const base = { dt: 400, width: 300, canPrevious: true, canNext: true };
  equal(decide({ ...base, dx: -100 }), 1);
  equal(decide({ ...base, dx: 100 }), -1);
  equal(decide({ ...base, dx: -30 }), 0);
  // A short but fast flick.
  equal(decide({ ...base, dx: -40, dt: 50 }), 1);
  // No card in that direction.
  equal(decide({ ...base, dx: 100, canPrevious: false }), 0);
  equal(decide({ ...base, dx: -100, canNext: false }), 0);
});
