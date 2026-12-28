/* Nabídka po podržení karty: nahoře zůstane popis z info.js, pod ním úpravy té karty, její barva a skrytí.
   Ukládá se do telo/rozhrani: kb_<karta> barva karty, ks_<karta> název skryté karty. Skrytí nic nemaže, karta se vrátí tlačítkem dole na záložce nebo v Nastavení > Zobrazení. */
const UPRAVY=h=>{
const{$,esc,toast,get,uloz,barvy}=h;
// Tyhle karty mají svoji nabídku (partie, stupně, cvik) nebo bez nich nejde nic vrátit (nastavení)
const JDE=id=>!!id&&!/^(ns|cv|rk|pr)\b/.test(id);
const klice=p=>h.klice().filter(k=>k.startsWith(p)),skryte=()=>klice('ks_').map(k=>({id:k.slice(3),n:get(k)}));
const zmen=(k,v,text)=>{const old=get(k)||null,dej=x=>{const y=scrollY;uloz(k,x);h.refresh();scrollTo(0,y)};dej(v);if(text)toast(text,()=>dej(old))};
const ukaz=id=>zmen('ks_'+id,null,'Zase vidět: '+get('ks_'+id));
// Po každém překreslení záložky: skrytí, barvy a dole tlačítko na vrácení
function po(){
  const K=[...document.querySelectorAll('#app [data-karta]')];let n=0;
  for(const x of K){const id=x.dataset.karta,s=JDE(id)&&!!get('ks_'+id),b=JDE(id)&&get('kb_'+id);if(s)n++;if(x.hidden!==s)x.hidden=s;
    const v=b?barvy.karta(b):null;if((x.dataset.kbv||'')===(v?v.k:''))continue;
    for(const p of[...x.style])if(p.startsWith('--'))x.style.removeProperty(p);
    if(v){x.dataset.kbv=v.k;for(const p in v.v)x.style.setProperty(p,v.v[p])}else delete x.dataset.kbv}
  const m=$('#app main'),t=n?`Skryté části (${n})`:'';let b=$('#app .kskr');
  if(b&&(!n||b.parentElement!==m)){b.remove();b=null}
  if(n&&m){if(!b){b=document.createElement('button');b.className='tsave kskr';b.dataset.kskr=''}if(b.textContent!==t)b.textContent=t;if(m.lastElementChild!==b)m.append(b)}}
const seznam=()=>{const v=new Set([...document.querySelectorAll('#app [data-karta]')].map(x=>x.dataset.karta)),l=skryte().filter(x=>v.has(x.id));
  if(l.length)h.okno('','Skryté části','Klepni a část se vrátí na svoje místo.',l.map(x=>({i:'vr',t:x.n,f:()=>ukaz(x.id)})))};
function barva(id,n){
  const g=$('#ydlg'),k='kb_'+id;
  const kresli=()=>{const x=get(k)||'',v=x&&barvy.karta(x);
    g.innerHTML=`<h2 id="y-t" style="margin-top:0">Barva: ${esc(n)}</h2><div class="kbu" ${v?`data-kbv style="${Object.entries(v.v).map(([a,b])=>a+':'+b).join(';')}"`:''}><div class="fbox"><h2>${esc(n)}</h2><p class="dim">Takhle bude karta vypadat.</p></div></div><div class="bvp" role="group" aria-label="Odstíny">${barvy.odstiny().map(y=>`<button data-bvc="${y}" style="background:${y}" aria-pressed="${y===x}" aria-label="Odstín ${y}"></button>`).join('')}</div>
      <label class="f bvi">Vlastní odstín<input type="color" id="bv-c" value="${x||'#6aaee8'}"></label><p class="dim note">Mění se jen tahle karta. Text zůstane čitelný.</p>
      <div class="row" style="margin-top:14px">${x?'<button class="x" data-bvn>Původní barva</button>':''}<button class="x go" data-dc>Hotovo</button></div>`;
    $('#bv-c').onchange=e=>{uloz(k,e.target.value);kresli()}};
  kresli();
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;if('dc'in s)return g.close();if('bvn'in s)uloz(k,null);else if(s.bvc)uloz(k,s.bvc);else return;
    kresli();(s.bvc?[...g.querySelectorAll('[data-bvc]')].find(y=>y.dataset.bvc===s.bvc):$('#ydlg [data-dc]'))?.focus({preventScroll:true})};
  g.addEventListener('close',()=>{const y=scrollY;h.refresh();scrollTo(0,y)},{once:true});g.showModal();g.scrollTop=0}
