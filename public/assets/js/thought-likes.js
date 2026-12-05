(() => {
  'use strict';
  const language=document.documentElement.lang;
  const i18n={
    uk:['Подобається','Прибрати вподобання','Не вдалося зберегти вподобання. Спробуйте ще раз.','Щоб поставити вподобання, дозвольте cookie для цього сайту.','Вподобання збережено.','Вподобання прибрано.'],
    ru:['Нравится','Убрать отметку «Нравится»','Не удалось сохранить лайк. Попробуйте ещё раз.','Чтобы поставить лайк, разрешите cookie для этого сайта.','Лайк поставлен.','Лайк снят.'],
    en:['Like','Remove like','Could not save your like. Try again.','Enable cookies for this site to leave a like.','Liked.','Like removed.'],
  }[language] || [];
  if(i18n.length===0)return;
  const [like,unlike,retry,cookies,likedNotice,unlikedNotice]=i18n;
  const countFormat=new Intl.NumberFormat(language);
  const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
  const requests=new WeakSet();
  const svg=(tag)=>document.createElementNS('http://www.w3.org/2000/svg',tag);
  const getJSON=async(url,params={})=>{
    const r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(7500),...params});
    return {status:r.status,data:await r.json()};
  };
  function valid(data){return Number.isSafeInteger(data?.likes)&&data.likes>=0&&typeof data.liked==='boolean';}
  async function mount(){
    const reader=document.querySelector('.thought-reader');
    if(!reader||requests.has(reader)||reader.dataset.likesMounted==='1')return;
    const prose=reader.querySelector('.reader-prose');
    const slug=location.pathname.match(/^\/thoughts\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    if(!prose||(!reader.dataset.thoughtId&&!slug))return;
    requests.add(reader);
    try{
      let id=reader.dataset.thoughtId;
      if(!id){
        const post=await getJSON('/api/site-content/thought-articles?slug='+encodeURIComponent(slug));
        if(post.status!==200)return;
        id=post.data?.items?.find(item=>item.slug===slug)?.id;
      }
      if(typeof id!=='string')return;
      const endpoint='/api/thought-likes?id='+encodeURIComponent(id);
      const initial=await getJSON(endpoint);
      if(initial.status!==200||!valid(initial.data)||!document.contains(reader))return;
      let current=initial.data,busy=false;
      const wrap=el('div','thought-likes'),button=el('button','thought-like-button');
      const count=el('span','thought-like-count'),status=el('span','thought-like-status');
      const icon=svg('svg'),path=svg('path');
      icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
      path.setAttribute('d','M12 20.5 4.3 13a4.75 4.75 0 0 1 6.7-6.7l1 1 1-1a4.75 4.75 0 0 1 6.7 6.7L12 20.5Z');
      icon.append(path);button.append(icon,count);button.type='button';
      status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
      wrap.append(status,button);
      const shelf=reader.closest('main.page-thoughts')?.nextElementSibling;
      const row=shelf?.matches('.thought-reader-footer') && shelf.querySelector(':scope > .thought-reader-actions');
      if(row)row.append(wrap,status);
      else prose.after(wrap);
      reader.dataset.likesMounted='1';
      function update(){
        button.setAttribute('aria-pressed',String(current.liked));
        button.setAttribute('aria-label',(current.liked?unlike:like)+(current.likes?' · '+countFormat.format(current.likes):''));
        button.title=current.liked?unlike:like;
        count.textContent=current.likes?countFormat.format(current.likes):'';
        count.hidden=current.likes===0;
      }
      update();
      button.addEventListener('click',async()=>{
        if(busy)return;busy=true;button.setAttribute('aria-busy','true');status.textContent='';
        const wanted=!current.liked;
        const submit=()=>getJSON(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({liked:wanted})});
        try{
          let result=await submit();
          if(result.status===409&&result.data?.error==='cookie_required'&&wanted)result=await submit();
          if(result.status===200&&valid(result.data)){current=result.data;update();status.textContent=current.liked?likedNotice:unlikedNotice;}
          else status.textContent=result.data?.error==='cookie_required'?cookies:retry;
        }catch{
          // The request may have succeeded before a network failure. Recheck before retrying.
          try{const fresh=await getJSON(endpoint);if(fresh.status===200&&valid(fresh.data)){current=fresh.data;update();}}catch{}
          status.textContent=current.liked===wanted?(wanted?likedNotice:unlikedNotice):retry;
        }finally{busy=false;button.removeAttribute('aria-busy');}
      });
    }catch{/* If state cannot be loaded, do not show an inactive control. */}
    finally{requests.delete(reader);}
  }
  document.addEventListener('thought:rendered',mount);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
