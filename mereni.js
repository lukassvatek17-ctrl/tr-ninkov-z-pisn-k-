/* Čas při tréninku: délka tréninku (od začátku po Ukončit trénink) a odpočet pauzy po zapsané sérii.
   Běžící měření i pauza jsou v telefonu uložené jako časy, takže přežijí zavření aplikace. Hotová délka je v telo/casy podle dne: {m minuty, z začátek, k konec, r=1 zapsáno ručně}.
   Běžící měření: {d den, z začátek, a poslední zápis, p trénink, s kdy se pozastavilo, o kolik ms se stálo, b minuty z dřívějška, u=1 spustilo se samo}.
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
const min=d=>{const m=dt()?raw(d)?.m:null;return isN(m)&&m>0?m:null};
const bezi=()=>!!B&&dt();
/* ---------- délka tréninku ---------- */
// p: trénink, sam: spustilo se to samo první zapsanou sérií
function zacni(p='',sam=0){if(!dt()||B||h.den())return false;const t=Date.now(),v=raw(today());B={d:today(),z:t,a:t,p,...(sam?{u:1}:{}),...(isN(v?.m)?{b:v.m}:{})};pred=null;uloz();kresli();return true}
// Něco se zapsalo. Hotová délka se už nemění, dál se měří jen po Ještě cvičím.
function akt(){if(B){B.a=Date.now();uloz()}}
// Zapíše délku a vrátí minuty, 0 když není co uložit
function uloz_(k){const o=B,byl=raw(o.d)||null;B=null;uloz();O=null;store.set('odpocet',null);kresli();
  const n=Math.max(0,Math.round((Math.min(k,o.s||k)-o.z-(o.o||0))/MIN)),m=Math.min(MAX,(o.b||0)+n);if(!h.ma(o.d)||n<1||o.u&&n<MALO){pred={o,byl};return 0}
  put('telo-casy',o.d,{m,z:o.z,k});pred={o,byl};return m}
// Pozastavený čas se do délky nepočítá
const cas_=()=>(B.s||Date.now())-B.z-(B.o||0)+(B.b||0)*MIN;
function stuj(on=!B?.s){if(!B||!!B.s===on)return;const t=Date.now();if(on){B.s=t;O=null;store.set('odpocet',null)}else{B.o=(B.o||0)+t-B.s;delete B.s;B.a=t}uloz();kresli();h.redraw()}
function zpet(){if(!pred||B)return;const{o,byl}=pred;pred=null;put('telo-casy',o.d,byl);B={...o,a:Date.now()};uloz();kresli();h.redraw()}
// Tlačítko Ukončit: shrnutí, nebo hláška, proč se nic neuložilo. Bez zapsaného cviku se napřed zeptá.
function ukonci(){if(!B)return;if(!h.ma(B.d))return nic();const d=B.d,m=uloz_(Date.now());h.redraw();
  if(!m)toast('Bylo to jen chvilku, délka se neuložila',()=>okno(d),'Dopsat');h.konec(d)}
function nic(){const g=$('#mdlg');g.innerHTML='<h2 style="margin-top:0">Nemáš nic zapsané</h2><p>V tomhle tréninku zatím není uložený žádný cvik, takže není co uložit.</p><button class="go tsave" data-mx>Pokračovat v tréninku</button><button class="tsave" data-mzah>Zahodit trénink</button>';
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.close();if('mzah'in b.dataset&&B){uloz_(Date.now());h.redraw();toast('Trénink zahozený',zpet)}};g.showModal()}
// Po posledním cviku už není na co odpočítávat. Trénink běží dál, ukončí ho jen tlačítko.
const bezPauzy=()=>{O=null;store.set('odpocet',null);kresli()};
function hlidej(){if(!B||!h.hotova())return;if(!dt()){B=null;uloz();return kresli()}if(Date.now()-(B.s||B.a)<(B.s?STOJI:ZAPOMEN))return;
  const d=B.d,stal=B.s,m=uloz_(B.s||B.a);h.redraw();if(m)toast(`Trénink zůstal běžet. Uložilo se ${txt(m)}, do ${stal?'pozastavení':'posledního zápisu'}.`,()=>okno(d),'Opravit')}
