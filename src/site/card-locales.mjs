
import copy from './card-copy.json' with { type: 'json' };
export const cardOnly=Object.keys(copy);
export const cardHrefs={uk:'/',ru:'/ru/',en:'/en/',es:'/es/',de:'/de/',fr:'/fr/',it:'/it/'};
const domain='https://nyar7ath0tep.pp.ua';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const marks={
 es:'<path fill="#aa151b" d="M0 0h30v20H0z"/><path fill="#f1bf00" d="M0 5h30v10H0z"/>',
 de:'<path fill="#161616" d="M0 0h30v20H0z"/><path fill="#d00" d="M0 6.67h30v6.67H0z"/><path fill="#ffce00" d="M0 13.33h30V20H0z"/>',
 fr:'<path fill="#fff" d="M0 0h30v20H0z"/><path fill="#0055a4" d="M0 0h10v20H0z"/><path fill="#ef4135" d="M20 0h10v20H20z"/>',
 it:'<path fill="#fff" d="M0 0h30v20H0z"/><path fill="#009246" d="M0 0h10v20H0z"/><path fill="#ce2b37" d="M20 0h10v20H20z"/>',
};
const navigationWidth='<style>#main-content>.card-language-switcher{justify-content:center;flex-wrap:wrap;max-inline-size:calc(100% - 1rem)}#main-content>.card-language-switcher>a{flex:0 0 auto}@media(max-width:350px){#main-content>.card-language-switcher{gap:2px}#main-content>.card-language-switcher>a{padding-inline:4px}}</style>';
const desc='Nyarłathøtep (@nyar7ath0tep) is a personal project in practical philosophy. Ideas, essays, and practice: a culture of thought, an architecture of meaning, and knowledge engineering.';
const mainLabels=['About the author','Contact','Social media','Publications and projects','Social media profiles','Areas of practice','Channels','RSS: Thoughts (in Ukrainian)'];
const fields=['Culture of Thought','Architecture of Meaning','Knowledge Engineering'];
export function localizedCard(english,part,lang){
 const t=copy[lang];if(!t)return english;
 if(part==='main'){
  let s=english.replaceAll('href="/en/','href="/').replace(/href="(\/(?:persona|contacts|practice)(?:\/[^"]+)?)(?:\/)"/g,'href="$1"');
  for(let i=0;i<mainLabels.length;++i)for(const attr of ['aria-label','title'])s=s.replaceAll(attr+'="'+mainLabels[i]+'"',attr+'="'+esc(t.a[i])+'"');
  for(let i=0;i<fields.length;++i)s=s.replaceAll('>'+fields[i]+'<','>'+esc(t.fields[i])+'<');
  return s.replace('>Philosopher <','>'+esc(t.role[0])+' <').replace('> Psychologist<','> '+esc(t.role[1])+'<').replace('>Private practice<','>'+esc(t.practice)+'<').replace('>I explore how we think, make sense of experience, and build knowledge.<','>'+esc(t.summary)+'<');
 }
 if(part==='head'){
  const page=domain+cardHrefs[lang];
  return english.replaceAll(desc,esc('Nyarłathøtep (@nyar7ath0tep) — '+t.meta)).replaceAll('Practical Philosophy',esc(t.heading))
   .replace('<link rel="canonical" href="'+domain+'/en/">','<link rel="canonical" href="'+page+'">')
   .replace('property="og:url" content="'+domain+'/en/"','property="og:url" content="'+page+'"')
   .replace('content="en_GB"','content="'+t.locale+'"').replace('Portrait of Nyarłathøtep',esc(t.portrait)+' Nyarłathøtep')
   .replace('Thoughts · Nyarłathøtep (in Ukrainian)',esc(t.feed));
 }
 if(part==='after'){
  const graph=JSON.parse(english.replace(/^\s*<script[^>]*>/,'').replace(/<\/script>\s*$/,''));
  for(const node of graph['@graph']){
   if(node['@type']==='ProfilePage'){
    node['@id']=domain+cardHrefs[lang]+'#profile';node.url=domain+cardHrefs[lang];node.inLanguage=lang;
    node.name='Nyarłathøtep (@nyar7ath0tep) | '+t.heading;node.description=t.meta;
   }
   if(node['@type']==='Person'){node.description=t.meta;node.jobTitle=t.role[0];node.knowsAbout=[t.heading,...t.fields];}
  }
  return '<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>';
 }
 return english;
}
export function cardHead(html){
 const links=cardOnly.map(code=>'<link rel="alternate" hreflang="'+code+'" href="'+domain+cardHrefs[code]+'">').join('\n');
 return html.replace('<link rel="alternate" hreflang="x-default"',links+'\n<link rel="alternate" hreflang="x-default"')+navigationWidth;
}
export function cardSwitcher(pickers,lang){
 let i=0;
 const base=(pickers[lang+'-home']||pickers['en-home']).replaceAll('__URL__',()=>[cardHrefs.uk,cardHrefs.ru,cardHrefs.en][i++]);
 const original=copy[lang]?base.replace('aria-current="page"','').replace(/aria-label="[^"]+"/,'aria-label="'+esc(copy[lang].switcher)+'"'):base;
 const extra=cardOnly.map(code=>'<a href="'+cardHrefs[code]+'" lang="'+code+'" hreflang="'+code+'" aria-label="'+esc(copy[code].native)+'" title="'+esc(copy[code].native)+'"'+(lang===code?' aria-current="page"':'')+'><svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true" focusable="false">'+marks[code]+'</svg></a>').join('\n');
 return original.replace('</nav>',extra+'</nav>');
}


export function sectionSwitcher(pickers,lang,links){
 let i=0;
 const template=pickers[lang+'-page']||pickers['en-page'];
 let base=template.replaceAll('__URL__',()=>links[i++]);
 if(copy[lang])base=base.replace('aria-current="page"','').replace(/aria-label="[^"]+"/,'aria-label="'+esc(copy[lang].switcher)+'"');
 const suffix=cardOnly.map((code,j)=>'<a href="'+links[j+3]+'" lang="'+code+'" hreflang="'+code+'" aria-label="'+esc(copy[code].native)+'" title="'+esc(copy[code].native)+'"'+(lang===code?' aria-current="page"':'')+'><svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true" focusable="false">'+marks[code]+'</svg></a>').join('');
 return base.replace('</nav>',suffix+'</nav>');
}
