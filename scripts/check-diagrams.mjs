import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { htmlPages, serve } from './static-site.mjs';

const MIN_TEXT_PX = 12;
const VIEWPORT = { width: 320, height: 640 };

/** Runs in the page: effective px size of every visible diagram label, plus page overflow. */
function measure(minPx) {
  const problems = [];
  for (const svg of document.querySelectorAll('svg[role="img"]')) {
    if (svg.getClientRects().length === 0) continue; // hidden variant
    const ratio = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const label = svg.querySelector('title')?.textContent ?? 'untitled diagram';
    for (const text of svg.querySelectorAll('text')) {
      const px = parseFloat(getComputedStyle(text).fontSize) * ratio;
      if (px < minPx - 0.05) problems.push(`"${label}" text "${text.textContent.trim()}" renders at ${px.toFixed(1)}px (< ${minPx}px)`);
    }
  }
  const { scrollWidth, clientWidth } = document.documentElement;
  if (scrollWidth > clientWidth) problems.push(`page scrolls horizontally (${scrollWidth}px > ${clientWidth}px)`);
  return problems;
}

/** Renders every built page at 320px; returns diagram labels below 12px and horizontal page overflow. */
export async function checkDiagrams(root) {
  root = path.resolve(root);
  const server = await serve(root);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const found = [];
  try {
    const context = await browser.newContext({ viewport: VIEWPORT });
    const tab = await context.newPage();
    for (const page of await htmlPages(root)) {
      await tab.goto(origin + page, { waitUntil: 'load' });
      for (const problem of await tab.evaluate(measure, MIN_TEXT_PX)) found.push(`${page} ${problem}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = await checkDiagrams(process.argv[2] ?? 'dist');
  if (problems.length) {
    console.error(problems.join('\n') + `\n${problems.length} diagram problem(s) at ${VIEWPORT.width}px.`);
    process.exit(1);
  }
  console.log('check:diagrams ok');
}
