// Arrange taxonomy only in the single Thought reader.
(() => {
 const main = document.querySelector('main.page-thoughts');
 if (!main) return;
 function placeTaxonomy() {
  const reader = main.querySelector(':scope > .thought-reader');
  const masthead = reader?.querySelector(':scope > .reader-masthead');
  const footer = reader?.querySelector(':scope > .thought-taxonomy');
  if (!masthead || !footer) return;
  const topicRow = [...footer.children].find(row => row.querySelector('a[href^="/topic/"],a[href^="/thoughts?topic="]'));
  if (topicRow && !reader.querySelector(':scope > .reader-topicline')) {
   topicRow.classList.add('reader-topicline');
   masthead.after(topicRow);
  }
  if (footer.childElementCount) footer.classList.add('reader-tagline');
  else footer.remove();
 }
 placeTaxonomy();
 document.addEventListener('thought:rendered', placeTaxonomy);
})();