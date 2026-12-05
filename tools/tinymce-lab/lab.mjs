export const tinyLabPath='/admin/tinymce-lab';
const base='/assets/tinymce-lab-v1/';
const script=(()=>{
 const status=document.querySelector('[role=status]');
 const textarea=document.getElementById('tiny-copy');
 const save=document.getElementById('tiny-save');
 const key='nyar-tinymce-private-trial-v1';
 const failed=()=>{status.textContent='Редактор не завантажився. Оновіть сторінку, щоб спробувати ще раз.';};
 try{const saved=localStorage.getItem(key);if(saved!==null)textarea.value=saved;}catch{}
 const timer=setTimeout(failed,12000);
 if(!window.tinymce){clearTimeout(timer);failed();return;}
 window.tinymce.init({target:textarea,license_key:'gpl',base_url:'/assets/tinymce-lab-v1',suffix:'.min',skin:'oxide-dark',content_css:'dark',menubar:false,branding:false,promotion:false,statusbar:false,min_height:340,plugins:'lists link',toolbar:'undo redo | blocks | bold italic | bullist numlist | link',toolbar_mode:'wrap',allow_script_urls:false,content_style:'body{font:16px/1.65 system-ui,sans-serif;padding:.25rem .75rem}'})
 .then(editors=>{
   clearTimeout(timer);const editor=editors[0];if(!editor||!editor.initialized){failed();return;}
   status.textContent='Редактор готовий.';save.disabled=false;
   save.onclick=()=>{try{localStorage.setItem(key,editor.getContent());status.textContent='Копію збережено в цьому браузері.';}catch{status.textContent='Не вдалося зберегти копію.';}};
 }).catch(()=>{clearTimeout(timer);failed();});
}).toString();
const style=':root{color-scheme:dark;background:#15131b;color:#f4f1f8;font:16px/1.55 system-ui,sans-serif}*{box-sizing:border-box}main{margin:0 auto;max-width:62rem;padding:1rem clamp(1rem,4vw,2.5rem) 3rem}a{color:#cdbfff}h1{font-size:clamp(1.5rem,4vw,2rem)}p,[role=status],footer{color:#cbc5d6}textarea{display:block;width:100%;min-height:18rem;margin:.5rem 0;background:#231d30;color:#f4f1f8;font:inherit;padding:.6rem}.actions{display:flex;align-items:center;flex-wrap:wrap;gap:.75rem;margin-top:1rem}button{border:0;border-radius:.45rem;background:#b09aff;color:#1d1828;font-weight:700;padding:.55rem .85rem}button:disabled{opacity:.45}button:focus-visible,a:focus-visible{outline:2px solid #e1d9ff;outline-offset:3px}footer{margin-top:1.5rem;font-size:.85rem}';
const security={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
export function serveTinyLab(request){
 if(new URL(request.url).pathname!==tinyLabPath)return new Response(null,{status:404,headers:security});
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...security,Allow:'GET, HEAD'}});
 const nonce=crypto.randomUUID().replaceAll('-','');
 const csp="default-src 'none'; script-src 'self' 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-src 'self' about:; base-uri 'none'; frame-ancestors 'self'; form-action 'none'";
 const html='<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Пробний TinyMCE</title><style>'+style+'</style></head><body><main><a href="/admin/thoughts">← До редакції</a><h1>Пробний редактор TinyMCE</h1><p>Класичне форматування, списки та посилання. Це окрема чернетка: вона не змінює і не публікує «Думки».</p><label for="tiny-copy">Текст пробної чернетки</label><textarea id="tiny-copy">&lt;p&gt;Спробуйте написати абзац, додати заголовок або список.&lt;/p&gt;</textarea><div class="actions"><button type="button" disabled id="tiny-save">Зберегти копію</button><span role="status" aria-live="polite">Завантажуємо редактор…</span><a href="/admin/tinymce-lab">Оновити</a></div><footer>TinyMCE 8.11.1 · <a href="'+base+'license.txt">GPL-2.0-or-later</a> · <a href="https://github.com/tinymce/tinymce/tree/8.11.1" rel="noreferrer">Вихідний код</a></footer></main><script src="'+base+'tinymce.min.js"></script><script nonce="'+nonce+'">('+script+')();</script></body></html>';
 return new Response(request.method==='HEAD'?null:html,{headers:{...security,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp}});
}
