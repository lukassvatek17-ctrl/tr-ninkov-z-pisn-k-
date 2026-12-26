/* Čas při tréninku: délka tréninku (od začátku po Ukončit trénink) a odpočet pauzy po zapsané sérii.
   Běžící měření i pauza jsou v telefonu uložené jako časy, takže přežijí zavření aplikace. Hotová délka je v telo/casy podle dne: {m minuty, z začátek, k konec, r=1 zapsáno ručně}.
   Vypínají se v Nastavení: x_dt délka, x_pz pauza. Délka pauzy je v telo/nastaveni pzs (sekundy), pzz 0 je bez pípnutí. */
const MERENI=h=>{
const{$,esc,f,isN,store,today,toast,put}=h;
// ZAPOMEN: po hodině a půl bez zápisu se trénink ukončí sám časem posledního zápisu. MALO: samo spuštěné měření pod 10 minut je spíš dodatečné opisování.
const MIN=6e4,ZAPOMEN=90*MIN,MALO=10,MAX=600;
let B=store.get('mereni',null),O=store.get('odpocet',null),pred=null,zvuk=null;
if(!(B&&isN(B.z)&&isN(B.a)&&/^\d{4}-\d\d-\d\d$/.test(B.d)))B=null;if(!(O&&isN(O.k)&&isN(O.l)))O=null;
const dt=()=>!h.hid('dt'),pz=()=>!h.hid('pz'),raw=d=>h.raw('casy')[d],pauza=()=>{const n=h.raw('nastaveni').pzs;return isN(n)&&n>=30&&n<=600?n:150},pipa=()=>h.raw('nastaveni').pzz!==0;
const uloz=()=>store.set('mereni',B),mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),hms=ms=>{const s=Math.max(0,Math.floor(ms/1000)),H=Math.floor(s/3600);return H?H+':'+mmss(s%3600).padStart(5,'0'):mmss(s)};
const txt=m=>m<60?f(m)+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
// Délka tréninku v minutách, null když není nebo je měření vypnuté
const min=d=>{const m=dt()?raw(d)?.m:null;return isN(m)&&m>0?m:null};
const bezi=()=>!!B&&dt();
/* ---------- délka tréninku ---------- */
// sam: spustilo se to samo první zapsanou sérií
function zacni(sam=0){if(!dt()||B||h.den())return false;const t=Date.now(),v=raw(today());B={d:today(),z:t,a:t,...(sam?{u:1}:{}),...(isN(v?.m)?{b:v.m}:{})};pred=null;uloz();kresli();return true}
// Něco se zapsalo. Když se cvičí ještě chvíli po ukončení, čas se protáhne.
function akt(){const t=Date.now();if(B){B.a=t;return uloz()}
  const d=today(),v=raw(d);if(dt()&&!h.den()&&v&&!v.r&&isN(v.k)&&t>v.k&&t-v.k<60*MIN){put('telo-casy',d,{...v,m:Math.min(MAX,v.m+Math.round((t-v.k)/MIN)),k:t})}}
// Zapíše délku a vrátí minuty, 0 když není co uložit
function uloz_(k){const o=B,byl=raw(o.d)||null;B=null;uloz();O=null;store.set('odpocet',null);kresli();
  const n=Math.max(0,Math.round((k-o.z)/MIN)),m=Math.min(MAX,(o.b||0)+n);if(!h.ma(o.d)||n<1||o.u&&n<MALO){pred={o,byl};return 0}
  put('telo-casy',o.d,{m,z:o.z,k});pred={o,byl};return m}
function zpet(){if(!pred||B)return;const{o,byl}=pred;pred=null;put('telo-casy',o.d,byl);B={...o,a:Date.now()};uloz();kresli();h.redraw()}
// Tlačítko Ukončit: shrnutí, nebo hláška, proč se nic neuložilo
function ukonci(){if(!B)return;const d=B.d,ma=h.ma(d),m=uloz_(Date.now());h.redraw();
  if(!ma)return toast('Nic nebylo zapsané, délka se neuložila',zpet,'Pokračovat');
  if(!m)toast('Bylo to jen chvilku, délka se neuložila',()=>okno(d),'Dopsat');h.konec(d)}
// Docvičený poslední cvik tréninku
const hotovo=d=>{if(B?.d===d)uloz_(Date.now());else{O=null;store.set('odpocet',null);kresli()}};
function hlidej(){if(!B||!h.hotova())return;if(!dt()){B=null;uloz();return kresli()}if(Date.now()-B.a<ZAPOMEN)return;
  const d=B.d,m=uloz_(B.a);h.redraw();if(m)toast(`Trénink zůstal běžet. Uložilo se ${txt(m)}, do posledního zápisu.`,()=>okno(d),'Opravit')}
