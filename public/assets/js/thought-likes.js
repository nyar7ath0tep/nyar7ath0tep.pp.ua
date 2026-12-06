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
    like:'M12 20.5 3.9 12.4a5.2 5.2 0 0 1 7.35-7.35l.75.75.75-.75a5.2 5.2 0 0 1 7.35 7.35Z',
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
  const getJSON=async(url,params={})=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7500);
    try{
      const r=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal,...params});
      return {status:r.status,data:await r.json()};
    }finally{clearTimeout(timer);}
  };
  function valid(data){return Number.isSafeInteger(data?.likes)&&data.likes>=0&&typeof data.liked==='boolean';}
  const nextLabel=({uk:'Читайте також',ru:'Читайте также',en:'Read next',es:'Sigue leyendo',de:'Weiterlesen',fr:'À lire aussi',it:'Leggi anche'})[language]||'Read next';
  const langPrefix=language==='uk'?'':'/'+language;
  const feedURL=langPrefix+'/thoughts'+(langPrefix?'/':'');
  const validSlug=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)?x:'';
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
    hint.textContent=nextLabel;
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
    for(const stale of main.querySelectorAll(':scope > .thought-likes, :scope > .thought-related, :scope > .thought-corner-like'))stale.remove();
    const legacy=main.nextElementSibling?.querySelector('.thought-share-menu');if(legacy)legacy.remove();
    const wrap=el('div','thought-likes'),status=el('span','thought-like-status');
    const button=control('button','like',like),count=el('span','thought-like-count');
    button.setAttribute('aria-pressed','false');count.hidden=true;button.append(count);
    status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
    let end=reader.querySelector(':scope > .thought-reader-end');
    if(!end){end=el('footer','reader-prose thought-reader-end');reader.append(end);}
    const corner=el('div','thought-corner-like');
    corner.append(button);
    wrap.append(status);end.append(wrap);
    main.append(corner);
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
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
