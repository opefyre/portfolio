import assert from "node:assert/strict";
import test from "node:test";
import { publishedProfile } from "./published-profile";

const companies = ["Snoonu", "British American Tobacco", "Unilever", "Smart Factory Planning"];
const html = `<script type="application/ld+json">${JSON.stringify({ "@graph": [{ "@type": "Person", name: "Profile owner", hasCredential: [{ name: "Existing credential" }] }] })}</script>` + companies.map(company => `<li class="career-row"><span class="career-company">${company}</span><ul class="career-positions"><li><span class="career-role">Operations &amp; engineering</span><span class="career-when">2024 to now</span></li></ul></li>`).join("");

test("fallback preserves employer order, decoded roles and the SFP description key", () => {
  const result = publishedProfile(html, "Profile owner");
  assert.deepEqual(result.experiences.map(row => row.company), companies);
  assert.equal(result.experiences[0].positions[0].title, "Operations & engineering");
  assert.equal(result.experiences[3].id, "smart-factory-planning");
  assert.deepEqual(result.certifications, [{ name: "Existing credential" }]);
});

test("an error page or a different identity cannot become profile content", () => {
  assert.throws(() => publishedProfile("<h1>Unavailable</h1>", "Profile owner"));
  assert.throws(() => publishedProfile(html, "Another person"));
});

test("missing employers or role text fail instead of silently shrinking the career", () => {
  assert.throws(() => publishedProfile(html.replace("British American Tobacco", ""), "Profile owner"));
  assert.throws(() => publishedProfile(html.replace("Operations &amp; engineering", ""), "Profile owner"));
});
