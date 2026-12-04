(() => {
 const form=document.querySelector('.persona-editor-layout form'),preview=document.querySelector('[data-persona-preview]');
 if(!form||!preview)return;
 const fields={kicker:'f1',title:'f2',name:'persona_name',role:'persona_role',intro:'persona_intro',portrait:'portrait_url',alt:'portrait_alt'};
 const values=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,form.elements.namedItem(v)]));
 const targets={};
 for(const k of Object.keys(fields))targets[k]=preview.querySelector('[data-preview="'+k+'"]');
 const picture=targets.portrait,empty=preview.querySelector('[data-preview-empty]');
 const url=(value)=>{try{const u=new URL(String(value||''),location.origin+'/');if(u.protocol==='https:'&&u.origin===location.origin&&!u.username&&!u.password&&!u.pathname.startsWith('/admin')&&value.trim())return u.href;}catch{}return '';};
 let scheduled;
 function update(){
  for(const key of ['title','kicker','name','role','intro']){
   if(!targets[key])continue;
   const text=values[key]?.value?.trim()||'';
   targets[key].textContent=text;
   targets[key].hidden=!text;
  }
  if(!picture)return;
  const target=url(values.portrait?.value||'');
  picture.alt=values.alt?.value||'';
  const changed=picture.getAttribute('src')!==target;
  if(!target){picture.removeAttribute('src');picture.hidden=true;if(empty)empty.hidden=false;}
  else if(changed){picture.src=target;picture.hidden=false;if(empty)empty.hidden=true;}
 }
 picture?.addEventListener('error',()=>{picture.hidden=true;if(empty)empty.hidden=false;});
 form.addEventListener('input',()=>{clearTimeout(scheduled);scheduled=setTimeout(update,130);});
 update();
})();