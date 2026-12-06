const languages={
 uk:['Сповіщення','Сповіщатимемо лише про нові «Думки».','Увімкнути сповіщення','Вимкнути сповіщення','Сповіщення ввімкнено.','Дозвольте сповіщення в налаштуваннях браузера.','На цьому пристрої веб-сповіщення недоступні. На iPhone або iPad спершу додайте сайт на початковий екран і відкрийте його звідти.','Не вдалося змінити підписку. Спробуйте ще раз.','RSS як альтернатива','Готую сповіщення…','Сповіщення вимкнено.'],
 ru:['Уведомления','Уведомления только о новых «Думках».','Включить уведомления','Отключить уведомления','Уведомления включены.','Разрешите уведомления в настройках браузера.','На этом устройстве веб-уведомления недоступны. На iPhone или iPad сначала добавьте сайт на экран «Домой» и откройте его оттуда.','Не удалось изменить подписку. Попробуйте ещё раз.','RSS как альтернатива','Готовлю уведомления…','Уведомления отключены.'],
 en:['Notifications','Notifications for new Thoughts only.','Enable notifications','Disable notifications','Notifications are on.','Allow notifications in your browser settings.','Web notifications are unavailable here. On iPhone or iPad, add the site to your Home Screen and open it from there.','Could not change your subscription. Try again.','Use RSS instead','Getting notifications ready…','Notifications are off.'],
 es:['Notificaciones','Solo avisos de nuevas publicaciones.','Activar notificaciones','Desactivar notificaciones','Notificaciones activadas.','Permite las notificaciones en los ajustes del navegador.','Notificaciones no disponibles. En iPhone o iPad, añade el sitio a la pantalla de inicio y ábrelo desde allí.','No se pudo cambiar la suscripción. Inténtalo de nuevo.','Usar RSS','Preparando notificaciones…','Notificaciones desactivadas.'],
 de:['Benachrichtigungen','Nur für neue Beiträge.','Benachrichtigungen aktivieren','Benachrichtigungen ausschalten','Benachrichtigungen sind aktiv.','Erlaube Benachrichtigungen in den Browsereinstellungen.','Web-Push ist hier nicht verfügbar. Füge die Website auf iPhone oder iPad zum Home-Bildschirm hinzu und öffne sie dort.','Das Abo ließ sich nicht ändern. Versuche es erneut.','RSS nutzen','Benachrichtigungen werden vorbereitet…','Benachrichtigungen sind aus.'],
 fr:['Notifications','Uniquement pour les nouvelles publications.','Activer les notifications','Désactiver les notifications','Les notifications sont activées.','Autorisez les notifications dans les réglages du navigateur.','Notifications web indisponibles ici. Sur iPhone ou iPad, ajoutez le site à l’écran d’accueil, puis ouvrez-le depuis cet écran.','Impossible de modifier l’abonnement. Réessayez.','Utiliser RSS','Préparation des notifications…','Les notifications sont désactivées.'],
 it:['Notifiche','Solo per i nuovi articoli.','Attiva le notifiche','Disattiva le notifiche','Le notifiche sono attive.','Consenti le notifiche nelle impostazioni del browser.','Le notifiche web non sono disponibili qui. Su iPhone o iPad, aggiungi il sito alla schermata Home e aprilo da lì.','Impossibile modificare l’iscrizione. Riprova.','Usa RSS','Preparazione delle notifiche…','Le notifiche sono disattivate.']
};
const endpoint='/web-push-subscribe';
const api=async(method,sub,check=false)=>{
 const r=await fetch(endpoint+(check?'?check=1':''),{method,cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(10000),...(sub?{body:JSON.stringify(sub),headers:{'Content-Type':'application/json'}}:{})});
 if(!r.ok)throw Error('request');
 return r.json();
};
const keyBytes=key=>Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
export function bindWebPush(button,panel,lang){
 const [label,intro,on,off,enabled,denied,unsupported,failed,rssLabel,loading,disabled]=languages[lang]||languages.en;
 button.title=label;button.setAttribute('aria-label',label);panel.setAttribute('aria-label',label);
 const message=document.createElement('p');message.textContent=intro;
 const status=document.createElement('p');status.setAttribute('role','status');
 const action=document.createElement('button');action.type='button';action.className='follow-action';action.textContent=on;action.hidden=true;
 const rss=document.createElement('a');rss.href='/api/site-content/rss.xml';rss.textContent=rssLabel;rss.hidden=true;
 panel.append(message,status,action,rss);
 const available='Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window&&window.isSecureContext;
 let registration,key,sub,busy=false,confirmation=false,preparing;
 const render=()=>{
  const active=Boolean(available&&Notification.permission==='granted'&&sub&&confirmation);
  button.dataset.subscribed=String(active);
  button.title=active?enabled:label;
  button.setAttribute('aria-label',active?label+' · '+enabled:label);
  action.textContent=active?off:on;
  action.hidden=!key||Notification.permission==='denied';
  action.disabled=busy;
  rss.hidden=Boolean(key)&&Notification.permission!=='denied';
  if(available&&Notification.permission==='denied'){status.textContent=denied;rss.hidden=false;}
  else if(active&&!busy)status.textContent=enabled;
 };
 const prep=()=>{
  if(!available){status.textContent=unsupported;rss.hidden=false;return;}
  if(Notification.permission==='denied'){status.textContent=denied;rss.hidden=false;render();return;}
  if(preparing)return preparing;
  preparing=(async()=>{
   try{
    const [config]=await Promise.all([api('GET'),navigator.serviceWorker.register('/web-push-sw.js',{scope:'/',updateViaCache:'none'})]);
    const ready=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker timeout')),10000))]);
    const prev=await ready.pushManager.getSubscription();
    registration=ready;sub=prev;key=keyBytes(config.publicKey);
    status.textContent='';
    if(prev&&Notification.permission==='granted'){
     try{confirmation=(await api('POST',prev,true)).active===true;}
     catch{confirmation=false;status.textContent=failed;}
    }else confirmation=false;
    render();
   }catch{preparing=null;status.textContent=failed;rss.hidden=false;}
  })();
  return preparing;
 };
 async function activate(){
  if(!key||busy)return;
  busy=true;status.textContent=loading;render();
  let newSub;
  try{
   if(sub&&confirmation){
    const prev=sub;
    await api('DELETE',prev);
    sub=null;confirmation=false;
    await prev.unsubscribe().catch(()=>false);
    status.textContent=disabled;
   }else{
    const result=Notification.permission==='granted'?'granted':await Notification.requestPermission();
    if(result!=='granted'){status.textContent=result==='denied'?denied:intro;return;}
    const current=sub||(newSub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key}));
    await api('POST',current);
    sub=current;confirmation=true;
   }
  }catch{if(newSub)await newSub.unsubscribe().catch(()=>{});status.textContent=failed;}
  finally{busy=false;render();}
 }
 let alreadyOpened=false;
 button.addEventListener('click',()=>{
  if(panel.hidden)return;
  if(!alreadyOpened&&!key&&!preparing&&available)status.textContent=loading;
  if(!alreadyOpened&&key&&!sub&&Notification.permission==='default')void activate();
  else {void prep();if(key){render();if(!confirmation&&!busy&&Notification.permission!=='denied')action.focus();}}
  alreadyOpened=true;
 });
 action.addEventListener('click',()=>void activate());
 button.addEventListener('pointerenter',()=>void prep(),{once:true});
 button.addEventListener('focus',()=>void prep(),{once:true});
 queueMicrotask(()=>void prep());
}
