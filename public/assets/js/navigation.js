const cardLanguage = document.documentElement.lang;
const siteLangs=['uk','ru','en','es','de','fr','it'];const siteTr=s=>window.site7Interface?.[cardLanguage]?.[s]??s;
const cardInterface = {
  ru: { openMenu:'Открыть меню', closeMenu:'Закрыть меню', socials:'Социальные сети', profiles:'Соцсети, публикации и каналы', socialGroup:'Соцсети', publishing:'Публикации и проекты', channels:'Каналы', rss:'RSS: «Думки» (на украинском)' },
  en: { openMenu:'Open menu', closeMenu:'Close menu', socials:'Social media', profiles:'Social media, publications, and channels', socialGroup:'Social media', publishing:'Publications and projects', channels:'Channels', rss:'RSS: Thoughts (in Ukrainian)' },
  uk: { openMenu:'Відкрити меню', closeMenu:'Закрити меню', socials:'Соціальні мережі', profiles:'Соцмережі, публікації та канали', socialGroup:'Соцмережі', publishing:'Публікації та проєкти', channels:'Канали', rss:'RSS: Думки' },
}[cardLanguage] || {openMenu:siteTr('Open menu'),closeMenu:siteTr('Close menu'),socials:siteTr('Social media'),profiles:siteTr('Social media, publications, and channels'),socialGroup:siteTr('Social media'),publishing:siteTr('Publications and projects'),channels:siteTr('Channels'),rss:siteTr('RSS: Thoughts (in Ukrainian)')};
(() => {
  const time = document.getElementById("year");
  if (time) time.dateTime = time.textContent = String(new Date().getFullYear());
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-navigation");
  if (!toggle || !nav) return;
  const header = toggle.closest('.site-shell > .site-header');
  const oldLogo = header?.querySelector(':scope > a.logo');
  if (oldLogo) {
    const home = oldLogo.href;
    const mark = document.createElement('span');
    mark.className = 'logo';
    mark.setAttribute('aria-hidden','true');
    const image = oldLogo.querySelector('img');
    if (image) { image.alt = ''; mark.append(image); }
    const name = document.createElement('span');
    name.textContent = 'MAGNVM HOUSE';
    toggle.replaceChildren(mark, name);
    toggle.classList.add('house-toggle');
    toggle.setAttribute('aria-label', 'MAGNVM HOUSE: '+cardInterface.openMenu);
    const card = document.createElement('a');
    card.dataset.cardNav = '';
    card.href = home;
    card.textContent = ({uk:'Візитка',ru:'Визитка',en:'Business card',es:'Tarjeta de presentación',de:'Visitenkarte',fr:'Carte de visite',it:'Biglietto da visita'})[cardLanguage] || 'Business card';
    nav.prepend(card);
    header.classList.add('house-header');
    oldLogo.remove();
  }
  document.documentElement.classList.add("nav-ready");
  const compact = matchMedia("(max-width: 900px)");
  const setOpen = (open, returnFocus = false) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", (header?.classList.contains("house-header") ? "MAGNVM HOUSE: " : "") + (open ? (cardInterface?.closeMenu ?? 'Закрити меню') : (cardInterface?.openMenu ?? 'Відкрити меню')));
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setOpen(false, true); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false); });
  compact.addEventListener("change", () => setOpen(false));
})();

