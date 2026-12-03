import test from 'node:test';
import assert from 'node:assert/strict';
import { averageMiss, DROP_COUNT, fixedDrops, FLIGHT_MS, makeOffsets, OFFSETS, runSnapshot, SCATTER_SD_MM, simulate } from './funnel-model';

test('Leaving both funnels fixed gives identical landings, including after the shift', () => {
  for (const setup of ['steady', 'shift'] as const) {
    assert.deepEqual(simulate(Array(20).fill('leave'), setup), fixedDrops(20, setup));
  }
});

test('Correction moves from the current position, rather than resetting to the target', () => {
  const result = simulate(['leave', 'correct', 'correct', 'leave'], 'steady', [
    { x: 2, z: 1 }, { x: 1, z: -1 }, { x: -3, z: 2 }, { x: 1, z: 1 },
  ]);
  assert.deepEqual(result.map(d => d.funnel), [
    { x: 0, z: 0 }, { x: -2, z: -1 }, { x: -1, z: 1 }, { x: -1, z: 1 },
  ]);
  assert.deepEqual(result.map(d => d.landing), [
    { x: 2, z: 1 }, { x: -1, z: -2 }, { x: -4, z: 3 }, { x: 0, z: 2 },
  ]);
});

test('The shift is a persistent three millimetres from drop 11, shared by both funnels', () => {
  const zero = Array.from({ length: 20 }, () => ({ x: 0, z: 0 }));
  const result = simulate(Array(20).fill('leave'), 'shift', zero);
  assert.equal(result[9].landing.x, 0);
  assert.equal(result[10].landing.x, 3);
  assert.equal(result[19].landing.x, 3);
  const correction = simulate([...Array(11).fill('leave'), 'correct', ...Array(8).fill('leave')], 'shift', zero);
  assert.equal(correction[11].landing.x, 0);
  assert.equal(correction[19].landing.x, 0);
});

test('Replays use exactly the same offsets, with no rounding before scoring', () => {
  assert.deepEqual(OFFSETS, makeOffsets(20));
  const drops = simulate(['leave'], 'steady', [{ x: 1, z: 1 }]);
  assert.equal(averageMiss(drops), Math.SQRT2);
  assert.equal(averageMiss([]), null);
});

test('The playback clock reveals a landing only when the drop is complete', () => {
  assert.deepEqual(runSnapshot(0, false), {completed:0,visible:0,progress:1,active:false,done:false});
  assert.equal(runSnapshot(0, true).visible, 1);
  assert.equal(runSnapshot(FLIGHT_MS - 1, true).completed, 0);
  assert.equal(runSnapshot(FLIGHT_MS, true).completed, 1);
  assert.equal(runSnapshot(FLIGHT_MS, true).progress, 0);
  assert.equal(runSnapshot(FLIGHT_MS * 1.5, true).progress, .5);
  assert.deepEqual(runSnapshot(DROP_COUNT * FLIGHT_MS + 100, true), {completed:20,visible:20,progress:1,active:false,done:true});
});

test('Across many independent drops, correcting every miss doubles per-axis variance approximately', () => {
  const count = 50000;
  const offsets = makeOffsets(count, 7);
  const fixed = simulate(Array(count).fill('leave'), 'steady', offsets).slice(1);
  const corrected = simulate(Array(count).fill('correct'), 'steady', offsets).slice(1);
  const variance = (values: number[]) => {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / values.length;
  };
  const base = variance(fixed.map(d => d.landing.x));
  assert.ok(Math.abs(base / SCATTER_SD_MM ** 2 - 1) < 0.04);
  assert.ok(Math.abs(variance(corrected.map(d => d.landing.x)) / base - 2) < 0.06);
});
