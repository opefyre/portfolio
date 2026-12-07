import assert from "node:assert/strict";
import { test } from "node:test";
import { metricPath, metricSource, metricsAllowed, toolPaths } from "./site-metrics";

test("all nine tools have approved aggregate-counter paths", () => {
  assert.equal(toolPaths.size, 9);
  for (const path of toolPaths) assert.equal(metricPath(path), path);
});

test("only known public paths are accepted; queries and fragments are not recorded", () => {
  assert.equal(metricPath("/notes/yamazumi-chart"), "/notes/yamazumi-chart/");
  assert.equal(metricPath("/notes/yamazumi-chart/?email=private@example.com"), null);
  assert.equal(metricPath("/notes/yamazumi-chart/#personal-value"), null);
  assert.equal(metricPath("/not-a-public-page"), null);
});
test("referrers become fixed labels without retaining the URL", () => {
  assert.equal(metricSource("https://www.google.de/search?q=private+query"), "google");
  assert.equal(metricSource("https://www.bing.com/search?q=private"), "bing");
  assert.equal(metricSource("https://abosh.io/notes/?q=private"), "internal");
  assert.equal(metricSource("https://private.example.com/a-secret"), "external");
  assert.equal(metricSource("https://notgoogle.com"), "external");
  assert.equal(metricSource(""), "direct");
});
test("previews, automated browsers and privacy preferences suppress collection", () => {
  assert.equal(metricsAllowed("abosh.io", null, false, false), true);
  assert.equal(metricsAllowed("localhost", null, false, false), false);
  assert.equal(metricsAllowed("127.0.0.1", null, false, false), false);
  assert.equal(metricsAllowed("abosh.io", "1", false, false), false);
  assert.equal(metricsAllowed("abosh.io", null, true, false), false);
  assert.equal(metricsAllowed("abosh.io", null, false, true), false);
});
