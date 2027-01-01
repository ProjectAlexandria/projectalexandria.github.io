import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NOT_FOUND_H1 = "That page isn’t on the shelf.";
const NOT_FOUND_LINKS = ['/', '/quickstart/', '/understand/architecture/'];

const h1Of = (html) => (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|&apos;/g, "'").trim();

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** Checks the landing diagram (F1), the dedicated 404 page (F2) and that no page ships a raw Mermaid block. */
export async function checkContent(root) {
  const problems = [];
  const landing = await readFile(path.join(root, 'index.html'), 'utf8');
  if (/flowchart/.test(landing)) problems.push('index.html: raw mermaid "flowchart" text present');
  if (!/<svg[^>]*role="img"/.test(landing)) problems.push('index.html: no <svg role="img"> diagram');

  const nf = await readFile(path.join(root, '404.html'), 'utf8');
  if (h1Of(nf) !== NOT_FOUND_H1) problems.push(`404.html: h1 is "${h1Of(nf)}", expected "${NOT_FOUND_H1}"`);
  for (const href of NOT_FOUND_LINKS) {
    if (!nf.includes(`href="${href}"`)) problems.push(`404.html: missing link to ${href}`);
  }
  if (/docker compose/.test(nf)) problems.push('404.html: contains landing docker slip');

  for (const file of await htmlFiles(root)) {
    const html = await readFile(file, 'utf8');
    if (/language-mermaid|data-language="mermaid"/.test(html)) {
      problems.push(`${path.relative(root, file)}: mermaid code block not rendered (use inline SVG)`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = await checkContent(path.resolve(process.argv[2] ?? 'dist'));
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('check:content ok');
}