;(() => {
 const m={"home":{"f1":{"path":"/html/body/div/main/section[3]/div/span[1]","type":"text"},"f2":{"path":"/html/body/div/main/section[3]/div/span[2]","type":"text"},"f3":{"path":"/html/body/div/main/section[3]/div/span[3]","type":"text"},"f4":{"path":"/html/body/div/main/section[3]/div/span[4]","type":"text"},"f5":{"path":"/html/body/div/main/section[3]/div/span[5]","type":"text"},"f6":{"path":"/html/body/div/main/section[3]/div/span[6]","type":"text"},"f7":{"path":"/html/body/div/main/section[3]/div/span[7]","type":"text"},"public_name":{"path":"/html/body/div/main/section[1]/hgroup/h1","type":"text"}},"activity":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"f3":{"path":"/html/body/div/main/div/header/p[2]","type":"text"}},"persona":{"f1":{"path":"/html/body/div/main/div/header/p","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"portrait_url":{"path":"/html/body/div/main/div/section[1]/img","type":"image"},"portrait_alt":{"path":"/html/body/div/main/div/section[1]/img","type":"imgAlt"}},"ideas":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"}},"practice":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"}},"thoughts":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"f3":{"path":"/html/body/div/main/div/header/p[2]","type":"text"},"f4":{"path":"/html/body/div/main/div/article/img","type":"image"},"f5":{"path":"/html/body/div/main/div/article/img","type":"imgAlt"},"f6":{"path":"/html/body/div/main/div/article/p[1]","type":"text"},"f7":{"path":"/html/body/div/main/div/article/h2","type":"text"},"f8":{"path":"/html/body/div/main/div/article/p[2]","type":"text"},"f9":{"path":"/html/body/div/main/div/details[1]/p[1]","type":"text"},"f10":{"path":"/html/body/div/main/div/details[1]/p[2]/a","type":"link"},"f11":{"path":"/html/body/div/main/div/details[1]/p[2]/a","type":"text"},"f12":{"path":"/html/body/div/main/div/details[2]/p[1]","type":"text"},"f13":{"path":"/html/body/div/main/div/details[2]/p[2]/a","type":"link"},"f14":{"path":"/html/body/div/main/div/details[2]/p[2]/a","type":"text"},"f15":{"path":"/html/body/div/main/div/aside/h2","type":"text"},"f16":{"path":"/html/body/div/main/div/aside/ul/li[1]/a","type":"link"},"f17":{"path":"/html/body/div/main/div/aside/ul/li[1]/a","type":"text"},"f18":{"path":"/html/body/div/main/div/aside/ul/li[2]/a","type":"link"},"f19":{"path":"/html/body/div/main/div/aside/ul/li[2]/a","type":"text"},"f20":{"path":"/html/body/div/main/div/aside/ul/li[3]/a","type":"link"},"f21":{"path":"/html/body/div/main/div/aside/ul/li[3]/a","type":"text"}},"quotes":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"f3":{"path":"/html/body/div/main/div/header/p[2]","type":"text"}},"contacts":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"f3":{"path":"/html/body/div/main/div/header/p[2]","type":"text"},"f4":{"path":"/html/body/div/main/div/section/h2","type":"text"},"f5":{"path":"/html/body/div/main/div/section/a","type":"link"},"f6":{"path":"/html/body/div/main/div/section/a","type":"text"},"f7":{"path":"/html/body/div/main/div/section/p","type":"text"},"f8":{"path":"/html/body/div/main/div/div/section[1]/h2","type":"text"},"f9":{"path":"/html/body/div/main/div/div/section[1]/ul/li[1]/a","type":"link"},"f10":{"path":"/html/body/div/main/div/div/section[1]/ul/li[1]/a","type":"text"},"f11":{"path":"/html/body/div/main/div/div/section[1]/ul/li[2]/a","type":"link"},"f12":{"path":"/html/body/div/main/div/div/section[1]/ul/li[2]/a","type":"text"},"f13":{"path":"/html/body/div/main/div/div/section[1]/ul/li[3]/a","type":"link"},"f14":{"path":"/html/body/div/main/div/div/section[1]/ul/li[3]/a","type":"text"},"f15":{"path":"/html/body/div/main/div/div/section[1]/ul/li[4]/a","type":"link"},"f16":{"path":"/html/body/div/main/div/div/section[1]/ul/li[4]/a","type":"text"},"f17":{"path":"/html/body/div/main/div/div/section[1]/ul/li[5]/a","type":"link"},"f18":{"path":"/html/body/div/main/div/div/section[1]/ul/li[5]/a","type":"text"},"f19":{"path":"/html/body/div/main/div/div/section[1]/ul/li[6]/a","type":"link"},"f20":{"path":"/html/body/div/main/div/div/section[1]/ul/li[6]/a","type":"text"},"f21":{"path":"/html/body/div/main/div/div/section[1]/ul/li[7]/a","type":"link"},"f22":{"path":"/html/body/div/main/div/div/section[1]/ul/li[7]/a","type":"text"},"f23":{"path":"/html/body/div/main/div/div/section[1]/ul/li[8]/a","type":"link"},"f24":{"path":"/html/body/div/main/div/div/section[1]/ul/li[8]/a","type":"text"},"f25":{"path":"/html/body/div/main/div/div/section[1]/ul/li[9]/a","type":"link"},"f26":{"path":"/html/body/div/main/div/div/section[1]/ul/li[9]/a","type":"text"},"f27":{"path":"/html/body/div/main/div/div/section[1]/ul/li[10]/a","type":"link"},"f28":{"path":"/html/body/div/main/div/div/section[1]/ul/li[10]/a","type":"text"},"f29":{"path":"/html/body/div/main/div/div/section[1]/ul/li[11]/a","type":"link"},"f30":{"path":"/html/body/div/main/div/div/section[1]/ul/li[11]/a","type":"text"},"f31":{"path":"/html/body/div/main/div/div/section[2]/h2","type":"text"},"f32":{"path":"/html/body/div/main/div/div/section[2]/ul/li[1]/a","type":"link"},"f33":{"path":"/html/body/div/main/div/div/section[2]/ul/li[1]/a","type":"text"},"f34":{"path":"/html/body/div/main/div/div/section[2]/ul/li[2]/a","type":"link"},"f35":{"path":"/html/body/div/main/div/div/section[2]/ul/li[2]/a","type":"text"},"f36":{"path":"/html/body/div/main/div/div/section[2]/ul/li[3]/a","type":"link"},"f37":{"path":"/html/body/div/main/div/div/section[2]/ul/li[3]/a","type":"text"},"f38":{"path":"/html/body/div/main/div/div/section[2]/ul/li[4]/a","type":"link"},"f39":{"path":"/html/body/div/main/div/div/section[2]/ul/li[4]/a","type":"text"}},"support":{"f1":{"path":"/html/body/div/main/div/header/p[1]","type":"text"},"f2":{"path":"/html/body/div/main/div/header/h1","type":"text"},"f3":{"path":"/html/body/div/main/div/header/p[2]","type":"text"},"f4":{"path":"/html/body/div/main/div/section[1]/div/h2","type":"text"},"f5":{"path":"/html/body/div/main/div/section[1]/div/p","type":"text"},"f6":{"path":"/html/body/div/main/div/section[2]/div/h2","type":"text"},"f7":{"path":"/html/body/div/main/div/section[2]/div/p","type":"text"},"f8":{"path":"/html/body/div/main/div/p/a[1]","type":"link"},"f9":{"path":"/html/body/div/main/div/p/a[1]","type":"text"},"f10":{"path":"/html/body/div/main/div/p/a[2]","type":"link"},"f11":{"path":"/html/body/div/main/div/p/a[2]","type":"text"}}};
 const locale=siteLangs.includes(cardLanguage)?cardLanguage:'uk';
 const path=location.pathname.replace(/^\/(?:ru|en|es|de|fr|it)(?=\/|$)/,'').replace(/\/$/,'').replace(/\.html$/,'').replace(/^\//,'');
 const page=path===''||path==='index'?'home':path;
 if(!Object.hasOwn(m,page)||location.protocol!=='https:')return;
 const main=document.querySelector('main'); if(!main)return;
 const nodes=new Map();
 for(const [k,field] of Object.entries(m[page])){
  const base=document.evaluate(field.path,document,null,9,null).singleNodeValue;
  const linkedHomeField=page==='home'&&['public_name','f2','f4','f6'].includes(k);
  const n=linkedHomeField?(base?.querySelector(':scope > [data-identity-link]')||base):base;
  if(n&&main.contains(n))nodes.set(k,{n,field});
 }
 fetch('/api/site-content/page-settings/'+encodeURIComponent(page)+(locale==='uk'?'':'?lang='+locale),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3500)})
 .then(r=>r.ok?r.json():null).then(data=>{
  if(!data?.fields||typeof data.fields!=='object'||Array.isArray(data.fields))return;
  for(const [key,value] of Object.entries(data.fields)){
   const row=nodes.get(key);if(!row||typeof value!=='string')continue;
   const {n,field}=row;
   try{
    if(field.type==='text'){
     if(n.textContent!==value)n.textContent=value;
     if(key==='public_name'){
      const watch=new MutationObserver(()=>{if(n.textContent!==value)n.textContent=value;});
      watch.observe(n,{childList:true,subtree:true,characterData:true});
     }
    }
    else if(field.type==='imgAlt')n.alt=value;
    else if(!value){if(field.type==='link')n.removeAttribute('href');}
    else{
     const url=new URL(value,location.origin+'/');
     if(url.username||url.password)continue;
     if(field.type==='link'&&['https:','mailto:'].includes(url.protocol))n.href=url.href;
     if(field.type==='image'&&url.protocol==='https:'&&url.origin===location.origin)n.src=url.href;
    }
   }catch{}
  }
 }).catch(()=>{});
})();

