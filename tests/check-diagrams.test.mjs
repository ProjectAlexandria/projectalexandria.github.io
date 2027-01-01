import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkDiagrams } from '../scripts/check-diagrams.mjs';

const fixture = (name) => new URL(`./fixtures/${name}/`, import.meta.url).pathname;

test('diagrams: reports a label that renders below 12px at 320px', async () => {
  const problems = await checkDiagrams(fixture('diagrams-small'));
  assert.ok(problems.some((p) => p.includes('tiny at 320px') && p.includes('< 12px')), problems.join('\n'));
});

test('diagrams: a mobile variant with readable labels passes and the hidden wide one is ignored', async () => {
  assert.deepEqual(await checkDiagrams(fixture('diagrams-good')), []);
});
