(() => {
 'use strict';
 if (document.documentElement.lang !== 'uk') return;
 const main = document.querySelector('main.page-thoughts');
 if (!main) return;
 const legacy = {
  path: '/thoughts/demo-v2-likhtar-i-ramka',
  id: '2da40621-55de-4dc7-adb2-202612040006',
  telegramPosts: [],
 };
 const preview = {
  path: '/thoughts/demo-v3-pislia-doshchu-uvaha',
  id: '6a586454-095e-4a47-9c52-ae6da707550d',
  telegramPosts: [],
  sample: 'Після дощу той самий маршрут виглядає інакше. Ліхтар збирає кадр: мокрий асфальт, калюжа, відблиск. А лавка за краєм світла зникає з уваги, хоча нікуди не поділась. Що залишилося поза вашим кадром?'
 };
 const currentURL = new URL(location.href);
 const demo = currentURL.pathname.replace(/\/+$/,'') === legacy.path || currentURL.searchParams.get('post') === legacy.id ? legacy : preview;
 const telegramOrigin = 'https://t.me';
 function normalizePublicPost(value) {
  try {
   const url = new URL(value);
   if (url.origin !== telegramOrigin || url.username || url.password) return null;
   const match = url.pathname.match(/^\/(?:s\/)?([A-Za-z][A-Za-z0-9_]{4,31})\/([1-9]\d{0,15})\/?$/);
   if (!match || /^(?:share|proxy|joinchat|login|socks|boost|addlist)$/i.test(match[1])) return null;
   return telegramOrigin+'/'+match[1].toLowerCase()+'/'+match[2];
  } catch { return null; }
 }
 const publicPosts = [...new Set(demo.telegramPosts.map(normalizePublicPost).filter(Boolean))].slice(0,8);
 const modes = [{id:'site',label:'Сайт',short:'Текст'},{id:'telegram',label:demo.sample?'Telegram · демо':'Telegram',short:demo.sample?'Telegram · демо':'Нотатка'}];
 const make = (tag,text,cls) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
 };
 const normalized = path => path.replace(/\/+$/, '');
 const samePost = url => normalized(url.pathname) === demo.path ||
  (normalized(url.pathname) === '/thoughts' && (url.searchParams.get('post') === demo.id || url.searchParams.get('slug') === demo.path.split('/').pop()));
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
   .thought-telegram-post{margin-block:1rem 1.65rem}
   .thought-telegram-preview{border:1px solid #735d82;border-radius:12px;padding:clamp(.8rem,3vw,1.5rem)}
   .thought-telegram-preview > p:first-child{font-size:.78rem;color:#c9bdd3;margin-top:0}
   .thought-telegram-post iframe{display:block;inline-size:100%;max-inline-size:100%;border:0;border-radius:10px;background:#1b1520}
   .thought-telegram-post a{display:inline-flex;align-items:center;min-height:44px}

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
  const requested = () => new URLSearchParams(location.search).get('view') === 'telegram';
  if (!publicPosts.length && !demo.sample) {
   body.dataset.thoughtVersion = 'site';
   const note = make('p','Публікацію в Telegram ще не прив’язано. Нижче — версія сайту.','reader-lead');
   note.hidden = !requested();
   body.before(note);
   window.addEventListener('popstate',()=>{note.hidden=!requested();});
   return;
  }
  style();
  const nav = navFor(location.href,true);
  const status = make('p','','thought-manifestation-status');status.setAttribute('role','status');
  const panel = make('div','','reader-prose');panel.dataset.thoughtVersion = 'telegram';
  if(demo.sample){const card=make('div','','thought-telegram-preview');card.append(make('p','Демонстрація формату · у Telegram не публікувалося'),make('h2','Нотатка після дощу'),make('p',demo.sample));panel.append(card);}
  else panel.append(make('h2','Публікації в Telegram'));
  body.dataset.thoughtVersion = 'site';
  body.before(nav,status);body.after(panel);
  const frames = [];
  function loadPosts() {
   if (frames.length) return;
   for (const [index,url] of publicPosts.entries()) {
    const post = make('div','','thought-telegram-post');
    const fallback = make('a',publicPosts.length===1?'Відкрити оригінал у Telegram':'Відкрити публікацію '+(index+1)+' у Telegram');
    fallback.href = url;
    const frame = make('iframe');
    frame.title = 'Публікація Telegram' + (publicPosts.length>1?' '+(index+1):'');
    frame.loading = 'lazy';frame.referrerPolicy = 'no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    frame.height = '380';
    frame.src = url + '?embed=1&dark=1';
    frames.push(frame);post.append(frame,fallback);panel.append(post);
   }
  }
  window.addEventListener('message',event=>{
   if (event.origin !== telegramOrigin) return;
   const frame = frames.find(f=>f.contentWindow === event.source);
   if (!frame) return;
   let payload=event.data;
   if (typeof payload === 'string' && payload.length < 2048) {
    try { payload=JSON.parse(payload); } catch { return; }
   }
   const height=payload?.height;
   if (payload?.event === 'resize' && Number.isFinite(height) && height>=80 && height<=4000)
    frame.height=String(Math.ceil(height));
  });
  function sync(announce) {
   const selected = requested()?'telegram':'site';
   body.hidden = selected==='telegram';panel.hidden = selected!=='telegram';
   if (selected==='telegram') loadPosts();
   for (const a of nav.querySelectorAll('a')) {
    a.href = hrefFor(location.href,a.dataset.thoughtView);
    if (a.dataset.thoughtView === selected) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
   }
   if (announce) status.textContent=selected==='telegram'?(demo.sample?'Відкрито демопрояв Telegram.':'Відкрито публікації Telegram.'):'Відкрито версію сайту.';
  }
  nav.addEventListener('click',e=>{
   const a=e.target.closest('a[data-thought-view]');
   if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   e.preventDefault();
   if (a.href!==location.href) history.pushState(history.state,'',a.href);
   sync(true);
  });
  window.addEventListener('popstate',()=>sync(true));sync(false);
 }
 if (onArticle) {
  mountArticle();
  document.addEventListener('thought:rendered',mountArticle);
  return;
 }
 if ((!publicPosts.length && !demo.sample) || normalized(location.pathname) !== '/thoughts' || new URLSearchParams(location.search).has('post')) return;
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
