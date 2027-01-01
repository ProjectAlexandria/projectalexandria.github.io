import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLinks } from '../scripts/check-links.mjs';

const fixture = (name) => new URL(`./fixtures/${name}/`, import.meta.url).pathname;

test('links: passes when every internal link and anchor resolves', async () => {
  const errors = await checkLinks(fixture('links-good'));
  assert.deepEqual(errors, []);
});

test('links: reports a link to a missing page', async () => {
  const errors = await checkLinks(fixture('links-broken'));
  assert.ok(errors.some((e) => e.includes('/missing/')), errors.join('\n'));
});

test('links: reports a link to a missing anchor on another page', async () => {
  const errors = await checkLinks(fixture('links-broken'));
  assert.ok(errors.some((e) => e.includes('/page/#nope')), errors.join('\n'));
});

test('links: reports a missing anchor on the same page', async () => {
  const errors = await checkLinks(fixture('links-broken'));
  assert.ok(errors.some((e) => e.includes('#ghost')), errors.join('\n'));
});
