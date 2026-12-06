(() => {
 'use strict';
 const lang=document.documentElement.lang;
 const labels={
  uk:['Дата','Рік','Усі роки','Місяць','Усі місяці','День','Усі дні','Усі дати','За цією датою немає записів.','Не вдалося завантажити дати.','Сторінки архіву','← Попередня','Наступна →'],
  ru:['Дата','Год','Все годы','Месяц','Все месяцы','День','Все дни','Все даты','За эту дату записей нет.','Не удалось загрузить даты.','Страницы архива','← Предыдущая','Следующая →'],
  en:['Date','Year','All years','Month','All months','Day','All days','All dates','No posts for this date.','Could not load dates.','Archive pages','← Previous','Next →']
 }[lang] || ['Date','Year','All years','Month','All months','Day','All days','All dates','No posts for this date.','Could not load dates.','Archive pages','← Previous','Next →'].map(t=>window.site7Interface?.[lang]?.[t]??t);
 if(!labels)return;
 const [title,yearLabel,allYears,monthLabel,allMonths,dayLabel,allDays,clearLabel,noDates,unavailable,navLabel,previous,next]=labels;
 const keys=['year','month','day'];
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const path=location.pathname, selected=new URLSearchParams(location.search);
 const shapes=[/^[1-9]\d{3}$/, /^(0[1-9]|1[0-2])$/, /^(0[1-9]|[12]\d|3[01])$/];
 const when=keys.map((k,i)=>shapes[i].test(selected.get(k)||'')?selected.get(k):'');
 const dateSet=when[0]||when[1]||when[2];
 const pageLink=(page)=>{const q=new URLSearchParams(selected);if(page>1)q.set('date_page',page);else q.delete('date_page');return path+(q.size?'?'+q:'');};
 const clearLink=(form)=>{const q=new URLSearchParams(new FormData(form));for(const k of [...keys,'date_page'])q.delete(k);for(const [k,v] of [...q])if(!v)q.delete(k);return path+(q.size?'?'+q:'');};
 const locale=lang==='uk'?'uk-UA':lang;
 const monthFormat=new Intl.DateTimeFormat(locale,{timeZone:'UTC',month:'long'});
 const fullDate=new Intl.DateTimeFormat(locale,{timeZone:'Europe/Kyiv',year:'numeric',month:'long',day:'numeric'});
 const dateNumbers=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'});
 const archive=lang==='uk'?'/thoughts':'/'+lang+'/thoughts/';
 function linkArticleDate(){
  const time=document.querySelector('main.page-thoughts .thought-reader .reader-masthead time[datetime]');
  if(!time||time.dataset.archiveLinks==='1')return;
  const date=new Date(time.dateTime);if(!Number.isFinite(+date))return;
  const numeric=Object.fromEntries(dateNumbers.formatToParts(date).map(p=>[p.type,p.value]));
  const labels=[yearLabel,monthLabel,dayLabel];
  const parts=fullDate.formatToParts(date).map(p=>{
   const i=keys.indexOf(p.type);
   if(i<0)return document.createTextNode(p.value);
   const a=make('a',p.value,'thought-date-part');
   a.href=archive+'?'+new URLSearchParams([[p.type,numeric[p.type]]]);
   a.title=clearLabel+' · '+labels[i]+': '+p.value;
   a.setAttribute('aria-label',a.title);a.dataset.datePart=p.type;
   return a;
  });
  time.dataset.archiveLinks='1';time.replaceChildren(...parts);
 }
 document.addEventListener('thought:rendered',linkArticleDate);
 const selectionLabel=()=>when.map((v,i)=>v?(i===1?monthFormat.format(new Date(Date.UTC(2026,+v-1,1))):i===2?dayLabel+' '+Number(v):v):'').filter(Boolean).join(' · ');
 function addNavigation(form){
  const n=Number(form.dataset.datePage)||1;
  if(n===1&&form.dataset.dateMore!=='true')return;
  const nav=make('nav','','thought-date-pages');nav.setAttribute('aria-label',navLabel);
  for(const [use,label,num] of [[n>1,previous,n-1],[form.dataset.dateMore==='true',next,n+1]]){
   if(!use)continue;const a=make('a',label);a.href=pageLink(num);a.rel=num<n?'prev':'next';nav.append(a);
  }
  form.closest('main').querySelector('#published-thoughts')?.after(nav);
 }
 async function mount(form){
  if(form.dataset.calendarMounted==='1')return;form.dataset.calendarMounted='1';
  addNavigation(form);
  const details=make('details','','thought-date-filter');
  const summary=make('summary',dateSet?title+': '+selectionLabel():title);
  const row=make('div','','thought-date-row'), status=make('p','','thought-date-status');
  status.hidden=true;status.setAttribute('role','status');
  details.append(summary,row,status);
  details.open=Boolean(dateSet);
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6500);
  let dates=[];
  try{
   const response=await fetch('/api/site-content/thought-articles?calendar=1&lang='+lang,{signal:controller.signal});
   if(!response.ok)throw Error('calendar');
   const data=await response.json();
   if(!Array.isArray(data.dates))throw Error('calendar');
   dates=data.dates.filter(x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x));
  }catch{if(!dateSet)return;status.textContent=unavailable;status.hidden=false;}
  finally{clearTimeout(timer);}
  if(!dates.length&&!dateSet)return;
  form.append(details);
  const unique=a=>[...new Set(a)].sort();
  const pieces=dates.map(x=>x.split('-'));
  const matches=(parts,ignore)=>when.every((v,i)=>!v||i===ignore||parts[i]===v);
  const choices=keys.map((_,i)=>unique(pieces.filter(parts=>matches(parts,i)).map(parts=>parts[i])));
  choices[0].reverse();
  const names=[[yearLabel,allYears],[monthLabel,allMonths],[dayLabel,allDays]];
  for(let i=0;i<3;i++){
   const values=choices[i];
   if(!values.length&&!when[i])continue;
   const label=make('label',names[i][0]), select=make('select');select.name=keys[i];
   select.add(new Option(names[i][1],''));
   if(when[i]&&!values.includes(when[i]))values.push(when[i]);
   for(const val of values)select.add(new Option(i===1?monthFormat.format(new Date(Date.UTC(2026,+val-1,1))):String(Number(val)),val));
   select.value=when[i];
   label.append(select);row.append(label);
   select.addEventListener('change',()=>form.requestSubmit());
  }
  if(dateSet){
   const clear=make('a',clearLabel,'thought-date-clear');clear.href=clearLink(form);row.append(clear);
   if(!pieces.some(parts=>matches(parts,-1))&&status.hidden){status.textContent=noDates;status.hidden=false;}
  }
 }
 function start(){
  linkArticleDate();
  const form=document.getElementById('thought-tax-filter');if(!form)return;
  if(!form.hidden){mount(form);return;}
  const watcher=new MutationObserver(()=>{if(!form.hidden){watcher.disconnect();mount(form);}});
  watcher.observe(form,{attributes:true,attributeFilter:['hidden']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
// The Ukrainian pilot also mounts on server-rendered Thought permalink pages.
if (document.documentElement.lang === 'uk' && /^\/thoughts(?:\/|$)/.test(location.pathname)) {
 import('/assets/js/thought-manifestations.js?v=3').catch(() => {});
}
