(() => {
  'use strict';
  const lang = ['uk','ru','en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'uk';
  const strings = {
    uk:{title:'Коментарі',name:'Ім’я',body:'Коментар',send:'Надіслати на модерацію',pending:'Дякую! Коментар з’явиться після схвалення.',empty:'Поки немає коментарів.',hint:'Ім’я й текст будуть видимі після схвалення. Не додавайте приватні дані.',unavailable:'Не вдалося завантажити коментарі. Спробуйте оновити сторінку.',retry:'Не вдалося надіслати коментар. Пройдіть перевірку ще раз.',rate:'Забагато спроб. Спробуйте пізніше.'},
    ru:{title:'Комментарии',name:'Имя',body:'Комментарий',send:'Отправить на модерацию',pending:'Спасибо! Комментарий появится после одобрения.',empty:'Комментариев пока нет.',hint:'Имя и текст будут видны после одобрения. Не указывайте личные данные.',unavailable:'Не удалось загрузить комментарии. Попробуйте обновить страницу.',retry:'Не удалось отправить комментарий. Пройдите проверку ещё раз.',rate:'Слишком много попыток. Попробуйте позже.'},
    en:{title:'Comments',name:'Name',body:'Comment',send:'Submit for moderation',pending:'Thank you! Your comment will appear after approval.',empty:'No comments yet.',hint:'Your name and comment will be public after approval. Do not include private information.',unavailable:'Comments could not be loaded. Try refreshing the page.',retry:'Your comment could not be sent. Please complete the check again.',rate:'Too many attempts. Please try again later.'},
  }[lang];
  let turnstileReady, waiting = false;
  const el = (type,text='',className='') => {
    const n=document.createElement(type);
    if(text) n.textContent=text;
    if(className) n.className=className;
    return n;
  };
  function loadTurnstile(){
    if(window.turnstile) return Promise.resolve(window.turnstile);
    return turnstileReady ??= new Promise((resolve,reject)=>{
      const s=el('script');
      s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async=true;
      s.addEventListener('error',()=>reject(new Error('turnstile')));
      s.addEventListener('load',()=>{
        if(!window.turnstile) return reject(new Error('turnstile'));
        window.turnstile.ready(()=>resolve(window.turnstile));
      });
      document.head.append(s);
    });
  }
  async function mount(){
    const reader=document.querySelector('.thought-reader');
    if(!reader || waiting || reader.querySelector('.thought-comments')) return;
    const slug=location.pathname.match(/^\/thoughts\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    if(!reader.dataset.thoughtId && !slug) return;
    waiting=true;
    try{
      if(!reader.dataset.thoughtId){
        const post=await fetch('/api/site-content/thought-articles?slug='+encodeURIComponent(slug),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)});
        if(!post.ok) return;
        const data=await post.json();
        const id=data?.items?.find(item=>item.slug===slug)?.id;
        if(typeof id!=='string') return;
        reader.dataset.thoughtId=id;
      }
      const id=reader.dataset.thoughtId;
      const endpoint='/api/thought-comments?id='+encodeURIComponent(id);
      const response=await fetch(endpoint,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(6000)});
      if(!response.ok) return;
      const data=await response.json();
      if(!Array.isArray(data.items)) return;
      if(!document.contains(reader) || reader.dataset.thoughtId!==id) return;
      const section=el('section','','thought-comments'), heading=el('h2',strings.title);
      heading.id='thought-comments';section.setAttribute('aria-labelledby',heading.id);section.append(heading);
      if(data.items.length){
        const list=el('ol','','thought-comments-list');
        for(const item of data.items){
          const row=el('li'), author=el('strong',item.author), label=el('small',String(item.lang).toUpperCase()), body=el('p',item.body);
          if(['uk','ru','en'].includes(item.lang)) body.lang=item.lang;
          row.append(author,label,body);list.append(row);
        }
        section.append(list);
      }else section.append(el('p',strings.empty));
      const prose=reader.querySelector('.reader-prose');
      if(prose) prose.after(section);
      else reader.append(section);
      if(!data.sitekey) return;
      const form=el('form','','thought-comments-form');
      const nameLabel=el('label',strings.name), bodyLabel=el('label',strings.body);
      const name=el('input'), body=el('textarea');
      name.name='author';name.autocomplete='nickname';name.maxLength=60;name.required=true;
      body.name='body';body.maxLength=1800;body.minLength=3;body.required=true;body.rows=5;
      nameLabel.append(name);bodyLabel.append(body);
      const check=el('div'), send=el('button',strings.send,'button'), status=el('p');
      send.type='submit';send.disabled=true;status.setAttribute('role','status');
      form.append(el('small',strings.hint),nameLabel,bodyLabel,check,send,status);section.append(form);
      let token='', widget, turnstile;
      const reset=()=>{token='';send.disabled=true;if(widget!==undefined)turnstile.reset(widget);};
      form.addEventListener('focusin',async()=>{
        try{
          turnstile=await loadTurnstile();
          widget=turnstile.render(check,{sitekey:data.sitekey,action:'thought-comment',language:lang,callback:value=>{token=value;send.disabled=false;},'expired-callback':()=>{token='';send.disabled=true;},'error-callback':()=>{token='';send.disabled=true;status.textContent=strings.retry;}});
        }catch{status.textContent=strings.unavailable;}
      },{once:true});
      form.addEventListener('submit',async event=>{
        event.preventDefault();if(!token)return;
        send.disabled=true;
        try{
          const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({author:name.value,body:body.value,lang,token}),signal:AbortSignal.timeout(10000)});
          if(result.status===202){form.reset();status.textContent=strings.pending;}
          else status.textContent=result.status===429?strings.rate:strings.retry;
        }catch{status.textContent=strings.retry;}
        reset();
      });
    }catch{/* Do not affect the article if comments are unavailable. */}finally{waiting=false;}
  }
  document.addEventListener('thought:rendered',mount);
  // Covers server-rendered permalinks (or a cached deferred script).
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
