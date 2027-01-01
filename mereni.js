/* Čas při tréninku: délka tréninku (od začátku po Ukončit trénink) a odpočet pauzy po zapsané sérii.
   Běžící měření i pauza jsou v telefonu uložené jako časy, takže přežijí zavření aplikace. Hotová délka je v telo/casy podle dne: {m minuty za celý den, z začátek, k konec, r=1 zapsáno ručně, t:{id tréninku nebo '-': {m,z,k,r}}}. Každý trénink má v t svoji délku. Starší den bez t má jen jednu a ta patří hlavnímu tréninku dne.
   Běžící měření: {d den, z začátek, a poslední zápis, p trénink, s kdy se pozastavilo, o kolik ms se stálo, b minuty téhož tréninku z dřívějška (po Ještě cvičím), v=2 b patří opravdu jemu, u=1 spustilo se samo (jen starší verze)}.
   Vypínají se v Nastavení: x_dt délka, x_pz pauza. Délka pauzy je v telo/nastaveni pzs (sekundy), pzz 0 je bez pípnutí. */
const MERENI=h=>{
const{$,esc,f,isN,store,today,toast,put}=h;
// ZAPOMEN: po hodině a půl bez zápisu se trénink ukončí sám časem posledního zápisu, pozastavený po třech hodinách časem pozastavení. MALO: samo spuštěné měření pod 10 minut je spíš dodatečné opisování.
const MIN=6e4,ZAPOMEN=90*MIN,STOJI=180*MIN,MALO=10,MAX=600;
let B=store.get('mereni',null),O=store.get('odpocet',null),pred=null,zvuk=null;
if(!(B&&isN(B.z)&&isN(B.a)&&/^\d{4}-\d\d-\d\d$/.test(B.d)))B=null;if(!(O&&isN(O.k)&&isN(O.l)))O=null;
const dt=()=>!h.hid('dt'),pz=()=>!h.hid('pz'),raw=d=>h.raw('casy')[d],pauza=()=>{const n=h.raw('nastaveni').pzs;return isN(n)&&n>=30&&n<=600?n:150},pipa=()=>h.raw('nastaveni').pzz!==0;
const uloz=()=>store.set('mereni',B),mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),hms=ms=>{const s=Math.max(0,Math.floor(ms/1000)),H=Math.floor(s/3600);return H?H+':'+mmss(s%3600).padStart(5,'0'):mmss(s)};
const txt=m=>m<60?f(m)+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
// Délka tréninku v minutách, null když není nebo je měření vypnuté
const K=p=>p||'-',kl=d=>Object.keys(raw(d)?.t||{});
// Délka jednoho tréninku toho dne, null když ji nemá
function cast(d,p){const v=raw(d);if(!v)return null;const t=v.t,k=K(p);if(t?.[k])return t[k];const L=h.dily(d);if(L[0]!==p)return null;return!t?v:L.length<2&&kl(d).length===1?Object.values(t)[0]:null}
// Bez p součet za celý den, s p jen ten trénink
function min(d,p){if(!dt())return null;const m=p!==undefined?cast(d,p)?.m:kl(d).length<2?raw(d)?.m:h.dily(d).reduce((s,q)=>s+(cast(d,q)?.m||0),0);return isN(m)&&m>0?m:null}
// Hodnota dne, ve které má trénink p délku x (null = žádnou). Ostatní tréninky zůstanou, délky smazaných tréninků vypadnou.
function slozit(d,p,x,bez=[]){const t={};for(const q of h.dily(d)){const c=cast(d,q);if(c&&!bez.includes(q))t[K(q)]={m:c.m,...(c.z?{z:c.z,k:c.k}:{}),...(c.r?{r:1}:{})}}
  if(p!==null){delete t[K(p)];if(x)t[K(p)]=x}
  const l=Object.values(t),z=l.filter(y=>y.z);return l.length?{m:l.reduce((s,y)=>s+y.m,0),...(z.length?{z:Math.min(...z.map(y=>y.z)),k:Math.max(...z.map(y=>y.k))}:{}),...(l.every(y=>y.r)?{r:1}:{}),t}:null}
