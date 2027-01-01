import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLayout } from '../scripts/check-layout.mjs';

const fixture = (name) => new URL(`./fixtures/${name}/`, import.meta.url).pathname;

test('layout: a diagram that fits, stacked 404 links and unique ids pass', async () => {
  assert.deepEqual(await checkLayout(fixture('layout-good')), []);
});

test('layout (FAB-298 a): reports a diagram that overflows its container at 320px', async () => {
  const problems = await checkLayout(fixture('layout-bad'));
  assert.ok(problems.some((p) => p.includes('/') && p.includes('overflows horizontally')), problems.join('\n'));
});

test('layout (FAB-298 b): reports 404 links that share a row at 320px', async () => {
  const problems = await checkLayout(fixture('layout-bad'));
  assert.ok(problems.some((p) => p.includes('/404.html') && p.includes('not stacked')), problems.join('\n'));
});

test('layout (FAB-298 c): reports duplicate id attributes', async () => {
  const problems = await checkLayout(fixture('layout-bad'));
  assert.ok(problems.some((p) => p.includes('duplicate id "dup-t"')), problems.join('\n'));
});
