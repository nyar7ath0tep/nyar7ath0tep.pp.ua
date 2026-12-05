
(() => {
 const targets=[...document.querySelectorAll('#identity .publication-links,#social-links .profile-links,#channels')];
 const counts=new Map();
 const compact=new Intl.NumberFormat('uk',{notation:'compact',maximumFractionDigits:1});
 const exact=new Intl.NumberFormat('uk');
 const key=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password)return '';return u.href;}catch{return '';}};
 function render(){
  for(const nav of targets)for(const link of nav.querySelectorAll(':scope > a')){
   const item=counts.get(key(link.href));
   if(!item||link.querySelector('.profile-stat-count'))continue;
   const label=link.getAttribute('aria-label')||link.title||item.title;
   const count=document.createElement('span');count.className='profile-stat-count';
   count.textContent=compact.format(item.value);count.setAttribute('aria-hidden','true');link.append(count);
   const description=label+': підписники — '+exact.format(item.value);
   link.setAttribute('aria-label',description);link.title=description;
  }
 }
 const watch=new MutationObserver(render);
 for(const nav of targets)watch.observe(nav,{childList:true});
 (async()=>{try{
  const response=await fetch('/api/site-content/home-socials',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(3500)});
  if(!response.ok)return;
  const data=await response.json();
  if(!Array.isArray(data.items))return;
  for(const item of data.items){
   const url=key(item?.link),value=item?.follower_count;
   if(url&&Number.isSafeInteger(value)&&value>=0&&value<=999999999999)
    counts.set(url,{value,title:String(item.title||'')});
  }
  render();
 }catch{}})();
})();
