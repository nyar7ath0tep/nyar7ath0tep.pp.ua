
const defaults=[['uk','Українська'],['ru','Русский'],['en','English']];
const cardReady=new Set(['es','de','fr','it']);
const scopes={thoughts:'Думки й архіви',ideas:'Ідеї',practice:'Практика',site:'Інші сторінки'};
const codeOK=x=>typeof x==='string'&&/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,2}$/.test(x);
const nameOK=x=>typeof x==='string'&&x.length>=2&&x.length<=48&&/^[\p{L}\p{M}\p{N} .ʼ’()\-]+$/u.test(x);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const languageAdminPath='/admin/settings/languages';
export const languagePublicPath='/api/site-content/languages';
export const languageClientPath=languagePublicPath+'.js';
const home='https://nyar7ath0tep.pp.ua';
export function cleanLanguages(raw){
 const input=Array.isArray(raw?.languages)?raw.languages:[];
 const languages=defaults.map(([code,label])=>({code,label,ready:true,enabled:code==='uk'||input.find(l=>l?.code===code)?.enabled!==false}));
 for(const l of input){if(languages.length>=24)break;if(codeOK(l?.code)&&nameOK(l.label)&&!languages.some(x=>x.code===l.code))languages.push({code:l.code,label:l.label,enabled:cardReady.has(l.code)&&l.enabled===true,ready:cardReady.has(l.code),homeOnly:cardReady.has(l.code)&&l.full!==true,full:cardReady.has(l.code)&&l.full===true});}
 const rules=[];
 for(const x of Array.isArray(raw?.rules)?raw.rules:[]){if(languages.some(l=>l.code===x?.code&&l.code!=='uk'&&l.ready&&!l.homeOnly)&&Object.hasOwn(scopes,x.scope)&&!rules.some(r=>r.code===x.code&&r.scope===x.scope))rules.push({code:x.code,scope:x.scope});}
 return {languages,rules};
}
export async function readLanguages(db){
 const row=await db.prepare('SELECT settings_json,revision FROM site_language_settings WHERE id=1').first();
 return {...cleanLanguages(row?JSON.parse(row.settings_json):null),revision:row?.revision??0};
}
export function languageSpec(s){return {locales:Object.fromEntries(s.languages.filter(l=>l.ready).map(l=>[l.code,l.enabled])),rules:s.rules,homeOnly:s.languages.filter(l=>l.homeOnly).map(l=>l.code)};}
export function pathScope(path){
 const k=String(path).replace(/^\/+/, '').replace(/^(ru|en|es|de|fr|it)(?:\/|$)/,'').split('/')[0].replace(/\.html$/,'');
 return ['thoughts','topic','tag','topics'].includes(k)?'thoughts':['ideas','practice'].includes(k)?k:'site';
}
export function isLocaleVisible(p,locale,scope){
 return locale==='uk'||p.locales[locale]===true&&!p.rules.some(r=>r.code===locale&&r.scope===scope);
}
function apply(s,f){
 const cfg=cleanLanguages(s),action=f.get('action'),code=(f.get('code')||'').trim().toLowerCase();
 if(!codeOK(code))throw Error('Вкажіть коректний код мови, наприклад es або pt-br.');
 const row=cfg.languages.find(x=>x.code===code);
 if(action==='add'){
  const label=(f.get('label')||'').normalize('NFC').trim();
  if(!nameOK(label)||row||cfg.languages.length>=24)throw Error('Перевірте назву, унікальність коду та ліміт у 24 мови.');
  cfg.languages.push({code,label,ready:false,enabled:false});
 }else if(action==='enable'||action==='disable'){
  if(!row?.ready||code==='uk')throw Error('Цю мову не можна перемкнути.');
  row.enabled=action==='enable';
 }else if(action==='rule'||action==='remove-rule'){
  const scope=f.get('scope');if(!row?.ready||row.homeOnly||code==='uk'||!Object.hasOwn(scopes,scope))throw Error('Оберіть мову й розділ.');
  cfg.rules=cfg.rules.filter(r=>r.code!==code||r.scope!==scope);
  if(action==='rule')cfg.rules.push({code,scope});
 }else throw Error('Невідома дія.');
 return cfg;
}
function languageClient(policy,scopeFor){
 const locale=document.documentElement.lang;
 if(['es','de','fr','it'].includes(locale)&&policy.locales[locale]&&!policy.homeOnly?.includes(locale)&&/^\/[a-z]{2}\/?$/.test(location.pathname)){
  for(const a of document.querySelectorAll('#identity [data-identity-link],#practice [data-identity-link]')){
   try{const u=new URL(a.getAttribute('href'),location.origin);if(u.origin!==location.origin||!/^\/(persona|contacts|practice)(?:\/|$)/.test(u.pathname))continue;
    a.href='/'+locale+u.pathname.replace(/\/$/,'')+'/'+u.search+u.hash;
   }catch{}
  }
 }
 if(Object.values(policy.locales).every(Boolean)&&!policy.rules.length&&!policy.homeOnly?.length)return;
 const update=()=>{for(const a of document.querySelectorAll('a[href],link[rel=alternate][hreflang]')){
  try{const u=new URL(a.getAttribute('href'),location.href),code=u.pathname.match(/^\/(ru|en|es|de|fr|it)(?:\/|$)/)?.[1];if(u.origin!==location.origin||!code)continue;
   if(!policy.locales[code]||policy.homeOnly?.includes(code)&&!/^\/[a-z]{2}\/?$/.test(u.pathname)||policy.rules.some(r=>r.code===code&&r.scope===scopeFor(u.pathname))){
    if(a.tagName==='LINK')a.remove();else{a.hidden=true;a.style.setProperty('display','none','important');a.setAttribute('aria-hidden','true');}
   }
  }catch{}
 }};
 update();let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update();});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
}
export async function languagePublic(request,db){
 const js=new URL(request.url).pathname===languageClientPath;
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Type':js?'application/javascript; charset=utf-8':'application/json; charset=utf-8'};
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
 let spec;try{spec=languageSpec(await readLanguages(db));}catch{return new Response(null,{status:503,headers});}
 const raw=JSON.stringify(spec);
 return new Response(request.method==='HEAD'?null:js?'('+languageClient.toString()+')('+raw+','+pathScope.toString()+');':raw,{headers});
}
const css='.language-settings{max-width:54rem}.language-panel{margin:.75rem 0;padding:clamp(.75rem,2vw,1.15rem);background:var(--panel);border:1px solid var(--edge);border-radius:.65rem}.language-panel h2{margin:0 0 .5rem;font-size:1.12rem}.language-panel p{margin:.35rem 0 .7rem}.language-list{padding:0;list-style:none;margin:.3rem 0}.language-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.45rem .85rem;padding:.55rem 0}.language-row+.language-row{border-top:1px solid var(--edge)}.language-row small{display:block}.language-form{display:flex;flex-wrap:wrap;gap:.5rem;align-items:end}.language-form label{display:grid;min-width:0;flex:1 1 9rem;font-size:.85rem;gap:.25rem}.language-panel :is(input,select,button){margin:0;min-height:42px;border:1px solid var(--edge);border-radius:.42rem;padding:.35rem .65rem;font:inherit;max-width:100%}.language-panel :is(input,select){width:100%}.language-panel button{width:auto;cursor:pointer}.language-error{color:#ffe1e9}.language-ok{color:#b9e3c9}';
function page(s,msg,error){
 const form=(action,code='',scope='')=>'<form method="post" action="'+languageAdminPath+'" class="language-form"><input type=hidden name=revision value="'+esc(s.revision)+'"><input type=hidden name=action value="'+action+'">'+(code?'<input type=hidden name=code value="'+esc(code)+'">':'')+(scope?'<input type=hidden name=scope value="'+esc(scope)+'">':'');
 const rows=s.languages.map(l=>'<li class="language-row"><span><strong>'+esc(l.label)+'</strong> · <code>'+esc(l.code)+'</code><small>'+(l.code==='uk'?'Основна мова':!l.ready?'Підготовка · потрібні сторінки перекладу':l.enabled?(l.homeOnly?'Увімкнено · лише візитка':'Увімкнено'):(l.homeOnly?'Вимкнено · лише візитка':'Вимкнено'))+'</small></span>'+(l.code!=='uk'&&l.ready?form(l.enabled?'disable':'enable',l.code)+'<button type=submit>'+ (l.enabled?'Вимкнути':'Увімкнути')+'</button></form>':'')+'</li>').join('');
 const options=s.languages.filter(l=>l.ready&&!l.homeOnly&&l.code!=='uk').map(l=>'<option value="'+l.code+'">'+esc(l.label)+'</option>').join('');
 const sections=Object.entries(scopes).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
 const rules=s.rules.map(r=>'<li class="language-row"><span>'+esc(s.languages.find(l=>l.code===r.code)?.label)+' · '+esc(scopes[r.scope])+'</span>'+form('remove-rule',r.code,r.scope)+'<button type=submit>Прибрати правило</button></form></li>').join('');
 return '<div class="language-settings"><h1>Мови</h1><p>Вимкнення мови не видаляє переклади. Українська завжди доступна.</p>'+(error?'<p role=alert class="language-error">'+esc(error)+'</p>':msg?'<p role=status class="language-ok">'+esc(msg)+'</p>':'')+
 '<section class="language-panel"><h2>Мови сайту</h2><ul class="language-list">'+rows+'</ul></section>'+
 '<section class="language-panel"><h2>Додати мову</h2><p>Нова мова зберігається в підготовці. Для ввімкнення потрібні сторінки й переклади цією мовою.</p>'+form('add')+'<label>Код мови<input name=code required maxlength=21 placeholder=es autocapitalize=none></label><label>Назва<input name=label required maxlength=48 placeholder="Español"></label><button class=primary type=submit>Додати</button></form></section>'+
 '<section class="language-panel"><h2>Правила розділів</h2><p>Приховуйте одну мову в окремому розділі. Читачі перейдуть на українську версію.</p>'+(rules?'<ul class="language-list">'+rules+'</ul>':'<p>Правил ще немає.</p>')+form('rule')+'<label>Мова<select name=code>'+options+'</select></label><label>Розділ<select name=scope>'+sections+'</select></label><button class=primary type=submit>Приховати в розділі</button></form></section></div>';
}
export async function editLanguageSettings(request,auth,db,{style,nav,parse}){
 const headers=new Headers(auth.headers);for(const h of ['content-length','content-encoding','etag','last-modified'])headers.delete(h);
 headers.set('Cache-Control','no-store');headers.set('Content-Type','text/html; charset=utf-8');
 const reply=(body,status)=>new Response(body,{status,headers});
 const render=(cfg,msg,error,code)=>reply('<!doctype html><html lang=uk><head><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Мови · Magnum House</title><style>'+style+css+'</style></head><body><nav class="themed-rail" aria-label="Розділи адмінки">'+nav+'</nav><main>'+page(cfg,msg,error)+'</main></body></html>',code);
 let s;try{s=await readLanguages(db);}catch{return reply('Налаштування мов тимчасово недоступні.',503);}
 if(request.method==='GET')return render(s,new URL(request.url).searchParams.has('saved')?'Зміни збережено.':'','',200);
 if(request.method!=='POST'||request.headers.get('Origin')!==home)return reply('Forbidden',403);
 const f=await parse(request,4096,'application/x-www-form-urlencoded');
 if(!f||[...f].some(([k])=>!['action','revision','code','label','scope'].includes(k)||f.getAll(k).length!==1))return reply('Перевірте форму.',400);
 if(f.get('revision')!==String(s.revision))return render(s,'','Налаштування вже змінено. Спробуйте ще раз.',409);
 let cfg;try{cfg=apply(s,f);}catch(e){return render(s,'',e.message,422);}
 try{const q=await db.prepare('UPDATE site_language_settings SET settings_json=?,revision=revision+1 WHERE id=1 AND revision=?').bind(JSON.stringify(cfg),s.revision).run();
 if(!q.meta?.changes)return render(await readLanguages(db),'','Налаштування вже змінено. Спробуйте ще раз.',409);}
 catch{return render(s,'','Зберегти не вдалося. Спробуйте ще раз.',503);}
 headers.set('Location',languageAdminPath+'?saved=1');return reply(null,303);
}

