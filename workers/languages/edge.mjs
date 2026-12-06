import {PUSH_PATH,pushRoute,pushTick} from '../web-push/index.mjs';

const home='https://nyar7ath0tep.pp.ua';
export function scopeFor(path){
 const k=String(path).replace(/^\/+/,'').replace(/^(ru|en|es|de|fr|it)(?:\/|$)/,'').split('/')[0].replace(/\.html$/,'');
 return ['thoughts','topic','tag','topics'].includes(k)?'thoughts':['ideas','practice'].includes(k)?k:'site';
}
const localeFor=path=>path.match(/^\/(ru|en|es|de|fr|it)(?:\/|$)/)?.[1];
export function blocked(policy,path){
 const locale=localeFor(path);
 return !!locale&&(policy.locales[locale]!==true||policy.homeOnly?.includes(locale)&&!/^\/[a-z]{2}\/?$/.test(path)||policy.rules.some(x=>x.code===locale&&x.scope===scopeFor(path)));
}
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const blockedTargets=(xml,policy)=>{
 const hidden=(s)=>{try{const u=new URL(s.replaceAll('&amp;','&'),home);return u.origin===home&&blocked(policy,u.pathname);}catch{return false;}};
 return xml.replace(/<url\b[^>]*>[\s\S]*?<\/url>/g,block=>{
  const loc=/<loc>([^<]+)<\/loc>/.exec(block)?.[1];
  if(loc&&hidden(loc))return '';
  return block.replace(/<xhtml:link\b[^>]*\/>/g,tag=>{const href=tag.match(/\bhref="([^"]+)"/)?.[1];return href&&hidden(href)?'':tag;});
 });
};
export default {
 async scheduled(event,env,ctx){ ctx.waitUntil(pushTick(env,event.scheduledTime)); },
 async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(path===PUSH_PATH)return pushRoute(request,env);
  if((!localeFor(path)&&path!=='/sitemap.xml')||!['GET','HEAD'].includes(request.method))return env.ASSETS.fetch(request);
  let policy;
  try{
   const r=await env.LANGUAGE_POLICY.fetch(home+'/api/site-content/languages');
   if(r.ok){const v=await r.json();if(v?.locales?.uk===true&&Array.isArray(v.rules))policy=v;}
  }catch{}
  if(!policy)return env.ASSETS.fetch(request);
  if(blocked(policy,path)){
   url.pathname='/'+path.replace(/^\/(?:ru|en|es|de|fr|it)(?:\/|$)/,'').replace(/^\/+/,'');
   url.searchParams.delete('lang');
   return new Response(null,{status:302,headers:{...headers,Location:url.href}});
  }
  const asset=await env.ASSETS.fetch(request);
  if(path!=='/sitemap.xml'||!asset.ok||Object.values(policy.locales).every(Boolean)&&!policy.rules.length)return asset;
  const h=new Headers(asset.headers);
  for(const k of ['etag','content-encoding','content-length','last-modified'])h.delete(k);
  h.set('Cache-Control','no-store');
  return new Response(request.method==='HEAD'?null:blockedTargets(await asset.text(),policy),{status:asset.status,headers:h});
 }
};