// Ruční oprava
function okno(d,pak){
  const g=$('#mdlg'),v=raw(d)||null,m=v?.m||0;g.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Délka tréninku</h2><p class="dim">${esc(h.den_(d))}</p><div class="four"><label class="f">Hodiny<input id="m-h" inputmode="numeric" autocomplete="off" value="${m?Math.floor(m/60):''}"></label><label class="f">Minuty<input id="m-m" inputmode="numeric" autocomplete="off" value="${m?m%60:''}"></label></div><p id="m-e" class="er" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-mx>Zrušit</button></div>${v?'<button type="button" class="bare rmday" data-ms>Smazat délku</button>':''}</form>`;
  const dej=(x,t)=>{g.close();put('telo-casy',d,x);pred=null;h.redraw();pak?.();toast(t,()=>{put('telo-casy',d,v);h.redraw();if($('#udlg').open)pak?.()})};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('mx'in b.dataset)g.close();if('ms'in b.dataset)dej(null,'Délka smazaná')};
  g.firstChild.onsubmit=e=>{e.preventDefault();const c=id=>{const t=$(id).value.trim();return t?/^\d{1,3}$/.test(t)?+t:NaN:0},n=c('#m-h')*60+c('#m-m');if(!(n>=1&&n<=MAX))return $('#m-e').textContent='Napiš délku od 1 minuty do 10 hodin.';dej({...(v?.z?{z:v.z,k:v.k}:{}),m:n,r:1},'Délka uložená')};
  g.showModal()}
/* ---------- pauza ---------- */
function pauzaGo(){if(!pz())return;const l=pauza();O={k:Date.now()+l*1000,l};store.set('odpocet',O);try{zvuk??=new AudioContext();zvuk.resume()}catch{}kresli()}
// Zahájil se jiný trénink, než běží. Ten běžící se přepne, jen když v něm ještě nic není.
function prepni(p){if(!B||h.stav(B)?.h&&B.p!==p)return;B.p=p;uloz();stuj(false);kresli()}
const pauzaStop=()=>{O=null;store.set('odpocet',null);kresli()};
function pip(){if(!pipa())return;try{navigator.vibrate?.([200,100,200])}catch{}if(zvuk)try{for(const t of[0,.28]){const o=zvuk.createOscillator(),g=zvuk.createGain(),n=zvuk.currentTime+t;o.frequency.value=880;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.35,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.2);o.connect(g).connect(zvuk.destination);o.start(n);o.stop(n+.22)}}catch{}}
// Zapsaná série: první spustí měření, každá odpočet
function serie(p=''){if(h.den())return;if(!B&&!raw(today()))zacni(p,1);if(B&&p&&B.p!==p&&!h.stav(B)?.h){B.p=p;uloz()}stuj(false);akt();pauzaGo()}
/* ---------- pruh nahoře ---------- */
// Kruh má dílek za každý cvik, hotové svítí barvou tréninku. Tečka oběhne jednou za minutu.
function kruh(x){const c=Math.max(1,x.c),m=c>1?1.6:0,d=(on,i)=>`<circle class="${on?'on':''}" cx="26" cy="26" r="22" pathLength="${c*10}" stroke-dasharray="${10-m} ${c*10-10+m}" stroke-dashoffset="${-i*10-m/2}"/>`;
  return`<svg class="mkr" viewBox="0 0 52 52" aria-hidden="true"><g transform="rotate(-90 26 26)">${Array.from({length:c},(_,i)=>d(!x.c||i<x.h,i)).join('')}</g><g id="mer-s"><circle class="te" cx="26" cy="4" r="3.600"/></g><text x="26" y="31.500" text-anchor="middle">${x.c?`${x.h}/${x.c}`:x.h}</text></svg>`}
function kresli(){
  const e=$('#mer'),b=bezi(),o=O&&pz();e.hidden=!b&&!o;
  const x=b?h.stav(B):null,k=(b?'b'+(B.s?'s':'')+'|'+x.k+'|'+x.n+'|'+x.h+'|'+x.c:'')+(o?'o':'');if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=(b?`<div class="mt ${x.k} ${B.s?'stoji':''}"><button class="mtx" data-mk aria-label="Otevřít trénink ${esc(x.n)}, hotovo ${x.c?`${x.h} z ${x.c}`:x.h}">${kruh(x)}<span class="x"><small>${esc(x.n)}</small><span class="mtc"><b class="num" id="mer-t" role="timer"></b><small>${B.s?'Pozastaveno':x.c?`${x.h} z ${x.c} cviků`:h.cviku(x.h)}</small></span></span></button><button data-mstuj>${B.s?'Pokračovat':'Pozastavit'}</button></div>`:'')+(o?`<div class="mo"><i></i><span class="x"><small id="mer-l"></small><b class="num" id="mer-o" role="timer"></b></span><button data-mp aria-label="Přidat 30 sekund">+30 s</button><button data-mz></button></div>`:'')}
  tik()}
function tik(){
  if(B&&$('#mer-t')){const c=cas_();$('#mer-t').textContent=hms(c);$('#mer-s').style.transform=`rotate(${Math.floor(c/1000)*6}deg)`}
  if(!O)return;const l=Math.ceil((O.k-Date.now())/1000);if(l<-60||l>O.l+600||!pz())return pauzaStop();
  if(l<=0&&!O.p){O.p=1;store.set('odpocet',O);if(l>-5)pip()}
  const e=$('.mo');if(!e)return;e.classList.toggle('end',l<=0);$('#mer-l').textContent=l>0?'Pauza':'';$('#mer-o').textContent=l>0?mmss(l):'Jdi na další sérii';$('[data-mp]').hidden=l<=0;$('.mo [data-mz]').textContent=l>0?'Přeskočit':'Zavřít';e.firstChild.style.width=Math.max(0,Math.min(100,l/O.l*100))+'%'}
$('#mer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const s=b.dataset;if('mk'in s)otevri();else if('mstuj'in s)stuj();else if('mp'in s){O.k+=3e4;O.l=Math.max(O.l,Math.ceil((O.k-Date.now())/1000));store.set('odpocet',O);tik()}else if('mz'in s)pauzaStop()});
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
const radek=d=>{if(!dt())return'';const m=min(d);return`<div class="row mrd"><span class="x">Délka tréninku${m?` <b class="num">${txt(m)}</b>`:''}</span><button class="bare" data-mo>${m?'Opravit':'Dopsat délku'}</button></div>${pred?.o.d===d&&!B&&d===today()?'<button class="bare rmday" data-mpk>Ještě cvičím, pokračovat</button>':''}`};
// Průměr za vybrané dny
const prumer=l=>{const x=l.map(min).filter(isN);return x.length?{n:x.length,s:x.reduce((a,b)=>a+b,0),m:Math.round(x.reduce((a,b)=>a+b,0)/x.length)}:null};
return{prepni,zacni,akt,ukonci,bezPauzy,serie,kresli,hlidej,okno,zpet,bezi,den:()=>B?.d||'',min,txt,radek,nast,posun,pipa,prumer,zap:dt,stav:()=>bezi()?h.stav(B):null};
};
