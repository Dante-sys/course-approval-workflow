import { test } from "node:test";
import assert from "node:assert/strict";
import { demo, isCourseList, transition, next, states } from "../src/workflow.ts";
const stamp = "2026-11-27T10:30:00Z";
test("submit, return with trimmed reason, resubmit and approve", () => {
  const draft = demo().find(row => row.status === "draft");
  const submitted = transition(draft, "review", "", stamp);
  const returned = transition(submitted, "changes", "  Add outcomes.  ", stamp);
  const approved = transition(transition(returned, "review", "", stamp), "approved", "Confirmed", stamp);
  assert.equal(approved.status, "approved");
  assert.equal(approved.history.length, 4);
  assert.deepEqual(approved.history[1], { to: "changes", note: "Add outcomes.", at: stamp });
  assert.equal(draft.history.length, 0);
});
test("every invalid transition fails", () => {
  for (const course of demo()) for (const to of states) {
    if (!next[course.status].includes(to)) assert.throws(() => transition(course, to, "A valid reason"), /not allowed/);
  }
});
test("return reason is mandatory; notes are bounded", () => {
  const submitted = demo()[0];
  assert.throws(() => transition(submitted, "changes", " \n "), /reason/);
  assert.throws(() => transition(submitted, "approved", "x".repeat(401)), /400/);
});
test("fixtures round-trip and invalid browser data is rejected", () => {
  const rows = demo();
  assert.ok(isCourseList(JSON.parse(JSON.stringify(rows))));
  assert.ok(!isCourseList([rows[0], rows[0]]));
  assert.ok(!isCourseList([{ ...rows[0], history: [{ to: "review", note: "", at: "bad" }] }]));
  assert.ok(!isCourseList([{ ...rows[0], status: "unknown" }]));
});
