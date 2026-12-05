export const ideaLanguages = ['uk', 'ru', 'en', 'es', 'de', 'fr', 'it'];
export const ideaPath = (slug, lang) => {
  const path = '/ideas' + (slug ? '/' + slug : '');
  return lang === 'uk' ? path : '/' + lang + path + '/';
};
// Preserve the links already published in the index and pagination.
export const ideaArticleLink = (slug, lang) => ideaPath(slug, lang) + (lang === 'uk' ? '.html' : '');