;(() => {
  const form=document.querySelector('[data-site-menu-editor]');
  if(form){
    const rows=form.querySelector('[data-menu-rows]');
    rows?.addEventListener('change',event=>{
      const input=event.target;
      if(!input?.matches('[data-menu-position]'))return;
      const list=[...rows.querySelectorAll('[data-menu-row]')],selected=input.closest('[data-menu-row]');
      const from=list.indexOf(selected),to=Number(input.value)-1;
      if(from<0||!Number.isInteger(to)||to<0||to>=list.length)return;
      list.splice(from,1);list.splice(to,0,selected);
      for(const [i,row] of list.entries()){
        row.querySelector('[data-menu-position]').value=String(i+1);
        rows.append(row);
      }
      input.focus({preventScroll:true});
    });
    return;
  }
  const nav=document.getElementById('main-navigation');
  if(!nav||location.protocol!=='https:')return;
  const keys=new Set(['persona','ideas','practice','thoughts','quotes','contacts','support']);
  const localizedSections = new Set(["persona","contacts","support","practice","ideas","quotes","thoughts","topics"]);
  const localePrefix = cardLanguage!=='uk'&&siteLangs.includes(cardLanguage)?'/'+cardLanguage:'';
  const targetPath = path => localePrefix && path.startsWith(localePrefix+'/') ? path.slice(localePrefix.length) : path;
  const menuHref = u => {
    if(!localePrefix || u.origin!==location.origin || u.pathname.startsWith(localePrefix+'/'))return u;
    const key=u.pathname.replace(/^\//,'').replace(/\.html$/,'').replace(/\/$/,'');
    return localizedSections.has(key)?new URL(localePrefix+'/'+key+'/'+u.search+u.hash,location.origin):u;
  };
  const links=new Map();
  for(const anchor of nav.querySelectorAll(':scope > a[href]')){
    try{
      const u=new URL(anchor.href);
      const key=targetPath(u.pathname).replace(/^\//,'').replace(/\/$/,'').replace(/\.html$/,'');
      if(u.origin===location.origin&&keys.has(key)&&!links.has(key))links.set(key,anchor);
    }catch{}
  }
  if(!links.size)return;
  fetch('/api/site-content/navigation',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(2200)})
    .then(r=>r.ok?r.json():null).then(data=>{
      if(data?.configured!==true||!Array.isArray(data.items))return;
      const items=data.items.filter(item=>item?.key!=='activity');
      if(items.length!==keys.size)return;
      const unique=new Set();
      for(const item of items){
        if(!item||!keys.has(item.key)||unique.has(item.key)||typeof item.visible!=='boolean'||typeof item.label!=='string'||!item.label.trim()||item.label.length>45)return;
        unique.add(item.key);
      }
      if(!items.some(item=>item.visible))return;
      const parseTarget=value=>{
        if(typeof value!=='string'||value.length>400||/[\s\\\u0000-\u001f\u007f]/u.test(value))return null;
        if(!/^\/(?!\/)/.test(value)&&!/^https:\/\//i.test(value))return null;
        try{
          const u=new URL(value,location.origin);
          return u.protocol==='https:'&&!u.username&&!u.password?u:null;
        }catch{return null;}
      };
      const route=p=>p.replace(/\.html$/,'').replace(/\/$/,'')||'/';
      const targets=new Map(), current=[];
      for(const item of items){
        const anchor=links.get(item.key);
        if(!anchor)continue;
        const rawTarget=item.href===undefined?new URL(anchor.href):parseTarget(item.href);
        if(!rawTarget)return;
        const dest=menuHref(rawTarget);
        if(dest.origin===location.origin&&/^\/(?:ru\/|en\/)?activity(?:\.html|\/index\.html)?\/?$/.test(dest.pathname))continue;
        targets.set(item.key,dest);
        if(item.visible&&dest.origin===location.origin&&route(dest.pathname)===route(location.pathname)&&(!dest.search||dest.search===location.search)&&(!dest.hash||dest.hash===location.hash)){
          current.push({key:item.key,specificity:Number(Boolean(dest.search))+Number(Boolean(dest.hash))});
        }
      }
      const active=current.sort((a,b)=>b.specificity-a.specificity)[0]?.key;
      for(const item of items){
        const anchor=links.get(item.key);
        if(!anchor)continue;
        if(!item.visible){anchor.remove();continue;}
        const dest=targets.get(item.key);
        if(!dest){anchor.remove();continue;}
        const old=new URL(anchor.href);
        const sameOriginal=dest.origin===old.origin&&route(dest.pathname)===route(old.pathname)&&dest.search===old.search&&dest.hash===old.hash;
        if(item.href!==undefined)anchor.href=dest.href;
        if(active===item.key)anchor.setAttribute('aria-current','page');
        else if(active||!sameOriginal)anchor.removeAttribute('aria-current');
        if(!localePrefix&&anchor.textContent.trim()!==item.label)anchor.textContent=item.label;
        nav.append(anchor);
      }
    }).catch(()=>{});
})();

;(() => {
  const header = document.querySelector('.site-shell > .site-header');
  const menuButton = header?.querySelector(':scope > #nav-toggle');
  if (!menuButton || header.querySelector('.share-toggle')) return;

  const labels = {
    uk: ['Поділитися', 'Скопіювати посилання', 'Посилання скопійовано', 'Посилання для копіювання'],
    ru: ['Поделиться', 'Скопировать ссылку', 'Ссылка скопирована', 'Ссылка для копирования'],
    en: ['Share', 'Copy link', 'Link copied', 'Link to copy'],
    es: ['Compartir', 'Copiar enlace', 'Enlace copiado', 'Enlace para copiar'],
    de: ['Teilen', 'Link kopieren', 'Link kopiert', 'Link zum Kopieren'],
    fr: ['Partager', 'Copier le lien', 'Lien copié', 'Lien à copier'],
    it: ['Condividi', 'Copia il link', 'Link copiato', 'Link da copiare'],
  };
  const [shareLabel, copyLabel, copiedLabel, urlLabel] =
    labels[document.documentElement.lang.split('-')[0]] || labels.uk;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'social-toggle share-toggle';
  button.title = shareLabel;
  button.setAttribute('aria-label', shareLabel);
  button.setAttribute('aria-controls', 'header-share');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></svg>';

  const panel = document.createElement('section');
  panel.id = 'header-share';
  panel.className = 'header-socials';
  panel.setAttribute('aria-label', shareLabel);
  panel.hidden = true;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = copyLabel;
  copy.style.cssText = 'width:100%;min-height:44px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:rgba(255,255,255,.06);color:inherit;font:inherit;cursor:pointer';
  const input = document.createElement('input');
  input.readOnly = true;
  input.setAttribute('aria-label', urlLabel);
  input.style.cssText = 'display:block;box-sizing:border-box;width:100%;margin-top:8px;padding:8px;border:1px solid var(--line);border-radius:8px;background:transparent;color:inherit;font:inherit';
  input.addEventListener('focus', () => input.select());
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.style.margin = '0';
  panel.append(copy, input, status);
  if (header.classList.contains('house-header')) {
    const actions = document.createElement('div');
    actions.className = 'house-actions';
    const [followLabel, followHelp, followOpen] = ({
      uk:['Підписатися','Додайте RSS-стрічку «Думок» до свого читача, щоб бачити нові публікації.','Відкрити RSS'],
      ru:['Подписаться','Добавьте RSS-ленту «Думок» в свою читалку, чтобы видеть новые публикации.','Открыть RSS'],
      en:['Subscribe','Add the Thoughts RSS feed to your reader for new posts.','Open RSS'],
      es:['Suscribirse','Añade la fuente RSS a tu lector para ver nuevas publicaciones.','Abrir RSS'],
      de:['Abonnieren','Füge den RSS-Feed deinem Reader hinzu, um neue Beiträge zu sehen.','RSS öffnen'],
      fr:['S’abonner','Ajoutez le flux RSS à votre lecteur pour voir les nouvelles publications.','Ouvrir le flux RSS'],
      it:['Iscriviti','Aggiungi il feed RSS al tuo lettore per vedere i nuovi articoli.','Apri RSS']
    })[cardLanguage] || ['Subscribe','Add the RSS feed to your reader.','Open RSS'];
    const follow = document.createElement('button');
    follow.type = 'button';
    follow.title = followLabel;
    follow.className = 'social-toggle follow-toggle';
    follow.setAttribute('aria-label',followLabel);
    follow.setAttribute('aria-controls','header-follow');
    follow.setAttribute('aria-expanded','false');
    follow.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path stroke-linejoin="round" d="M20.8 8.65c0 3.75-4.15 7.1-8.8 11.1-4.65-4-8.8-7.35-8.8-11.1a4.75 4.75 0 0 1 8.8-2.5 4.75 4.75 0 0 1 8.8 2.5Z"/></svg>';
    const followPanel = document.createElement('section');
    followPanel.id = 'header-follow';
    followPanel.className = 'header-socials';
    followPanel.setAttribute('aria-label',followLabel);
    followPanel.hidden = true;
    const intro = document.createElement('p');
    intro.textContent = followHelp;
    const feed = document.createElement('a');
    feed.href = '/api/site-content/rss.xml';
    feed.textContent = followOpen;
    const feedCopy = document.createElement('button');
    feedCopy.type = 'button';
    feedCopy.className = 'follow-copy';
    feedCopy.textContent = copyLabel;
    const feedUrl = document.createElement('input');
    feedUrl.readOnly = true;
    feedUrl.value = feed.href;
    feedUrl.setAttribute('aria-label',urlLabel);
    feedUrl.addEventListener('focus',()=>feedUrl.select());
    const feedback = document.createElement('p');
    feedback.setAttribute('role','status');
    followPanel.append(intro,feed,feedCopy,feedUrl,feedback);
    const followOpenState = (open, focusBack=false) => {
      followPanel.hidden = !open;
      follow.setAttribute('aria-expanded',String(open));
      feedback.textContent = '';
      if(open)feedCopy.focus();
      else if(focusBack)follow.focus();
    };
    follow.addEventListener('click',()=>followOpenState(followPanel.hidden,!followPanel.hidden));
    feedCopy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(feed.href);feedback.textContent=copiedLabel;}
      catch{feedUrl.focus();}
    });
    document.addEventListener('click',e=>{
      if(!followPanel.hidden&&!follow.contains(e.target)&&!followPanel.contains(e.target))followOpenState(false);
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!followPanel.hidden)followOpenState(false,followPanel.contains(document.activeElement));
    });
    actions.append(follow,button);
    header.append(actions,followPanel,panel);
  } else {
    header.prepend(button, panel);
    header.classList.add('has-social-picker');
  }

  function address() {
    const url = new URL(location.href);
    url.username = '';
    url.password = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_.+|fbclid|gclid|access_token|id_token|token|code)$/i.test(key)) url.searchParams.delete(key);
    }
    if (/access_token=|id_token=/i.test(url.hash)) url.hash = '';
    return url.href;
  }
  function setOpen(open, restoreFocus = false) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    status.textContent = '';
    if (open) {
      input.value = address();
      copy.focus();
    } else if (restoreFocus) button.focus();
  }
  button.addEventListener('click', async () => {
    if (!panel.hidden) return setOpen(false, true);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url: address() });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    setOpen(true);
  });
  copy.addEventListener('click', async () => {
    input.value = address();
    try {
      await navigator.clipboard.writeText(input.value);
      status.textContent = copiedLabel;
    } catch {
      input.focus();
      input.select();
    }
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false, panel.contains(document.activeElement));
  });
})();

