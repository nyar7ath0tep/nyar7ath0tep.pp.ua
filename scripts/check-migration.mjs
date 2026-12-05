import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { parse } from 'parse5';

const ref = process.argv[2];
if (!ref) throw new Error('Usage: node scripts/check-migration.mjs <pre-Astro-git-ref>');
const git = (...args) => execFileSync('git', args, { maxBuffer: 24 * 1024 * 1024 });
const files = git('ls-tree', '-r', '--name-only', ref).toString().trim().split('\n');
let count = 0;
const failures = [];

function tree(n) {
  if (n.nodeName === '#comment') return null;
  if (n.nodeName === '#text') {
    const value = n.value.trim();
    return value || null;
  }
  return [n.nodeName, (n.attrs || []).map(({ name, value }) => [name, value]).sort(),
    (n.childNodes || []).map(tree).filter((v) => v !== null)];
}

for (const file of files) {
  if (!(file.endsWith('.html') || /^(assets\/|_redirects$|robots.txt$|sitemap.xml$|.*\.pdf$)/.test(file))) continue;
  const a = git('show', ref + ':' + file);
  const b = await readFile('dist/' + file);
  if (file.endsWith('.html')) {
    count++;
    if (!isDeepStrictEqual(tree(parse(a.toString())), tree(parse(b.toString())))) failures.push(file);
  } else if (!a.equals(b)) {
    failures.push(file);
  }
}

if (failures.length) throw new Error('Migration differs from the previous site: ' + failures.join(', '));
console.log(`Verified ${count} pages against the old site, including links, metadata and scripts. Public assets are byte-identical.`);
