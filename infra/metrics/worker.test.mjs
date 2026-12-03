import assert from "node:assert/strict";
import { test } from "node:test";
import worker, { validateEvent } from "./worker.mjs";
import { toolPaths } from "../../lib/site-metrics.ts";

const event = { path: "/", event: "page_view", detail: "", source: "google" };
test("only known public paths and fixed event categories can reach storage", () => {
  assert.deepEqual(validateEvent(event), event);
  for (const bad of [
    { ...event, path: "/?email=private@example.com" },
    { ...event, path: "/unknown-personal-path/" },
    { ...event, source: "https://private.example.com/a-secret" },
    { ...event, input: "private text" },
    { ...event, event: "tool_use" },
    { ...event, event: "contact_click", detail: "private@example.com" },
  ]) assert.equal(validateEvent(bad), null);
  assert.ok(validateEvent({ ...event, event: "tool_use", path: "/tools/batch-vs-flow/" }));
  for (const path of toolPaths) assert.ok(validateEvent({ ...event, event: "tool_use", path }));
});

test("invalid origins, oversized requests and privacy signals never write counters", async () => {
  let writes = 0;
  const env = { EVENT_LIMIT: { limit: async () => ({ success: true }) }, DB: { prepare: () => { writes++; throw new Error("must not write"); } } };
  const request = (body, extra = {}) => new Request("https://metrics.example/event", { method: "POST", headers: { Origin: "https://abosh.io", ...extra }, body });
  assert.equal((await worker.fetch(request(JSON.stringify(event), { Origin: "https://other.example" }), env)).status, 403);
  assert.equal((await worker.fetch(request(JSON.stringify(event), { "Sec-GPC": "1" }), env)).status, 204);
  assert.equal((await worker.fetch(request(JSON.stringify(event), { DNT: "1" }), env)).status, 204);
  assert.equal((await worker.fetch(request("x".repeat(513)), env)).status, 400);
  assert.equal((await worker.fetch(request("invalid JSON"), env)).status, 400);
  assert.equal(writes, 0);
});

test("stored values contain only the UTC day and approved aggregate dimensions", async () => {
  let stored;
  const env = { EVENT_LIMIT: { limit: async () => ({ success: true }) }, DB: { prepare: () => ({ bind: (...values) => ({ run: async () => { stored = values; } }) }) } };
  const response = await worker.fetch(new Request("https://metrics.example/event", { method: "POST", headers: { Origin: "https://abosh.io", "CF-Connecting-IP": "192.0.2.1" }, body: JSON.stringify(event) }), env);
  assert.equal(response.status, 204);
  assert.deepEqual(stored, [new Date().toISOString().slice(0, 10), "/", "page_view", "", "google"]);
  assert.equal(response.headers.get("Set-Cookie"), null);
});
