import { entries } from '../../site/ideas.mjs';
import { ideaLanguages, ideaPath } from '../../site/idea-paths.mjs';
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
  return Response.json({ items: ideas });
}
