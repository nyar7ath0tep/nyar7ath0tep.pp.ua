import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const source = new URL('../tools/gutenberg-lab/assets/', import.meta.url);
const output = new URL('../dist/assets/gutenberg-v2/', import.meta.url);
const names = await readdir(source);
const sets = [
 ['gb-js', 'editor.js', 14, 'b6cb04a354bebc91cba281e3757e085c62b6832783d30041244d352772ccf0ea'],
 ['gb-css', 'editor.css', 1, '7f8b8695e338ce034c600ad90156e77bf07a21dde1c70aa98de45b3f853ea145'],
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
