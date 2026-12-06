import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createECDH,randomBytes} from 'node:crypto';
import {generateVAPIDKeys} from 'web-push';
import {PUSH_PATH,parseRSS,pushRoute,pushTick} from './index.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const make=(sql,args=[])=>({
 bind:(...args)=>make(sql,args),
 first:async()=>db.prepare(sql).get(...args)||null,
 all:async()=>({results:db.prepare(sql).all(...args)}),
 run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})
});
const D1={prepare:make,batch:async rows=>{db.exec('BEGIN');try{const out=await Promise.all(rows.map(x=>x.run()));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}};
const host='https://nyar7ath0tep.pp.ua';
const t=Date.now()-240000;
const userAgent=createECDH('prime256v1');userAgent.generateKeys();
const sub={endpoint:'https://fcm.googleapis.com/fcm/send/fake-local-test',keys:{p256dh:userAgent.getPublicKey().toString('base64url'),auth:randomBytes(16).toString('base64url')}};
const request=(method,payload,origin=host)=>new Request(host+PUSH_PATH,{method,...(payload===undefined?{}:{headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(payload)})});
const item=(guid,slug,stamp)=>'<item><guid isPermaLink="false">urn:uuid:'+guid+'</guid><title>Перевірка &amp; назва</title><link>'+host+'/thoughts/'+slug+'</link><pubDate>'+new Date(stamp).toUTCString()+'</pubDate></item>';
let xml=item('aaaa0000-0000-0000-0000-000000000001','older',t-5000);
const env={PUSH_DB:D1,WEB_PUSH_VAPID:JSON.stringify(generateVAPIDKeys()),LANGUAGE_POLICY:{fetch:async()=>new Response(xml)}};
assert.equal((await pushRoute(request('GET'),env)).status,200);
assert.equal((await pushRoute(request('POST',sub,'https://evil.example'),env)).status,403);
assert.equal((await pushRoute(request('POST',{...sub,endpoint:'https://fcm.googleapis.com.example/test'},host),env)).status,400);
await pushTick(env,t);
const check=()=>new Request(host+PUSH_PATH+'?check=1',request('POST',sub));
assert.equal((await (await pushRoute(check(),env)).json()).active,false);
assert.equal((await pushRoute(request('POST',sub),env)).status,200);
assert.equal((await (await pushRoute(check(),env)).json()).active,true);
xml+=item('aaaa0000-0000-0000-0000-000000000002','new-thought',Date.now()+1000);
const news=parseRSS(xml,Date.now()+2000,t);assert.equal(news.length,1);assert.equal(news[0].title,'Перевірка & назва');
let calls=0;
const capture=async(url,req)=>{
 calls++;assert.equal(url,sub.endpoint);assert.equal(req.redirect,'error');
 assert.match(req.headers.Authorization,/^vapid t=/);assert.equal(req.headers['Content-Encoding'],'aes128gcm');assert.ok(req.body.byteLength>80);
 return new Response(null,{status:201});
};
await pushTick(env,Date.now()+2000,capture);
await pushTick(env,Date.now()+5000,capture);
assert.equal(calls,1);
assert.equal((await pushRoute(request('DELETE',sub),env)).status,200);
assert.equal((await (await pushRoute(check(),env)).json()).active,false);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM push_subscriptions').get().n,0);
console.log('Web Push: no cross-site/foreign endpoints, no old or repeated notifications, encrypted delivery, unsubscribe OK');
