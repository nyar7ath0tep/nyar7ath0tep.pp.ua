(() => {
 'use strict';
 if (document.documentElement.lang !== 'uk') return;
 const main = document.querySelector('main.page-thoughts');
 if (!main) return;
 const demo = {
  path: '/thoughts/demo-v2-likhtar-i-ramka',
  id: '2da40621-55de-4dc7-adb2-202612040006',
  note: [
   'Два двори. Дві однакові лавки. Одну я пам’ятаю, другої ніби й не було. Просто в другому дворі ліхтар світив на двері.',
   'Спробуй сьогодні на знайомій вулиці подивитися не туди, де найсвітліше. Що весь цей час було поруч, але залишалося поза увагою?',
  ],
 };
 const modes = [{id:'site',label:'Сайт',short:'Текст'},{id:'telegram',label:'Telegram',short:'Нотатка'}];
 const make = (tag,text,cls) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
 };
 const normalized = path => path.replace(/\/+$/, '');
 const samePost = url => normalized(url.pathname) === demo.path ||
  (normalized(url.pathname) === '/thoughts' && url.searchParams.get('post') === demo.id);
 const onArticle = samePost(new URL(location.href));
 function hrefFor(base,mode) {
  const url = new URL(base,location.origin);
  if (mode === 'telegram') url.searchParams.set('view','telegram');
  else url.searchParams.delete('view');
  return url.pathname + url.search + url.hash;
 }
 function style() {
  if (document.getElementById('thought-manifestation-style')) return;
  const sheet = make('style',`
   .thought-manifestations{display:flex;align-items:center;flex-wrap:wrap;gap:.45rem;margin-block:.8rem;color:inherit}
   .thought-reader>.thought-manifestations{width:min(65ch,calc(100% - 2 * clamp(.9rem,4vw,3rem)));padding-inline:clamp(.25rem,2vw,1.25rem);margin-inline:auto}
   .thought-manifestations a{display:inline-flex;align-items:center;min-height:44px;padding:.25rem .8rem;border:1px solid #735d82;border-radius:999px;text-decoration:none;color:inherit}
   .thought-manifestations a[aria-current="true"]{color:#ebd7ff;background:#2a2035;border-color:#b798d5}
   .thought-manifestations a:focus-visible{outline:2px solid #dec8fa;outline-offset:3px}
   .thought-manifestation-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
   .thought-reader>[data-thought-version][hidden]{display:none!important}
  `);
  sheet.id = 'thought-manifestation-style';
  document.head.append(sheet);
 }
 function navFor(base,article) {
  const nav = make('nav','','thought-manifestations');
  nav.setAttribute('aria-label','Прояви думки');
  if (article) nav.append(make('span','Прояв:'));
  for (const mode of modes) {
   const a = make('a',article?mode.label:mode.short);
   a.href = hrefFor(base,mode.id);a.dataset.thoughtView = mode.id;
   if (!article) a.setAttribute('aria-label',mode.label+': '+mode.short);
   nav.append(a);
  }
  return nav;
 }
 function mountArticle() {
  const body = main.querySelector('.thought-reader > .reader-prose');
  if (!body || body.dataset.thoughtVersion) return;
  style();
  const nav = navFor(location.href,true);
  const status = make('p','','thought-manifestation-status');status.setAttribute('role','status');
  const note = make('div','','reader-prose');note.dataset.thoughtVersion = 'telegram';
  note.append(make('h2','Нотатка для Telegram'),
   make('p','Демонстраційна версія. У Telegram не публікувалася.','kicker'),
   ...demo.note.map(t=>make('p',t)));
  body.dataset.thoughtVersion = 'site';
  body.before(nav,status);body.after(note);
  function sync(announce) {
   const showNote = new URLSearchParams(location.search).get('view') === 'telegram';
   body.hidden = showNote;note.hidden = !showNote;
   for (const a of nav.querySelectorAll('a')) {
    a.href = hrefFor(location.href,a.dataset.thoughtView);
    if (a.dataset.thoughtView === (showNote?'telegram':'site')) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
   }
   if (announce) status.textContent = showNote?'Відкрито нотатку для Telegram.':'Відкрито версію сайту.';
  }
  nav.addEventListener('click',e=>{
   const a = e.target.closest('a[data-thought-view]');
   if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   e.preventDefault();
   if (a.href !== location.href) history.pushState(history.state,'',a.href);
   sync(true);
  });
  window.addEventListener('popstate',()=>sync(true));sync(false);
 }
 if (onArticle) {
  mountArticle();
  document.addEventListener('thought:rendered',mountArticle);
  return;
 }
 if (normalized(location.pathname) !== '/thoughts' || new URLSearchParams(location.search).has('post')) return;
 const feed = main.querySelector('#published-thoughts');
 if (!feed) return;
 function mountCard() {
  for (const link of feed.querySelectorAll('.thought-card-link[href]')) {
   if (!samePost(new URL(link.href,location.origin))) continue;
   const card=link.closest('.thought-card-content');
   if (!card || card.querySelector('.thought-manifestations')) continue;
   style();card.append(navFor(link.href,false));
  }
 }
 mountCard();
 new MutationObserver(mountCard).observe(feed,{childList:true});
})();
