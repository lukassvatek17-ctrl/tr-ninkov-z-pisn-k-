// Ukládá aplikaci do telefonu, aby běžela bez internetu. VERZE se mění skriptem verze.mjs při každé úpravě.
const VERZE='ee9b8d8ec2';
const SOUBORY=['./','figury.js','telo.js','inbody.js','skeny.js','udaje.js','mereni.js','jidlo.js','uloziste.js','zaloha.js','prehled.js','profil.js','nastaveni.js','pruvodce.js','barvy.js','druhy.js','rozhrani.js','ukazka.js','uvod.js','tajne.js','tazeni.js','karty.js','nabidka.js','upravy.js','svaly.js','narocnost.js','navody.js','partie.js','filtry.js','doma.js','mesicpdf.js','vyvoj.js','sbaleni.js','info.js','hlasky.js','rekordy.js','uspechy.js','sluzba.js','kamaradi.js','ucet.js','upozorneni.js','ohlednuti.js','vyzvy.js','pozvani.js','privedl.js','zed.js','podnety.js','novi.js','oznameni.js','manifest.webmanifest','ikony/zavazi-192.png','ikony/zavazi-512.png','ikony/zavazi-maska-512.png','ikony/zavazi-lista-96.png',
  ...['barlow-latin-400','barlow-latin-500','barlow-latin-600','barlow-latin-ext-400','barlow-latin-ext-500','barlow-latin-ext-600','barlow-semi-condensed-latin-600','barlow-semi-condensed-latin-700','barlow-semi-condensed-latin-ext-600','barlow-semi-condensed-latin-ext-700'].map(x=>`pisma/${x}-normal.woff2`)];
const CACHE='zapisnik-'+VERZE;
// Čtečka InBody je velká, proto se stahuje až při prvním použití a přežije i nové verze aplikace.
const CTENI='cteni-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SOUBORY.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('zapisnik-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Sdílení z jiné aplikace (třeba screenshot z galerie): obrázky se odloží v telefonu a převezme si je otevřená aplikace
const SDILENE='sdilene';
async function share(q){
  try{const l=(await q.formData()).getAll('obrazky').filter(x=>x.size&&x.type.startsWith('image/')).slice(0,20);await caches.delete(SDILENE);const c=await caches.open(SDILENE);
    for(const[i,x]of l.entries())await c.put(`./sdilene/${String(i).padStart(2,'0')}`,new Response(x,{headers:{'content-type':x.type,'x-nazev':encodeURIComponent(x.name||''),'x-zmena':String(x.lastModified||Date.now()),'x-prislo':String(Date.now())}}))}catch{}
  return Response.redirect('./#vaha',303);
}
// Klepnutí na oznámení (oznameni.js): otevřenou aplikaci přepne dopředu, zavřenou otevře na správném místě. Oznámení o tréninku zůstává.
self.addEventListener('notificationclick',e=>{const x=e.notification.data||{};if(e.notification.tag!=='trenink')e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const c=l.find(y=>y.visibilityState==='visible')||l[0];
    if(c){await c.focus().catch(()=>{});return c.postMessage({ozn:x})}
    return self.clients.openWindow('./#'+(x.h||(x.k==='z'?x.t?'ozn-'+x.t:'upozorneni':'treninky')))}))});
// Trénink podle plánu na dnešek, nejvýš jednou denně a jen přes den. Kdy se to spustí, určuje telefon.
self.addEventListener('periodicsync',e=>{if(e.tag==='plan')e.waitUntil((async()=>{
  const d=new Date(),p=n=>String(n).padStart(2,'0'),t=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;if(d.getHours()<7||d.getHours()>20||!await caches.has('oznameni'))return;
  const c=await caches.open('oznameni'),x=(await(await c.match('./plan.json'))?.json()||[]).find(y=>y[0]===t);if(!x||await(await c.match('./bylo'))?.text()===t)return;
  if((await self.clients.matchAll({type:'window'})).some(y=>y.visibilityState==='visible'))return;
  await c.put('./bylo',new Response(t));await self.registration.showNotification('Dnes tě čeká '+x[1],{body:'Podle tvého plánu',tag:'plan',icon:'ikony/zavazi-192.png',badge:'ikony/zavazi-lista-96.png',lang:'cs',data:{k:'p',h:'treninky'}})})())});
self.addEventListener('fetch',e=>{
  if(e.request.method==='POST'&&new URL(e.request.url).pathname===new URL('sdilet',self.registration.scope).pathname)return e.respondWith(share(e.request));
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(new URL(e.request.url).pathname.includes('/cteni/'))return e.respondWith(caches.open(CTENI).then(async c=>{const m=await c.match(e.request);if(m)return m;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return r}));
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
