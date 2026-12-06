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
   .thought-manifest-trigger{position:absolute;inset-inline-start:50%;inset-block-start:50%;transform:translate(-50%,-50%);display:grid;place-items:center;inline-size:44px;block-size:44px;margin:0;padding:0;border:0;border-radius:6px;background:transparent;color:#e4e0eb;cursor:pointer}
   .thought-manifest-trigger[aria-expanded="true"]{color:var(--accent,#c7a5ff)}
   .thought-manifest-trigger svg{display:block;width:28px;height:28px}
   .thought-manifest-menu{position:absolute;z-index:9;inset-inline-start:50%;inset-block-start:calc(100% + .15rem);transform:translateX(-50%);inline-size:min(17rem,100%);box-sizing:border-box;padding:.55rem;background:#121019;color:#efedf4;border:1px solid #35303e;border-radius:12px;box-shadow:0 12px 28px #0008}
   .thought-manifest-menu[hidden]{display:none!important}
   .thought-manifest-menu p{margin:.25rem .6rem .35rem;font-size:.76rem;color:#b8afc5}
   .thought-manifest-menu a{display:flex;align-items:center;min-height:44px;gap:.45rem;padding:0 .6rem;border-radius:6px;color:inherit;text-decoration:none;font-size:.92rem}
   .thought-manifest-menu a:hover,.thought-manifest-menu a:focus-visible{background:#ffffff0c}
   .thought-manifest-menu a[aria-current="true"]{color:#ddc8ff}
   .thought-manifest-menu .thought-manifest-check{margin-inline-start:auto;visibility:hidden}
   .thought-manifest-menu a[aria-current="true"] .thought-manifest-check{visibility:visible}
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
 function navFor(base) {
  const nav = make('nav','','thought-manifestations');
  nav.setAttribute('aria-label','Прояви думки');
  for (const mode of modes) {
   const a = make('a',mode.short);
   a.href = hrefFor(base,mode.id);
   a.setAttribute('aria-label',mode.label+': '+mode.short);
   nav.append(a);
  }
  return nav;
 }
 let disposePicker;
 function mountPicker(header, activate) {
  disposePicker?.();
  const controller = new AbortController();
  const options = {signal:controller.signal};
  const toggle = make('button','','thought-manifest-trigger');
  toggle.type = 'button';
  toggle.setAttribute('aria-label','Прояви цієї думки');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','thought-manifest-menu');
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 28 28');
  svg.setAttribute('aria-hidden','true');
  const mark = document.createElementNS(svg.namespaceURI,'path');
  mark.setAttribute('d','M20.6 14c0 5-2.7 8.5-6.6 8.5S7.4 19 7.4 14s2.7-8.5 6.6-8.5 6.6 3.5 6.6 8.5ZM6.4 23.4 21.6 4.6');
  mark.setAttribute('fill','none');
  mark.setAttribute('stroke','currentColor');
  mark.setAttribute('stroke-width','1.65');
  mark.setAttribute('stroke-linecap','round');
  svg.append(mark);
  toggle.append(svg);
  const nav = make('nav','','thought-manifest-menu');
  nav.id = 'thought-manifest-menu';
  nav.hidden = true;
  const heading = make('p','Прояви цієї думки');
  heading.id = 'thought-manifest-menu-title';
  nav.setAttribute('aria-labelledby',heading.id);
  nav.append(heading);
  const labels = {site:'Есе · Сайт',telegram:demo.sample?'Нотатка · Telegram (демо)':'Нотатка · Telegram'};
  const links = modes.map(({id})=>{
   const a = make('a',labels[id]);
   a.dataset.thoughtView = id;
   const check = make('span','✓','thought-manifest-check');
   check.setAttribute('aria-hidden','true');
   a.append(check);
   nav.append(a);
   return a;
  });
  function setOpen(open, returnFocus = false) {
   nav.hidden = !open;
   toggle.setAttribute('aria-expanded',String(open));
   if (returnFocus) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click',()=>setOpen(nav.hidden),options);
  document.addEventListener('click',e=>{
   if (!nav.hidden && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  },options);
  document.addEventListener('keydown',e=>{
   if (e.key === 'Escape' && !nav.hidden) setOpen(false,true);
  },options);
  nav.addEventListener('click',e=>{
   const a=e.target.closest('a[data-thought-view]');
   if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   e.preventDefault();
   setOpen(false,true);
   activate(a);
  },options);
  header.querySelector(':scope > #nav-toggle')?.after(toggle,nav);
  disposePicker = ()=>{controller.abort();toggle.remove();nav.remove();};
  return {links,dispose:disposePicker};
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
  const header = main.parentElement.querySelector(':scope > .site-header');
  if (!header?.querySelector(':scope > #nav-toggle')) return;
  const status = make('p','','thought-manifestation-status');status.setAttribute('role','status');
  const panel = make('div','','reader-prose');panel.dataset.thoughtVersion = 'telegram';
  if(demo.sample){const card=make('div','','thought-telegram-preview');card.append(make('p','Демонстрація формату · у Telegram не публікувалося'),make('h2','Нотатка після дощу'),make('p',demo.sample));panel.append(card);}
  else panel.append(make('h2','Публікації в Telegram'));
  body.dataset.thoughtVersion = 'site';
  body.before(status);body.after(panel);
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
  const picker = mountPicker(header,a=>{
   if (a.href===location.href) return;
   history.pushState(history.state,'',a.href);
   sync(true);
   const visible = requested()?panel:body;
   if (visible.getBoundingClientRect().top < header.getBoundingClientRect().bottom) visible.scrollIntoView({block:'start'});
  });
  function sync(announce) {
   if (!body.isConnected) { picker.dispose(); window.removeEventListener('popstate',onPop); return; }
   const selected = requested()?'telegram':'site';
   body.hidden = selected==='telegram';panel.hidden = selected!=='telegram';
   if (selected==='telegram') loadPosts();
   for (const a of picker.links) {
    a.href = hrefFor(location.href,a.dataset.thoughtView);
    if (a.dataset.thoughtView === selected) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
   }
   if (announce) status.textContent=selected==='telegram'?(demo.sample?'Відкрито демопрояв Telegram.':'Відкрито публікації Telegram.'):'Відкрито версію сайту.';
  }
  const onPop = ()=>sync(true);
  window.addEventListener('popstate',onPop);sync(false);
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
   style();card.append(navFor(link.href));
  }
 }
 mountCard();
 new MutationObserver(mountCard).observe(feed,{childList:true});
})();
