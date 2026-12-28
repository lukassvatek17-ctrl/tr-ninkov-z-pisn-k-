/* Noví lidé pro tvůrce: když aplikaci někdo otevře úplně poprvé, odejde jednou zpráva, která má v sobě jen čas podle služby. Nic o člověku, telefonu ani o zápisech.
   Předem je to napsané na úvodní obrazovce a v prvním kroku úvodu, odešle se až potom, co ten text byl vidět. Kdo už aplikaci měl, od toho nejde nic.
   Ve službě jsou v novi/n_{0 až 999} {c čas}, bez přihlášení. Číst a mazat je smí jen tvůrce, hlídá to firestore.rules. Míst je tisíc, takže víc jich nikdo nenahromadí.
   Tvůrci se počty po dnech sečtou do telo/novi a ze služby se hned smažou. Stejný člověk v jiném prohlížeči nebo telefonu je znovu nový, poznat se to nedá.
   localStorage novy: 1 nový, 2 text už viděl a zpráva čeká na odeslání, 0 hotovo. */
const NOVI_PRVNI=(()=>{try{return!Object.keys(localStorage).some(k=>k.startsWith('zapisnik-'))}catch{return false}})();
const NOVI=h=>{
const{$,esc,store,today,asDate,key,shift,pl}=h,{DB,DOCS,call}=SLUZBA,D=/^\d{4}-\d\d-\d\d$/;
if(store.get('novy',null)===null)store.set('novy',NOVI_PRVNI&&SLUZBA.on()?1:0);
const stav=()=>store.get('novy',0);

/* ---------- první otevření ---------- */
let beh=false;
async function posli(){
  // Automatické prohlížeče se nepočítají
  if(beh||stav()!==2||navigator.webdriver)return;beh=true;
  try{for(let i=0;i<4;i++)try{
      await call(DB+DOCS+':commit',{writes:[{update:{name:`${DOCS}/novi/n_${crypto.getRandomValues(new Uint32Array(1))[0]%1000}`,fields:{}},updateTransforms:[{fieldPath:'c',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]});
      return store.set('novy',0)}
    // Obsazené místo: zkusí se jiné. Bez internetu nebo práva se to zkusí při dalším otevření.
    catch(e){if(e.k!=='zmena'&&e.k!=='nesmi')return}
  }finally{beh=false}}
let cas;
function hlidej(){clearTimeout(cas);cas=setTimeout(()=>{if(!document.querySelector('.nvp')||stav()!==1)return;if(document.hidden)return hlidej();store.set('novy',2);posli()},4000)}
// Text na úvodní obrazovku a do úvodu, jen pro nové
function text(){
  if(stav()===1&&!h.prazdno())store.set('novy',0);if(!stav())return'';hlidej();
  return'<p class="dim note nvp">Tvůrce aplikace se přes službu Firebase od Googlu dozví jen to, že ji otevřel někdo nový. Nic o tobě ani o tvých zápisech.</p>'}
if(stav()===2)setTimeout(posli,5000);

/* ---------- jen pro tvůrce ---------- */
const raw=()=>h.raw('novi'),dny=()=>Object.entries(raw()).filter(([d,n])=>D.test(d)&&n>0).sort((a,b)=>a[0]<b[0]?1:-1),celkem=()=>dny().reduce((s,x)=>s+x[1],0);
const nacti=async()=>(await h.kam().api.dotaz('',{from:[{collectionId:'novi'}],orderBy:[{field:{fieldPath:'c'},direction:'DESCENDING'}],limit:1000})).map(d=>({id:d.name.split('/').pop(),c:d.fields?.c?.timestampValue||''}));
// Přečte nové, přičte je po dnech a ze služby smaže. Co se smazat nepovedlo, se podle času (novi-vid) podruhé nepočítá.
async function prevezmi(){
  const l=await nacti(),v=store.get('novi-vid',''),z=l.filter(x=>x.c>v);
  if(z.length){const m={};for(const x of z){const d=key(new Date(x.c));m[d]=(m[d]||0)+1}for(const d in m)h.put('telo-novi',d,(raw()[d]||0)+m[d]);store.set('novi-vid',z[0].c)}
  for(let i=0;i<l.length;i+=300)await h.kam().api.commit(l.slice(i,i+300).map(x=>h.kam().api.del('novi/'+x.id))).catch(()=>{});
  return z}
const hod=c=>new Date(c).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'}),kdy=d=>d===today()?'Dnes':d===key(shift(asDate(today()),-1))?'Včera':asDate(d).toLocaleDateString('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'});
async function nove(){
  if(!h.tvurce())return[];let z;try{z=await prevezmi()}catch(e){if(e.k==='sit')throw e;return[]}if(!z.length)return[];
  const n=z.length,s=z.slice(0,4).map(x=>kdy(key(new Date(x.c)))+' '+hod(x.c)).join(', ')+(n>4?' a další':'');
  return[{i:'lide',n:n===1?'Aplikaci otevřel někdo nový':`Aplikaci ${n<5?'otevřeli':'otevřelo'} ${pl(n,'nový člověk','noví lidé','nových lidí')}`,s,g:'novi'}]}
async function seznam(){
  const g=$('#podlg');let er='',ceka=true,pravo=true;
  const kresli=()=>{const l=dny(),t=key(shift(asDate(today()),-6)),w=l.filter(x=>x[0]>=t).reduce((s,x)=>s+x[1],0);
    g.innerHTML=`<h2 id="po-t" style="margin-top:0">Noví lidé</h2>${er?`<p class="er" role="alert">${esc(er)}</p>`:''}${pravo?'':'<button class="go tsave" data-nvl="prava">Nastavit ve Firebase</button>'}${l.length?`<div class="stats dve"><div><b class="num">${w}</b>za 7 dní</div><div><b class="num">${celkem()}</b>celkem</div></div><ul class="rek">${l.slice(0,60).map(([d,n])=>`<li><span>${kdy(d)}</span><b class="num">${n}</b></li>`).join('')}</ul>`:ceka?'<p class="dim">Načítám…</p>':er?'':'<p class="dim">Zatím nikdo nový.</p>'}<p class="dim note">Počítá se první otevření. Kdo si aplikaci otevře v jiném prohlížeči nebo telefonu, počítá se znovu. Kdo to byl, poznat nejde.</p><button class="tsave" data-nvl="ven">Zavřít</button>`};
  g.oninput=g.onsubmit=null;g.onclick=e=>{const k=e.target.closest('[data-nvl]')?.dataset.nvl;if(k==='ven')g.close();else if(k==='prava')h.nastaveni()};
  kresli();if(!g.open)g.showModal();
  try{await prevezmi()}catch(e){pravo=e.k!=='nesmi';er=pravo?e.k==='sit'?'Nejsi na internetu, ukazuju poslední známý stav.':'Něco se nepovedlo. Zkus to znovu.':'Služba to ještě neumí. Je potřeba do ní jednou vložit nová pravidla.'}
  ceka=false;if(g.open&&g.querySelector('[data-nvl]'))kresli()}
return{text,nove,seznam,nacti};
};