;(() => {
 const main=document.querySelector('.site-shell > main');
 if(!main)return;
 let picker=main.querySelector(':scope > .card-language-switcher');
 if(!picker){
  const previous=main.parentElement.querySelector(':scope > .card-language-switcher');
  if(previous){main.prepend(previous);picker=previous;}
  else{main.insertAdjacentHTML('afterbegin',"<nav class=\"card-language-switcher\" aria-label=\"Мовні версії візитки\">\n                <a href=\"/\" lang=\"uk\" hreflang=\"uk\" aria-label=\"Українська\" title=\"Візитка українською\"><svg viewBox=\"0 0 30 20\" width=\"21\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"#005bbb\" d=\"M0 0h30v20H0z\"/><path fill=\"#ffd500\" d=\"M0 10h30v10H0z\"/></svg></a>\n                <a href=\"/ru/\" lang=\"ru\" hreflang=\"ru\" aria-label=\"Русский\" title=\"Візитка російською\"><svg viewBox=\"0 0 30 20\" width=\"21\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"#fff\" d=\"M0 0h30v20H0z\"/><path fill=\"#1749ad\" d=\"M0 6.67h30v6.66H0z\"/><path fill=\"#d52b1e\" d=\"M0 13.33h30V20H0z\"/></svg></a>\n                <a href=\"/en/\" lang=\"en\" hreflang=\"en\" aria-label=\"English\" title=\"Візитка англійською\"><svg viewBox=\"0 0 30 20\" width=\"21\" height=\"14\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"#012169\" d=\"M0 0h30v20H0z\"/><path stroke=\"#fff\" stroke-width=\"5\" d=\"m0 0 30 20M30 0 0 20\"/><path stroke=\"#c8102e\" stroke-width=\"2\" d=\"m0 0 30 20M30 0 0 20\"/><path stroke=\"#fff\" stroke-width=\"7\" d=\"M15 0v20M0 10h30\"/><path stroke=\"#c8102e\" stroke-width=\"4\" d=\"M15 0v20M0 10h30\"/></svg></a>\n            </nav>");picker=main.querySelector(':scope > .card-language-switcher');}
 }
 const shared=location.pathname.replace(/^\/(ru|en|es|de|fr|it)(?=\/|$)/,'').replace(/\/$/,'');
 const item=shared.match(/^\/(thoughts|topic|tag)\/([a-z0-9-]+)$/);
 const query=new URLSearchParams(location.search);
 if(shared==='/thoughts'||item?.[1]==='thoughts'){
  const reader=main.querySelector(':scope > .thought-reader');
  if(reader)reader.before(picker);
 }
 if(!item&&!['/thoughts','/topics'].includes(shared))return;
 const lang=document.documentElement.lang;
 const labels={en:'Page language',ru:'Язык страницы',uk:'Мова сторінки'};
 picker.setAttribute('aria-label',labels[lang]||siteTr('Page language'));
 for(const a of picker.querySelectorAll('a[hreflang]')){
  const code=a.hreflang, q=new URLSearchParams(query);
  if(!siteLangs.includes(code))continue;
  if(item&&item[1]==='thoughts'&&code!=='uk'){q.set('slug',item[2]);a.href='/'+code+'/thoughts/?'+q;}
  else if(item&&code!=='uk'){q.set('kind',item[1]);q.set('term',item[2]);a.href='/'+code+'/topics/?'+q;}
  else if(!item&&code==='uk'&&shared==='/thoughts'&&q.has('slug')){const slug=q.get('slug');if(/^[a-z0-9-]+$/.test(slug)){q.delete('slug');a.href='/thoughts/'+slug+(q.size?'?'+q:'');}}
  else if(!item&&code==='uk'&&shared==='/topics'&&['topic','tag'].includes(q.get('kind'))&&/^[a-z0-9-]+$/.test(q.get('term')||'')){const p='/'+q.get('kind')+'/'+q.get('term');q.delete('kind');q.delete('term');a.href=p+(q.size?'?'+q:'');}
  else {a.href=code==='uk'?shared+(q.size?'?'+q:''):'/'+code+shared+'/'+(q.size?'?'+q:'');}
  a.title=a.getAttribute('aria-label')||code;
  if(code===lang)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }

 const articleKey=new URLSearchParams();
 const articleSlug=item?.[1]==='thoughts'?item[2]:shared==='/thoughts'?query.get('slug'):null;
 const postID=shared==='/thoughts'?query.get('post'):null;
 if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(articleSlug||''))articleKey.set('slug',articleSlug);
 else if(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(postID||''))articleKey.set('id',postID);
 if(!articleKey.size)return;
 for(const a of picker.querySelectorAll('a[hreflang]')){
  const code=a.hreflang;
  if(code==='uk'&&lang==='uk'&&item?.[1]==='thoughts')continue;
  a.hidden=true;
  const loc=new URLSearchParams(articleKey);
  loc.set('lang',code);
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),7000);
  fetch('/api/site-content/thought-articles?'+loc,{headers:{Accept:'application/json'},signal:controller.signal})
   .then(r=>r.ok?r.json():null)
   .then(data=>{if(data?.items?.some(p=>(code==='uk'?(!p.content_locale||p.content_locale==='uk'):p.content_locale===code)&&typeof p.body==='string'&&p.body.trim()))a.hidden=false;})
   .catch(()=>{}).finally(()=>clearTimeout(timer));
 }
})();