// Ruční oprava
function okno(d,pak){
  const g=$('#mdlg'),v=raw(d)||null,m=v?.m||0;g.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Délka tréninku</h2><p class="dim">${esc(h.den_(d))}</p><div class="four"><label class="f">Hodiny<input id="m-h" inputmode="numeric" autocomplete="off" value="${m?Math.floor(m/60):''}"></label><label class="f">Minuty<input id="m-m" inputmode="numeric" autocomplete="off" value="${m?m%60:''}"></label></div><p id="m-e" class="er" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-mx>Zrušit</button></div>${v?'<button type="button" class="bare rmday" data-ms>Smazat délku</button>':''}</form>`;
  const dej=(x,t)=>{g.close();put('telo-casy',d,x);pred=null;h.redraw();pak?.();toast(t,()=>{put('telo-casy',d,v);h.redraw();if($('#udlg').open)pak?.()})};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('mx'in b.dataset)g.close();if('ms'in b.dataset)dej(null,'Délka smazaná')};
  g.firstChild.onsubmit=e=>{e.preventDefault();const c=id=>{const t=$(id).value.trim();return t?/^\d{1,3}$/.test(t)?+t:NaN:0},n=c('#m-h')*60+c('#m-m');if(!(n>=1&&n<=MAX))return $('#m-e').textContent='Napiš délku od 1 minuty do 10 hodin.';dej({...(v?.z?{z:v.z,k:v.k}:{}),m:n,r:1},'Délka uložená')};
  g.showModal()}
/* ---------- pauza ---------- */
function pauzaGo(){if(!pz())return;const l=pauza();O={k:Date.now()+l*1000,l};store.set('odpocet',O);try{zvuk??=new AudioContext();zvuk.resume()}catch{}kresli()}
const pauzaStop=()=>{O=null;store.set('odpocet',null);kresli()};
function pip(){if(!pipa())return;try{navigator.vibrate?.([200,100,200])}catch{}if(zvuk)try{for(const t of[0,.28]){const o=zvuk.createOscillator(),g=zvuk.createGain(),n=zvuk.currentTime+t;o.frequency.value=880;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.35,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.2);o.connect(g).connect(zvuk.destination);o.start(n);o.stop(n+.22)}}catch{}}
// Zapsaná série: první spustí měření, každá odpočet
function serie(){if(h.den())return;if(!B&&!raw(today()))zacni(1);akt();pauzaGo()}
/* ---------- pruh nahoře ---------- */
function kresli(){
  const e=$('#mer'),b=bezi(),o=O&&pz();e.hidden=!b&&!o;
  const k=(b?'b':'')+(o?'o':'');if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=(b?`<div class="mt"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5"/></svg><span class="x"><small>Trénink</small> <b class="num" id="mer-t" role="timer"></b></span><button data-mk>Ukončit trénink</button></div>`:'')+(o?`<div class="mo"><i></i><span class="x"><small id="mer-l"></small><b class="num" id="mer-o" role="timer"></b></span><button data-mp aria-label="Přidat 30 sekund">+30 s</button><button data-mz></button></div>`:'')}
  tik()}
function tik(){
  if(B&&$('#mer-t'))$('#mer-t').textContent=hms(Date.now()-B.z+(B.b||0)*MIN);
  if(!O)return;const l=Math.ceil((O.k-Date.now())/1000);if(l<-60||l>O.l+600||!pz())return pauzaStop();
  if(l<=0&&!O.p){O.p=1;store.set('odpocet',O);if(l>-5)pip()}
  const e=$('.mo');if(!e)return;e.classList.toggle('end',l<=0);$('#mer-l').textContent=l>0?'Pauza':'';$('#mer-o').textContent=l>0?mmss(l):'Jdi na další sérii';$('[data-mp]').hidden=l<=0;$('.mo [data-mz]').textContent=l>0?'Přeskočit':'Zavřít';e.firstChild.style.width=Math.max(0,Math.min(100,l/O.l*100))+'%'}
$('#mer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const s=b.dataset;if('mk'in s)ukonci();else if('mp'in s){O.k+=3e4;O.l=Math.max(O.l,Math.ceil((O.k-Date.now())/1000));store.set('odpocet',O);tik()}else if('mz'in s)pauzaStop()});
let po=0;const chod=()=>{if(document.hidden)return;tik();if(Date.now()-po>5e3){po=Date.now();hlidej()}};
setInterval(chod,500);document.addEventListener('visibilitychange',()=>{po=0;chod()});
/* ---------- nastavení ---------- */
const nast=()=>pz()?`<div class="mpz"><span class="x">Délka pauzy</span><button data-mn="-30" aria-label="Zkrátit pauzu">−</button><b class="num">${mmss(pauza())}</b><button data-mn="30" aria-label="Prodloužit pauzu">+</button></div>`:'';
const posun=n=>put('telo-nastaveni','pzs',Math.min(600,Math.max(30,pauza()+n)));
// Řádek do shrnutí tréninku
const radek=d=>{if(!dt())return'';const m=min(d);return`<div class="row mrd"><span class="x">Délka tréninku${m?` <b class="num">${txt(m)}</b>`:''}</span><button class="bare" data-mo>${m?'Opravit':'Dopsat délku'}</button></div>${pred?.o.d===d&&!B&&d===today()?'<button class="bare rmday" data-mpk>Ještě cvičím, pokračovat</button>':''}`};
// Průměr za vybrané dny
const prumer=l=>{const x=l.map(min).filter(isN);return x.length?{n:x.length,s:x.reduce((a,b)=>a+b,0),m:Math.round(x.reduce((a,b)=>a+b,0)/x.length)}:null};
return{zacni,akt,ukonci,hotovo,serie,kresli,hlidej,okno,zpet,bezi,den:()=>B?.d||'',min,txt,radek,nast,posun,pipa,prumer,zap:dt};
};
