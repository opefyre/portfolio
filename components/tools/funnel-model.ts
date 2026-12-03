export type Point = Readonly<{ x: number; z: number }>;
export type Choice = 'leave' | 'correct';
export type Setup = 'steady' | 'shift';
export type Drop = Readonly<{
  number: number;
  choice: Choice;
  before: Point;
  funnel: Point;
  landing: Point;
  shift: Point;
  miss: number;
}>;

export const DROP_COUNT = 20;
export const FLIGHT_MS = 1600;
export const SHIFT_START = 11;
export const SHIFT_MM = 3;
export const SCATTER_SD_MM = 1.15;
export const SEED = 20261203;

/** Fixed teaching sequence, independent normal offsets in the two axes. */
export function makeOffsets(count: number, seed = SEED): Point[] {
  let state = seed >>> 0;
  function random() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return Array.from({ length: count }, () => {
    const radius = Math.sqrt(-2 * Math.log(1 - random())) * SCATTER_SD_MM;
    const angle = 2 * Math.PI * random();
    return { x: radius * Math.cos(angle), z: radius * Math.sin(angle) };
  });
}

export const OFFSETS = makeOffsets(DROP_COUNT);

/** Rule 2: subtract the last landing error from the CURRENT funnel position. */
export function simulate(choices: readonly Choice[], setup: Setup, offsets: readonly Point[] = OFFSETS): Drop[] {
  if (choices.length > offsets.length) throw new RangeError('Not enough drop offsets');
  const drops: Drop[] = [];
  let funnel: Point = { x: 0, z: 0 };
  for (let i = 0; i < choices.length; i++) {
    const before = funnel;
    const previous = drops[i - 1];
    if (choices[i] === 'correct' && previous) {
      funnel = { x: funnel.x - previous.landing.x, z: funnel.z - previous.landing.z };
    }
    const shift: Point = { x: setup === 'shift' && i + 1 >= SHIFT_START ? SHIFT_MM : 0, z: 0 };
    const landing = { x: funnel.x + offsets[i].x + shift.x, z: funnel.z + offsets[i].z };
    drops.push({ number: i + 1, choice: previous ? choices[i] : 'leave', before, funnel, landing, shift, miss: Math.hypot(landing.x, landing.z) });
  }
  return drops;
}

export function averageMiss(drops: readonly Drop[]): number | null {
  return drops.length ? drops.reduce((sum, drop) => sum + drop.miss, 0) / drops.length : null;
}

export function fixedDrops(count: number, setup: Setup): Drop[] {
  return simulate(Array.from({ length: count }, () => 'leave' as const), setup);
}

export function mm(value: number): string {
  return value.toFixed(1);
}

/** One clock drives both views, including pause/resume and exact landing boundaries. */
export function runSnapshot(time: number, started: boolean) {
  const clamped = Math.max(0, Math.min(time, DROP_COUNT * FLIGHT_MS));
  const completed = Math.min(DROP_COUNT, Math.floor(clamped / FLIGHT_MS));
  const active = started && completed < DROP_COUNT;
  return {
    completed,
    visible: completed + (active ? 1 : 0),
    progress: active ? (clamped % FLIGHT_MS) / FLIGHT_MS : 1,
    active,
    done: completed === DROP_COUNT,
  };
}
