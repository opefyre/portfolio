# Aggregate site counters

Approved by the owner on 2 December 2026. The collector uses the existing Opefyre Cloudflare account and its included Workers/D1 allowance. It adds no paid subscription. The website itself remains on Firebase; the domain's DNS is in the separate Abolfazl73 account.

## What is counted

- `page_view`: once when a public page becomes visible; SPA page changes count too.
- `tool_use`: first trusted click/change on a control inside one of the three operations tools during that page visit. Automatic playback does not count.
- `contact_click`: first email or LinkedIn contact-link click per type during that page visit. This is an intent signal, not a delivered message or a lead.

The dimensions are UTC day, approved public path, fixed event/detail labels and a coarse referring-source bucket. Internal SPA navigation retains the document's original referrer bucket. The records cannot identify visitors, join visits, measure unique users or attribute a contact to a prior session. Direct also includes missing referrer information. Search-source counts are not a substitute for GSC clicks.

There are no cookies, browser storage, user IDs, IP fields, user-agent/device fields, recordings, form/input values, full referrers or query strings in the counters. Browser requests omit credentials and referrers. DNT, GPC, automated browsers and localhost previews suppress collection. Blocking and failed requests cause undercounting. Origins and known paths are checked; they do not prove a request came from a person. The rate limiter is approximate per Cloudflare location, not a unique-visitor counter or a strict spending cap.

Only aggregate rows are persisted. Public endpoints cannot read them. Cloudflare account access is required for queries. Worker observability/request logs are disabled for this service; Cloudflare still processes network information as the hosting provider. Daily cleanup removes totals older than 180 days.

## Maintain and deploy

After adding, removing or renaming public URLs:

1. Build and verify the site export.
2. Run `node scripts/prepare-metrics-paths.mjs`. Review `paths.json`; it contains only the current sitemap paths.
3. Run `node --import tsx --test lib/site-metrics.test.ts infra/metrics/worker.test.mjs`.
4. Deploy the collector with `npx wrangler@4.170.0 deploy --config infra/metrics/wrangler.jsonc` using the existing Opefyre login. Do not refresh or widen authentication just because Wrangler suggests optional scopes.
5. Publish the site bundle and verify requests against the exact CSP allowlist origin.

For fresh setup, apply `schema.sql` to the configured D1 database before deploying. Database name/ID and account ID in the config are identifiers, not credentials. Keep tokens out of source.

Read totals through the private D1 console or the same Wrangler config. Example query:

```sql
SELECT event, SUM(count) AS events
FROM daily_counts
WHERE day >= date('now', '-27 days')
GROUP BY event;
```

Group by `path`, `source` or `detail` for the relevant breakdown. Report page views, tool activations and contact-link clicks separately. Never label them sessions, unique people, completed messages or revenue.
