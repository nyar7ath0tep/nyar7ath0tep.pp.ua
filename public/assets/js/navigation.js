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
  document.documentElement.classList.add("nav-ready");
  const compact = matchMedia("(max-width: 900px)");
  const setOpen = (open, returnFocus = false) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? (cardInterface?.closeMenu ?? 'Закрити меню') : (cardInterface?.openMenu ?? 'Відкрити меню'));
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
  const logo = header?.querySelector(':scope > .logo');
  const menuButton = header?.querySelector(':scope > #nav-toggle');
  if (!logo || !menuButton) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'social-toggle';
  button.setAttribute('aria-label', cardInterface?.socials ?? 'Соціальні мережі');
  button.setAttribute('aria-controls', 'header-socials');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></svg>';
  const panel = document.createElement('nav');
  panel.id = 'header-socials';
  panel.className = 'header-socials';
  panel.setAttribute('aria-label', cardInterface?.profiles ?? 'Соцмережі, публікації та канали');
  panel.hidden = true;
  const content = document.createElement('div');
  const platformMarks = {
    facebook: 'f', instagram: 'IG', threads: '@', x: '𝕏', tiktok: '♪', youtube: '▶',
    pinterest: 'P', tumblr: 't', medium: 'M', substack: 'S', blogger: 'B', github: 'GH',
    telegram: '➤', viber: 'Vi', whatsapp: 'WA',
  };
  const publishing = new Set(['medium', 'substack', 'blogger', 'github']);
  const initial = [
    [
      "Medium",
      "https://nyar7ath0tep.medium.com/"
    ],
    [
      "Substack",
      "https://nyar7ath0tep.substack.com/"
    ],
    [
      "Blogger",
      "https://nyar7ath0tep.blogspot.com/"
    ],
    [
      "GitHub",
      "https://github.com/nyar7ath0tep/"
    ],
    [
      "Facebook",
      "https://www.facebook.com/nyar7ath0tep/"
    ],
    [
      "Instagram",
      "https://www.instagram.com/nyar7ath0tep/"
    ],
    [
      "Threads",
      "https://www.threads.com/@nyar7ath0tep"
    ],
    [
      "X",
      "https://x.com/nyar7ath0tep"
    ],
    [
      "TikTok",
      "https://tiktok.com/@nyar7ath0tep"
    ],
    [
      "YouTube",
      "https://www.youtube.com/@nyar7ath0tep"
    ],
    [
      "Pinterest",
      "https://www.pinterest.com/nyar7ath0tep/"
    ],
    [
      "Tumblr",
      "https://www.tumblr.com/nyar7ath0tep"
    ],
    ["Telegram","https://t.me/nyar7ath0tep"],
    ["Viber","https://nyar7ath0tep.online/viber"],
    ["WhatsApp","https://nyar7ath0tep.online/whatsapp"]
  ];
  const channelNames = new Set(['telegram', 'viber', 'whatsapp']);
  const rssLink = "/api/site-content/rss.xml";
  const rssIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="19" r="2" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function render(profiles) {
    const seen = new Set();
    const groups = [
      { title: cardInterface?.socialGroup ?? 'Соцмережі', links: [] },
      { title: cardInterface?.publishing ?? 'Публікації та проєкти', links: [] },
      { title: cardInterface?.channels ?? 'Канали', links: [] },
    ];
    for (const [label, href, platform = label] of [...profiles, [cardInterface?.rss ?? 'RSS: Думки', rssLink, 'rss']]) {
      if (typeof label !== 'string' || !label.trim() || typeof href !== 'string') continue;
      const isRss = href === rssLink && platform === 'rss';
      let url;
      try { url = isRss ? new URL(href, location.origin) : new URL(href); } catch { continue; }
      if ((!isRss && url.protocol !== 'https:') || url.username || url.password || seen.has(url.href)) continue;
      seen.add(url.href);
      const link = document.createElement('a');
      link.href = isRss ? rssLink : url.href;
      const labelKey = label.trim().toLowerCase();
      const key = channelNames.has(labelKey) ? labelKey : String(platform || label).trim().toLowerCase();
      const mark = document.createElement('span');
      mark.className = 'header-social-mark';
      mark.setAttribute('aria-hidden', 'true');
      if (isRss) mark.innerHTML = rssIcon;
      else mark.textContent = Object.hasOwn(platformMarks, key) ? platformMarks[key] : [...label.trim().toUpperCase()][0];
      const name = document.createElement('span');
      name.textContent = label;
      const arrow = document.createElement('span');
      arrow.className = 'header-social-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      link.append(mark, name, arrow);
      const li = document.createElement('li');
      li.append(link);
      const groupIndex = isRss || channelNames.has(key) ? 2 : publishing.has(key) ? 1 : 0;
      groups[groupIndex].links.push(li);
    }
    const sections = groups.filter((group) => group.links.length).map((group) => {
      const section = document.createElement('section');
      const title = document.createElement('h2');
      title.textContent = group.title;
      const list = document.createElement('ul');
      list.append(...group.links);
      section.append(title, list);
      return section;
    });
    content.replaceChildren(...sections);
  }
  render(initial);
  panel.append(content);
  header.prepend(button, panel);
  header.classList.add('has-social-picker');

  function setOpen(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  let request;
  function refreshProfiles() {
    if (request || location.protocol !== 'https:') return;
    request = fetch('/api/site-content/home-socials', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(3500),
    }).then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data?.mode !== 'managed' || !Array.isArray(data.items)) return;
        const rows = data.items
          .filter(Boolean)
          .map((item) => [item.title, item.link, item.body]);
        const replace = () => render(rows);
        // Never replace the link a keyboard user is currently on.
        if (!panel.contains(document.activeElement)) replace();
        else {
          const refreshAfterFocus = () => queueMicrotask(() => {
            if (panel.contains(document.activeElement)) return;
            panel.removeEventListener('focusout', refreshAfterFocus);
            replace();
          });
          panel.addEventListener('focusout', refreshAfterFocus);
        }
      }).catch(() => { request = null; });
  }
  button.addEventListener('click', () => {
    const open = panel.hidden;
    setOpen(open);
    if (open) refreshProfiles();
  });
  document.addEventListener('click', (event) => {
    if (!panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      button.focus();
    }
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
