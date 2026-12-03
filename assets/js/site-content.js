(async () => {
 const active=document.currentScript || document.querySelector('script[data-site-section]');
 const section=active?.dataset.siteSection;
 const root=document.querySelector('main.section-content .content-width'), main=document.querySelector('main');
 if(!section||!main)return;
 let mode='append', entries=[];
 const el=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const safe=(raw,email=false)=>{try{const u=new URL(raw);return(u.protocol==='https:'&&!u.username&&!u.password)||(email&&u.protocol==='mailto:')?u.href:null;}catch{return null;}};
 const list=entries=>entries.map(p=>({title:String(p.title||''),body:String(p.body||''),slot:String(p.slot||''),link:safe(p.link,section==='contacts'),pinned:Number(p.pinned)===1}));
 const run=(file)=>{const script=el('script');script.src=new URL(file,active.src).href;document.head.append(script);};
 const socialFetch=section==='home'?fetch('/api/site-content/home-socials',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3000)}).catch(()=>null):null;
 try{const r=await fetch('/api/site-content/'+encodeURIComponent(section),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3000)});if(r.ok){const data=await r.json();if(Array.isArray(data.items)){entries=list(data.items);mode=data.mode||mode;}}}catch{}
 function article(p,cls='editorial-row'){
  const a=el('article',cls);if(p.pinned)a.append(el('p','kicker','Закріплено'));
  a.append(el('h2','',p.title));for(const line of p.body.split(/\r?\n/))if(line.trim())a.append(el('p','',line));
  if(p.link){const l=el('a','',p.body?'Відкрити ↗':p.title+' ↗');l.href=p.link;a.append(l);}return a;
 }
 let socialReady=false;
 if(section==='home'){
  try {
   const response=await socialFetch;
   const social=response?.ok?await response.json():null;
   const icons={"medium": ["medium", "publication"], "substack": ["substack", "publication"], "blogger": ["blogger", "publication"], "github": ["github", "publication"], "facebook": ["facebook-f", "profile"], "instagram": ["instagram", "profile"], "threads": ["threads", "profile"], "x": ["x-twitter", "profile"], "tiktok": ["tiktok", "profile"], "youtube": ["youtube", "profile"], "pinterest": ["pinterest-p", "profile"], "tumblr": ["tumblr", "profile"], "telegram": ["telegram", "contact"], "viber": ["viber", "contact"], "whatsapp": ["whatsapp", "contact"], "linkedin": ["linkedin-in", "profile"], "reddit": ["reddit-alien", "profile"], "bluesky": ["bluesky", "profile"], "mastodon": ["mastodon", "profile"], "other": ["link", "profile"]};
   const targets={publication:document.querySelector('#identity .publication-links'),profile:document.querySelector('#social-links .profile-links'),contact:document.querySelector('#channels')};
   if(social?.mode==='managed' && Array.isArray(social.items) && Object.values(targets).every(Boolean)){
    const buckets={publication:[],profile:[],contact:[]};
    for(const p of social.items){
     const platform=Object.hasOwn(icons,p.body)?p.body:'other', [symbol,group]=icons[platform],href=safe(p.link);
     if(!href||typeof p.title!=='string'||!p.title.trim())continue;
     const a=el('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.title=p.title;a.setAttribute('aria-label',p.title);
     const i=el('i',platform==='other'?'fa-solid fa-link':'fa-brands fa-'+symbol);i.setAttribute('aria-hidden','true');a.append(i);buckets[group].push(a);
    }
    for(const [group,target] of Object.entries(targets)){target.replaceChildren(...buckets[group]);target.hidden=!buckets[group].length;if(!buckets[group].length)target.style.display='none';}
    socialReady=true;
   }
  }catch{/* keep the original Social links if the data is unavailable */}
 }
 if(section==='home'){
  const selectors={name:'#identity h1',profession:'#identity .profession',summary:'#identity .identity-summary',handle:'#identity .username',description:'#identity .description',avatar:'#identity .avatar img'};
  for(const p of entries.filter(x=>Object.hasOwn(selectors,x.slot))){
   const target=document.querySelector(selectors[p.slot]);if(!target)continue;
   if(p.slot==='avatar'){if(p.link){const trial=new Image();trial.onload=()=>{target.src=p.link;};trial.src=p.link;}}
   else if(p.body)target.textContent=p.body;
  }
  const links=entries.filter(p=>!p.slot&&p.link);
  if(links.length){
   const row=el('nav','social-section managed-links');row.setAttribute('aria-label','Посилання візитки');
   for(const p of links){const a=el('a','',p.title);a.href=p.link;row.append(a);}
   if(mode==='replace'&&!socialReady)for(const s of ['#social-links','#channels','#identity .publication-links']){const n=document.querySelector(s);if(n)n.hidden=true;}
   main.append(row);
  }
  return;
 }
 if(!root)return;
 if(section==='activity'){
  if(mode!=='automatic'&&entries.length){
   const manual=el('section','managed-content');manual.setAttribute('aria-label','Записи автора');manual.append(...entries.map(p=>article(p,'panel activity-card')));
   root.querySelector('.page-head')?.after(manual);
  }
  if(mode==='manual'){for(const s of ['.filters','#activity-status','#activity-list','#activity-example']){const n=root.querySelector(s);if(n)n.hidden=true;}}
  else run('activity.js');
  return;
 }
 if(section==='quotes'){
  const slides=root.querySelector('#quote-slides');
  if(slides&&entries.length){
   const figures=entries.map(p=>{const f=el('figure','quote-panel');const sign=el('span','','“');sign.setAttribute('aria-hidden','true');const b=el('blockquote');b.append(el('p','',p.body||p.title));f.append(sign,b,el('figcaption','',p.title));return f;});
   if(mode==='replace')slides.replaceChildren(...figures);else slides.prepend(...figures);
  }
  run('quotes.js');return;
 }
 if(!entries.length)return;
 const managed=el('section','managed-content');managed.setAttribute('aria-label','Опубліковані матеріали');
 if(mode==='replace')for(const child of root.children)if(!child.classList.contains('page-head'))child.hidden=true;
 for(const p of entries)managed.append(article(p,section==='practice'||section==='support'||section==='contacts'?'panel':'editorial-row'));
 root.querySelector('.page-head')?.after(managed);
})();
