import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE thoughts(id TEXT PRIMARY KEY,title TEXT,published_at TEXT)');
db.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
const thought='4856defa-63fa-4c5e-8890-2878b7b26bda', draft='a856defa-63fa-4c5e-8890-2878b7b26bda';
db.prepare("INSERT INTO thoughts VALUES(?,?,?)").run(thought,'Original','2026-12-05');
db.prepare("INSERT INTO thoughts VALUES(?,?,?)").run(draft,'Draft',null);
const wrap=(q,values=[])=>({
 bind:(...x)=>wrap(q,x), first:async()=>q.get(...values),
 all:async()=>({results:q.all(...values)}),run:async()=>({meta:{changes:Number(q.run(...values).changes)}})
});
const env={POSTS_DB:{prepare:sql=>wrap(db.prepare(sql))},TURNSTILE_SECRET:'local',TURNSTILE_SITEKEY:'local',RATE_SECRET:'local test secret only'};
const ctx={waitUntil(){}};
const origin='https://nyar7ath0tep.pp.ua', path='/api/thought-comments?id='+thought;
const issuer='https://nyar7ath0tep.cloudflareaccess.com';
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);jwk.kid='local';
const b64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const head=b64({alg:'RS256',kid:'local'}),payload=b64({iss:issuer,aud:['1e261bf873719faee0ce88dffe6a1623e35136baecb91e078a846f1040eeaa11'],exp:Math.floor(Date.now()/1000)+90,email:'nyar7ath0tep@gmail.com'});
const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(head+'.'+payload));
const jwt=head+'.'+payload+'.'+Buffer.from(sig).toString('base64url');
globalThis.fetch=async (url,opts)=>{
 if(url===issuer+'/cdn-cgi/access/certs') return Response.json({keys:[jwk]});
 assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
 return Response.json({success:opts.body.get('response')==='test-pass',hostname:'nyar7ath0tep.pp.ua',action:'thought-comment'});
};
const get=async (p=path,h={})=>worker.fetch(new Request(origin+p,{headers:h}),env,ctx);
const post=(fields,p=path,site=origin)=>worker.fetch(new Request(origin+p,{
 method:'POST',headers:{Origin:site,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.3'},
 body:JSON.stringify({author:'<admin>',body:'<img src=x> comment',lang:'uk',token:'test-pass',...fields})
}),env,ctx);
assert.equal((await get('/admin/comments')).status,403);
assert.equal((await get('/admin/comments',{'Cf-Access-Jwt-Assertion':jwt+'x'})).status,403);
assert.equal((await get('/api/thought-comments?id='+draft)).status,404);
assert.equal((await post({},path,'https://example.com')).status,403);
assert.equal((await post({token:'bad'})).status,403);
assert.equal((await post({})).status,202);
assert.deepEqual((await (await get()).json()).items,[]);
const auth={'Cf-Access-Jwt-Assertion':jwt};
const mod=await get('/admin/comments?id='+thought,auth);assert.equal(mod.status,200);
const page=await mod.text();assert.match(page,/&lt;admin&gt;/);assert.doesNotMatch(page,/<img src=x>/);
const id=db.prepare('SELECT id FROM thought_comments').get().id;
const change=async action=>worker.fetch(new Request(origin+'/admin/comments?id='+thought,{
 method:'POST', headers:{...auth,Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},
 body:new URLSearchParams({id,action})
}),env,ctx);
assert.equal((await change('approve')).status,303);
assert.equal((await (await get()).json()).items[0].body,'<img src=x> comment');
assert.equal((await change('remove')).status,303);
assert.deepEqual((await (await get()).json()).items,[]);
for(let i=0;i<3;i++) assert.equal((await post({lang:'en'})).status,202);
assert.equal((await post({})).status,429);
console.log('Comments: unpublished articles, Turnstile, cross-origin, Access signature, moderation and rate limits verified.');
