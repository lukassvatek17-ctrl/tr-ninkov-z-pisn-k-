/* Pozvání kamaráda do stupňů u jednoho cviku. Moje strana je v telo/pozvani, log podle id:
   {u kamarád, n přezdívka, nm cvik, g partie, p kresba, d den, my: 1 = zval jsem já, st: z čeká, a je ve stupních, n odmítnuto, x zrušeno mnou}.
   Přes sdilene/ (klíč q) jde jen název cviku a koho zvu, odmítnutí jako [id, kdo zval, 0]. Pravidla služby se tím nemění.
   Kamarádův výkon se ukáže až tehdy, když si ho sám zapíše a potvrdí, že jeho rekordy kamarádi uvidí. */
const POZVANI=h=>{
const{$,esc,f,today,asDate,key,shift,store,num}=h,D=/^\d{4}-\d\d-\d\d$/,DNI=30;
const od=()=>key(shift(asDate(today()),-DNI)),put=(id,v)=>h.put('telo-pozvani',id,v),own=({id,...v})=>v;
const vse=()=>Object.entries(h.raw('pozvani')).filter(([,v])=>v&&typeof v==='object'&&v.u&&D.test(v.d)).map(([id,v])=>({id,...v})),cekaji=()=>vse().filter(v=>v.my&&v.st==='z'&&v.d>=od());
const out=()=>[...cekaji().map(v=>[v.id,v.u,v.nm,v.g||'',v.p||'',v.d]),...vse().filter(v=>!v.my&&v.st==='n'&&v.d>=od()).map(v=>[v.id,v.u,0])];
const jeho=()=>{const o=store.get('kam-poz',null);return o&&o.me===h.me()?o.u:{}};
const radek=x=>Array.isArray(x)&&/^p[a-z0-9]{6,30}$/.test(x[0])&&x[1]===h.me()?x[2]===0?{id:x[0],ne:1}:typeof x[2]==='string'&&x[2].trim()&&D.test(x[5])?{id:x[0],nm:x[2].trim().slice(0,60),g:String(x[3]||'').slice(0,20),p:String(x[4]||'').slice(0,30),d:x[5]}:null:null;
// l: [{u, n, q řádky, nebo null když se nepodařilo načíst, o jeho rekordy}]. Vrátí upozornění na to, co je nového.
function take(l){
  const old=jeho(),u={},ev=[];
  for(const x of l){if(x.q===null){if(old[x.u])u[x.u]=old[x.u];continue}
    const r=(Array.isArray(x.q)?x.q:[]).slice(0,40).map(radek).filter(Boolean);u[x.u]=r.filter(y=>!y.ne);
    // Pozvánka poslaná znovu: stejný cvik, nové id a ta předchozí zmizela
    const o=old[x.u];if(o)for(const y of u[x.u])if(y.d>=od()&&!o.some(z=>z.id===y.id)&&o.some(z=>z.nm===y.nm&&!u[x.u].some(q=>q.id===z.id))&&!(h.vidi()&&h.muj(y)))ev.push({n:`${x.n} tě znovu zve na stupně`,s:y.nm,g:'kamaradi',c:'cek',ck:'p'+y.id});
    for(const v of cekaji().filter(v=>v.u===x.u)){
      if(h.ma(x.u,v)){put(v.id,{...own(v),st:'a'});ev.push({n:`${x.n} je na stupních`,s:v.nm,g:'rekordy',c:'stupne',nm:v.nm,cg:v.g,cp:v.p})}
      else if(r.some(y=>y.ne&&y.id===v.id)){put(v.id,{...own(v),st:'n'});ev.push({n:`${x.n} teď na stupně nechce`,s:v.nm,g:'rekordy',c:'stupne',nm:v.nm,cg:v.g,cp:v.p})}}}
  store.set('kam-poz',{me:h.me(),u});return ev.map(x=>({i:'pohar',...x}))}
const nove=()=>{if(h.off())return[];const m=h.raw('pozvani'),s=h.vidi(),fr=new Map(h.friends().map(x=>[x.uid,x]));
  return Object.entries(jeho()).flatMap(([u,l])=>fr.has(u)?l.filter(q=>q.d>=od()&&!m[q.id]&&!(s&&h.muj(q))).map(q=>({...q,u,n:fr.get(u).n})):[])};
const pic=v=>h.mini({name:v.nm,group:v.g,pic:v.p});
const zv=v=>`<section class="fbox zve"><h2>${esc(v.n)} tě zve na stupně</h2><div class="cvh">${pic(v)}<p class="x"><b>${esc(v.nm)}</b><br>Kdo zvedne víc?</p></div><p class="dim">Zapíšeš svoje maximum a uvidíte, kdo vede. Kila neodejdou, dokud to nepotvrdíš.</p><div class="two"><button class="go" data-pz="ano" data-id="${v.id}">Přidat se</button><button data-pz="ne" data-id="${v.id}">Odmítnout</button></div></section>`,zvou=()=>nove().map(zv).join('');
const ceka_=()=>nove().map(v=>({k:'p'+v.id,u:v.u,n:v.n,s:'tě zve na stupně: '+v.nm,h:zv(v)}));
// Pozvánku bez odpovědi jde po třech dnech poslat znovu
const ZNOVU=3,jdeZnovu=v=>v.d<=key(shift(asDate(today()),-ZNOVU)),kdyZ=v=>shift(asDate(v.d),ZNOVU).toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric'}),nid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
// Koho pozvat ke cviku b {n, g, p}
function okno(b){
  const g=$('#ydlg'),v0={nm:b.n,g:b.g,p:b.p};
  const kresli=()=>{const l=h.friends();g.innerHTML=`<div class="cvh">${pic(v0)}<h2 id="y-t" class="x" style="margin:0">Pozvat na stupně: ${esc(b.n)}</h2></div><ul class="rows pzl">${l.map(x=>{const v=cekaji().find(y=>y.u===x.uid&&y.nm===b.n);return`<li class="row"><b class="x">${esc(x.n)}${v?`<small class="dim" style="display:block;font-weight:400">Pozvánka čeká na odpověď${jdeZnovu(v)?'':', znovu ji pošleš '+kdyZ(v)}</small>`:''}</b>${h.ma(x.uid,v0)?'<span class="dim">✓ Už tu je</span>':v?`${jdeZnovu(v)?`<button class="go" data-pw="znovu" data-id="${v.id}">Poslat znovu</button>`:''}<button data-pw="zrus" data-id="${v.id}">Zrušit</button>`:`<button class="go" data-pw="zvi" data-id="${esc(x.uid)}">Pozvat</button>`}</li>`}).join('')}</ul><p class="dim note">Kamarád pozvánku uvidí, až otevře aplikaci. Kila si zapíše sám a potvrdí, že je kamarádi uvidí.</p><p class="dim note">Do služby odejde název cviku a koho zveš, tvoje kila ne.${h.vidi()?'':' Tvoje PR teď kamarádi nevidí, zapneš to přepínačem Ukázat kamarádům.'}</p><button class="tsave" data-pw="ven">Zavřít</button>`};
  g.onclick=e=>{const s=e.target.closest('button')?.dataset;if(!s?.pw)return;if(s.pw==='ven')return g.close();
    if(s.pw==='znovu'){const v=cekaji().find(y=>y.id===s.id);if(v&&jdeZnovu(v)){put(v.id,{...own(v),st:'x'});put(nid(),{...own(v),d:today()});h.send('Pozvánka poslaná znovu: '+v.n)}}
    else if(s.pw==='zrus'){const v=cekaji().find(y=>y.id===s.id);if(v){put(v.id,{...own(v),st:'x'});h.send('Pozvánka zrušená')}}
    else{const x=h.friends().find(y=>y.uid===s.id);if(!x||cekaji().some(y=>y.u===x.uid&&y.nm===b.n))return;put('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),{u:x.uid,n:x.n,nm:b.n.slice(0,60),g:b.g,p:b.p||'',d:today(),st:'z',my:1});h.send('Pozvánka odeslaná: '+x.n)}
    kresli()};
  kresli();g.showModal()}
function pridat(v){
  const g=$('#ydlg'),m=h.muj(v),t=m||h.zTreninku(v),s=h.vidi();
  g.innerHTML=`<div class="cvh">${pic(v)}<h2 id="y-t" class="x" style="margin:0">${esc(v.nm)}</h2></div><label class="f">Kolik kilo nejvíc zvedneš<input id="p-w" class="rw num" inputmode="decimal" autocomplete="off" placeholder="0" value="${t?f(t.w):''}"></label><label class="f">Kdy to padlo<input id="p-d" type="date" max="${today()}" value="${t?.d||today()}"></label>${t?`<p class="dim note">${m?'Tohle už máš v Moje PR.':'Tohle je tvoje nejtěžší váha ze zápisů.'} Když to nesedí, přepiš to.</p>`:''}<p id="p-e" role="alert" style="color:var(--down)"></p><p>${s?'⚠️ Tohle PR uvidí všichni tvoji kamarádi. Ukazování rekordů už máš zapnuté.':'⚠️ Tím zapneš <b>Ukázat kamarádům</b>. Všichni tvoji kamarádi pak uvidí všechna tvoje PR a jak ses zlepšoval, nejen tenhle cvik. Kdykoliv to vypneš v Rekordech.'}</p><div class="row" style="margin-top:14px"><button class="x" data-pa="ne">Zavřít</button><button class="x go" data-pa="ano">${s?'Přidat se':'Přidat se a ukázat'}</button></div>`;
  g.onclick=e=>{const a=e.target.closest('button')?.dataset.pa;if(!a)return;if(a==='ne')return g.close();
    const w=Math.round(num($('#p-w').value)*100)/100,d=$('#p-d').value,err=x=>{$('#p-e').textContent=x};
    if(!(w>0&&w<=1000))return err('Napiš kila jako číslo, třeba 80.');if(!D.test(d)||d>today())return err('Datum nemůže být v budoucnu.');
    if(m&&w<m.w)return err(`V Moje PR máš ${f(m.w)} kg. Nižší číslo opravíš tam.`);
    g.close();if(!m||w>m.w)h.zapis(v,w,d);put(v.id,{u:v.u,n:v.n,nm:v.nm,g:v.g,p:v.p,d:v.d,st:'a'});h.ukaz();h.send('Jsi na stupních: '+v.nm)};
  g.showModal()}
function click(s){const v=nove().find(x=>x.id===s.id);if(!v)return;if(s.pz==='ano')return pridat(v);
  put(v.id,{u:v.u,n:v.n,nm:v.nm,g:v.g,p:v.p,d:v.d,st:'n'});h.send('Pozvánka odmítnutá')}
return{out,take,zvou,cekaji:ceka_,okno,click,count:()=>nove().length};
};
