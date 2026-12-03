(async () => {
  const box=document.getElementById('published-thoughts');
  if(!box) return;
  try {
    const r=await fetch('/api/thoughts',{headers:{Accept:'application/json'}});
    if(!r.ok) return;
    const data=await r.json();
    if(!Array.isArray(data.items)) return;
    const records=document.createDocumentFragment();
    for(const item of data.items.slice(0,30)) {
      if(typeof item.title!=='string' || typeof item.body!=='string' || !Number.isFinite(Date.parse(item.published_at))) continue;
      const a=document.createElement('article');a.className='editorial-row';
      const h=document.createElement('h2');h.textContent=item.title;a.append(h);
      const t=document.createElement('time');t.className='kicker';t.dateTime=item.published_at;t.textContent=new Intl.DateTimeFormat('uk-UA',{dateStyle:'long',timeZone:'Europe/Kyiv'}).format(new Date(item.published_at));a.append(t);
      for(const line of item.body.split(/\r?\n/)) if(line.trim()){const p=document.createElement('p');p.textContent=line;a.append(p);}
      records.append(a);
    }
    if(!records.childNodes.length) return;
    box.replaceChildren(records);box.hidden=false;
  }catch{/* keep the existing editorial page available */}
})();
