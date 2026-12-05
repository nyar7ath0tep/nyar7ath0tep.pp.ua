// Keep the same reading order for static permalinks and localized readers.
(() => {
 const main = document.querySelector('main.page-thoughts');
 if (!main) return;
 function rowKind(row) {
  if (row.dataset.taxonomyKind === 'topic' || row.dataset.taxonomyKind === 'tag') return row.dataset.taxonomyKind;
  // The server-rendered Ukrainian permalink still emits the older link-only markup.
  const link = row.querySelector('a[href]');
  if (!link) return null;
  const url = new URL(link.href);
  if (url.origin !== location.origin) return null;
  const archive = url.pathname.match(/^\/(?:uk\/|ru\/|en\/)?(topic|tag)\//)?.[1];
  if (archive) return archive;
  if (/^\/(?:ru\/|en\/)?topics\/?$/.test(url.pathname)) {
   const kind = url.searchParams.get('kind');
   return kind === 'topic' || kind === 'tag' ? kind : null;
  }
  if (/^\/(?:ru\/|en\/)?thoughts\/?$/.test(url.pathname)) {
   if (url.searchParams.has('topic')) return 'topic';
   if (url.searchParams.has('tag')) return 'tag';
  }
  return null;
 }
 function placeTaxonomy() {
  const reader = main.querySelector(':scope > .thought-reader');
  const masthead = reader?.querySelector(':scope > .reader-masthead');
  const prose = reader?.querySelector(':scope > .reader-prose');
  const footer = reader?.querySelector(':scope > .thought-taxonomy');
  if (!masthead || !prose || !footer) return;
  let anchor = masthead;
  for (const row of [...footer.children]) {
   if (rowKind(row) !== 'topic') continue;
   row.classList.add('reader-topicline');
   anchor.after(row);
   anchor = row;
  }
  if (footer.childElementCount) {
   footer.classList.add('reader-tagline');
   let shelf = main.nextElementSibling;
   if (!shelf?.matches('.thought-reader-footer')) {
    shelf = document.createElement('div');
    shelf.className = 'page-thoughts thought-reader-footer';
    const row = document.createElement('div');
    row.className = 'thought-reader-actions';
    shelf.append(row);
    main.after(shelf);
   }
   shelf.querySelector('.thought-reader-actions').prepend(footer);
  } else {
   footer.remove();
  }
 }
 placeTaxonomy();
 document.addEventListener('thought:rendered', placeTaxonomy);
})();
