(async()=>{
 const form=document.querySelector('[data-idea-editor]');
 if(form){
  const preview=document.querySelector('.idea-draft-preview');
  form.addEventListener('input',event=>{
   const name=event.target?.name;
   if(!/^(?:subtitle|lead|[hp][1-3])$/.test(name||''))return;
   const node=preview?.querySelector('[data-idea-preview-field="'+name+'"]');
   if(node)node.textContent=event.target.value;
  });
  return;
 }
 const essay=document.querySelector('[data-idea-essay]');
 const id=essay?.dataset.ideaEssay;
 if(!/^idea-[0-7]$/.test(id||''))return;
 try{
  const lang=document.documentElement.lang;
  const response=await fetch('/api/site-content/page-settings/'+id+(['ru','en','es','de','fr','it'].includes(lang)?'?lang='+lang:''),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(4000)});
  if(!response.ok)return;
  const data=await response.json(),fields=data?.fields;
  if(!fields||typeof fields!=='object'||Array.isArray(fields))return;
  const has=key=>Object.hasOwn(fields,key)&&typeof fields[key]==='string';
  for(const [key,selector] of [['subtitle','.essay-subtitle'],['lead','.essay-lead']]){
   const node=essay.querySelector(selector);
   if(has(key)&&node){node.textContent=fields[key];node.hidden=!fields[key];}
  }
  const sections=essay.querySelectorAll('.essay-section');
  for(let i=0;i<sections.length&&i<3;i++){
   const section=sections[i],heading=section.querySelector('h2'),title='h'+(i+1),body='p'+(i+1);
   if(has(title)&&heading){heading.textContent=fields[title];heading.hidden=!fields[title];}
   if(has(body)){
    section.querySelectorAll('p').forEach(node=>node.remove());
    const paragraphs=fields[body].split(/\r?\n[\t ]*\r?\n+/).filter(p=>p.trim());
    for(const value of paragraphs){const p=document.createElement('p');p.textContent=value.trim();section.append(p);}
   }
   section.hidden=(!heading||heading.hidden)&&!section.querySelector('p');
  }
 }catch{/* Keep the previously published static text if network access is unavailable. */}
})();
