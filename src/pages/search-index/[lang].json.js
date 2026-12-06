import { parseFragment } from 'parse5';
import { entries } from '../../site/ideas.mjs';
import { ideaLanguages, ideaPath } from '../../site/idea-paths.mjs';
const quotes=import.meta.glob('../../content/pages/quotes/*.main.html',{eager:true,query:'?raw',import:'default'});
const all=(node,fn)=>[...(fn(node)?[node]:[]),...(node.childNodes||[]).flatMap(n=>all(n,fn))];
const text=node=>node?.nodeName==='#text'?node.value:(node?.childNodes||[]).map(text).join('').trim();
export function getStaticPaths() {
  return ideaLanguages.map(lang => ({ params: { lang } }));
}
export function GET({ params: { lang } }) {
  const ideas=Object.entries(entries).flatMap(([slug,entry])=>{
    const t=entry.translations[lang];
    if(!t?.title||!t?.sections?.length)return [];
    const body=t.sections.flatMap(x=>[x.heading,...(x.paragraphs||[])]).filter(Boolean).join(' ');
    return [{title:t.title,lead:t.teaser||t.lead,body,url:ideaPath(slug,lang)}];
  });
  const fragments=parseFragment(quotes['../../content/pages/quotes/'+lang+'.main.html']||'');
  const quoteItems=all(fragments,n=>n.tagName==='figure'&&n.attrs.some(a=>a.name==='class'&&a.value.split(/\s+/).includes('quote-panel'))).map((figure,i)=>({
    id:'static-'+(i+1),
    title:text(all(figure,n=>n.tagName==='figcaption')[0]),
    body:text(all(figure,n=>n.tagName==='blockquote')[0])
  }));
  return Response.json({items:ideas,quotes:quoteItems});
}
