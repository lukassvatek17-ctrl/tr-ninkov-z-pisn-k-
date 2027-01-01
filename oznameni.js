/* Oznámení v liště telefonu, bez serveru. Ukáže je sama aplikace přes sw.js, takže nic nikam neodchází:
   běžící trénink (tiché), konec pauzy a nová upozornění ze zvonečku, dokud telefon aplikaci na pozadí neuspí,
   a trénink podle plánu, který může Chrome ukázat i při zavřené aplikaci (periodicsync, jen nainstalovaná aplikace, čas určuje telefon).
   Stálé oznámení, které by nešlo odsunout, ani tikající vteřiny webová aplikace neumí. Uplynulý čas u oznámení počítá telefon podle timestamp.
   Volba je jen pro tenhle telefon: localStorage ozn {t trénink, p pauza, z zvoneček, d plán}, ozn-pt 1 = už se jednou zeptala. */
const OZNAMENI=h=>{
const{$,store,toast,today}=h,DRUHY=[['t','Běžící trénink','jak dlouho cvičíš, klepnutím se vrátíš'],['p','Konec pauzy','když jsi zrovna v jiné aplikaci'],['z','Upozornění ze zvonečku','kamarádi, výzvy a odznaky, dokud aplikace běží na pozadí'],['d','Trénink podle plánu','přibližně jednou denně, čas určuje telefon']];
const umi=()=>'Notification'in window&&'serviceWorker'in navigator&&'showNotification'in(window.ServiceWorkerRegistration?.prototype||{});
const smi=()=>umi()&&Notification.permission==='granted',volby=()=>store.get('ozn',null)||{},je=k=>smi()&&!!volby()[k];
const cas=t=>new Date(t).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'}),OBR={icon:'ikony/zavazi-192.png',badge:'ikony/zavazi-lista-96.png',lang:'cs'};
// Jedno po druhém, aby se oznámení po ukončení tréninku nevrátilo
let fronta=Promise.resolve();const dej=fn=>fronta=fronta.then(async()=>{const r=await navigator.serviceWorker.getRegistration();if(r?.active)await fn(r)}).catch(()=>{});
const ukaz=(n,o)=>dej(r=>r.showNotification(n,{...OBR,...o})),zavri=tag=>{if(umi())dej(async r=>{for(const x of await r.getNotifications({tag}))x.close()})};

/* ---------- běžící trénink ---------- */
/* Hodinky zavibrují při každém vyvěšení nebo přepsání oznámení, i když je tiché. Proto se vyvěsí jen na začátku, při pozastavení a po něm,
   text se během tréninku nemění (kolik je hotovo, říká až konec pauzy) a odsunuté se vrací až při odchodu z aplikace mimo pauzu. */
let posl='',cek;
function trenink(odchod){
  const m=je('t')&&h.mereni().lista();if(!m){if(posl!=='-'){posl='-';zavri('trenink')}return}
  const x=m.x,n=m.stoji?`${x.n}: pozastaveno`:`${x.n} běží od ${cas(m.od)}`;if(n===posl&&(!odchod||m.pauza>Date.now()))return;posl=n;
  dej(async r=>{if((await r.getNotifications({tag:'trenink'})).some(y=>y.title===n))return;
    await r.showNotification(n,{...OBR,body:'Klepnutím se vrátíš do tréninku',tag:'trenink',silent:true,requireInteraction:true,timestamp:m.stoji||Date.now()-m.ms,data:{k:'t',h:x.id?'trenink-'+x.id:'cviky'}})})}
/* ---------- konec pauzy, jen když aplikace není vidět ---------- */
let pt;function pauza(){clearTimeout(pt);const k=document.hidden&&je('p')&&h.mereni().lista(true)?.pauza;if(!k)return;
  pt=setTimeout(()=>{const x=h.mereni().lista(true);if(!document.hidden||x?.pauza!==k||Date.now()-k>12e4)return;
    const y=x.x;ukaz('Pauza skončila',{body:'Jdi na další sérii'+(y?.c?`, hotovo ${y.h} z ${y.c} cviků`:''),tag:'pauza',renotify:true,...(h.mereni().pipa()?{vibrate:[200,100,200]}:{silent:true}),data:{k:'t',h:x.x?.id?'trenink-'+x.x.id:'cviky'}})},Math.max(0,k-Date.now()))}
// Volá se po každé změně měření. Čeká chvilku, aby se víc změn najednou spojilo.
const zmena=()=>{if(!umi())return;clearTimeout(cek);cek=setTimeout(()=>{if(!h.hotova())return;trenink();pauza()},300)};

/* ---------- zvoneček ---------- */
// Nová upozornění (upozorneni.js add), když je aplikace na pozadí. Co udělal člověk sám, má r.
function zvonek(l){if(!document.hidden||!je('z'))return;l=l.filter(x=>!x.r&&x.i!=='xp');
  for(const x of l.slice(0,3))ukaz(x.n,{body:x.s||'',tag:'z'+x.t+x.n,timestamp:x.t,data:{k:'z',t:x.t,n:x.n}});
  if(l.length>3)ukaz('Další upozornění: '+(l.length-3),{tag:'zdalsi',data:{k:'z'}})}
// Na pozadí se ještě párkrát zeptá, co je nového. Pak telefon aplikaci stejně uspí.
let dt;const dotaz=n=>{clearTimeout(dt);if(document.hidden&&n&&je('z'))dt=setTimeout(()=>{if(document.hidden)Promise.resolve(h.sync()).finally(()=>dotaz(n-1))},12e4)};

/* ---------- plán ---------- */
// Plán na týden dopředu si sw.js přečte z telefonu, když ho Chrome jednou za čas probudí
async function plan(){
  if(!umi()||!('caches'in window))return;const on=je('d');
  try{const r=await navigator.serviceWorker.getRegistration();if(on){const c=await caches.open('oznameni');await c.put('./plan.json',new Response(JSON.stringify(h.plan())));await r?.periodicSync?.register('plan',{minInterval:12*36e5})}
    else if(await caches.has('oznameni')){await caches.delete('oznameni');await r?.periodicSync?.unregister('plan')}}catch{}}

document.addEventListener('visibilitychange',()=>{if(!umi()||!h.hotova())return;
  if(document.hidden){trenink(true);pauza();dotaz(5);plan()}else{clearTimeout(pt);clearTimeout(dt);zavri('pauza')}});
// Klepnutí na oznámení, když je aplikace otevřená. Zavřenou otevře sw.js rovnou na adrese.
navigator.serviceWorker?.addEventListener('message',e=>{const x=e.data?.ozn;if(x)otevri(x)});
function otevri(x){if(!h.hotova())return;if(x.k==='t'){if(h.mereni().bezi())h.mereni().otevri();else h.go('cviky')}else if(x.k==='z')h.upo().zOznameni(x.t,x.n);else h.go('treninky')}

/* ---------- povolení a nastavení ---------- */
async function povol(){
  if(!umi())return false;let p=Notification.permission;if(p!=='granted')try{p=await Notification.requestPermission()}catch{}
  if(p!=='granted')toast(p==='denied'?'Oznámení jsou v telefonu zakázaná':'Oznámení zůstala vypnutá');return p==='granted'}
const zapni=v=>{store.set('ozn',v);posl='';trenink();pauza();plan()};
// Poprvé po zahájení tréninku. Zeptá se jednou, potom už jen v Nastavení.
function zeptej(){
  if(!umi()||store.get('ozn-pt',0)||store.get('ozn',null)||Notification.permission==='denied')return;
  setTimeout(()=>{const g=$('#ozdlg');if(document.querySelector('dialog[open]')||document.hidden||!h.mereni().bezi())return;store.set('ozn-pt',1);
    g.innerHTML='<h2 id="oz-t" tabindex="-1" style="margin-top:0">Vidět trénink i v jiných aplikacích?</h2><p>Nahoře v liště telefonu bude tiché oznámení, že trénink běží. Klepnutím se do něj vrátíš a po ukončení zmizí.</p><p class="dim note">Ukáže se tam i konec pauzy, nová upozornění ze zvonečku a trénink podle plánu. Každé zvlášť vypneš v Nastavení, Zobrazení. Nikam se kvůli tomu nic neposílá.</p><div class="two"><button class="go" data-ozk="ano">Povolit</button><button data-ozk="ne">Teď ne</button></div>';
    g.onclick=async e=>{const k=e.target.closest('[data-ozk]')?.dataset.ozk;if(!k)return;g.close();if(k==='ano'&&await povol()){zapni({t:1,p:1,z:1,d:1});toast('Hotovo, trénink je v liště telefonu')}};g.showModal();$('#oz-t').focus({preventScroll:true})},900)}
const nast=sw=>!umi()?'':`<section class="fbox"><h2>V liště telefonu</h2>${DRUHY.map(([k,l,s])=>sw(k,l,s,'data-oz',je(k))).join('')}<p class="dim note">${Notification.permission==='denied'?'Oznámení máš v telefonu zakázaná. Podrž ikonku Zápisník na ploše, dej Informace o aplikaci, Oznámení a zapni je.':'Když je aplikace úplně zavřená, zprávy od kamarádů do lišty nepřijdou. Najdeš je pod zvonečkem.'}</p></section>`;
async function prepni(k,on){if(on&&!await povol())return h.redraw();zapni({...(smi()?volby():{}),[k]:on?1:0});h.redraw()}
return{zmena,zeptej,zvonek,nast,prepni,otevri,plan};
};
