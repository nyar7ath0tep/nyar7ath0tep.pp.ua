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
    toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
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
 const page=location.pathname==='/'||location.pathname==='/index.html'?'home':location.pathname.replace(/^\//,'').replace(/\.html$/,'').replace(/\/$/,'');
 if(!Object.hasOwn(m,page)||location.protocol!=='https:')return;
 const main=document.querySelector('main'); if(!main)return;
 const nodes=new Map();
 for(const [k,field] of Object.entries(m[page])){
  const base=document.evaluate(field.path,document,null,9,null).singleNodeValue;
  const linkedHomeField=page==='home'&&['public_name','f2','f4','f6'].includes(k);
  const n=linkedHomeField?(base?.querySelector(':scope > [data-identity-link]')||base):base;
  if(n&&main.contains(n))nodes.set(k,{n,field});
 }
 fetch('/api/site-content/page-settings/'+encodeURIComponent(page),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3500)})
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
  const keys=new Set(['activity','persona','ideas','practice','thoughts','quotes','contacts','support']);
  const links=new Map();
  for(const anchor of nav.querySelectorAll(':scope > a[href]')){
    try{
      const u=new URL(anchor.href);
      const key=u.pathname.replace(/^\//,'').replace(/\/$/,'').replace(/\.html$/,'');
      if(u.origin===location.origin&&keys.has(key)&&!links.has(key))links.set(key,anchor);
    }catch{}
  }
  if(!links.size)return;
  fetch('/api/site-content/navigation',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(2200)})
    .then(r=>r.ok?r.json():null).then(data=>{
      if(data?.configured!==true||!Array.isArray(data.items)||data.items.length!==keys.size)return;
      const unique=new Set();
      for(const item of data.items){
        if(!item||!keys.has(item.key)||unique.has(item.key)||typeof item.visible!=='boolean'||typeof item.label!=='string'||!item.label.trim()||item.label.length>45)return;
        unique.add(item.key);
      }
      if(!data.items.some(item=>item.visible))return;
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
      for(const item of data.items){
        const anchor=links.get(item.key);
        if(!anchor)continue;
        const dest=item.href===undefined?new URL(anchor.href):parseTarget(item.href);
        if(!dest)return;
        targets.set(item.key,dest);
        if(item.visible&&dest.origin===location.origin&&route(dest.pathname)===route(location.pathname)&&(!dest.search||dest.search===location.search)&&(!dest.hash||dest.hash===location.hash)){
          current.push({key:item.key,specificity:Number(Boolean(dest.search))+Number(Boolean(dest.hash))});
        }
      }
      const active=current.sort((a,b)=>b.specificity-a.specificity)[0]?.key;
      for(const item of data.items){
        const anchor=links.get(item.key);
        if(!anchor)continue;
        if(!item.visible){anchor.remove();continue;}
        const dest=targets.get(item.key),old=new URL(anchor.href);
        const sameOriginal=dest.origin===old.origin&&route(dest.pathname)===route(old.pathname)&&dest.search===old.search&&dest.hash===old.hash;
        if(item.href!==undefined)anchor.href=dest.href;
        if(active===item.key)anchor.setAttribute('aria-current','page');
        else if(active||!sameOriginal)anchor.removeAttribute('aria-current');
        if(anchor.textContent.trim()!==item.label)anchor.textContent=item.label;
        nav.append(anchor);
      }
    }).catch(()=>{});
})();
