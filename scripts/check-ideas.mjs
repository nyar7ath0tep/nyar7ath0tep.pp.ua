import { readFile, readdir, writeFile } from 'node:fs/promises';
import { parse } from 'parse5';
import { ideaLanguages, ideaPath, ideaArticleLink } from '../src/site/idea-paths.mjs';

const origin = 'https://nyar7ath0tep.pp.ua';
const base = 'src/content/ideas/';
const readJson = async path => JSON.parse(await readFile(base + path, 'utf8'));
const { collections, interface: labels } = await readJson('collections.json');
const files = (await readdir(base + 'entries')).filter(name => name.endsWith('.json'));
const entries = Object.fromEntries(await Promise.all(files.map(async name => [
  name.slice(0, -5), await readJson('entries/' + name),
])));
const check = (ok, message) => { if (!ok) throw Error('Ideas: ' + message); };
const string = s => typeof s === 'string' && s.trim().length > 0;
const slug = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const used = new Set(), ids = new Set(), anchors = new Set();
for (const collection of collections) {
  check(slug(collection.id) && !ids.has(collection.id), 'invalid or duplicate collection ID: ' + collection.id);
  ids.add(collection.id);
  check(Array.isArray(collection.entries) && collection.entries.length > 0, collection.id + ' has no entries');
  for (const lang of ideaLanguages) {
    const text = collection.labels?.[lang];
    check(text && string(text.title) && string(text.deck) && (!collection.prologue || string(text.prologue)),
      collection.id + ' is missing collection text in ' + lang);
  }
  for (const name of [collection.prologue, ...collection.entries].filter(Boolean)) {
    check(entries[name] && !used.has(name), 'unknown or repeated entry: ' + name);
    used.add(name);
  }
}
for (const [name, entry] of Object.entries(entries)) {
  check(slug(name) && name === entry.slug && used.has(name), 'invalid entry filename, slug, or missing collection: ' + name);
  check(slug(entry.anchor) && !anchors.has(entry.anchor) && !entry.anchor.startsWith('cycle-'), 'invalid or duplicate anchor: ' + entry.anchor);
  anchors.add(entry.anchor);
  for (const lang of ideaLanguages) {
    const item = entry.translations?.[lang];
    const fields = ['title', 'teaser', 'blurb', 'marker', 'subtitle', 'lead'];
    check(item && fields.every(field => string(item[field])) && string(item.seo?.title) &&
      string(item.seo?.description) && string(item.seo?.shareTitle) && string(item.seo?.shareDescription) &&
      string(item.seo?.shareImage) && Array.isArray(item.sections) && item.sections.length > 0 &&
      item.sections.every(s => string(s.heading) && Array.isArray(s.paragraphs) &&
        s.paragraphs.length > 0 && s.paragraphs.every(string)), name + ' is missing text or metadata in ' + lang);
  }
}
for (const lang of ideaLanguages) check(['title', 'thoughts', 'breadcrumb', 'pagination'].every(
  field => string(labels?.[lang]?.[field])), 'missing interface text in ' + lang);

function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}
const attr = (n, key) => n.attrs?.find(a => a.name === key)?.value;
const text = n => n?.value ?? (n?.childNodes ?? []).map(text).join('');
const fsPath = (idea, lang) => 'dist' + ideaPath(idea, lang) + (lang === 'uk' ? '.html' : 'index.html');
const liveUrls = [];
for (const idea of ['', ...Object.keys(entries)]) for (const lang of ideaLanguages) {
  const path = ideaPath(idea, lang);
  const nodes = [...walk(parse(await readFile(fsPath(idea, lang), 'utf8')))];
  const find = (tag, key, val) => nodes.find(n => n.tagName === tag && attr(n, key) === val);
  const expected = idea ? entries[idea].translations[lang].title : labels[lang].title;
  check(attr(nodes.find(n => n.tagName === 'html'), 'lang') === lang, path + ' has the wrong document language');
  check(text(nodes.find(n => n.tagName === 'h1')).trim() === expected, path + ' has the wrong heading');
  check(string(text(nodes.find(n => n.tagName === 'title'))) &&
    string(attr(find('meta', 'name', 'description'), 'content')), path + ' is missing rendered SEO metadata');
  check(attr(find('link', 'rel', 'canonical'), 'href') === origin + path, path + ' has the wrong canonical URL');
  const picker = find('nav', 'class', 'card-language-switcher');
  check(picker, path + ' has no language picker');
  const links = [...walk(picker)].filter(n => n.tagName === 'a');
  check(links.length === ideaLanguages.length, path + ' has the wrong number of language links');
  for (const target of ideaLanguages) {
    const targetPath = ideaPath(idea, target);
    const link = links.find(n => attr(n, 'hreflang') === target);
    check(link && attr(link, 'href') === targetPath && (attr(link, 'aria-current') === 'page') === (target === lang),
      path + ' does not point to the same page in ' + target);
    check(nodes.some(n => n.tagName === 'link' && attr(n, 'rel') === 'alternate' &&
      attr(n, 'hreflang') === target && attr(n, 'href') === origin + targetPath), path + ' has no alternate in ' + target);
  }
  if (!idea) for (const entry of Object.values(entries)) {
    const card = find('details', 'id', entry.anchor);
    check(card && [...walk(card)].some(n => n.tagName === 'a' && attr(n, 'href') === ideaArticleLink(entry.slug, lang)),
      path + ' has no correct card link for ' + entry.slug);
  }
  liveUrls.push(origin + path);
}

const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const missing = liveUrls.filter(url => !sitemap.includes('<loc>' + url + '</loc>'));
if (missing.length) {
  check(sitemap.includes('</urlset>'), 'sitemap has no closing urlset');
  await writeFile('dist/sitemap.xml', sitemap.replace('</urlset>',
    missing.map(url => '  <url><loc>' + url + '</loc></url>\n').join('') + '</urlset>'));
}
console.log('Verified ' + liveUrls.length + ' Ideas pages: translations, metadata, card links and language switches.');
