"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { METRICS_ENDPOINT, metricPath, metricSource, metricsAllowed, toolPaths, type MetricEvent } from "@/lib/site-metrics";

export function SiteMetrics() {
  const pathname = usePathname();
  const lastView = useRef<string | null>(null);
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const path = metricPath(pathname);
    const allowed = () => metricsAllowed(location.hostname, navigator.doNotTrack, !!(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl, navigator.webdriver);
    if (!path || !allowed()) return;
    const source = metricSource(document.referrer);
    const send = (event: MetricEvent["event"], detail: MetricEvent["detail"] = "") => {
      if (!allowed()) return;
      const body: MetricEvent = { path, event, detail, source };
      void fetch(METRICS_ENDPOINT, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "text/plain" }, credentials: "omit", referrerPolicy: "no-referrer", keepalive: true }).catch(() => {});
    };
    const view = () => {
      if (document.visibilityState !== "visible" || lastView.current === path) return;
      lastView.current = path;
      seen.current.clear();
      send("page_view");
    };
    const interaction = (event: Event) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const control = event.target.closest("button,input,select");
      if (toolPaths.has(path) && control?.closest(".bf-module,[data-tool-module]") && !seen.current.has("tool_use")) {
        seen.current.add("tool_use");
        send("tool_use");
      }
      if (event.type !== "click") return;
      const link = event.target.closest("a");
      if (!link) return;
      let detail: "email" | "linkedin" | null = null;
      if (link.protocol === "mailto:") detail = "email";
      else if (["www.linkedin.com", "linkedin.com"].includes(link.hostname)) detail = "linkedin";
      if (detail && !seen.current.has(detail)) { seen.current.add(detail); send("contact_click", detail); }
    };
    view();
    document.addEventListener("visibilitychange", view);
    document.addEventListener("click", interaction, true);
    document.addEventListener("change", interaction, true);
    return () => {
      document.removeEventListener("visibilitychange", view);
      document.removeEventListener("click", interaction, true);
      document.removeEventListener("change", interaction, true);
    };
  }, [pathname]);
  return null;
}
