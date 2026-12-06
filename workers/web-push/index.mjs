import {generateRequestDetails} from 'web-push';
const ORIGIN='https://nyar7ath0tep.pp.ua';
export const PUSH_PATH='/web-push-subscribe';
const BASE=ORIGIN+'/api/site-content/rss.xml';
const DAY=86400000;
const FRESH=2*3600000;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const response=(body,status=200)=>Response.json(body,{status,headers});
function keys(env){
 try {
  const {publicKey,privateKey}=JSON.parse(env.WEB_PUSH_VAPID);
  if(typeof publicKey==='string'&&/^[A-Za-z0-9_-]{87}$/.test(publicKey)&&typeof privateKey==='string'&&/^[A-Za-z0-9_-]{43}$/.test(privateKey))return {publicKey,privateKey};
 }catch{}
}
function endpoint(value){
 if(typeof value!=='string'||value.length<30||value.length>1600||/\s/.test(value))return null;
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.pathname==='/')return null;
  if(!(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','android.googleapis.com'].includes(u.hostname)||u.hostname.endsWith('.push.apple.com')||u.hostname.endsWith('.notify.windows.com')||u.hostname.endsWith('.wns.windows.com')))return null;
  return u.href;
 }catch{return null;}
}
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')||!req.body||Number(req.headers.get('Content-Length'))>4096)throw Error('format');
 const td=new TextDecoder("utf-8",{fatal:true});
 const stream=req.body.getReader();let s='',size=0;
 while(true){
  const {done,value}=await stream.read();if(done)break;
  size+=value.byteLength;if(size>4096){await stream.cancel();throw Error('size');}
  s+=td.decode(value,{stream:true});
 }
 return JSON.parse(s+td.decode());
}
function subscription(item){
 const e=endpoint(item?.endpoint), {p256dh,auth}=item?.keys||{};
 if(!e||typeof p256dh!=='string'||!/^B[A-Za-z0-9_-]{86}$/.test(p256dh)||typeof auth!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(auth))return null;
 return {endpoint:e,keys:{p256dh,auth}};
}
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
export async function pushRoute(req,env){
 const url=new URL(req.url);
 if(url.origin!==ORIGIN)return response({error:'not_found'},404);
 if(!env.PUSH_DB||!keys(env))return response({error:'unavailable'},503);
 if(req.method==='GET'){
  try{
   await env.PUSH_DB.prepare('SELECT cutoff FROM push_settings WHERE id=1').first();
   return response({publicKey:keys(env).publicKey});
  }catch{return response({error:'unavailable'},503);}
 }
 if(!['POST','DELETE'].includes(req.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, POST, DELETE'}});
 if(req.headers.get('Origin')!==ORIGIN||req.headers.get('Sec-Fetch-Site')==='cross-site')return response({error:'origin'},403);
 let item;try{item=subscription(await body(req));}catch{}
 if(!item)return response({error:'invalid'},400);
 try {
  const db=env.PUSH_DB, id=await hash(item.endpoint), now=Date.now();
  if(req.method==='POST'&&url.searchParams.get('check')==='1'){
   const found=await db.prepare('SELECT 1 FROM push_subscriptions WHERE id=? AND auth=? AND p256dh=?').bind(id,item.keys.auth,item.keys.p256dh).first();
   return response({active:Boolean(found)});
  }
  if(req.method==='DELETE'){
   const gone=await db.prepare('DELETE FROM push_subscriptions WHERE id=? AND auth=? AND p256dh=?').bind(id,item.keys.auth,item.keys.p256dh).run();
   if(gone.meta.changes)await db.prepare('DELETE FROM push_deliveries WHERE subscriber=?').bind(id).run();
  }else{
   if(env.PUSH_RATE&&req.headers.has('CF-Connecting-IP')&&!(await env.PUSH_RATE.limit({key:req.headers.get('CF-Connecting-IP')})).success)return response({error:'slow_down'},429);
   const saved=await db.prepare(`INSERT INTO push_subscriptions(id,endpoint,p256dh,auth,since)
     SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM push_subscriptions)<5000
     ON CONFLICT(id) DO UPDATE SET since=excluded.since WHERE push_subscriptions.auth=excluded.auth AND push_subscriptions.p256dh=excluded.p256dh`).bind(id,item.endpoint,item.keys.p256dh,item.keys.auth,now).run();
   if(!saved.meta.changes){
    if(!await db.prepare('SELECT 1 FROM push_subscriptions WHERE id=? AND auth=? AND p256dh=?').bind(id,item.keys.auth,item.keys.p256dh).first())return response({error:'unable_to_subscribe'},409);
   }
  }
  return response({ok:true});
 }catch{return response({error:'unavailable'},503);}
}
export function parseRSS(xml,now,cutoff){
 const decode=v=>v.replace(/&(amp|lt|gt|quot|apos);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[k]);
 const value=(s,tag)=>decode(s.match(new RegExp('<'+tag+'(?: [^>]*)?>([^<]*)</'+tag+'>','i'))?.[1]?.trim()||'');
 return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,40).map(([,s])=>{
  const id=value(s,'guid'), title=value(s,'title').slice(0,170), uri=value(s,'link'), published=Date.parse(value(s,'pubDate'));
  if(!/^urn:uuid:[0-9a-f-]{36}$/i.test(id)||!title||!Number.isFinite(published)||published<=cutoff||published<now-FRESH||published>now+90000)return null;
  try{const url=new URL(uri);return url.origin===ORIGIN&&/^\/thoughts\/[a-z0-9-]+\/?$/.test(url.pathname)&&!url.search&&!url.hash?{id,title,url:url.href,published}:null;}catch{return null;}
 }).filter(Boolean);
}
async function queue(env,now){
 const db=env.PUSH_DB;
 await db.prepare('INSERT OR IGNORE INTO push_settings(id,cutoff) VALUES(1,?)').bind(now).run();
 const config=await db.prepare('SELECT cutoff FROM push_settings WHERE id=1').first();
 const rss=await env.LANGUAGE_POLICY.fetch(BASE);
 if(!rss.ok)return;
 const xml=await rss.text();
 for(const n of parseRSS(xml,now,config.cutoff)){
  if(await db.prepare('SELECT 1 FROM push_news WHERE id=?').bind(n.id).first())continue;
  await db.batch([
   db.prepare(`INSERT OR IGNORE INTO push_deliveries(news, subscriber)
   SELECT ?,id FROM push_subscriptions WHERE since<=? AND NOT EXISTS (SELECT 1 FROM push_news WHERE id=?)`).bind(n.id,n.published,n.id),
   db.prepare('INSERT OR IGNORE INTO push_news(id,title,url,published) VALUES(?,?,?,?)').bind(n.id,n.title,n.url,n.published)
  ]);
 }
}
export async function pushTick(env,now=Date.now(),send=fetch){
 if(!env.PUSH_DB||!keys(env)||!env.LANGUAGE_POLICY)return;
 const db=env.PUSH_DB;
 try{await queue(env,now);}catch(e){console.warn('push_feed_failed',e?.name);}
 await db.batch([
  db.prepare(`DELETE FROM push_deliveries WHERE news IN (SELECT id FROM push_news WHERE published<?) OR subscriber NOT IN (SELECT id FROM push_subscriptions)`).bind(now-DAY),
  db.prepare('DELETE FROM push_news WHERE published<?').bind(now-30*DAY)
 ]);
 const {results}=await db.prepare(`SELECT d.news,d.subscriber,d.attempts,n.title,n.url,s.endpoint,s.p256dh,s.auth
 FROM push_deliveries d JOIN push_news n ON n.id=d.news JOIN push_subscriptions s ON s.id=d.subscriber
 WHERE d.retry_at<=? AND d.attempts<4 ORDER BY d.retry_at LIMIT 20`).bind(now).all();
 for(let i=0;i<results.length;i+=5){
  await Promise.all(results.slice(i,i+5).map(async row=>{
   const lock=await db.prepare('UPDATE push_deliveries SET attempts=attempts+1,retry_at=? WHERE news=? AND subscriber=? AND attempts=? AND retry_at<=?').bind(now+Math.pow(2,row.attempts)*300000,row.news,row.subscriber,row.attempts,now).run();
   if(!lock.meta.changes)return;
   const remove=()=>db.prepare('DELETE FROM push_deliveries WHERE news=? AND subscriber=?').bind(row.news,row.subscriber).run();
   try {
    if(!endpoint(row.endpoint)){await remove();return;}
    const push=generateRequestDetails({endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}},JSON.stringify({title:row.title,url:row.url,tag:row.news}),{
      TTL:21600,urgency:'normal',topic:row.news.slice(-32),contentEncoding:'aes128gcm',
      vapidDetails:{subject:ORIGIN+'/contacts',...keys(env)}
    });
    const r=await send(push.endpoint,{method:'POST',headers:push.headers,body:new Uint8Array(push.body),redirect:'error',signal:AbortSignal.timeout(7000)});
    await r.body?.cancel().catch(()=>{});
    if(r.status===404||r.status===410){
     await db.batch([db.prepare('DELETE FROM push_subscriptions WHERE id=?').bind(row.subscriber),db.prepare('DELETE FROM push_deliveries WHERE subscriber=?').bind(row.subscriber)]);
    }else if(r.ok||[400,413].includes(r.status)||row.attempts>=3){await remove();}
   }catch{if(row.attempts>=3)await remove();}
  }));
 }
}
