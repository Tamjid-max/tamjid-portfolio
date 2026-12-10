import assert from "node:assert/strict";
// Run: npm run check:agent
const { validate } = await import("../sanity/lib/agent-validate.ts");
const existing = new Map([["profile", "profile"], ["leadership-x", "leadership"], ["drafts.leadership-x", "leadership"]]);
const types = new Set(["profile", "leadership", "project"]);
const single = new Set(["profile"]);
const { ops, dropped } = validate([
  { action: "update", id: "leadership-x", set: [{ path: "startDate", value: "\"2025-01-01\"" }, { path: "_id", value: "\"hack\"" }, { path: "links[0].url", value: "https://x.y" }] },
  { action: "update", id: "drafts.leadership-x", set: [{ path: "role", value: "\"x\"" }] },
  { action: "update", id: "inbox.abc", set: [{ path: "a", value: "1" }] },
  { action: "delete", id: "profile" },
  { action: "delete", id: "leadership-x" },
  { action: "create", type: "project", fields: "{\"title\":\"T\",\"_id\":\"evil\"}" },
  { action: "create", type: "message", fields: "{}" },
  { action: "create", type: "profile", fields: "{}" },
], existing, types, single);
assert.deepEqual(ops, [
  { action: "update", id: "leadership-x", set: { startDate: "2025-01-01", "links[0].url": "https://x.y" }, unset: [] },
  { action: "delete", id: "leadership-x" },
  { action: "create", type: "project", fields: { title: "T" } },
]);
assert.equal(dropped.length, 5);
console.log("validate self-check passed");
