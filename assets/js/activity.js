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
      .sort((a,b) => b.when - a.when).slice(0,20);
    const fragment = document.createDocumentFragment();
    for (const p of items) {
      const card = document.createElement('article'); card.className = 'panel activity-card';
      const meta = document.createElement('div'); meta.className = 'activity-meta kicker';
      meta.append(String(p.source || 'Nyarłathøtep').slice(0,70) + ' · ');
      const time = document.createElement('time'); time.dateTime = new Date(p.when).toISOString(); time.textContent = dt.format(p.when); meta.append(time); card.append(meta);
      if (p.title) { const h = document.createElement('h2'); h.textContent = String(p.title).slice(0,220); card.append(h); }
      if (p.text) { const body = document.createElement('p'); body.className = 'activity-body'; body.textContent = String(p.text).slice(0,10000); card.append(body); }
      const image = allowed(p.image,true);
      if (image) { const img = document.createElement('img'); img.className = 'activity-photo'; img.src = image; img.alt = typeof p.alt === 'string' ? p.alt : ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer'; img.addEventListener('error', () => img.remove(), { once: true }); card.append(img); }
      const link = allowed(p.url);
      if (link) { const a = document.createElement('a'); a.className = 'activity-link'; a.href = link; a.textContent = 'Оригінал публікації ↗'; card.append(a); }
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
  async function refresh() {
    for (const endpoint of ['./api/activity', './assets/data/activity.json']) {
      try {
        const r = await fetch(endpoint, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
        if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) continue;
        const data = await r.json();
        if (Array.isArray(data.items)) {
          rows = data.items.filter(p => p && typeof p === 'object' && typeof p.date === 'string' &&
            Number.isFinite(Date.parse(p.date)) && (p.title || p.text || allowed(p.image, true)));
          render();
          return;
        }
      } catch {}
    }
    render();
  }
  if (location.protocol !== 'file:') refresh(); else render();
})();
