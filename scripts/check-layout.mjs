import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { htmlPages, serve } from './static-site.mjs';

const VIEWPORT = { width: 320, height: 640 };

/** Runs in the page: duplicate ids, diagrams overflowing their container, and unstacked 404 links. */
function measure() {
  const problems = [];
  const seen = new Set();
  for (const el of document.querySelectorAll('[id]')) {
    if (seen.has(el.id)) problems.push(`duplicate id "${el.id}"`);
    seen.add(el.id);
  }
  for (const svg of document.querySelectorAll('svg[role="img"]')) {
    if (svg.getClientRects().length === 0) continue; // hidden variant
    const label = svg.querySelector('title')?.textContent ?? 'untitled diagram';
    if (svg.getBoundingClientRect().right > window.innerWidth + 0.5) problems.push(`diagram "${label}" overflows horizontally past the viewport`);
    for (let el = svg.parentElement; el && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 0.5) {
        problems.push(`diagram "${label}" overflows horizontally inside its container <${el.localName}> (${el.scrollWidth}px > ${el.clientWidth}px)`);
        break;
      }
    }
  }
  const links = [...document.querySelectorAll('nav[aria-label="Where to go next"] a')].map((a) => a.getBoundingClientRect());
  links.forEach((box, i) => {
    if (i > 0 && box.top < links[i - 1].bottom) problems.push(`404 links are not stacked (link ${i + 1} starts above the bottom of link ${i})`);
  });
  return problems;
}

/** Renders every built page at 320px; returns layout problems. */
export async function checkLayout(root) {
  root = path.resolve(root);
  const server = await serve(root);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const found = [];
  try {
    const tab = await (await browser.newContext({ viewport: VIEWPORT })).newPage();
    for (const page of await htmlPages(root)) {
      await tab.goto(origin + page, { waitUntil: 'load' });
      for (const problem of await tab.evaluate(measure)) found.push(`${page === '/' ? '/' : page} ${problem}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = await checkLayout(process.argv[2] ?? 'dist');
  if (problems.length) {
    console.error(problems.join('\n') + `\n${problems.length} layout problem(s) at ${VIEWPORT.width}px.`);
    process.exit(1);
  }
  console.log('check:layout ok');
}