// Délka ze starší verze se připíše svému tréninku dřív, než začne další
const pripis=d=>{if(raw(d)&&!raw(d).t){const v=slozit(d,null);if(v)put('telo-casy',d,v)}};
const bezi=()=>!!B&&dt();
/* ---------- délka tréninku ---------- */
// p: trénink, sam: spustilo se to samo první zapsanou sérií
function zacni(p='',sam=0){if(!dt()||B||h.den())return false;const t=Date.now(),d=today();pripis(d);const b=cast(d,p)?.m;B={d,z:t,a:t,p,...(sam?{u:1}:{}),...(isN(b)?{b,v:2}:{})};pred=null;uloz();kresli();h.zmena?.();h.zacal?.();return true}
// Něco se zapsalo. Hotová délka se už nemění, dál se měří jen po Ještě cvičím.
// Kdo začal před půlnocí a první cvik zapsal až po ní, má trénink v novém dni.
function akt(){if(B){B.a=Date.now();if(B.d!==today()&&!h.ma(B))B.d=today();uloz()}}
// Zapíše délku a vrátí minuty, 0 když není co uložit
function uloz_(k){const o=B,byl=raw(o.d)||null,p=h.stav(o).id,ma=h.ma(o),z=o.b&&cast(o.d,p)?.z||o.z;B=null;uloz();h.zmena?.();O=null;store.set('odpocet',null);kresli();
  const n=Math.max(0,Math.round((Math.min(k,o.s||k)-o.z-(o.o||0))/MIN)),m=Math.min(MAX,(o.b||0)+n);pred={o,byl,p,k:o.s||k};if(!ma||n<1||o.u&&n<MALO)return 0;
  put('telo-casy',o.d,slozit(o.d,p,{m,z,k}));return m}
// Pozastavený čas se do délky nepočítá
const cas_=()=>(B.s||Date.now())-B.z-(B.o||0)+(B.b||0)*MIN;
function stuj(on=!B?.s){if(!B||!!B.s===on)return;const t=Date.now();if(on){B.s=t;O=null;store.set('odpocet',null)}else{B.o=(B.o||0)+t-B.s;delete B.s;B.a=t}uloz();kresli();h.redraw()}
// Ještě cvičím: měří se dál tentýž trénink. Čas od jeho ukončení se nepočítá.
const zpetJde=(d,p)=>!B&&d===today()&&(pred?.o.d===d&&pred.p===p||!!min(d,p));
function zpet(p=pred?.p){if(B)return;if(!pred||pred.p!==p)return void(zacni(p)&&h.redraw());const{o,byl,k}=pred,t=Date.now();pred=null;put('telo-casy',o.d,byl);B={...o,a:t,o:(o.o||0)+Math.max(0,t-k)};delete B.s;uloz();kresli();h.zmena?.();h.redraw()}
// Tlačítko Ukončit: shrnutí, nebo hláška, proč se nic neuložilo. Bez zapsaného cviku se napřed zeptá.
function ukonci(){if(!B)return;if(!h.ma(B))return nic();const d=B.d,b=B.b,p=h.stav(B).id,m=uloz_(Date.now());h.redraw();
  if(!m&&!b)toast('Bylo to jen chvilku, délka se neuložila',()=>okno(d,p),'Dopsat');h.konec(d,p)}
function nic(){const g=$('#mdlg');g.innerHTML='<h2 style="margin-top:0">Nemáš nic zapsané</h2><p>V tomhle tréninku zatím není uložený žádný cvik, takže není co uložit.</p><button class="go tsave" data-mx>Pokračovat v tréninku</button><button class="tsave" data-mzah>Zahodit trénink</button>';
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.close();if('mzah'in b.dataset&&B){uloz_(Date.now());h.redraw();toast('Trénink zahozený',()=>zpet())}};g.showModal()}
// Po posledním cviku už není na co odpočítávat. Trénink běží dál, ukončí ho jen tlačítko.
const bezPauzy=()=>{O=null;store.set('odpocet',null);kresli()};
function hlidej(){if(!B||!h.hotova())return;if(!dt()){B=null;uloz();return kresli()}
  // Starší verze přičítala novému tréninku minuty toho předchozího. Takové minuty patří jemu, ne tomu, co právě běží.
  if(B.b&&B.v!==2){const j=h.jiny(B.d,h.stav(B).id);if(j!==null){delete B.b;const v=raw(B.d);if(v&&!v.t)put('telo-casy',B.d,{...v,t:{[K(j)]:{...v}}});kresli()}B.v=2;uloz()}
  if(Date.now()-(B.s||B.a)<(B.s?STOJI:ZAPOMEN))return;
  const d=B.d,p=h.stav(B).id,stal=B.s,m=uloz_(B.s||B.a);h.redraw();if(m)toast(`Trénink zůstal běžet. Uložilo se ${txt(m)}, do ${stal?'pozastavení':'posledního zápisu'}.`,()=>okno(d,p),'Opravit')}
