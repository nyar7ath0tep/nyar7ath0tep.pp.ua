const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function inline(text){
 return e(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/_([^_]+)_/g,'<em>$1</em>').replace(/\+\+([^+]+)\+\+/g,'<u>$1</u>').replace(/~~([^~]+)~~/g,'<s>$1</s>').replace(/\[([^\]]+)\]\((https:\/\/[^()\s&]+|\/(?![\/\\])[^()\s&]+)\)/g,'<a href="$2">$1</a>');
}
export function articleBlocks(createBlock, seed){
 const out=[];
 const p=(content)=>createBlock('core/paragraph',{content});
 if(seed.title)out.push(createBlock('core/heading',{content:e(seed.title),level:2}));
 if(seed.lead)out.push(p(e(seed.lead)));
 let list=null,quote=null;
 for(const line of String(seed.body||'').split(/\r?\n/)){
  let s=line.trim();if(!s){list=null;quote=null;continue;}
  if(!seed.format){out.push(p(e(line)));continue;}
  const item=/^(-|\*|\d+\.)\s+(.+)/.exec(s);
  if(item){const ordered=/^\d/.test(item[1]);if(list?.ordered!==ordered){list={ordered,items:[]};out.push(list);}list.items.push(createBlock('core/list-item',{content:inline(item[2])}));continue;}
  list=null;
  if(s.startsWith('> ')){if(!quote){quote={quote:[]};out.push(quote);}quote.quote.push(p(inline(s.slice(2))));continue;}quote=null;
  const photo=/^::photo ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/.exec(s);
  if(photo){out.push(createBlock('core/image',{url:'/admin/thought-inline-photo/'+photo[1],alt:'Фото з оригіналу'}));continue;}
  const layout=/^::photo-style (full|medium|small) (left|center|right)$/.exec(s);
  if(layout&&out.at(-1)?.name==='core/image'){Object.assign(out.at(-1).attributes,{align:layout[2],width:{full:'100%',medium:'75%',small:'50%'}[layout[1]]});continue;}
  const align=/^::(left|center|right)\s+(.+)$/.exec(s);if(align)s=align[2];
  const h=/^(#{2,3})\s+(.+)/.exec(s);
  if(h){out.push(createBlock('core/heading',{content:inline(h[2]),level:h[1].length,...(align?{textAlign:align[1]}:{})}));continue;}
  if(s==='---'){out.push(createBlock('core/separator'));continue;}
  const pull=s.startsWith('::pull ');
  out.push(createBlock('core/paragraph',{content:inline(pull?s.slice(7):s),...(align?{align:align[1]}:{})}));
 }
 return out.length?out.map(b=>b.items?createBlock('core/list',{ordered:b.ordered},b.items):b.quote?createBlock('core/quote',{},b.quote):b):[p('')];
}
