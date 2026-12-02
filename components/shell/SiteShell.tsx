"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LiquidNav } from "@/components/nav/LiquidNav";
import { SmoothScroll } from "./SmoothScroll";
import { RouteChangeHandler } from "./transitions";
import { lensStageRequested, subscribeToLensProximity } from "@/components/lens/anchors";
import { SiteMetrics } from "./SiteMetrics";

// Load WebGL only as a lens anchor approaches the viewport.
const LensStage = dynamic(() => import("@/components/lens/LensStage"), { ssr: false });

let webgl2: boolean | null = null;
function webgl2Available() {
  if (webgl2 !== null) return webgl2;
  webgl2 = probeWebgl2();
  return webgl2;
}
function probeWebgl2() {
  try {
    const c = document.createElement("canvas");
    // Keep the existing still when the browser flags a slow graphics path,
    // such as software rendering. A context alone does not mean responsive 3D.
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const noopSubscribe = () => () => {};

/**
 * Retain the interactive lens where WebGL can run responsively. Use the
 * existing still for unavailable contexts or sustained rendering stalls.
 */
function LensHost() {
  const requested = useSyncExternalStore(subscribeToLensProximity, lensStageRequested, () => false);
  // Server + hydration render "pending"; the client then probes once.
  const detected = useSyncExternalStore(
    noopSubscribe,
    () => (webgl2Available() ? "webgl" : "fallback"),
    () => "pending",
  );
  const [lost, setLost] = useState(false);
  const mode = lost ? "fallback" : requested ? detected : "pending";
  useEffect(() => {
    document.documentElement.dataset.lens = mode;
    if (mode === "fallback") {
      // The WebGL planes no longer replace these images after a context
      // loss or a performance fallback. Show the real DOM images again.
      document.querySelectorAll<HTMLElement>('.gl-image[data-gl="ready"]').forEach(el => { delete el.dataset.gl; });
    }
  }, [mode]);
  if (mode === "webgl") return <LensStage onUnavailable={() => setLost(true)} />;
  return null;
}

/** Persistent chrome shared by every page: studio light, lens, nav, scroll. */
export function SiteShell() {
  return (
    <>
      <div className="studio-light" aria-hidden="true" />
      <LensHost />
      <LiquidNav />
      <SmoothScroll />
      <RouteChangeHandler />
      <SiteMetrics />
    </>
  );
}
