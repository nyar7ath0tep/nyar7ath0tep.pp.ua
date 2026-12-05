import { readdir, rename, rmdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import routes from '../src/site/routes.json' with { type: 'json' };

// The Worker currently serves Ukrainian pages as foo.html and translated
// pages as foo/index.html. Preserve those paths and the existing redirects.
const ideas = (await readdir('src/content/ideas/entries')).filter(name => name.endsWith('.json')).map(name => 'ideas/' + name.slice(0, -5));
const pages = [...Object.keys(routes).filter(Boolean), 'ideas', ...ideas];
for (const page of pages) {
  const path = resolve('dist', page);
  await rename(resolve(path, 'index.html'), path + '.html');
}
for (const page of pages.sort((a, b) => b.length - a.length)) {
  // A section directory also holds its nested Ukrainian pages.
  try {
    await rmdir(resolve('dist', page));
  } catch (error) {
    if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
  }
}
