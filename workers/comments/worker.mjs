const origin = 'https://nyar7ath0tep.pp.ua';
const api = '/api/thought-comments';
const admin = '/admin/comments';
const issuer = 'https://nyar7ath0tep.cloudflareaccess.com';
const audience = '1e261bf873719faee0ce88dffe6a1623e35136baecb91e078a846f1040eeaa11';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const locales = new Set(['uk','ru','en']);
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
const json = (data,status=200) => Response.json(data,{status,headers});
const error = (code,status) => json({error:code},status);
const stmt = (db,sql,...bind) => bind.length ? db.prepare(sql).bind(...bind) : db.prepare(sql);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
let keyCache;

async function verifiedAdmin(request) {
 try {
  const jwt = request.headers.get('Cf-Access-Jwt-Assertion') || '';
  if (jwt.length > 10000) return false;
  const [h,p,s,extra] = jwt.split('.');
  if (!h || !p || !s || extra !== undefined) return false;
  const decode = k => JSON.parse(new TextDecoder().decode(dec(k)));
  const hdr = decode(h), payload = decode(p), now = Math.floor(Date.now()/1000);
  if (hdr.alg !== 'RS256' || typeof hdr.kid !== 'string' || payload.iss !== issuer ||
      !Array.isArray(payload.aud) || !payload.aud.includes(audience) ||
      !Number.isFinite(payload.exp) || payload.exp <= now || (payload.nbf ?? 0) > now+15 ||
      payload.email?.toLowerCase() !== 'nyar7ath0tep@gmail.com') return false;
  let jwk = keyCache?.until > now && keyCache.keys.find(k=>k.kid===hdr.kid);
  if (!jwk) {
   const r = await fetch(issuer + '/cdn-cgi/access/certs',{signal:AbortSignal.timeout(4500)});
   if (!r.ok) return false;
   const result = await r.json();
   if (!Array.isArray(result.keys)) return false;
   keyCache = {until:now+600,keys:result.keys};
   jwk = keyCache.keys.find(k=>k.kid===hdr.kid);
  }
  if (!jwk) return false;
  const key = await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,dec(s),new TextEncoder().encode(h+'.'+p));
 } catch { return false; }
}

async function readBody(request, limit) {
 const reader = request.body?.getReader();
 if (!reader) return null;
 const parts=[]; let size=0;
 try {
  while (true) {
   const {done,value}=await reader.read();
   if (done) break;
   size+=value.length;
   if(size>limit){ await reader.cancel(); return null; }
   parts.push(value);
  }
  const bytes=new Uint8Array(size);let at=0;
  for(const part of parts){bytes.set(part,at);at+=part.length;}
  return new TextDecoder().decode(bytes);
 } catch { return null; } finally { reader.releaseLock(); }
}

async function rateKey(ip, secret) {
 const encoder = new TextEncoder();
 const key = await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes = new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(ip)));
 return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
}

async function challenge(token,ip,env) {
 try {
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token,remoteip:ip}),
   signal:AbortSignal.timeout(4500)
  });
  if (!r.ok) return false;
  const data = await r.json();
  return data.success===true && data.hostname==='nyar7ath0tep.pp.ua' && data.action==='thought-comment';
 } catch { return false; }
}

async function publicComments(request,url,env,ctx) {
 const db=env.POSTS_DB;
 const id=url.searchParams.get('id') || '';
 if (!uuid.test(id)) return error('invalid',400);
 if (request.method==='GET') {
  if (!await stmt(db,'SELECT id FROM thoughts WHERE id=? AND published_at IS NOT NULL',id).first()) return error('missing',404);
  const {results}=await stmt(db,`SELECT author,body,lang,created_at FROM thought_comments
    WHERE thought_id=? AND status='approved' ORDER BY created_at DESC,id DESC LIMIT 50`,id).all();
  return json({items:results,sitekey:env.TURNSTILE_SITEKEY||null});
 }
 if(request.method!=='POST') return error('method',405);
 if(request.headers.get('Origin')!==origin || !request.headers.get('Content-Type')?.startsWith('application/json')) return error('origin',403);
 if(!env.TURNSTILE_SECRET || !env.TURNSTILE_SITEKEY || !env.RATE_SECRET) return error('unavailable',503);
 const ip=request.headers.get('CF-Connecting-IP');
 if(!ip) return error('unavailable',503);
 let data;
 try { const raw=await readBody(request,14000);if(!raw) return error('invalid',400);data=JSON.parse(raw); } catch { return error('invalid',400); }
 const author=typeof data?.author==='string'?data.author.normalize('NFC').trim():'';
 const body=typeof data?.body==='string'?data.body.normalize('NFC').trim():'';
 if(!author || author.length>60 || body.length<3 || body.length>1800 ||
    !locales.has(data?.lang) || typeof data?.token!=='string' || !data.token || data.token.length>2048 ||
    /[\u0000-\u001f\u007f]/.test(author) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(body)) return error('invalid',400);
 if(!await stmt(db,'SELECT id FROM thoughts WHERE id=? AND published_at IS NOT NULL',id).first()) return error('missing',404);
 const now=Math.floor(Date.now()/1000), key=await rateKey(ip,env.RATE_SECRET), hour=now-3600;
 if((await stmt(db,'SELECT COUNT(*) AS n FROM thought_comments WHERE rate_key=? AND created_at>=?',key,hour).first()).n>=4)
  return error('rate',429);
 if(!await challenge(data.token,ip,env)) return error('challenge',403);
 const result=await stmt(db,`INSERT INTO thought_comments(id,thought_id,author,body,lang,status,created_at,rate_key)
  SELECT ?,?,?,?,?,'pending',?,? WHERE EXISTS (SELECT 1 FROM thoughts WHERE id=? AND published_at IS NOT NULL)
  AND (SELECT COUNT(*) FROM thought_comments WHERE rate_key=? AND created_at>=?)<4`,
  crypto.randomUUID(),id,author,body,data.lang,now,key,id,key,hour).run();
 if(!result.meta.changes) return error('rate',429);
 ctx.waitUntil(stmt(db,'UPDATE thought_comments SET rate_key=NULL WHERE rate_key IS NOT NULL AND created_at<?',now-86400).run().catch(()=>{}));
 return json({status:'pending'},202);
}

