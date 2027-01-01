import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkA11y } from '../scripts/check-a11y.mjs';

const fixture = (name) => new URL(`./fixtures/${name}/`, import.meta.url).pathname;

test('a11y: a page without serious or critical violations passes', async () => {
  const violations = await checkA11y(fixture('a11y-good'));
  assert.deepEqual(violations, []);
});

test('a11y: reports an image without alt text (critical)', async () => {
  const violations = await checkA11y(fixture('a11y-broken'));
  assert.ok(violations.some((v) => v.includes('image-alt')), violations.join('\n'));
});

test('a11y: reports low colour contrast (serious)', async () => {
  const violations = await checkA11y(fixture('a11y-broken'));
  assert.ok(violations.some((v) => v.includes('color-contrast')), violations.join('\n'));
});
