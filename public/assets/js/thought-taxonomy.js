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
  const archive = url.pathname.match(/^\/(?:(?:uk|ru|en|es|de|fr|it)\/)?(topic|tag)\//)?.[1];
  if (archive) return archive;
  if (/^\/(?:(?:ru|en|es|de|fr|it)\/)?topics\/?$/.test(url.pathname)) {
   const kind = url.searchParams.get('kind');
   return kind === 'topic' || kind === 'tag' ? kind : null;
  }
  if (/^\/(?:(?:ru|en|es|de|fr|it)\/)?thoughts\/?$/.test(url.pathname)) {
   if (url.searchParams.has('topic')) return 'topic';
   if (url.searchParams.has('tag')) return 'tag';
  }
  return null;
 }
 function placeTaxonomy() {
  const reader = main.querySelector(':scope > .thought-reader');
  const masthead=reader?.querySelector(':scope > .reader-masthead');
  const prose = reader?.querySelector(':scope > .reader-prose:not(.thought-reader-end)');
  const taxonomy = reader?.querySelector(':scope > .thought-taxonomy');
  if (!prose || !taxonomy) return;
  if (!taxonomy.childElementCount) { taxonomy.remove(); return; }
  const rows=[...taxonomy.children];
  if(masthead){
   let anchor=masthead;
   for(const row of rows){
    if(rowKind(row)!=='topic')continue;
    row.classList.add('reader-topicline');
    anchor.after(row);
    anchor=row;
   }
  }
  if(!taxonomy.childElementCount){taxonomy.remove();return;}
  let end=reader.querySelector(':scope > .thought-reader-end');
  if(!end){end=document.createElement('footer');end.className='reader-prose thought-reader-end';reader.append(end);}
  end.prepend(taxonomy);
 }
 placeTaxonomy();
 document.addEventListener('thought:rendered', placeTaxonomy);
})();
