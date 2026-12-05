(() => {
  'use strict';
  const lang = ['uk','ru','en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'uk';
  const strings = {
    uk:{title:'Коментарі',name:'Ім’я',body:'Коментар',send:'Надіслати на модерацію',pending:'Дякую! Коментар з’явиться після схвалення.',empty:'Поки немає коментарів.',hint:'Ім’я й текст будуть видимі після схвалення. Не додавайте приватні дані.',unavailable:'Не вдалося завантажити коментарі. Спробуйте оновити сторінку.',retry:'Не вдалося надіслати коментар. Пройдіть перевірку ще раз.',rate:'Забагато спроб. Спробуйте пізніше.',verify:"Підтвердьте, що ви не робот.",checking:"Перевірка…",sending:"Надсилаємо…",again:"Написати ще",checkFailed:"Перевірка не завершилася. Спробуйте ще раз.",uncertain:"Не вдалося підтвердити надсилання. Текст збережено у формі."},
    ru:{title:'Комментарии',name:'Имя',body:'Комментарий',send:'Отправить на модерацию',pending:'Спасибо! Комментарий появится после одобрения.',empty:'Комментариев пока нет.',hint:'Имя и текст будут видны после одобрения. Не указывайте личные данные.',unavailable:'Не удалось загрузить комментарии. Попробуйте обновить страницу.',retry:'Не удалось отправить комментарий. Пройдите проверку ещё раз.',rate:'Слишком много попыток. Попробуйте позже.',verify:"Подтвердите, что вы не робот.",checking:"Проверка…",sending:"Отправляем…",again:"Написать ещё",checkFailed:"Проверка не завершилась. Попробуйте ещё раз.",uncertain:"Не удалось подтвердить отправку. Текст остался в форме."},
    en:{title:'Comments',name:'Name',body:'Comment',send:'Submit for moderation',pending:'Thank you! Your comment will appear after approval.',empty:'No comments yet.',hint:'Your name and comment will be public after approval. Do not include private information.',unavailable:'Comments could not be loaded. Try refreshing the page.',retry:'Your comment could not be sent. Please complete the check again.',rate:'Too many attempts. Please try again later.',verify:"Please verify that you are human.",checking:"Verifying…",sending:"Sending…",again:"Write another comment",checkFailed:"The verification did not finish. Try again.",uncertain:"We could not confirm submission. Your text is still in the form."},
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
    if(turnstileReady) return turnstileReady;
    turnstileReady = new Promise((resolve,reject)=>{
      const script=el('script');
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async=true;
      const timer=setTimeout(fail,12000);
      function fail(){
        clearTimeout(timer);script.remove();reject(new Error('turnstile'));
      }
      script.addEventListener('error',fail,{once:true});
      script.addEventListener('load',()=>{
        if(!window.turnstile) return fail();
        window.turnstile.ready(()=>{clearTimeout(timer);resolve(window.turnstile);});
      },{once:true});
      document.head.append(script);
    }).catch(error=>{turnstileReady=undefined;throw error;});
    return turnstileReady;
  }
  async function mount(){
    const reader=document.querySelector('.thought-reader');
    const articleFrame=reader?.closest('main.page-thoughts');
    if(!articleFrame || waiting || reader.dataset.commentsMounted==='1') return;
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
      const inner=el('div','','thought-comments-content');
      heading.id='thought-comments';section.setAttribute('aria-labelledby',heading.id);inner.append(heading);section.append(inner);
      if(data.items.length){
        const list=el('ol','','thought-comments-list');
        for(const item of data.items){
          const row=el('li'), author=el('strong',item.author), label=el('small',String(item.lang).toUpperCase()), body=el('p',item.body);
          if(['uk','ru','en'].includes(item.lang)) body.lang=item.lang;
          row.append(author,label,body);list.append(row);
        }
        inner.append(list);
      }else inner.append(el('p',strings.empty));
      articleFrame.after(section);
      reader.dataset.commentsMounted='1';
      if(!data.sitekey) return;
      const form=el('form','','thought-comments-form');
      const nameLabel=el('label',strings.name), bodyLabel=el('label',strings.body);
      const name=el('input'), body=el('textarea');
      name.name='author';name.autocomplete='nickname';name.maxLength=60;name.required=true;
      body.name='body';body.maxLength=1800;body.minLength=3;body.required=true;body.rows=5;
      nameLabel.append(name);bodyLabel.append(body);
      const check=el('div'), send=el('button',strings.send,'button');
      const controls=el('div','','thought-comments-controls');
      const status=el('p','','thought-comments-status');
      const again=el('button',strings.again,'button');
      again.type='button';again.hidden=true;
      send.type='submit';
      status.setAttribute('role','status');status.setAttribute('aria-atomic','true');status.hidden=true;
      controls.append(el('small',strings.hint),nameLabel,bodyLabel,check,send);
      form.append(controls,status,again);inner.append(form);
      let widget, turnstile, phase='idle', attempt=0, verifyTimer;

      function show(state,message){
        phase=state;status.hidden=!message;status.textContent=message;status.dataset.state=state;
        send.disabled=state==='check'||state==='sending';
        send.textContent=state==='check'?strings.checking:state==='sending'?strings.sending:strings.send;
      }
      function clearWidget(){
        clearTimeout(verifyTimer);
        if(widget!==undefined){turnstile.remove(widget);widget=undefined;}
      }
      function checkFailed(current){
        if(current!==attempt||phase!=='check') return;
        attempt++;clearWidget();show('error',strings.checkFailed);
      }
      async function submit(token,current){
        if(current!==attempt || phase!=='check') return;
        clearTimeout(verifyTimer);
        show('sending',strings.sending);
        try{
          const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({author:name.value,body:body.value,lang,token}),signal:AbortSignal.timeout(10000)});
          if(result.status===202){
            form.reset();controls.hidden=true;again.hidden=false;show('success',strings.pending);
          }else show('error',result.status===429?strings.rate:strings.retry);
        }catch{show('error',strings.uncertain);}
        finally{clearWidget();}
      }
      again.addEventListener('click',()=>{
        controls.hidden=false;again.hidden=true;show('idle','');name.focus();
      });
      form.addEventListener('submit',async event=>{
        event.preventDefault();
        if(phase==='check'||phase==='sending'||phase==='success') return;
        const current=++attempt;
        show('check',strings.verify);
        verifyTimer=setTimeout(()=>checkFailed(current),45000);
        try{
          turnstile=await loadTurnstile();
          if(current!==attempt||phase!=='check') return;
          widget=turnstile.render(check,{sitekey:data.sitekey,action:'thought-comment',language:lang,theme:'dark',size:check.clientWidth<300?'compact':'normal',
            callback:value=>void submit(value,current),
            'expired-callback':()=>checkFailed(current),'error-callback':()=>checkFailed(current)});
        }catch{checkFailed(current);}
      });
    }catch{/* Do not affect the article if comments are unavailable. */}finally{waiting=false;}
  }
  document.addEventListener('thought:rendered',mount);
  // Covers server-rendered permalinks (or a cached deferred script).
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
