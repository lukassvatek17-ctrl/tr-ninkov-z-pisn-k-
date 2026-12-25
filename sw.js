// Ukládá aplikaci do telefonu, aby běžela bez internetu. VERZE se mění skriptem verze.mjs při každé úpravě.
const VERZE='9e08f29225';
const SOUBORY=['./','figury.js','telo.js','inbody.js','uloziste.js','zaloha.js','prehled.js','manifest.webmanifest','ikony/ikona-192.png','ikony/ikona-512.png','ikony/ikona-maska-512.png',
  ...['barlow-latin-400','barlow-latin-500','barlow-latin-600','barlow-latin-ext-400','barlow-latin-ext-500','barlow-latin-ext-600','barlow-semi-condensed-latin-600','barlow-semi-condensed-latin-700','barlow-semi-condensed-latin-ext-600','barlow-semi-condensed-latin-ext-700'].map(x=>`pisma/${x}-normal.woff2`)];
const CACHE='zapisnik-'+VERZE;
// Čtečka InBody je velká, proto se stahuje až při prvním použití a přežije i nové verze aplikace.
const CTENI='cteni-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SOUBORY.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('zapisnik-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(new URL(e.request.url).pathname.includes('/cteni/v1/'))return e.respondWith(caches.open(CTENI).then(async c=>{const m=await c.match(e.request);if(m)return m;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return r}));
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
