(() => {
  const list = document.querySelector('#activity-list');
  const status = document.querySelector('#activity-status');
  const sources = document.querySelector('.activity-sources');
  if (!list || !status || !sources) return;
  const names = new Map([['blogger','Blogger'],['medium','Medium'],['substack','Substack'],['github','GitHub']]);
  const format = new Intl.DateTimeFormat(document.documentElement.lang || 'uk', { dateStyle:'medium',timeZone:'Europe/Kyiv' });
  const link = (value) => {
    if (typeof value !== 'string' || value.length > 2048) return null;
    try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; }
    catch { return null; }
  };
  const node = (tag, cls, copy) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (copy) e.textContent = copy;
    return e;
  };
  const display = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  let posts = [];
  function render(source) {
    const visible = posts.filter(p=>source==='all'||p.source===source);
    list.replaceChildren(...visible.map(p=>{
      const card = node('article','activity-entry');
      const meta = node('div','activity-entry-meta');
      meta.append(node('span','activity-source-pill',names.get(p.source)));
      const time=node('time','',format.format(p.when));time.dateTime=new Date(p.when).toISOString();meta.append(time);
      card.append(meta,node('h2','',p.title));
      if(p.text)card.append(node('p','activity-entry-copy',p.text));
      if(p.image){
        const img=node('img','activity-entry-cover');img.alt=p.alt;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
        img.addEventListener('error',()=>img.remove(),{once:true});img.src=p.image;card.append(img);
      }
      const a=node('a','activity-entry-link',list.dataset.read+' ↗');a.href=p.url;a.rel='noopener noreferrer';card.append(a);
      return card;
    }));
    status.textContent = visible.length ? '' : status.dataset.empty;
  }
  sources.addEventListener('click',e=>{
    const b=e.target.closest('button[data-source]');
    if(!b||!sources.contains(b))return;
    sources.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));render(b.dataset.source);
  });
  (async()=>{
    try{
      const r=await fetch('/api/publishing-feed',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(7000)});
      if(!r.ok)throw Error();
      const data=await r.json();if(!Array.isArray(data?.items))throw Error();
      const seen=new Set();
      posts=data.items.flatMap(item=>{
        const source=display(item?.source,30).toLowerCase(),title=display(item?.title,200),url=link(item?.url),when=Date.parse(item?.date);
        if(!names.has(source)||!title||!url||seen.has(url)||!Number.isFinite(when))return [];
        seen.add(url);
        return [{source,title,url,when,text:display(item.text,360),image:link(item.image),alt:display(item.alt,200)}];
      }).sort((a,b)=>b.when-a.when).slice(0,60);
      sources.querySelectorAll('button').forEach(b=>{b.hidden=b.dataset.source!=='all'&&b.dataset.source!=='blogger'&&!posts.some(p=>p.source===b.dataset.source);});
      sources.hidden=false;render('all');
    }catch{status.textContent=status.dataset.error;}
  })();
})();
