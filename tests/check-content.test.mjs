import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkContent } from '../scripts/check-content.mjs';

const fixture = (name) => new URL(`./fixtures/${name}/`, import.meta.url).pathname;

test('content: a landing page with an SVG diagram and a dedicated 404 pass', async () => {
  assert.deepEqual(await checkContent(fixture('content-good')), []);
});

test('content (F1): landing must not contain raw mermaid "flowchart" text', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('flowchart')), problems.join('\n'));
});

test('content (F1): landing must contain an svg with role=img', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('role="img"')), problems.join('\n'));
});

test('content (F2): 404 must have its own h1', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('404') && p.includes('h1')), problems.join('\n'));
});

test('content (F2): 404 must link to Start here, Quickstart, Understand it', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('404') && p.includes('/quickstart/')), problems.join('\n'));
});

test('content (F2): 404 must not carry the landing docker slip', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('docker')), problems.join('\n'));
});

test('content (FAB-293): no built page may contain a mermaid code block', async () => {
  const problems = await checkContent(fixture('content-bad'));
  assert.ok(problems.some((p) => p.includes('understand/architecture/index.html') && p.includes('mermaid')), problems.join('\n'));
});

test('content (FAB-293): pages with inline SVG diagrams produce no mermaid problem', async () => {
  const problems = await checkContent(fixture('content-good'));
  assert.ok(!problems.some((p) => p.includes('mermaid')), problems.join('\n'));
});
