const site='https://nyar7ath0tep.pp.ua';
const cookie='__Host-nyar-like';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const tokenPattern=/^([0-9a-f]{32})\.([0-9a-f]{64})$/;
const utf=new TextEncoder();
const hex=(bytes)=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const fromHex=s=>Uint8Array.from(s.match(/../g),b=>parseInt(b,16));
const json=(body,status=200,extra={})=>Response.json(body,{status,headers:{
 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',Vary:'Cookie',...extra
}});
const fail=(error,status)=>json({error},status);
const query=(db,sql,...params)=>db.prepare(sql).bind(...params);
async function readText(request) {
 const reader=request.body?.getReader();
 if(!reader)return '';
 let result='',n=0;const decoder=new TextDecoder();
 try{
  for(;;){
   const {value,done}=await reader.read();
   if(done)return result+decoder.decode();
   n+=value?.length||0;if(n>256){await reader.cancel();return '';}
   result+=decoder.decode(value,{stream:true});
  }
 } finally {reader.releaseLock();}
}
async function state(db,id,key) {
 const row=await query(db,`SELECT (SELECT COUNT(*) FROM thought_likes l WHERE l.thought_id=t.id) AS likes,
  EXISTS (SELECT 1 FROM thought_likes l WHERE l.thought_id=t.id AND l.visitor_id=?) AS liked
  FROM thoughts t WHERE t.id=? AND t.published_at IS NOT NULL`,key||'',id).first();
 return row ? json({likes:row.likes,liked:Boolean(row.liked)}) : fail('not_found',404);
}
export default {
 async fetch(request,env) {
  try{
   const url=new URL(request.url), db=env.POSTS_DB;
   if(url.origin!==site||url.pathname!=='/api/thought-likes')return fail('not_found',404);
   const id=url.searchParams.get('id')||'';
   if(!uuid.test(id))return fail('invalid',400);
   if(!['GET','POST'].includes(request.method))return fail('method',405);
   if(request.method==='POST'&&(request.headers.get('Origin')!==site||!request.headers.get('Content-Type')?.startsWith('application/json')))
    return fail('origin',403);
   if(!env.LIKE_SECRET)return fail('unavailable',503);
   const key=await crypto.subtle.importKey('raw',utf.encode(env.LIKE_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
   const raw=(request.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
   const match=tokenPattern.exec(raw);
   const visitor=match&&await crypto.subtle.verify('HMAC',key,fromHex(match[2]),utf.encode(match[1])) ? match[1] : null;
   if(request.method==='GET')return state(db,id,visitor);
   let data;try{data=JSON.parse(await readText(request));}catch{return fail('invalid',400);}
   if(typeof data?.liked!=='boolean')return fail('invalid',400);
   if(!await query(db,'SELECT id FROM thoughts WHERE id=? AND published_at IS NOT NULL',id).first())return fail('not_found',404);
   if(!visitor){
    if(!data.liked)return fail('cookie_required',409);
    // Set the cookie before recording a like. If cookies are blocked, do not count it.
    const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
    const signature=hex(await crypto.subtle.sign('HMAC',key,utf.encode(nonce)));
    return json({error:'cookie_required'},409,{'Set-Cookie':cookie+'='+nonce+'.'+signature+'; Max-Age=31536000; Path=/; Secure; HttpOnly; SameSite=Lax'});
   }
   if(data.liked)await query(db,`INSERT OR IGNORE INTO thought_likes(thought_id,visitor_id)
    SELECT id,? FROM thoughts WHERE id=? AND published_at IS NOT NULL`,visitor,id).run();
   else await query(db,'DELETE FROM thought_likes WHERE thought_id=? AND visitor_id=?',id,visitor).run();
   return state(db,id,visitor);
  }catch{return fail('unavailable',503);}
 }
};
