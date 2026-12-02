import assert from 'node:assert/strict';
import test from 'node:test';
import { createRenderBudget } from './render-budget';

test('one-off compilation and occasional stalls keep the animated lens', () => {
  const sample = createRenderBudget();
  assert.equal(sample(3000), false);
  assert.equal(sample(1800), false);
  for (let i = 0; i < 80; i++) assert.equal(sample(i % 4 === 0 ? 90 : 12), false);
});

test('sustained slow rendering requests the still fallback', () => {
  const sample = createRenderBudget();
  const results = Array.from({ length: 10 }, () => sample(120));
  assert.equal(results.slice(0, 9).some(Boolean), false);
  assert.equal(results[9], true);
});

test('short stalls recover without a permanent fallback', () => {
  const sample = createRenderBudget();
  for (const ms of [10, 10, 100, 100, 100, 100, 10, 10, 10, 10, 10, 10]) assert.equal(sample(ms), false);
});

test('invalid samples do not classify a device or consume warmup', () => {
  const sample = createRenderBudget();
  for (const ms of [NaN, Infinity, -1, 2000, 2000]) assert.equal(sample(ms), false);
  for (let i = 0; i < 20; i++) assert.equal(sample(16), false);
});
