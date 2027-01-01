import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const attrValues = (html, attr) => [...html.matchAll(new RegExp(`\\s${attr}=(?:"([^"]*)"|'([^']*)')`, 'gi'))].map((m) => m[1] ?? m[2]);

async function exists(file) {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

async function resolveTarget(root, pathname) {
  const clean = decodeURIComponent(pathname);
  const candidates = clean.endsWith('/') ? [path.join(root, clean, 'index.html')] : [path.join(root, clean), path.join(root, clean, 'index.html'), path.join(root, `${clean}.html`)];
  for (const c of candidates) if (await exists(c)) return c;
  return null;
}

/** Returns a list of human-readable errors for broken internal links and anchors in a built site. */
export async function checkLinks(root) {
  const files = await htmlFiles(root);
  const idCache = new Map();
  const idsOf = async (file) => {
    if (!idCache.has(file)) idCache.set(file, new Set(attrValues(await readFile(file, 'utf8'), 'id')));
    return idCache.get(file);
  };
  const errors = [];
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    const rel = '/' + path.relative(root, file);
    for (const href of attrValues(html, 'href')) {
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
      const url = new URL(href, 'http://local' + (rel.endsWith('index.html') ? rel.slice(0, -'index.html'.length) : rel));
      const target = await resolveTarget(root, url.pathname);
      if (!target) {
        errors.push(`${rel}: broken link ${href}`);
        continue;
      }
      if (url.hash.length > 1 && !(await idsOf(target)).has(decodeURIComponent(url.hash.slice(1)))) {
        errors.push(`${rel}: missing anchor ${href}`);
      }
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? 'dist');
  const errors = await checkLinks(root);
  if (errors.length) {
    console.error(errors.join('\n') + `\n${errors.length} broken link(s).`);
    process.exit(1);
  }
  console.log('check:links ok');
}
