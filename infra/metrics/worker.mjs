import paths from "./paths.json" with { type: "json" };

const allowedPaths = new Set(paths);
const tools = new Set(["/tools/batch-vs-flow/", "/tools/queue-capacity/", "/tools/bottleneck-finder/", "/tools/adjust-or-leave-it/", "/tools/faster-changeovers/", "/tools/project-delay-lab/", "/tools/ai-inspection-lab/", "/tools/move-less/", "/tools/shared-stock/"]);
const sources = new Set(["google", "bing", "duckduckgo", "internal", "external", "direct"]);
const origin = "https://abosh.io";

export function validateEvent(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  if (Object.keys(data).some(key => !["path", "event", "detail", "source"].includes(key))) return null;
  if (!allowedPaths.has(data.path) || !sources.has(data.source)) return null;
  if (data.event === "page_view" && data.detail === "") return data;
  if (data.event === "tool_use" && data.detail === "" && tools.has(data.path)) return data;
  if (data.event === "contact_click" && ["email", "linkedin"].includes(data.detail)) return data;
  return null;
}

async function readEvent(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 512) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const body = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  try { return validateEvent(JSON.parse(new TextDecoder().decode(body))); }
  catch { return null; }
}

const headers = { "Access-Control-Allow-Origin": origin, "Cache-Control": "no-store", Vary: "Origin" };
const service = {
  async fetch(request, env) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/event") return new Response(null, { status: 404 });
    if (request.headers.get("Origin") !== origin) return new Response(null, { status: 403 });
    if (request.headers.get("DNT") === "1" || request.headers.get("Sec-GPC") === "1") return new Response(null, { status: 204, headers });
    if (!(await env.EVENT_LIMIT.limit({ key: "abosh-counters" })).success) return new Response(null, { status: 429, headers });
    const event = await readEvent(request);
    if (!event) return new Response(null, { status: 400, headers });
    const day = new Date().toISOString().slice(0, 10);
    try {
      await env.DB.prepare(`INSERT INTO daily_counts(day,path,event,detail,source,count) VALUES(?,?,?,?,?,1)
        ON CONFLICT(day,path,event,detail,source) DO UPDATE SET count=count+1`)
        .bind(day, event.path, event.event, event.detail, event.source).run();
      return new Response(null, { status: 204, headers });
    } catch { return new Response(null, { status: 503, headers }); }
  },
  async scheduled(_controller, env) {
    const cutoff = new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10);
    await env.DB.prepare("DELETE FROM daily_counts WHERE day < ?").bind(cutoff).run();
  },
};
export default service;
