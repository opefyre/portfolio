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

test('slow frame delivery triggers fallback even when CPU submission is fast', () => {
  const sample = createRenderBudget();
  const results = Array.from({ length: 10 }, () => sample(8, 180));
  assert.equal(results.slice(0, 9).some(Boolean), false);
  assert.equal(results[9], true);
});

test('normal 30fps animation and isolated frame delays stay animated', () => {
  const sample = createRenderBudget();
  for (let i = 0; i < 80; i++) assert.equal(sample(8, i % 4 === 0 ? 200 : 33), false);
});

test('a fresh budget after an intentional pause starts without old slow frames', () => {
  let sample = createRenderBudget();
  for (let i = 0; i < 7; i++) assert.equal(sample(8, 180), false);
  sample = createRenderBudget();
  assert.equal(sample(8, 30000), false);
  for (let i = 0; i < 20; i++) assert.equal(sample(8, 16), false);
});
