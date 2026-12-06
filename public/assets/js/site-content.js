(async () => {
 const active=document.currentScript || document.querySelector('script[data-site-section]');
 const section=active?.dataset.siteSection;
 const root=document.querySelector('main.section-content .content-width'), main=document.querySelector('main');
 if(!section||!main)return;
 if(section==='persona'&&active.hasAttribute('data-persona-lead')){
  const box=root?.querySelector(':scope > .profile > div');
  const accent=()=>{
   const p=box?.querySelector(':scope > p:not(.kicker)');
   if(!p||p.childElementCount)return;
   const text=p.textContent, sentence='Мене цікавить не лише те, що сталося, а й те, чому я побачив це саме так.';
   if(!text.startsWith(sentence))return;
   const lead=document.createElement('span');lead.className='persona-opening-line';lead.textContent=sentence;
   p.replaceChildren(lead,document.createTextNode(text.slice(sentence.length)));
  };
  if(box){accent();new MutationObserver(accent).observe(box,{subtree:true,childList:true,characterData:true});}
 }
 let mode='append', entries=[];
 const el=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const safe=(raw,email=false)=>{try{const u=new URL(raw);return(u.protocol==='https:'&&!u.username&&!u.password)||(email&&u.protocol==='mailto:')?u.href:null;}catch{return null;}};
 const list=entries=>entries.map(p=>({id:String(p.id||''),title:String(p.title||''),body:String(p.body||''),slot:String(p.slot||''),image_url:section==='quotes'&&typeof p.image_url==='string'?p.image_url:'',link:safe(p.link,section==='contacts'),pinned:Number(p.pinned)===1}));
 const run=(file)=>{const script=el('script');script.src=new URL(file,active.src).href;document.head.append(script);};
 const socialFetch=section==='home'?fetch('/api/site-content/home-socials',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3000)}).catch(()=>null):null;
 const locale=document.documentElement.lang;const entryScoped=['quotes','activity'].includes(section)&&['ru','en','es','de','fr','it'].includes(locale);
 try{const r=await fetch('/api/site-content/'+encodeURIComponent(section)+(entryScoped?'?lang='+encodeURIComponent(locale):''),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3000)});if(r.ok){const data=await r.json();if(Array.isArray(data.items)){entries=list(data.items);mode=data.mode||mode;}}}catch{}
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
   const targets={publication:document.querySelector('#social-links .publication-links'),profile:document.querySelector('#social-links .profile-links'),contact:document.querySelector('#channels')};
   if(social?.mode==='managed' && Array.isArray(social.items) && Object.values(targets).every(Boolean)){
    const buckets={publication:[],profile:[],contact:[]};
    for(const p of social.items){
     const platform=Object.hasOwn(icons,p.body)?p.body:'other', [symbol,group]=icons[platform],href=safe(p.link);
     if(!href||typeof p.title!=='string'||!p.title.trim())continue;
     const a=el('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.title=p.title;a.setAttribute('aria-label',p.title);
     const i=el('i',platform==='other'?'fa-solid fa-link':'fa-brands fa-'+symbol);i.setAttribute('aria-hidden','true');a.append(i);buckets[group].push(a);
    }
    for(const [group,target] of Object.entries(targets)){
      const fixed=group==='contact'?[...target.querySelectorAll(':scope > [data-static-channel]')]:[];
      const visible=[...buckets[group],...fixed];target.replaceChildren(...visible);
      target.hidden=!visible.length;if(!visible.length)target.style.display='none';
    }
    socialReady=true;
   }
  }catch{/* keep the original Social links if the data is unavailable */}
 }
 if(section==='home'){
  const selectors={name:'#identity h1',profession:'#identity .profession',summary:'#identity .identity-summary',handle:'#identity .username',description:'#identity .description',avatar:'#identity .avatar img'};
  const carryText=document.documentElement.lang==='uk';
  for(const p of entries.filter(x=>Object.hasOwn(selectors,x.slot))){
   if(!carryText&&['profession','summary','description'].includes(p.slot))continue;
   const target=document.querySelector(selectors[p.slot]);if(!target)continue;
   if(p.slot==='avatar'){if(p.link){const trial=new Image();trial.onload=()=>{target.src=p.link;};trial.src=p.link;}}
   else if(p.body){
    const content=target.querySelector(':scope > [data-identity-link]')||target;
    content.textContent=p.body;
   }
  }
  const links=entries.filter(p=>!p.slot&&p.link);
  if(links.length){
   const row=el('nav','social-section managed-links');row.setAttribute('aria-label','Посилання візитки');
   for(const p of links){const a=el('a','',p.title);a.href=p.link;row.append(a);}
   if(mode==='replace'&&!socialReady)for(const s of ['#social-links','#channels','#social-links .publication-links']){
    const n=document.querySelector(s);if(!n)continue;
    if(s==='#channels'&&n.querySelector('[data-static-channel]')){
     for(const link of n.querySelectorAll(':scope > a:not([data-static-channel])'))link.style.display='none';
    }else n.hidden=true;
   }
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
   const figures=entries.map(p=>{const f=el('figure','quote-panel');if(/^[a-z0-9_-]{1,90}$/i.test(p.id))f.id='quote-'+p.id;const sign=el('span','','“');sign.setAttribute('aria-hidden','true');const b=el('blockquote');b.append(el('p','',p.body||p.title));f.append(sign,b,el('figcaption','',p.title));
     if(typeof p.image_url==='string'&&/^\/api\/site-content\/quote-photo\/[0-9a-f-]{36}$/i.test(p.image_url)){
      const image=el('img','quote-photo'); image.alt=''; image.decoding='async'; image.loading='lazy';
      image.addEventListener('error',()=>image.remove(),{once:true});image.src=p.image_url;f.prepend(image);
     }return f;});
   if(mode==='replace')slides.replaceChildren(...figures);else slides.prepend(...figures);
  }
  run('quotes.js?v=site-search1');return;
 }
 // The original HTML is a fallback when the API is offline, not a second copy.
 if(mode==='replace' && ['persona','ideas','practice'].includes(section)){
  const known=new Map();
  const prefix='migr-'+section+'-';
  const sourceIds={"migr-persona-card0":"1dfe2756-2f50-5dad-ac18-28975d65e339","migr-persona-card1":"e4d8c01e-0976-5cd6-aee3-bbbc03fc6b46","migr-persona-card2":"5470670f-33b5-542d-934b-08403b0ddb29","migr-ideas-intro":"53637bf7-d92f-540e-a56d-b6aed086d312","migr-ideas-card0":"40e916c0-79e6-5947-bb17-8fe8b4eb4140","migr-ideas-card1":"0971c01b-dc05-5a3a-8dc4-3a8c01486934","migr-ideas-card2":"8d52e9c1-f50a-5131-8feb-3676219a33be","migr-ideas-card3":"9f6ead2a-e920-5385-a2bc-c69ec751b51a","migr-ideas-card4":"9f503247-6e35-5dbb-99f3-0235c6a80f33","migr-ideas-card5":"58faf3ed-2117-5d79-9102-0f56cff79f57","migr-ideas-card6":"e732df8d-3d01-5444-b525-11fa2d88d377","migr-ideas-card7":"b294f5b2-8980-562e-948b-390508b5d0d8","migr-practice-intro":"be2e07df-e137-5338-9970-151e0fa20683","migr-practice-card0":"983b9cfa-909d-52ec-937b-b9055a76eb0c","migr-practice-card1":"26bdabf7-8d99-52bb-bf0b-e3c4dc7c4333","migr-practice-card2":"b8e4cf5d-bf9f-5a09-8cd8-7726a702ad4b","migr-practice-cta":"dc536e84-4a03-5464-8026-2acd65002298"};
  const put=(id,n,render)=>{if(n)known.set(sourceIds[prefix+id],{n,render});};
  function write(n,s){if(n)n.textContent=s;}
  function paragraphs(node,lines){if(!node)return;const p=node.querySelector(':scope > p:not(.kicker)');if(!p)return;write(p,lines.join('\n'));p.hidden=!lines.length;}
  function link(a,p){if(!a)return;a.hidden=!p.link;if(p.link&&!a.href.endsWith(p.link)&&a.href!==p.link)a.href=p.link;}
  if(section==='persona')Array.from(root.querySelectorAll(':scope > section')).forEach((n,index)=>{
   const i=n.id==='numbers'?1:n.id==='gonzo'?2:index;
   put('card'+i,n,p=>{write(n.querySelector('h2'),p.title);const a=n.querySelector('a'), lines=p.body.split(/\r?\n/);
    if(i===0){const inner=n.querySelector(':scope > div');write(inner.querySelector('.kicker'),lines.shift()||'');paragraphs(inner,lines);}
    else paragraphs(n,lines);
    link(a,p);
   });
  });
  if(section==='ideas')Array.from(root.querySelectorAll('details[id^=idea-]')).forEach(n=>{
   const legacyId=/^idea-([0-7])$/.exec(n.id);if(!legacyId)return;const i=legacyId[1];
   put('card'+i,n,p=>{const lines=p.body.split(/\r?\n/);write(n.querySelector('summary strong'),p.title);write(n.querySelector('summary small'),lines.shift()||'');paragraphs(n,lines);
    if(p.link){const a=el('a','','Детальніше ↗');a.href=p.link;n.append(a);}
   });
  });
  if(section==='practice'){
   Array.from(root.querySelectorAll(':scope > .service')).forEach((n,i)=>{
    put('card'+i,n,p=>{write(n.querySelector('h2'),p.title);
     const result=n.querySelector('.practice-outcome');
     if(result){if(p.body?.trim()&&p.body.trim()!==result.dataset.legacyCopy)write(result.querySelector('span'),p.body);}
     else paragraphs(n.querySelector(':scope > div'),[p.body]);
     if(p.link){const a=el('a','','Детальніше ↗');a.href=p.link;n.querySelector(':scope > div').append(a);}});
   });
   const a=root.querySelector(':scope > .practice-offer .button, :scope > p > a.button');put('cta',a?.parentElement,p=>{write(a,p.title);link(a,p);});
  }
  put('intro',root.querySelector('.page-head > p:not(.kicker)'),function(p){
   if(this.n.classList.contains('ideas-page-intro')){
    const stock='Нульова теза і сім ідей. Розгорніть пункт, щоб прочитати коротку витримку.';
    this.n.hidden=!p.body?.trim()||p.body.trim()===stock;
   }
   write(this.n,p.body);
  });
  // Ignore an unexpected API shape rather than hide the originals.
  if(entries.every(p=>p.id)){
   const byId=new Map(entries.map(p=>[p.id,p]));
   for(const [id,card] of known){
    const p=byId.get(id);const box=card.n.parentElement?.tagName==='LI'?card.n.parentElement:card.n;
    box.hidden=!p;if(!p)box.style.setProperty("display","none","important");if(p)card.render(p);
   }
   const more=entries.filter(p=>!known.has(p.id));
   if(more.length){
    const add=el('section','managed-content');add.setAttribute('aria-label','Додаткові матеріали');
    add.append(...more.map(p=>article(p,section==='practice'?'panel':'editorial-row')));root.append(add);
   }
  }
  return;
 }
 if(!entries.length)return;
 const managed=el('section','managed-content');managed.setAttribute('aria-label','Опубліковані матеріали');
 if(mode==='replace')for(const child of root.children)if(!child.classList.contains('page-head'))child.hidden=true;
 for(const p of entries)managed.append(article(p,section==='practice'||section==='support'||section==='contacts'?'panel':'editorial-row'));
 root.querySelector('.page-head')?.after(managed);
})();
