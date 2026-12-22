// Usage: node scripts/check-quality.mjs [--min=3000]
// Guards against thin / duplicate pages in the built site (dist/). Run after `npm run build`.
// Fails when: a page has less main-content text than the minimum, titles or descriptions repeat,
// a page has no title/description, or an internal link is broken.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const min = Number((process.argv.find((a) => a.startsWith('--min=')) || '--min=3000').slice(6));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name === 'index.html') yield p;
  }
}

const problems = [];
const titles = new Map();
const descs = new Map();
let pages = 0;
const exists = (href) => {
  const f = path.join(DIST, href);
  return fs.existsSync(f) && fs.statSync(f).isFile() ? true : fs.existsSync(path.join(f, 'index.html'));
};

for (const file of walk(DIST)) {
  const rel = path.relative(DIST, file).replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  pages++;
  // The root page mirrors /en/ and is canonicalised to it: skip duplicate checks for it.
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || '';
  const isMirror = rel === '' && /\/en\/$/.test(canonical);
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [html])[0]
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  const len = decode(main).replace(/\s+/g, ' ').trim().length;
  // Japanese and Chinese carry about 2.5x more meaning per character.
  const lim = /^(ja|zh)\//.test(rel) ? Math.round(min * 0.4) : min;
  if (len < lim) problems.push(`thin page (${len} < ${lim} chars): /${rel}`);
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  if (!title) problems.push(`missing <title>: /${rel}`);
  if (!desc) problems.push(`missing meta description: /${rel}`);
  if (!isMirror) {
    if (title) titles.set(title, [...(titles.get(title) || []), rel]);
    if (desc) descs.set(desc, [...(descs.get(desc) || []), rel]);
  }
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (m[1].startsWith('//')) continue;
    if (!exists(m[1])) problems.push(`broken link ${m[1]} on /${rel}`);
  }
}
for (const [t, v] of titles) if (v.length > 1) problems.push(`duplicate title "${t.slice(0, 60)}" on ${v.length} pages, e.g. /${v[0]}`);
for (const [d, v] of descs) if (v.length > 1) problems.push(`duplicate description on ${v.length} pages, e.g. /${v[0]}`);

console.log(`checked ${pages} pages, minimum ${min} chars`);
if (problems.length) {
  console.log(`${problems.length} problem(s):`);
  [...new Set(problems)].slice(0, 40).forEach((p) => console.log('  -', p));
  process.exit(1);
}
console.log('ok');
