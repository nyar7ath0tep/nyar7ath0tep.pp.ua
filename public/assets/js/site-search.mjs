const copy={
 uk:['Пошук по сайту','Що шукаєте?','Закрити','Завантажую матеріали…','Нічого не знайдено.','Частину матеріалів не вдалося завантажити.','Думки','Ідеї','Цитати'],
 ru:['Поиск по сайту','Что ищете?','Закрыть','Загружаю материалы…','Ничего не найдено.','Часть материалов не удалось загрузить.','Мысли','Идеи','Цитаты'],
 en:['Site search','What are you looking for?','Close','Loading content…','No results found.','Some content could not be loaded.','Thoughts','Ideas','Quotes'],
 es:['Buscar en el sitio','¿Qué buscas?','Cerrar','Cargando contenido…','No se encontraron resultados.','No se pudo cargar parte del contenido.','Reflexiones','Ideas','Citas'],
 de:['Website durchsuchen','Was suchst du?','Schließen','Inhalte werden geladen…','Keine Ergebnisse gefunden.','Einige Inhalte konnten nicht geladen werden.','Gedanken','Ideen','Zitate'],
 fr:['Rechercher sur le site','Que cherchez-vous ?','Fermer','Chargement du contenu…','Aucun résultat.','Une partie du contenu n’a pas pu être chargée.','Réflexions','Idées','Citations'],
 it:['Cerca nel sito','Che cosa cerchi?','Chiudi','Caricamento dei contenuti…','Nessun risultato.','Impossibile caricare parte dei contenuti.','Pensieri','Idee','Citazioni']
};
const node=(tag,txt)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;return x;};
const key=v=>v.normalize('NFKC').toLowerCase().replace(/[’ʼ‘]/g,"'");
const plain=v=>String(v||'').slice(0,40000).replace(/<[^>]*>/g,' ').replace(/&(amp|nbsp|lt|gt|quot|apos|#39);/g,(_,s)=>({amp:'&',nbsp:' ',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"}[s])).replace(/\s+/g,' ').trim();
const id=v=>typeof v==='string'&&/^[a-z0-9_-]{1,90}$/i.test(v)?v:'';
const slug=v=>typeof v==='string'&&/^[a-z0-9-]{1,150}$/.test(v)?v:'';
const api=async path=>{
 const response=await fetch(path,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(6500)});
 if(!response.ok)throw Error('Source unavailable');
 const payload=await response.json();
 if(!Array.isArray(payload.items))throw Error('Invalid source');
 return {items:payload.items.slice(0,500),mode:payload.mode,quotes:Array.isArray(payload.quotes)?payload.quotes.slice(0,100):[]};
};
export function bindSearch(nav,toggle,lang){
 if(!Object.hasOwn(copy,lang))lang='en';
 const [label,prompt,closeText,loading,none,partial,...labels]=copy[lang];
 const opener=node('button',label);
 opener.type='button';opener.className='site-search-opener';opener.setAttribute('aria-haspopup','dialog');
 nav.prepend(opener);
 const dialog=node('dialog');dialog.className='site-search';dialog.setAttribute('aria-labelledby','site-search-title');
 const top=node('div');top.className='site-search-head';
 const title=node('h2',label);title.id='site-search-title';
 const close=node('button','×');close.type='button';close.setAttribute('aria-label',closeText);
 top.append(title,close);
 const input=node('input');input.type='search';input.placeholder=prompt;input.setAttribute('aria-label',prompt);input.autocomplete='off';input.maxLength=100;
 const status=node('p');status.setAttribute('role','status');
 const results=node('div');results.className='site-search-results';
 dialog.append(top,input,status,results);document.body.append(dialog);
 let index, pending, missing=false;
 const prefix=lang==='uk'?'':'/'+lang;
 const section=part=>prefix+'/'+part+(prefix?'/':'');
 const normalize=(items, group)=>items.flatMap(item=>{
  if(!item||typeof item!=='object')return [];
  let title=plain(item.title).slice(0,220), detail=plain(item.lead||item.body), url;
  const body=plain(item.body);
  if(group===0){
   const s=slug(item.slug),d=id(item.id);
   if(!s&&!d)return [];
   url=s?(lang==='uk'?'/thoughts/'+s:section('thoughts')+'?slug='+s):(section('thoughts')+'?post='+encodeURIComponent(d));
  } else if(group===1) {
   if(typeof item.url!=='string'||!item.url.startsWith(prefix+'/ideas/'))return [];
   const pathname=item.url.slice((prefix+'/ideas/').length).replace(/\/$/,'');
   if(!slug(pathname))return [];
   url=item.url;
  } else {
   const d=id(item.id);if(!d||!body)return [];
   url=section('quotes')+'#quote-'+d;detail=title;title=body.slice(0,180)+(body.length>180?'…':'');
  }
  if(!title)return [];
  return [{title,detail:detail.slice(0,150),url,group,titleKey:key(title),hay:key([title,detail,body,...[item.topics,item.tags].flat().map(t=>typeof t==='string'?t:t?.name||'')].join(' '))}];
 });
 const load=()=>{
  if(pending)return pending;
  status.textContent=loading;
  pending=Promise.allSettled([
   api('/api/site-content/thought-articles?lang='+lang),
   api('/search-index/'+lang+'.json'),
   api('/api/site-content/quotes?lang='+lang)
  ]).then(out=>{
   missing=out.some(x=>x.status==='rejected');
   index=out.flatMap((x,i)=>x.status==='fulfilled'?normalize(x.value.items,i):[]);
   const staticQuotes=out[1]?.value?.quotes||[], managed=out[2]?.value;
   if(managed?.mode!=='replace'||!managed.items.length)index.push(...normalize(staticQuotes,2));
   render();
  });
  return pending;
 };
 function render(){
  results.replaceChildren();
  if(!index)return;
  const terms=key(input.value.trim()).split(/\s+/).filter(Boolean).slice(0,12);
  if(!terms.length){status.textContent=missing?partial:'';return;}
  const matches=index.filter(x=>terms.every(t=>x.hay.includes(t))).map(x=>({...x,rank:terms.reduce((s,t)=>s+(x.titleKey.startsWith(t)?4:x.titleKey.includes(t)?2:0),0)})).sort((a,b)=>b.rank-a.rank);
  status.textContent=matches.length?(missing?partial:''):(missing?partial:none);
  for(let i=0;i<labels.length;i++){
   const matchesHere=matches.filter(x=>x.group===i).slice(0,8);
   if(!matchesHere.length)continue;
   const group=node('section');
   group.append(node('h3',labels[i]));
   const links=node('ul');
   for(const m of matchesHere){
    const row=node('li'),a=node('a',m.title);a.href=m.url;row.append(a);
    if(m.detail)row.append(node('p',m.detail));
    links.append(row);
   }
   group.append(links);results.append(group);
  }
 }
 opener.addEventListener('click',()=>{
  if(toggle.getAttribute('aria-expanded')==='true')toggle.click();
  dialog.showModal();input.focus();void load();
 });
 input.addEventListener('input',render);
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();dialog.close();}});
 dialog.addEventListener('close',()=>toggle.focus());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
}
