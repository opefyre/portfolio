/** Stop expensive animation when CPU work or sustained frame delays make it unusable. */
export function createRenderBudget() {
  let warmup = 2;
  const recent: number[] = [];
  return (durationMs: number, frameIntervalMs = 0) => {
    if (!Number.isFinite(durationMs) || durationMs < 0 || !Number.isFinite(frameIntervalMs) || frameIntervalMs < 0) return false;
    // Do not classify a device from its initial shader compilation alone.
    if (warmup > 0) { warmup -= 1; return false; }
    // GPU work can finish after advance() returns. Below ten frames per second
    // for most of this window is also too slow, even with cheap CPU submission.
    recent.push(durationMs > 50 || frameIntervalMs > 100 ? 1 : 0);
    if (recent.length > 8) recent.shift();
    return recent.length === 8 && recent.reduce((sum, slow) => sum + slow, 0) >= 6;
  };
}