function html(content) {
 return new Response('<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Коментарі · Думки</title><style>body{margin:0 auto;max-width:54rem;padding:1rem;background:#0b0c15;color:#f1eaf8;font:1rem/1.5 system-ui}a{color:#d8b9ff}nav,form{display:flex;gap:.75rem;flex-wrap:wrap;align-items:center}button,select{font:inherit;background:#231d33;color:#f1eaf8;border:1px solid #675879;border-radius:.4rem;padding:.35rem .65rem}article{border:1px solid #3b3448;border-radius:.6rem;margin:1rem 0;padding:1rem;overflow-wrap:anywhere}article p{white-space:pre-wrap}small{color:#c7b7d0}</style></head><body>'+content+'</body></html>',{
  headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}
 });
}
async function moderation(request,url,env) {
 if(!await verifiedAdmin(request)) return error('forbidden',403);
 const db=env.POSTS_DB;
 const filter=url.searchParams.get('id')||'';
 if(filter && !uuid.test(filter)) return error('invalid',400);
 if(request.method==='POST') {
  if(request.headers.get('Origin')!==origin || !request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return error('origin',403);
  const input=await readBody(request,2048);
  if(!input) return error('invalid',400);
  const form=new URLSearchParams(input), id=form.get('id')||'', action=form.get('action');
  if(!uuid.test(id)||!['approve','remove'].includes(action)) return error('invalid',400);
  if(action==='approve') await stmt(db,`UPDATE thought_comments SET status='approved' WHERE id=? AND status='pending'
    AND EXISTS (SELECT 1 FROM thoughts t WHERE t.id=thought_comments.thought_id AND t.published_at IS NOT NULL)`,id).run();
  else await stmt(db,"UPDATE thought_comments SET status='rejected',author='',body='' WHERE id=? AND status IN ('pending','approved')",id).run();
  return new Response(null,{status:303,headers:{...headers,Location:admin+(filter?'?id='+filter:'')}});
 }
 if(request.method!=='GET') return error('method',405);
 const {results:posts}=await stmt(db,`SELECT t.id,t.title FROM thoughts t WHERE EXISTS
  (SELECT 1 FROM thought_comments c WHERE c.thought_id=t.id AND c.status IN ('pending','approved'))
  ORDER BY t.published_at DESC LIMIT 200`).all();
 const {results:rows}=await stmt(db,`SELECT c.id,c.thought_id,c.author,c.body,c.lang,c.status,c.created_at,t.title,t.published_at
  FROM thought_comments c JOIN thoughts t ON t.id=c.thought_id
  WHERE c.status IN ('pending','approved') AND (?='' OR c.thought_id=?)
  ORDER BY CASE c.status WHEN 'pending' THEN 0 ELSE 1 END,c.created_at DESC LIMIT 100`,filter,filter).all();
 const formAction=admin+(filter?'?id='+filter:'');
 return html('<nav><a href="/admin">← Редакція</a><a href="/admin/comments" aria-current="page">Коментарі</a></nav><main><h1>Коментарі до «Думок»</h1><form method="get"><label for="post">Запис</label><select id="post" name="id"><option value="">Усі записи</option>'+posts.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===filter?' selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select><button>Показати</button></form>'+(rows.length?rows.map(x=>'<article><small>'+esc(x.title)+' · '+esc(x.lang.toUpperCase())+' · '+(x.status==='pending'?'На модерації':'Опубліковано')+'</small><h2>'+esc(x.author)+'</h2><p>'+esc(x.body)+'</p><form method="post" action="'+formAction+'"><input type="hidden" name="id" value="'+esc(x.id)+'">'+(x.status==='pending'&&x.published_at?'<button name="action" value="approve">Схвалити</button>':'')+'<button name="action" value="remove">Видалити</button></form></article>').join(''):'<p>Коментарів поки немає.</p>')+'</main>');
}

export default {
 async fetch(request,env,ctx) {
  const url=new URL(request.url);
  if(url.origin!==origin) return error('forbidden',403);
  try {
   if(url.pathname===api) return await publicComments(request,url,env,ctx);
   if(url.pathname===admin || url.pathname===admin+'/') return await moderation(request,url,env);
   return error('missing',404);
  } catch { return error('unavailable',503); }
 }
};
