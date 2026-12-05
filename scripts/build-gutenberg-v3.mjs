import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const source = new URL('../tools/gutenberg-lab/assets-v3/', import.meta.url);
const output = new URL('../dist/assets/gutenberg-v3/', import.meta.url);
const names = await readdir(source);
const sets = [
 ['gb-js', 'editor.js', 14, '57e925056353b71eb8a58068299b813edfb2e73cc19d8b754cdd4d9bee7d3e1b'],
 ['gb-css', 'editor.css', 1, '3e6918f2353a8f25024ecaa0504f89e3611df080767dcb19d6c2d56cd81766b5'],
];
await mkdir(output, { recursive: true });
for (const [prefix, filename, count, hash] of sets) {
 const parts = names.filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.gzpart')).sort();
 if(parts.length!==count) throw Error('Unexpected Gutenberg package parts for '+prefix);
 const bytes = Buffer.concat(await Promise.all(parts.map(path=>readFile(new URL(path,source)))));
 if(createHash('sha256').update(bytes).digest('hex')!==hash) throw Error('Gutenberg package checksum mismatch');
 await writeFile(new URL(filename, output), gunzipSync(bytes));
}
console.log('Gutenberg admin lab assets built locally.');
