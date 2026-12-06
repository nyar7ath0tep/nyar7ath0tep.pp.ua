(() => {
  'use strict';
  const language=document.documentElement.lang;
  const i18n={
    uk:['Подобається','Прибрати вподобання','Не вдалося зберегти вподобання. Спробуйте ще раз.','Щоб поставити вподобання, дозвольте cookie для цього сайту.','Вподобання збережено.','Вподобання прибрано.'],
    ru:['Нравится','Убрать отметку «Нравится»','Не удалось сохранить лайк. Попробуйте ещё раз.','Чтобы поставить лайк, разрешите cookie для этого сайта.','Лайк поставлен.','Лайк снят.'],
    en:['Like','Remove like','Could not save your like. Try again.','Enable cookies for this site to leave a like.','Liked.','Like removed.'],
  }[language] || ['Like','Remove like','Could not save your like. Try again.','Enable cookies for this site to leave a like.','Liked.','Like removed.'].map(t=>window.site7Interface?.[language]?.[t]??t);
  if(i18n.length===0)return;
  const [like,unlike,retry,cookies,likedNotice,unlikedNotice]=i18n;
  const countFormat=new Intl.NumberFormat(language);
  const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
  const paths={
    like:'M7 10v12m8-16.12L14 10h5.83a2 2 0 0 1 1.96 2.4l-1.8 8A2 2 0 0 1 18.03 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1.76a2 2 0 0 0 1.79-1.1L12 2a3.13 3.13 0 0 1 3 3.88Z',
    save:'M6 4h12v17l-6-4-6 4z',
  };
  const svg=(name)=>document.createElementNS('http://www.w3.org/2000/svg',name);
  function control(tag,name,label) {
    const node=el(tag,'thought-action thought-'+name+'-button'), icon=svg('svg'), p=svg('path');
    if(tag==='button')node.type='button';
    node.title=label;node.setAttribute('aria-label',label);
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
    p.setAttribute('d',paths[name]);icon.append(p);node.append(icon);
    return node;
  }
  function readingURL(){
    const url=new URL(location.href),slug=url.searchParams.get('slug'),id=url.searchParams.get('post');
    url.hash='';url.search='';
    if(/^\/(?:(?:ru|en|es|de|fr|it)\/)?thoughts(?:\.html|\/)?$/.test(url.pathname)){
      if(slug)url.searchParams.set('slug',slug);
      else if(id)url.searchParams.set('post',id);
    }
    return url.href;
  }
  const getJSON=async(url,params={})=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7500);
    try{
      const r=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal,...params});
      return {status:r.status,data:await r.json()};
    }finally{clearTimeout(timer);}
  };
  function valid(data){return Number.isSafeInteger(data?.likes)&&data.likes>=0&&typeof data.liked==='boolean';}
  const saveLabels={
    uk:['Зберегти на потім','Прибрати закладку','Збережено в цьому браузері.','Закладку прибрано.','Збережені думки','Не вдалося зберегти в цьому браузері.','Читайте також'],
    ru:['Сохранить на потом','Удалить закладку','Сохранено в этом браузере.','Закладка удалена.','Сохранённые мысли','Не удалось сохранить в этом браузере.','Читайте также'],
    en:['Save for later','Remove bookmark','Saved in this browser.','Bookmark removed.','Saved thoughts','Could not save in this browser.','Read next'],
    es:['Guardar para después','Quitar marcador','Guardado en este navegador.','Marcador eliminado.','Reflexiones guardadas','No se pudo guardar en este navegador.','Sigue leyendo'],
    de:['Für später speichern','Lesezeichen entfernen','In diesem Browser gespeichert.','Lesezeichen entfernt.','Gespeicherte Gedanken','Speichern war in diesem Browser nicht möglich.','Weiterlesen'],
    fr:['Garder pour plus tard','Retirer le favori','Enregistré dans ce navigateur.','Favori retiré.','Réflexions enregistrées','Impossible d’enregistrer dans ce navigateur.','À lire aussi'],
    it:['Salva per dopo','Rimuovi segnalibro','Salvato in questo browser.','Segnalibro rimosso.','Pensieri salvati','Impossibile salvare in questo browser.','Leggi anche']
  };
  const saveCopy=saveLabels[language]||saveLabels.en;
  const savedKey='nyar-thought-bookmarks-v1';
  const langPrefix=language==='uk'?'':'/'+language;
  const feedURL=langPrefix+'/thoughts'+(langPrefix?'/':'');
  const validID=x=>typeof x==='string'&&/^[a-z0-9_-]{1,140}$/i.test(x)?x:'';
  const validSlug=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)?x:'';
  function bookmarkURL(raw) {
    try{
      const u=new URL(raw,location.origin);
      if(u.origin!==location.origin||u.username||u.password||u.hash||!/^\/(?:(?:ru|en|es|de|fr|it)\/)?thoughts(?:(?:\.html|\/)?|\/[a-z0-9-]+\/?)$/.test(u.pathname))return '';
      for(const k of u.searchParams.keys())if(!['slug','post'].includes(k)||!validID(u.searchParams.get(k)))return '';
      return u.href;
    }catch{return '';}
  }
  function bookmarks(){
    const list=JSON.parse(localStorage.getItem(savedKey)||'[]');
    return Array.isArray(list)?list.filter(row=>saveLabels[row?.language]&&typeof row.title==='string'&&bookmarkURL(row.url)).slice(0,200):[];
  }
  function bindBookmark(button,status,{title,url}){
    url=bookmarkURL(url);if(!url){button.hidden=true;return;}
    const sync=()=>{try{
      const saved=bookmarks().some(x=>x.url===url);
      button.setAttribute('aria-pressed',String(saved));
      button.setAttribute('aria-label',saveCopy[saved?1:0]);button.title=saveCopy[saved?1:0];
    }catch{button.setAttribute('aria-pressed','false');}};
    sync();
    button.addEventListener('click',()=>{
      try{
       const list=bookmarks(),already=list.some(x=>x.url===url);
       localStorage.setItem(savedKey,JSON.stringify(already?list.filter(x=>x.url!==url):[{title,url,language},...list].slice(0,200)));
       sync();status.textContent=saveCopy[already?3:2];
       if(!already){const a=el('a');a.href=feedURL+'?saved=1';a.textContent=saveCopy[4];status.append(' ',a);}
      }catch{status.textContent=saveCopy[5];}
    });
  }
  function bookmarkShelf(){
    const listRoot=document.querySelector('main.page-thoughts');
    const url=new URL(location.href);
    if(!listRoot||listRoot.querySelector('.thought-reader')||!/\/thoughts(?:\.html|\/)?$/.test(url.pathname)||url.searchParams.has('post')||url.searchParams.has('slug'))return;
    listRoot.querySelector('.thought-saved-list')?.remove();
    let list;try{list=bookmarks().filter(x=>x.language===language);}catch{return;}
    if(!list.length)return;
    const panel=el('details','thought-saved-list');panel.open=url.searchParams.get('saved')==='1';
    const heading=el('summary');heading.textContent=saveCopy[4];panel.append(heading);
    const links=el('ul');
    for(const item of list){
     const li=el('li'),a=el('a');a.href=bookmarkURL(item.url);a.textContent=item.title;li.append(a);links.append(li);
    }
    panel.append(links);
    const after=listRoot.querySelector('.page-head');
    if(after)after.after(panel);else listRoot.prepend(panel);
  }
  function terms(items){
    return new Set((Array.isArray(items)?items:[]).map(x=>typeof x==='string'?x:x?.slug||x?.key||x?.id||x?.title||x?.name).filter(x=>typeof x==='string'&&x).map(x=>x.normalize('NFKC').toLowerCase()));
  }
  async function relatedThought(reader,main,currentSlug){
    const data=await getJSON('/api/site-content/thought-articles?lang='+encodeURIComponent(language)).catch(()=>null);
    if(!document.contains(reader)||data?.status!==200||!Array.isArray(data.data?.items))return;
    const list=data.data.items,query=new URL(location.href).searchParams;
    const current=list.find(x=>(reader.dataset.thoughtId&&x.id===reader.dataset.thoughtId)||((currentSlug||query.get('slug'))&&x.slug===(currentSlug||query.get('slug'))));
    if(!current)return;
    const topics=terms(current.topics),tags=terms(current.tags);
    const overlap=(a,b)=>[...b].filter(x=>a.has(x)).length;
    const best=list.filter(x=>x.id!==current.id&&validSlug(x.slug)&&typeof x.title==='string'&&x.title).map(x=>({x,score:5*overlap(topics,terms(x.topics))+overlap(tags,terms(x.tags))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||Date.parse(b.x.published_at)-Date.parse(a.x.published_at))[0]?.x;
    if(!best||main.querySelector(':scope > .thought-related'))return;
    const next=el('aside','thought-related'),hint=el('span');
    hint.textContent=saveCopy[6];
    const link=el('a');link.href=language==='uk'?'/thoughts/'+best.slug:feedURL+'?slug='+encodeURIComponent(best.slug);
    link.textContent=best.title;next.append(hint,link);main.append(next);
  }
  async function mount(){
    const reader=document.querySelector('.thought-reader');
    if(!reader||reader.dataset.likesMounted==='1')return;
    const main=reader.closest('main.page-thoughts'),prose=reader.querySelector(':scope > .reader-prose:not(.thought-reader-end)');
    const slug=location.pathname.match(/^\/thoughts\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    if(!main||!prose||(!reader.dataset.thoughtId&&!slug))return;
    reader.dataset.likesMounted='1';
    for(const stale of main.querySelectorAll(':scope > .thought-likes, :scope > .thought-related'))stale.remove();
    const legacy=main.nextElementSibling?.querySelector('.thought-share-menu');if(legacy)legacy.remove();
    const wrap=el('div','thought-likes'),row=el('div','thought-article-controls');
    const status=el('span','thought-like-status'),saveStatus=el('span','thought-like-status');
    const button=control('button','like',like),count=el('span','thought-like-count');
    const save=control('button','save',saveCopy[0]);
    const title=(reader.querySelector('h1')?.textContent||document.title).replace(/\s+/g,' ').trim().slice(0,220);
    const url=readingURL();
    button.setAttribute('aria-pressed','false');count.hidden=true;button.append(count);
    status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
    saveStatus.setAttribute('role','status');saveStatus.setAttribute('aria-atomic','true');
    let end=reader.querySelector(':scope > .thought-reader-end');
    if(!end){end=el('footer','reader-prose thought-reader-end');reader.append(end);}
    row.append(button,save);wrap.append(row,status,saveStatus);end.append(wrap);
    bindBookmark(save,saveStatus,{title,url});
    void relatedThought(reader,main,slug);
    let endpoint,current,busy=false,loading;
    function update(){
      button.setAttribute('aria-pressed',String(current.liked));
      button.setAttribute('aria-label',(current.liked?unlike:like)+(current.likes?' · '+countFormat.format(current.likes):''));
      button.title=current.liked?unlike:like;
      count.textContent=countFormat.format(current.likes);
      count.hidden=false;
    }
    function loadState(){
      if(loading)return loading;
      loading=(async()=>{
        if(!endpoint){
          let id=reader.dataset.thoughtId;
          if(!id){
            const post=await getJSON('/api/site-content/thought-articles?slug='+encodeURIComponent(slug));
            if(post.status!==200)return;
            id=post.data?.items?.find(item=>item.slug===slug)?.id;
          }
          if(typeof id!=='string')return;
          endpoint='/api/thought-likes?id='+encodeURIComponent(id);
        }
        const result=await getJSON(endpoint);
        if(result.status===200&&valid(result.data)&&document.contains(reader)){
          current=result.data;update();
        }
      })().catch(()=>{}).finally(()=>{loading=undefined;});
      return loading;
    }
    void loadState();
    button.addEventListener('click',async()=>{
      if(busy)return;
      busy=true;button.setAttribute('aria-busy','true');status.textContent='';
      try{
        if(!current)await loadState();
        if(!current||!document.contains(reader)){status.textContent=retry;return;}
        const wanted=!current.liked;
        const submit=()=>getJSON(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({liked:wanted})});
        try{
          let result=await submit();
          if(result.status===409&&result.data?.error==='cookie_required'&&wanted)result=await submit();
          if(result.status===200&&valid(result.data)){current=result.data;update();status.textContent=current.liked?likedNotice:unlikedNotice;}
          else status.textContent=result.data?.error==='cookie_required'?cookies:retry;
        }catch{
          // The request may have succeeded before a network failure. Recheck before retrying.
          await loadState();
          status.textContent=current.liked===wanted?(wanted?likedNotice:unlikedNotice):retry;
        }
      }finally{busy=false;button.removeAttribute('aria-busy');}
    });
  }
  document.addEventListener('thought:rendered',mount);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bookmarkShelf,{once:true});else bookmarkShelf();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
