self.addEventListener('push',event=>{
 event.waitUntil((async()=>{
  let data={};try{data=event.data?.json()||{};}catch{}
  const {title,url,tag}=data;
  let target='/thoughts';
  try{const u=new URL(url,self.location.origin);if(u.origin===self.location.origin&&/^\/thoughts\/[a-z0-9-]+\/?$/.test(u.pathname))target=u.pathname;}catch{}
  await self.registration.showNotification('Нова думка · Nyarłathøtep',{
   body:typeof title==='string'?title.slice(0,170):'Відкрити «Думки»', icon:'/assets/images/logo.png',
   tag:typeof tag==='string'?tag.slice(0,80):'nyar-thought',data:{url:target}
  });
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const target=new URL(event.notification.data?.url||'/thoughts',self.location.origin);
  if(target.origin!==self.location.origin||!target.pathname.startsWith('/thoughts'))return;
  const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const open=list.find(c=>c.url===target.href);
  if(open){await open.focus();return;}
  await self.clients.openWindow(target.href);
 })());
});
