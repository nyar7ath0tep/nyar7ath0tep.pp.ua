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
  const shareText={
    uk:['Поділитися','Поділитися поштою','Посилання скопійовано.','Скопіювати посилання','Вибрати застосунок','Посилання для копіювання','Не вдалося відкрити меню поширення.'],
    ru:['Поделиться','Отправить по почте','Ссылка скопирована.','Скопировать ссылку','Выбрать приложение','Ссылка для копирования','Не удалось открыть меню отправки.'],
    en:['Share','Share by email','Link copied.','Copy link','Choose an app','Link to copy','Could not open the share menu.'],
  }[language] || ['Share','Share by email','Link copied.','Copy link','Choose an app','Link to copy','Could not open the share menu.'].map(t=>window.site7Interface?.[language]?.[t]??t);
  const [shareLabel,emailLabel,copied,copyLink,appLabel,copyFieldLabel,shareError]=shareText;
  const paths={
    like:'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z',
    share:'M8 12.7l8-4.4m-8 5 8 4.4M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm13-6.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM21 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    email:'M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5ZM3.5 7l8.5 6 8.5-6',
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
  function shareURL(){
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
  async function mount(){
    const reader=document.querySelector('.thought-reader');
    if(!reader||reader.dataset.likesMounted==='1')return;
    const main=reader.closest('main.page-thoughts'),prose=reader.querySelector('.reader-prose');
    const slug=location.pathname.match(/^\/thoughts\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    if(!main||!prose||(!reader.dataset.thoughtId&&!slug))return;
    reader.dataset.likesMounted='1';
    const wrap=el('div','thought-likes'),status=el('span','thought-like-status');
    const button=control('button','like',like),count=el('span','thought-like-count');
    const title=(reader.querySelector('h1')?.textContent||document.title).replace(/\s+/g,' ').trim().slice(0,220);
    const url=shareURL(), payload={title,url};
    button.setAttribute('aria-pressed','false');count.hidden=true;button.append(count);
    status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
    wrap.append(button,status);main.append(wrap);

    let shelf=main.nextElementSibling;
    if(!shelf?.matches('.thought-reader-footer')){
      shelf=el('div','page-thoughts thought-reader-footer');
      shelf.append(el('div','thought-reader-actions'));
      main.after(shelf);
    }
    const menu=el('details','thought-share-menu'),summary=control('summary','share',shareLabel);
    const panel=el('div','thought-share-panel'),copy=el('button','thought-share-option');
    const native=el('button','thought-share-option'),email=el('a','thought-share-option');
    const field=el('input','thought-share-link'),notice=el('span','thought-share-notice');
    summary.removeAttribute('title');
    summary.append(shareLabel);
    copy.type=native.type='button';copy.textContent=copyLink;native.textContent=appLabel;email.textContent=emailLabel;
    email.href='mailto:?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(url);
    field.type='url';field.readOnly=true;field.hidden=true;field.value=url;field.setAttribute('aria-label',copyFieldLabel);
    notice.setAttribute('role','status');notice.setAttribute('aria-atomic','true');
    try{
      if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(payload)))panel.append(native);
    }catch{}
    panel.append(copy,email,field,notice);menu.append(summary,panel);
    shelf.querySelector('.thought-reader-actions').append(menu);
    function resetShare(){notice.textContent='';field.hidden=true;}
    function showCopyField(){notice.textContent=copyFieldLabel;field.hidden=false;field.focus();field.select();}
    copy.addEventListener('click',async()=>{
      resetShare();
      try{await navigator.clipboard.writeText(url);notice.textContent=copied;}
      catch{showCopyField();}
    });
    native.addEventListener('click',async()=>{
      resetShare();
      try{await navigator.share(payload);menu.open=false;summary.focus();}
      catch(error){if(error.name!=='AbortError')notice.textContent=shareError;}
    });
    menu.addEventListener('toggle',()=>{if(!menu.open)resetShare();});
    menu.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&menu.open){event.preventDefault();menu.open=false;summary.focus();}
    });
    document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});

    let endpoint,current,busy=false,loading;
    function update(){
      button.setAttribute('aria-pressed',String(current.liked));
      button.setAttribute('aria-label',(current.liked?unlike:like)+(current.likes?' · '+countFormat.format(current.likes):''));
      button.title=current.liked?unlike:like;
      count.textContent=current.likes?countFormat.format(current.likes):'';
      count.hidden=current.likes===0;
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
