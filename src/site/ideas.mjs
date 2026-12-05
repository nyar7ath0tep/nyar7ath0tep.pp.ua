import catalog from '../content/ideas/collections.json';
import { ideaLanguages, ideaPath } from './idea-paths.mjs';

export const entries = Object.fromEntries(Object.values(import.meta.glob(
  '../content/ideas/entries/*.json', { eager: true, import: 'default' }
)).map(entry => [entry.slug, entry]));

const order = new Map();
for (const collection of catalog.collections) {
  const slugs = [collection.prologue, ...collection.entries].filter(Boolean);
  slugs.forEach((slug, index) => {
    if (!entries[slug] || order.has(slug)) throw new Error('Invalid or repeated idea in collections: ' + slug);
    order.set(slug, { prev: slugs[index - 1], next: slugs[index + 1] });
  });
}

export function ideaIndex(lang) {
  return {
    labels: catalog.interface[lang],
    collections: catalog.collections.map(({ id, labels, prologue, entries: slugs }) => ({
      id, ...labels[lang],
      intro: prologue ? ideaCard(prologue, lang) : undefined,
      cards: slugs.map(slug => ideaCard(slug, lang)),
    })),
  };
}

function ideaCard(slug, lang) {
  const entry = entries[slug];
  const { title, teaser, blurb } = entry.translations[lang];
  return { slug, anchor: entry.anchor, title, teaser, blurb };
}

export function ideaEssay(slug, lang) {
  const entry = entries[slug];
  const { prev, next } = order.get(slug);
  return {
    slug, anchor: entry.anchor, editorKey: entry.editorKey,
    ...entry.translations[lang],
    labels: catalog.interface[lang],
    prev: prev ? ideaCard(prev, lang) : undefined,
    next: next ? ideaCard(next, lang) : undefined,
  };
}

export const ideaRoutes = Object.fromEntries(['', ...Object.keys(entries)].map(slug => [
  slug ? 'ideas/' + slug : 'ideas',
  Object.fromEntries(ideaLanguages.map(lang => [lang, {
    links: ideaLanguages.map(target => ideaPath(slug, target)),
    active: 1, relativeNav: lang === 'uk' && !slug,
  }])),
]));
