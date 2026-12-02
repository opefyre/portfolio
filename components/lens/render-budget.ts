/** A sustained render cost above 50ms leaves too little time for input. */
export function createRenderBudget() {
  let warmup = 2;
  const recent: number[] = [];
  return (durationMs: number) => {
    if (!Number.isFinite(durationMs) || durationMs < 0) return false;
    // Do not classify a device from its initial shader compilation alone.
    if (warmup > 0) { warmup -= 1; return false; }
    recent.push(durationMs);
    if (recent.length > 8) recent.shift();
    return recent.length === 8 && recent.filter(duration => duration > 50).length >= 6;
  };
}
