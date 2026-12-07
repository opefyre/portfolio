import paths from "@/infra/metrics/paths.json";

export const METRICS_ENDPOINT = "https://abosh-site-metrics.opefyre.workers.dev/event";
export const metricPaths = new Set(paths);
export const toolPaths = new Set(["/tools/batch-vs-flow/", "/tools/queue-capacity/", "/tools/bottleneck-finder/", "/tools/adjust-or-leave-it/", "/tools/faster-changeovers/", "/tools/project-delay-lab/", "/tools/ai-inspection-lab/", "/tools/move-less/", "/tools/shared-stock/"]);
export type MetricSource = "google" | "bing" | "duckduckgo" | "internal" | "external" | "direct";
export type MetricEvent = { path: string; event: "page_view" | "tool_use" | "contact_click"; detail: "" | "email" | "linkedin"; source: MetricSource };

export function metricPath(pathname: string) {
  const path = pathname === "/" ? "/" : `${pathname.replace(/\/$/, "")}/`;
  return metricPaths.has(path) ? path : null;
}

export function metricSource(referrer: string): MetricSource {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (["abosh.io", "www.abosh.io"].includes(host)) return "internal";
    const google = ["google.com", "google.de", "google.co.uk", "google.fr", "google.ca", "google.com.au", "google.es", "google.it", "google.nl", "google.co.in"];
    if (google.some(domain => host === domain || host.endsWith(`.${domain}`))) return "google";
    if (host === "bing.com" || host.endsWith(".bing.com")) return "bing";
    if (host === "duckduckgo.com" || host.endsWith(".duckduckgo.com")) return "duckduckgo";
    return "external";
  } catch { return "direct"; }
}

export function metricsAllowed(hostname: string, dnt: string | null, gpc: boolean, automated: boolean) {
  return hostname === "abosh.io" && dnt !== "1" && !gpc && !automated;
}
