import { rename, rmdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import routes from '../src/site/routes.json' with { type: 'json' };

// The Worker currently serves Ukrainian pages as foo.html and translated
// pages as foo/index.html. Preserve those paths and the existing redirects.
for (const page of Object.keys(routes).filter(Boolean)) {
  const path = resolve('dist', page);
  await rename(resolve(path, 'index.html'), path + '.html');
}
for (const page of Object.keys(routes).filter(Boolean).sort((a, b) => b.length - a.length)) {
  // A section directory also holds its nested Ukrainian pages.
  try {
    await rmdir(resolve('dist', page));
  } catch (error) {
    if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
  }
}