// Ruční oprava
function okno(d,p=h.dily(d)[0]||'',pak){
  const g=$('#mdlg'),byl=raw(d)||null,v=cast(d,p),m=v?.m||0,jm=h.dily(d).length>1?h.nazev(d,p):'';g.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Délka tréninku</h2><p class="dim">${esc(h.den_(d))}${jm?', '+esc(jm):''}</p><div class="four"><label class="f">Hodiny<input id="m-h" inputmode="numeric" autocomplete="off" value="${m?Math.floor(m/60):''}"></label><label class="f">Minuty<input id="m-m" inputmode="numeric" autocomplete="off" value="${m?m%60:''}"></label></div><p id="m-e" class="er" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-mx>Zrušit</button></div>${v?'<button type="button" class="bare rmday" data-ms>Smazat délku</button>':''}</form>`;
  const dej=(x,t)=>{g.close();put('telo-casy',d,slozit(d,p,x));pred=null;h.redraw();pak?.();toast(t,()=>{put('telo-casy',d,byl);h.redraw();if($('#udlg').open)pak?.()})};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('mx'in b.dataset)g.close();if('ms'in b.dataset)dej(null,'Délka smazaná')};
  g.firstChild.onsubmit=e=>{e.preventDefault();const c=id=>{const t=$(id).value.trim();return t?/^\d{1,3}$/.test(t)?+t:NaN:0},n=c('#m-h')*60+c('#m-m');if(!(n>=1&&n<=MAX))return $('#m-e').textContent='Napiš délku od 1 minuty do 10 hodin.';dej({...(v?.z?{z:v.z,k:v.k}:{}),m:n,r:1},'Délka uložená')};
  g.showModal()}
/* ---------- pauza ---------- */
// l: vteřiny podle šablony, bez nich platí společná pauza. O: {k konec, l délka, z začátek, x cvik, t trénink, p 1 = už pípla}
function pauzaGo(l=pauza(),x='',t='',z=Date.now()){if(!pz())return;O={k:z+l*1000,l,z,x,t};store.set('odpocet',O);zvukOn();kresli()}
// Zahájil se jiný trénink, než běží. Ten běžící se přepne, jen když v něm ještě nic není, a měří se znovu od nuly.
function prepni(p){if(!B||h.stav(B)?.h&&B.p!==p)return;if(B.p!==p){B=null;zacni(p)}stuj(false);kresli()}
const pauzaStop=()=>{O=null;store.set('odpocet',null);kresli()};
function pip(){if(!pipa())return;try{navigator.vibrate?.([200,100,200])}catch{}ton(0,2);uspi(2)}
// Pípnutí za s vteřin. Jde zvukem médií, takže zazní i při vypnutém zvonění a nezastaví hudbu.
function ton(s,n){if(zvuk)try{for(let i=0;i<n;i++){const o=zvuk.createOscillator(),g=zvuk.createGain(),t=zvuk.currentTime+s+i*.28;o.frequency.value=880;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(zvuk.destination);o.start(t);o.stop(t+.22);tony.push(o)}}catch{}}
/* Pípnutí v jiné aplikaci nebo při zhasnutém displeji: při odchodu se naplánuje přímo do zvukového výstupu, takže nečeká na časovač stránky.
   Do té doby hraje neslyšitelně tichý hluboký tón, aby telefon aplikaci neuspal. Po návratu se všechno zruší a pípá zase tik(). */
let tony=[],nap=0,usp;
const ticho=()=>{for(const o of tony)try{o.stop();o.disconnect()}catch{}tony=[]};
// Nepoužívaný zvukový výstup zbytečně bere baterii
const uspi=s=>{clearTimeout(usp);usp=setTimeout(()=>{if(!O||O.p)zvuk?.suspend().catch(()=>{})},s*1000)};
function vPozadi(){
  if(!document.hidden){if(nap&&O&&O.k===nap&&nap<=Date.now()){O.p=1;store.set('odpocet',O)}if(nap)ticho();nap=0;return}
  ticho();nap=0;if(!O||O.p||!pz()||!pipa()||zvuk?.state!=='running')return;const s=(O.k-Date.now())/1000;if(s<=0)return;
  nap=O.k;try{const o=zvuk.createOscillator(),g=zvuk.createGain();o.frequency.value=30;g.gain.value=.002;o.connect(g).connect(zvuk.destination);o.start();o.stop(zvuk.currentTime+s+2);tony.push(o)}catch{}
  ton(s,3)}
document.addEventListener('visibilitychange',vPozadi);
// Po znovunačtení aplikace pustí zvuk až první dotyk
document.addEventListener('pointerup',()=>{if(O&&!O.p&&pipa()&&zvuk?.state!=='running')zvukOn()});
function zvukOn(){clearTimeout(usp);try{zvuk??=new AudioContext();zvuk.resume().catch(()=>{})}catch{}}
// Zapsaná série spustí jen odpočet. Trénink zahájí výhradně tlačítko.
// x: cvik, kterého se série týká. Pauzu může mít svoji. dal: jestli u cviku ještě nějaká série zbývá, po poslední pauza není.
let konS=null;
function serie(p='',x='',dal=true){if(h.den())return;const t=p||B&&h.stav(B)?.id||'',l=h.pauzaU(t,x);if(B&&p&&B.p!==p&&!h.stav(B)?.h){B.p=p;delete B.b;uloz()}stuj(false);akt();konS=dal?null:{x,t,z:Date.now()};if(dal)pauzaGo(l,x,t);else bezPauzy()}
// Po poslední sérii si člověk přidal další: pauza doběhne od té poslední
function serieNavic(x){if(!konS||konS.x!==x)return;const{t,z}=konS,l=h.pauzaU(t,x)||pauza();konS=null;if(Date.now()<z+l*1000){pauzaGo(l,x,t,z)}}
// Uložený cvik je hotový, mezi cviky pauza neběží. Bez x (hotový celý trénink) skončí každá.
function poCviku(x){konS=null;if(O&&(!x||!O.x||O.x===x))bezPauzy()}
// Změněná délka platí i pro pauzu, která zrovna běží. l jsou vteřiny od poslední série.
function zmenPauzu(x,l){if(!O||O.p||!O.z||x&&O.x!==x)return;O.k=Math.max(Date.now(),O.z+l*1000);O.l=l;store.set('odpocet',O);kresli()}
/* ---------- pruh nahoře ---------- */
// Kruh má dílek za každý cvik, hotové svítí barvou tréninku. Tečka oběhne jednou za minutu.
function kruh(x){const c=Math.max(1,x.c),m=c>1?1.6:0,d=(on,i)=>`<circle class="${on?'on':''}" cx="26" cy="26" r="22" pathLength="${c*10}" stroke-dasharray="${10-m} ${c*10-10+m}" stroke-dashoffset="${-i*10-m/2}"/>`;
  return`<svg class="mkr" viewBox="0 0 52 52" aria-hidden="true"><g transform="rotate(-90 26 26)">${Array.from({length:c},(_,i)=>d(!x.c||i<x.h,i)).join('')}</g><g id="mer-s"><circle class="te" cx="26" cy="4" r="3.600"/></g><text x="26" y="31.500" text-anchor="middle">${x.c?`${x.h}/${x.c}`:x.h}</text></svg>`}
function kresli(){
  const e=$('#mer'),b=bezi(),o=O&&pz();e.hidden=!b&&!o;
  const x=b?h.stav(B):null,k=(b?'b'+(B.s?'s':'')+'|'+x.k+'|'+x.n+'|'+x.h+'|'+x.c:'')+(o?'o':'');if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=(b?`<div class="mt ${x.k} ${B.s?'stoji':''}"><button class="mtx" data-mk aria-label="Otevřít trénink ${esc(x.n)}, hotovo ${x.c?`${x.h} z ${x.c}`:x.h}">${kruh(x)}<span class="x"><small>${esc(x.n)}</small><span class="mtc"><b class="num" id="mer-t" role="timer"></b><small>${B.s?'Pozastaveno':x.c?`${x.h} z ${x.c} cviků`:h.cviku(x.h)}</small></span></span></button><button data-mstuj>${B.s?'Pokračovat':'Pozastavit'}</button></div>`:'')+(o?`<div class="mo"><i></i><button class="mox" data-mzp aria-label="Změnit délku pauzy"><small id="mer-l"></small><b class="num" id="mer-o" role="timer"></b></button><button data-mp="-30" aria-label="Ubrat 30 sekund">−30</button><button data-mp="30" aria-label="Přidat 30 sekund">+30</button><button data-mz></button></div>`:'')}
  tik();h.lista?.()}
function tik(){
  if(B&&$('#mer-t')){const c=cas_();$('#mer-t').textContent=hms(c);$('#mer-s').style.transform=`rotate(${Math.floor(c/1000)*6}deg)`}
  if(!O)return;const l=Math.ceil((O.k-Date.now())/1000);if(l<-60||l>O.l+600||!pz())return pauzaStop();
  if(l<=0&&!O.p){O.p=1;store.set('odpocet',O);if(l>-5)pip()}
  const e=$('.mo');if(!e)return;e.classList.toggle('end',l<=0);$('#mer-l').textContent=l>0?'Pauza':'';$('#mer-o').textContent=l>0?mmss(l):'Jdi na další sérii';document.querySelectorAll('.mo [data-mp]').forEach(x=>{x.hidden=l<=0});$('.mox').disabled=l<=0;$('.mo [data-mz]').textContent=l>0?'Přeskočit':'Zavřít';e.firstChild.style.width=Math.max(0,Math.min(100,l/O.l*100))+'%'}
// Co ukázat v liště telefonu (oznameni.js). S vse i samotná pauza bez měřeného tréninku.
const lista=vse=>{const b=bezi(),p=O&&pz()&&O.k>Date.now()-12e4?O.k:0;return b||vse&&p?{x:b?h.stav(B):null,od:b?B.z:0,ms:b?cas_():0,stoji:b&&B.s||0,pauza:p}:null};
$('#mer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const s=b.dataset;if('mk'in s)otevri();else if('mstuj'in s)stuj();else if('mzp'in s)h.pauzaDnes(O?.t||'',O?.x||'');else if('mp'in s){if(!O)return;O.k=Math.max(Date.now(),O.k+s.mp*1000);O.l=Math.max(O.l,Math.ceil((O.k-Date.now())/1000));store.set('odpocet',O);tik()}else if('mz'in s)pauzaStop()});
// Klepnutí na pruh: trénink, nebo přehled dneška, když se cvičí bez uloženého tréninku
function otevri(){const x=h.stav(B);if(x.id)return h.go('trenink-'+x.id);
  const g=$('#mdlg'),l=h.dnes(B.d);g.innerHTML=`<h2 style="margin-top:0">Trénink běží</h2>${l.length?`<ul class="shl">${l.join('')}</ul>`:'<p class="dim">Zatím nemáš nic zapsané.</p>'}<button class="tsave" data-mx>Cvičit dál</button><button class="go tsave" data-mkon>Ukončit trénink</button>`;
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.close();if('mkon'in b.dataset)ukonci()};g.showModal()}
let po=0;const chod=()=>{if(document.hidden)return;tik();if(Date.now()-po>5e3){po=Date.now();hlidej()}};
setInterval(chod,500);document.addEventListener('visibilitychange',()=>{po=0;chod()});
/* ---------- nastavení ---------- */
const nast=()=>pz()?`<div class="mpz"><span class="x">Délka pauzy</span><button data-mn="-30" aria-label="Zkrátit pauzu">−</button><b class="num">${mmss(pauza())}</b><button data-mn="30" aria-label="Prodloužit pauzu">+</button></div>`:'';
const posun=n=>put('telo-nastaveni','pzs',Math.min(600,Math.max(30,pauza()+n)));
// Řádek do shrnutí tréninku
const radek=(d,p)=>{if(!dt())return'';const m=min(d,p);return`<div class="row mrd"><span class="x">Délka tréninku${m?` <b class="num">${txt(m)}</b>`:''}</span><button class="bare" data-mo>${m?'Opravit':'Dopsat délku'}</button></div>${zpetJde(d,p)?'<button class="bare rmday" data-mpk>Ještě cvičím, pokračovat</button>':''}`};
// Průměr na trénink za vybrané dny
const prumer=l=>{const x=l.flatMap(d=>kl(d).length<2?[min(d)]:h.dily(d).map(p=>min(d,p))).filter(isN);return x.length?{n:x.length,s:x.reduce((a,b)=>a+b,0),m:Math.round(x.reduce((a,b)=>a+b,0)/x.length)}:null};
/* ---------- pauza u cviku ---------- */
/* o: {t čeho se týká, v vlastní pauza ve vteřinách nebo nic, z pauza, která platí bez vlastní (jinak společná), zt její název, sab název šablony, do které jde změnu taky uložit, den 1 = platí jen pro dnešek, jen 1 = mění se rovnou společná}
   ulozP(n, i do šablony): n vteřin, undefined zpátky na výchozí */
function pauzaDlg(o,ulozP){
  const g=$('#mdlg'),z=o.z||pauza(),MI=o.jen?30:15;let n=o.v||z,spol=!o.v;
  const kr=()=>{$('#ps-n').textContent=mmss(n);g.querySelectorAll('[data-pn]').forEach(b=>b.setAttribute('aria-pressed',!spol&&+b.dataset.pn===n));$('#ps-s')?.setAttribute('aria-pressed',spol);$('#ps-m').disabled=n<=MI;$('#ps-v').disabled=n>=600;const c=$('#ps-c');if(c)c.disabled=spol};
  g.innerHTML=`<h2 style="margin-top:0">${o.jen?'Společná pauza':'Pauza mezi sériemi'}</h2><p class="dim">${esc(o.t)}</p><div class="mpz pzc"><button id="ps-m" data-pk="-15" aria-label="Zkrátit pauzu">−</button><b class="num" id="ps-n" role="status"></b><button id="ps-v" data-pk="15" aria-label="Prodloužit pauzu">+</button></div><div class="chips pzr" role="group" aria-label="Délka pauzy">${[45,60,90,120,180,300].map(s=>`<button data-pn="${s}">${mmss(s)}</button>`).join('')}</div>${o.jen?'':`<button class="tsave pzs" id="ps-s">${o.zt||'Společná pauza'} ${mmss(z)}</button>`}${o.sab?`<label class="check"><input type="checkbox" id="ps-c">Uložit i do šablony ${esc(o.sab)}</label><p class="dim note">Bez zaškrtnutí platí změna jen pro dnešek.</p>`:o.jen?'':o.den?'<p class="dim note">Platí jen pro dnešek.</p>':'<p class="dim note">Společnou pauzu měníš v Nastavení, Zobrazení, Při tréninku. Platí u všech cviků, které nemají svoji.</p>'}<div class="row" style="margin-top:16px"><button class="go x" data-pu>Uložit</button><button data-mx>Zrušit</button></div>`;
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;if(s.pk){n=Math.min(600,Math.max(MI,n+ +s.pk));spol=false}else if(s.pn){n=+s.pn;spol=false}else if(b.id==='ps-s'){n=z;spol=true}else{const c=!!$('#ps-c')?.checked;g.close();if('pu'in s)ulozP(spol&&!o.jen?undefined:n,c);return}kr()};
  kr();g.showModal()}
return{poCviku,serieNavic,zmenPauzu,pauzaS:s=>s||pauza(),pauzaDlg,pauzaTxt:s=>mmss(s||pauza()),pz,lista,otevri,zacatek:()=>bezi()?B.z:0,prepni,zacni,akt,ukonci,bezPauzy,serie,kresli,hlidej,okno,zpet,bezi,den:()=>B?.d||'',min,bez:(d,l)=>slozit(d,null,null,l),txt,radek,nast,posun,pipa,prumer,zap:dt,stav:()=>bezi()?h.stav(B):null};
};
