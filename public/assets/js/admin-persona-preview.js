(() => {
 const form=document.querySelector('.persona-editor-layout form'),preview=document.querySelector('[data-persona-preview]');
 if(!form||!preview)return;
 const fields={kicker:'f1',title:'f2',name:'persona_name',role:'persona_role',intro:'persona_intro',portrait:'portrait_url',alt:'portrait_alt'};
 const values=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,form.elements.namedItem(v)]));
 const targets=Object.fromEntries(Object.keys(fields).map(k=>[k,preview.querySelector('[data-preview="'+k+'"]')]));
 const picture=targets.portrait,empty=preview.querySelector('[data-preview-empty]');
 const file=form.querySelector('#persona-local-file'), encoded=form.elements.namedItem('persona_portrait_file'),status=form.querySelector('#persona-upload-status');
 let scheduled,local='',busy=false,epoch=0;
 function url(value){
  try{
   if(!value.trim())return '';
   const u=new URL(value,location.origin+'/');
   if(u.protocol!=='https:'||u.origin!==location.origin||u.username||u.password)return '';
   const stored=/^\/api\/site-content\/persona-portrait\/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/.exec(u.pathname);
   if(stored)return '/admin/persona-portrait/'+stored[1];
   if(u.pathname.startsWith('/admin'))return '';
   return u.href;
  }catch{return '';}
 }
 function update(){
  for(const k of ['title','kicker','name','role','intro']){
   if(!targets[k])continue;
   const text=values[k]?.value?.trim()||'';targets[k].textContent=text;targets[k].hidden=!text;
  }
  if(!picture)return;
  const target=local||url(values.portrait?.value||'');
  picture.alt=values.alt?.value||'';
  if(!target){picture.removeAttribute('src');picture.hidden=true;if(empty)empty.hidden=false;}
  else if(picture.getAttribute('src')!==target){picture.src=target;picture.hidden=false;if(empty)empty.hidden=true;}
 }
 function clearLocal(){
  if(local)URL.revokeObjectURL(local);local='';
  if(encoded)encoded.value='';
 }
 function readBlob(b){return new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=reject;r.onload=()=>resolve(String(r.result||'').split(',')[1]||'');r.readAsDataURL(b);});}
 async function normalize(input){
  const dims=1280;
  let image,dispose=()=>{};
  if(typeof createImageBitmap==='function'){try{image=await createImageBitmap(input);dispose=()=>image.close();}catch{}}
  if(!image){
   const src=URL.createObjectURL(input);
   try{image=await new Promise((resolve,reject)=>{const x=new Image();x.onload=()=>resolve(x);x.onerror=reject;x.src=src;});}
   finally{URL.revokeObjectURL(src);}
  }
  try{
   const scale=Math.min(1,dims/Math.max(image.width,image.height));
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
   const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
   ctx.fillStyle='#18131f';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);
   for(const quality of [.83,.73,.63,.52,.42,.3]){
    const candidate=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',quality));
    if(candidate&&candidate.size<=185000)return candidate;
   }
   throw Error('File too large');
  }finally{dispose();}
 }
 picture?.addEventListener('error',()=>{picture.hidden=true;if(empty)empty.hidden=false;});
 file?.addEventListener('change',async()=>{
   const current=++epoch, input=file.files?.[0];
   clearLocal();
   if(!input){busy=false;update();return;}
   if(!input.size||input.size>20*1024*1024){busy=false;file.value='';update();if(status)status.textContent='Виберіть зображення до 20 МБ.';return;}
   busy=true;if(status)status.textContent='Готуємо фото…';
   try{
    const compressed=await normalize(input), data=await readBlob(compressed);
    if(current!==epoch)return;
    if(!data)throw Error('No image');
    local=URL.createObjectURL(compressed);encoded.value=data;update();
    if(status)status.textContent='Фото готове. Збережіть чернетку або опублікуйте зміни.';
   }catch{
    if(current!==epoch)return;clearLocal();file.value='';update();
    if(status)status.textContent='Не вдалося відкрити файл. Спробуйте JPEG, PNG або WebP.';
   }finally{if(current===epoch)busy=false;}
 });
 values.portrait?.addEventListener('input',()=>{
  if(local||busy){epoch++;busy=false;clearLocal();if(file)file.value='';if(status)status.textContent='Буде використано портрет за вказаною адресою.';}
 });
 form.addEventListener('input',()=>{clearTimeout(scheduled);scheduled=setTimeout(update,130);});
 form.addEventListener('submit',e=>{if(busy){e.preventDefault();if(status)status.textContent='Зачекайте, фото ще готується.';}});
 update();
})();