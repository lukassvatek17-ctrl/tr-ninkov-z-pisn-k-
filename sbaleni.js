/* Sbalování částí na všech záložkách. Část má klíč, šipku (data-zab) a řádek s nadpisem, na který jde klepnout celý.
   Po otevření aplikace je všechno sbalené, nový uživatel to má rozbalené (uvod.js uloží r). V Nastavení > Zobrazení jde vybrat i všechno rozbalené (r) nebo tak, jak to člověk nechal (n).
   Kde se část sama vykresluje sbalená, ptá se přes je(k). Karta s data-ven je rozbalená pořád. Ostatním kartám doplní šipku uprav(karta) a obsah jen schová, takže se nic nepřekresluje. */
const SBALENI=h=>{
const{store,esc}=h,KLIDOVA=30*6e4;
// z: jsou části normálně sbalené, x: klíče, které jsou opačně
const nove=()=>({z:h.volba()==='r'?0:1,x:[]});
let S=nove();if(h.volba()==='n'){const s=store.get('sbaleno',null);if(Array.isArray(s?.x))S={z:s.z?1:0,x:s.x.filter(k=>typeof k==='string')}}
const uloz=()=>store.set('sbaleno',S);
const je=k=>S.x.includes(k)!==!!S.z;
function zmen(k,on=!je(k)){if(je(k)===on)return;S.x=S.x.includes(k)?S.x.filter(x=>x!==k):[...S.x,k].slice(-300);uloz();store.set('sbal-umi',1);document.querySelector('#app .sbn')?.remove()}
// Změna volby v Nastavení platí hned; „jak jsem to nechal“ začne tím, co je teď vidět
function volba(){if(h.volba()!=='n')S=nove();uloz()}
const sip=z=>`<path d="${z?'M5 9l7 7 7-7':'M5 15l7-7 7 7'}"/>`;
const souhrn=s=>s===''||s===undefined?'':`<span class="sou num">${esc(s)}</span>`;
const sr=(k,l,s)=>`${je(k)?souhrn(s):''}<button class="bare sr" data-zab="${esc(k)}" aria-expanded="${!je(k)}" aria-label="${je(k)?'Rozbalit':'Sbalit'}: ${esc(l)}"><svg viewBox="0 0 24 24" aria-hidden="true">${sip(je(k))}</svg></button>`;
/* ---------- karty bez vlastní šipky ---------- */
const posun=new WeakMap(),POSUV='.wbars,.tw,.chips';
function nadpis(c){
  const n=c.querySelector('h2');if(!n||n.closest('button,details')||n.closest('[data-karta]')!==c)return null;
  const r=n.parentElement;return r.classList.contains('x')||r.classList.contains('nes')?null:{n,r:r!==c&&r.classList.contains('row')?r:null}}
function nastav(c,z){
  const b=c.querySelector('.sr');
  if(z)for(const x of c.querySelectorAll(POSUV))if(x.scrollLeft)posun.set(x,x.scrollLeft);
  c.classList.toggle('sbal',z);b.setAttribute('aria-expanded',!z);b.setAttribute('aria-label',(z?'Rozbalit':'Sbalit')+': '+b.dataset.n);b.firstChild.innerHTML=sip(z);
  if(!z)for(const x of c.querySelectorAll(POSUV))if(posun.has(x))x.scrollLeft=posun.get(x)}
function uprav(c){
  if(c.querySelector('.sr,[data-ven]'))return;const q=nadpis(c);if(!q)return;let r=q.r;const n=q.n,text=n.textContent.trim(),k='k:'+c.dataset.karta;
  if(!r){r=document.createElement('div');r.className='row';n.replaceWith(r);r.append(n);n.classList.add('x')}
  r.classList.add('sbh');for(let x=r.parentElement;x!==c;x=x.parentElement)x.classList.add('sbo');
  // V záhlaví už bývá číslo, jinak se sbalené části doplní souhrn z data-sou
  if(c.dataset.sou&&!r.querySelector('.num'))r.insertAdjacentHTML('beforeend',souhrn(c.dataset.sou));
  r.insertAdjacentHTML('beforeend','<button class="bare sr"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>');const b=r.lastChild;b.dataset.zab=k;b.dataset.n=text;nastav(c,je(k))}
// Kdo to ještě nezkusil, má nad první sbalenou částí napsané, co s ní
function rada(){
  const m=document.querySelector('#app main'),z=[...m?.querySelectorAll('.sbal,.sr[aria-expanded=false]')||[]].find(x=>!x.closest('.dnes'));if(!z||m.querySelector('.sbn')||store.get('sbal-umi',0))return;
  const c=z.closest('[data-karta]')||z.closest('.row')||z,p=document.createElement('p');p.className='sbn';p.innerHTML='<span aria-hidden="true">👆</span> Klepni na nadpis a část se rozbalí.';c.parentElement.insertBefore(p,c)}
const vse=()=>{for(const c of document.querySelectorAll('#app [data-karta]'))uprav(c);rada()};
// Vrátí true, když šlo o kartu, kterou stačí schovat bez překreslení
function klepni(b){const k=b.dataset.zab,c=k.startsWith('k:')&&b.closest('[data-karta]');zmen(k);if(!c)return false;nastav(c,je(k));return true}
// Po delší době na pozadí je to jako nové otevření
let pryc=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){pryc=Date.now();return}if(pryc&&Date.now()-pryc>KLIDOVA&&h.volba()!=='n'&&S.x.length&&h.klid()){S=nove();uloz();h.znovu()}pryc=0});
return{je,zmen,sr,vse,klepni,volba};
};
