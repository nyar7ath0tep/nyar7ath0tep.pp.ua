# Gutenberg admin-only pilot

Isolated block editor using the pinned @wordpress packages listed in package.json. To rebuild, run npm install and node build.mjs in this directory. Concatenate assets/gb-js-*.gzpart by filename to reproduce the gzip JavaScript asset; gb-css-00.gzpart is the gzip stylesheet. Editor example and test drafts do not write to production. Gutenberg dependencies keep their upstream licenses (notably GPL-2.0-or-later), source repositories and copyright notices. No site data is embedded in these bundles.