// Barva a skrytí, stejné pro všechny karty
const spolecne=(id,n)=>JDE(id)?[{i:'ba',t:'Změnit barvu karty',s:get('kb_'+id)?'Máš svoji, jde vrátit původní':'',f:()=>barva(id,n)},{i:'sk',t:'Skrýt kartu',s:'Nic se nesmaže, vrátíš ji dole na záložce',f:()=>zmen('ks_'+id,n,'Skryto: '+n)}]:[];
const typy=()=>({i:'ba',t:'Barvy tréninků',s:'Push, Pull, Legs, Rest a další',dal:1,f:()=>h.okno('','Barvy tréninků','Změní se v celé aplikaci.',[...barvy.typy().map(([k,n])=>({i:'ba',t:n,f:()=>barvy.okno(k)})),...h.druhy().zive().map(x=>({i:'ba',t:x.n,f:()=>h.druhy().okno(x.id)}))])});
const tyden=()=>({i:'ca',t:'Upravit plán týdne',s:'Který den co cvičíš',f:h.weekDlg});
// Úpravy, které má jen některá karta
const SVE={'log:mesic':()=>[tyden(),typy()],'log:plan':()=>[tyden(),typy()],'log:hotove':()=>[typy()],'su:dny':()=>[typy()],'su:deleni':()=>[typy()],'us:hero':()=>[{i:'up',t:'Upravit jméno a fotku',f:h.profil}]};
const sve=id=>SVE[id]?.()||h.telo().karta(id)||[];
// Barva a skrytí i pod nabídkou záznamu (váha, spánek, jídlo a pohyb na Dnes)
const kZaznamu=el=>{const id=el?.dataset?.karta;return id&&JDE(id)?spolecne(id,h.nazev(el)||'Karta'):[]};
function dnes(c){
  const r=h.rozdelany(),d=h.den(),n=r?null:h.nextUp(),s=(r||n)?.p,l=[];
  if(!r)l.push({i:'sw',t:n?'Vybrat jiný trénink':'Naplánovat trénink',s:h.dnesek()?'Změní se jen dnešek':'Změní se jen ten den',f:()=>h.planDlg(d)});
  if(s)l.push({i:'up',t:'Upravit šablonu',s:s.n,f:()=>h.uprav(s.id)});
  l.push(tyden(),{i:'ba',t:'Změnit barvu karty',f:()=>barvy.okno('dnes')},{i:'sk',t:'Skrýt kartu',s:'Vrátíš ji v Nastavení, Zobrazení',f:()=>h.vlajka('dnes',1,'Karta Dnes je skrytá')});
  h.okno('',c.nf[0],c.nf[1],l,c.nf[2])}
function zalozka(c){
  const x=h.nav(c.el.dataset.go);if(!x)return false;
  h.okno('',c.nf[0],[c.nf[1],'Když záložku podržíš a táhneš do strany, změníš pořadí.'].join('\n'),[{i:'ba',t:'Změnit barvu záložky',f:()=>barvy.okno(x.b)},...(x.f?[{i:'sk',t:'Skrýt záložku',s:'Zápisy zůstanou, vrátíš ji v Nastavení, Zobrazení',f:()=>h.vlajka(x.f,1,'Záložka skrytá: '+c.nf[0])}]:[])],c.nf[2]);return true}
// Vrací false, když část žádné úpravy nemá, pak se ukáže jen popis
function otevri(c){
  if(c.ud)return false;if(c.zal)return zalozka(c);
  if(c.el.matches('.dnes')){dnes(c);return true}
  if(c.el.matches('.week,.wnav')){h.okno('',c.nf[0],c.nf[1],[tyden(),typy()],c.nf[2]);return true}
  const id=c.el.dataset.karta;if(!JDE(id))return false;
  h.okno('',c.nf[0],[c.nf[1],(c.sb?'Klepnutím na nadpis část rozbalíš nebo sbalíš. ':'')+'Když ji podržíš a táhneš, přesuneš ji jinam.'].filter(Boolean).join('\n'),[...sve(id),...spolecne(id,c.nf[0]||'Karta')],c.nf[2]);return true}
const nast=()=>{const l=skryte();return l.length?`<section class="fbox"><h2>Skryté karty</h2><p class="dim note">Skryl jsi je podržením. Klepnutím se vrátí.</p>${l.map(x=>`<button class="tsave" data-kzob="${esc(x.id)}">Vrátit: ${esc(x.n)}</button>`).join('')}</section>`:''};
const click=b=>{const s=b.dataset;if('kskr'in s){seznam();return true}if(s.kzob){ukaz(s.kzob);return true}return false};
return{zmen,vrat:id=>{if(get('ks_'+id))uloz('ks_'+id,null)},po,otevri,kZaznamu,nast,click};
};
