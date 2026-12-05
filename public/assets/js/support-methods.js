/* Public support records may opt in via a JSON body with a method field.
 * Only published records are returned by this endpoint. No fallback addresses. */
(async()=>{
 const root=document.querySelector('[data-support-methods]');if(!root)return;
 const find=s=>root.querySelector(s), show=(n,v)=>{if(n)n.hidden=!v;};
 let items;try{const r=await fetch('/api/site-content/support',{cache:'no-cache',signal:AbortSignal.timeout(4000)});if(!r.ok)return;items=(await r.json()).items;}catch{return;}
 if(!Array.isArray(items))return;
 const wallets=new Map(),identity=/^[\p{L}\p{N} ._()-]{1,42}$/u, walletsFor=new Map(), ambiguous=new Set();
 let paypal='',bank='';
 for(const p of items.slice(0,100)){
  if(typeof p?.body!=='string'||p.body.length>4000)continue;
  let x;try{x=JSON.parse(p.body);}catch{continue;}
  if(x?.method==='paypal'&&!paypal){
   try{const u=new URL(p.link);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['paypal.me','www.paypal.me','paypal.com','www.paypal.com'].includes(u.hostname)&&u.pathname!=='/')paypal=u.href;}catch{}
  }
  if(x?.method==='bank'&&!bank&&typeof x.details==='string'&&x.details.trim()&&x.details.length<501)bank=x.details.trim();
  if(x?.method!=='crypto')continue;
  const {asset,network,address}=x;
  if(typeof asset!=='string'||typeof network!=='string'||typeof address!=='string'||!identity.test(asset)||!identity.test(network)||!/^[\da-zA-Z:._-]{14,160}$/.test(address))continue;
  const label=asset+'|'+network;if(ambiguous.has(label))continue;
  if(wallets.has(label)&&wallets.get(label).address!==address){wallets.delete(label);ambiguous.add(label);continue;}
  wallets.set(label,{asset,network,address});
 }
 if(paypal){const node=find('[data-paypal]');node.href=paypal;show(node,true);show(find('[data-unavailable="paypal"]'),false);}
 if(bank){const node=find('[data-bank]');node.querySelector('.support-bank-details').textContent=bank;show(node,true);show(find('[data-unavailable="bank"]'),false);}
 for(const w of wallets.values()){if(!walletsFor.has(w.asset))walletsFor.set(w.asset,new Map());walletsFor.get(w.asset).set(w.network,w.address);}
 if(!walletsFor.size)return;
 const asset=find('[data-asset]'), network=find('[data-network]'), wallet=find('[data-wallet]'), code=wallet.querySelector('code'), button=wallet.querySelector('button'), status=wallet.querySelector('[aria-live]'), hint=find('[data-crypto-hint]');
 for(const k of walletsFor.keys())asset.add(new Option(k,k));
 asset.disabled=false;show(hint,true);show(find('[data-unavailable="crypto"]'),false);
 function resetAddress(){code.textContent='';status.textContent='';show(wallet,false);show(hint,true);}
 asset.addEventListener('change',()=>{
  while(network.options.length>1)network.remove(1);
  network.value='';const rows=walletsFor.get(asset.value);network.disabled=!rows;
  if(rows)for(const k of rows.keys())network.add(new Option(k,k));
  resetAddress();
 });
 network.addEventListener('change',()=>{
  resetAddress();const address=walletsFor.get(asset.value)?.get(network.value);
  if(address){code.textContent=address;show(wallet,true);show(hint,false);}
 });
 button.addEventListener('click',async()=>{const address=walletsFor.get(asset.value)?.get(network.value);if(!address)return;try{await navigator.clipboard.writeText(address);if(code.textContent===address)status.textContent=button.dataset.copied;}catch{
  const selection=window.getSelection();if(code.textContent!==address||!selection)return;
  const range=document.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
 }});
})();
