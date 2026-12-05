(() => {
  const root = document.getElementById('activity-list');
  const status = document.getElementById('activity-status');
  if (!root || !status) return;
  const allowed = (value, local = false) => {
    if (typeof value !== 'string' || !value.trim() || value.length > 3000) return null;
    try {
      const u = new URL(value, location.href);
      if (u.username || u.password) return null;
      if (u.protocol === 'https:' || (local && u.origin === location.origin && u.protocol === location.protocol)) return u.href;
    } catch {}
    return null;
  };
  const sourceNames=Object.freeze({blogger:'Blogger',medium:'Medium',substack:'Substack',github:'GitHub',facebook:'Facebook',x:'X',twitter:'X','x (twitter)':'X',instagram:'Instagram',threads:'Threads',tiktok:'TikTok',youtube:'YouTube',pinterest:'Pinterest',tumblr:'Tumblr'});
  function sourceInfo(source) {
    const raw=String(source||'').trim().slice(0,70), key=raw.toLowerCase();
    return { channel:key==='twitter'||key==='x (twitter)'?'x':key, label:Object.hasOwn(sourceNames,key)?sourceNames[key]:raw };
  }
  const dt = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeZone: 'Europe/Kyiv' });
  const sample = document.querySelector('#activity-example');
  const controls = document.querySelector('.filters');
  let rows = [];
  let selected = '';
  function render() {
    const items = rows.filter(p => p && typeof p === 'object')
      .map(p => ({ ...p, when: typeof p.date === 'string' ? Date.parse(p.date) : NaN }))
      .filter(p => Number.isFinite(p.when) && (p.title || p.text || allowed(p.image, true)))
      .filter(p => !selected || String(p.source).trim().toLowerCase() === selected)
      .sort((a,b) => b.when - a.when).slice(0,60);
    const fragment = document.createDocumentFragment();
    for (const p of items) {
      const card = document.createElement('article'); card.className = 'panel activity-card';
      const meta = document.createElement('div'); meta.className = 'activity-meta kicker';
      const source=sourceInfo(p.source);
      if(source.channel)card.dataset.feedChannel=source.channel;
      meta.append((source.label||'Зовнішнє джерело') + ' · Анонс · ');
      const time = document.createElement('time'); time.dateTime = new Date(p.when).toISOString(); time.textContent = dt.format(p.when); meta.append(time); card.append(meta);
      if (p.title) { const h = document.createElement('h2'); h.textContent = String(p.title).slice(0,220); card.append(h); }
      if (p.text) { const body = document.createElement('p'); body.className = 'activity-body'; body.textContent = String(p.text).slice(0,10000); card.append(body); }
      const image = allowed(p.image,true);
      if (image) { const img = document.createElement('img'); img.className = 'activity-photo'; img.src = image; img.alt = typeof p.alt === 'string' ? p.alt : ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer'; img.addEventListener('error', () => img.remove(), { once: true }); card.append(img); }
      const link = allowed(p.url);
      if (link) { const a = document.createElement('a'); a.className = 'activity-link'; a.href = link; a.textContent = source.label ? 'Відкрити в '+source.label+' ↗' : 'Відкрити оригінал ↗'; card.append(a); }
      const canonical = allowed(p.article_url, true);
      if (canonical) {
        const u = new URL(canonical);
        if (u.origin === location.origin && /^\/thoughts\/[a-z0-9-]{1,80}$/.test(u.pathname)) {
          card.dataset.editorialUrl = u.origin + u.pathname;
          const more = document.createElement('a');
          more.className = 'activity-link';
          more.href = card.dataset.editorialUrl;
          more.textContent = 'Читати в «Думках»';
          card.append(more);
        }
      }
      fragment.append(card);
    }
    root.replaceChildren(fragment);
    if (sample) sample.hidden = rows.length > 0 || Boolean(selected && selected !== 'facebook');
    status.textContent = items.length ? '' : selected ? 'Для цього джерела поки немає публікацій.' : 'Опублікованих дописів у стрічці поки немає.';
    if (rows.length === 0 && selected === 'facebook') status.textContent = 'Показано лише приклад оформлення.';
  }
  if (controls) {
    controls.hidden = false;
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-source]');
      if (!button) return;
      selected = button.dataset.source;
      controls.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      render();
    });
  }
  async function json(endpoint) {
    try {
      const r = await fetch(endpoint, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7500) });
      if (r.ok && r.headers.get('content-type')?.includes('application/json')) return await r.json();
    } catch {}
    return null;
  }
  async function refresh() {
    const legacy = async () => {
      for (const endpoint of ['/api/activity', '/assets/data/activity.json']) {
        const data=await json(endpoint);
        if (Array.isArray(data?.items)) return data.items;
      }
      return [];
    };
    const [older, publishing]=await Promise.all([legacy(),json('/api/publishing-feed')]);
    const supported=['blogger','medium','substack','github'];
    for (const source of supported) {
      const state=publishing?.sources?.[source]?.state;
      if (['pending','ready','empty','unavailable'].includes(state)) root.setAttribute('data-state-'+source,state);
    }
    const fresh=(Array.isArray(publishing?.items)?publishing.items:[]).filter(p=>p&&supported.includes(p.source));
    const known=new Set();
    rows=[...fresh,...older].filter(p=>{
      if(!p||typeof p!=='object'||typeof p.date!=='string'||!Number.isFinite(Date.parse(p.date))||!(p.title||p.text||allowed(p.image,true)))return false;
      const key=String(p.source).toLowerCase()+'|'+(allowed(p.url)||p.title);
      if(known.has(key))return false;known.add(key);return true;
    });
    render();
  }
  if (location.protocol !== 'file:') refresh(); else render();
})();
