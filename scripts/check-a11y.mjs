import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { htmlPages, serve } from './static-site.mjs';

const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const BLOCKING = new Set(['serious', 'critical']);

/** Runs axe on every built page in light and dark mode; returns serious/critical violations as strings. */
export async function checkA11y(root) {
  root = path.resolve(root);
  const server = await serve(root);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const found = [];
  try {
    for (const page of await htmlPages(root)) {
      for (const scheme of ['light', 'dark']) {
        const context = await browser.newContext({ colorScheme: scheme });
        const tab = await context.newPage();
        await tab.goto(origin + page, { waitUntil: 'load' });
        await tab.addScriptTag({ content: axeSource });
        const result = await tab.evaluate(() => globalThis.axe.run(document));
        for (const v of result.violations.filter((x) => BLOCKING.has(x.impact))) {
          found.push(`${page} [${scheme}] ${v.id} (${v.impact}): ${v.help} — ${v.nodes.length} node(s), e.g. ${v.nodes[0].target.join(' ')}`);
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const violations = await checkA11y(process.argv[2] ?? 'dist');
  if (violations.length) {
    console.error(violations.join('\n') + `\n${violations.length} serious/critical violation(s).`);
    process.exit(1);
  }
  console.log('check:a11y ok');
}
