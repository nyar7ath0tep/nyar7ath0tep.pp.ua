import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE thoughts(id TEXT PRIMARY KEY,published_at TEXT)');
db.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
const thought='4856defa-63fa-4c5e-8890-2878b7b26bda',draft='b856defa-63fa-4c5e-8890-2878b7b26bda';
db.prepare('INSERT INTO thoughts VALUES(?,?),(?,NULL)').run(thought,'2026-12-05',draft);
const wrap=(q,values=[])=>({bind:(...a)=>wrap(q,a),first:async()=>q.get(...values),run:async()=>q.run(...values)});
const env={POSTS_DB:{prepare:s=>wrap(db.prepare(s))},LIKE_SECRET:'testing only'};
const site='https://nyar7ath0tep.pp.ua';
function req(method, cookie, liked, id=thought, origin=site) {
 const headers=new Headers();
 if(cookie)headers.set('Cookie',cookie);
 if(method==='POST'){headers.set('Origin',origin);headers.set('Content-Type','application/json');}
 return worker.fetch(new Request(site+'/api/thought-likes?id='+id,{method,headers,...(method==='POST'?{body:JSON.stringify({liked})}:{})}),env);
}
const start=await req('GET');
assert.deepEqual(await start.json(),{likes:0,liked:false});assert.equal(start.headers.get('Set-Cookie'),null);
assert.equal((await req('POST',null,true,draft)).status,404);
assert.equal((await req('POST',null,true,thought,'https://other.example')).status,403);
assert.equal((await req('POST',null,'true')).status,400);
const init=await req('POST',null,true);assert.equal(init.status,409);
assert.match(init.headers.get('Set-Cookie'),/Secure; HttpOnly; SameSite=Lax/);
const one=init.headers.get('Set-Cookie').split(';')[0];
assert.deepEqual(await (await req('GET',one)).json(),{likes:0,liked:false});
assert.deepEqual(await (await req('POST',one,true)).json(),{likes:1,liked:true});
assert.deepEqual(await (await req('POST',one,true)).json(),{likes:1,liked:true});
const two=(await req('POST',null,true)).headers.get('Set-Cookie').split(';')[0];
assert.deepEqual(await (await req('GET',two)).json(),{likes:1,liked:false});
assert.deepEqual(await (await req('POST',two,true)).json(),{likes:2,liked:true});
assert.deepEqual(await (await req('POST',one,false)).json(),{likes:1,liked:false});
assert.deepEqual(await (await req('POST',one,false)).json(),{likes:1,liked:false});
const changed=one.slice(0,-1)+(one.endsWith('0')?'1':'0');
assert.deepEqual(await (await req('GET',changed)).json(),{likes:1,liked:false});
assert.equal((await req('POST',changed,true)).status,409);
assert.deepEqual(await (await req('GET',two)).json(),{likes:1,liked:true});
console.log('Verified repeated requests, removal, two browsers, cookie setup, unpublished posts and same-origin protection.');
