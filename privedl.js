/* Pozvání do aplikace za XP. Odměna se zapíše, až když se kamarád přidá přes kód a zapíše první trénink. Samotné odeslání odkazu nic nedá.
   Nový kamarád si pamatuje, kdo ho pozval, v telo/kamaradi ja.poz {u, n, d} a 60 dní to posílá přes sdilene/ (klíč g), pravidla služby se nemění.
   Odměny jsou v telo/prizval: podle kamaráda {n, d, x}, vlastní odměna za přidání pod klíčem ja. Za každého jednou.
   Kdo už kamarády má nebo cvičí s aplikací déle, není nový a nepočítá se. */
const PRIVEDL=h=>{
const{esc,f,pl,today,asDate,key,shift}=h,JA=100,ON=50,NEJ=10,D=/^\d{4}-\d\d-\d\d$/;
const raw=()=>h.raw('prizval'),pred=n=>key(shift(asDate(today()),-n)),odmeny=()=>Object.entries(raw()).filter(([k,v])=>k!=='ja'&&v&&D.test(v.d)).map(([u,v])=>({u,...v}));
const novy=()=>{const p=h.prvni();return!raw().ja&&!h.friends().length&&(!p||p>=pred(14))};
const plati=poz=>!!poz&&typeof poz.u==='string'&&poz.d>=pred(60),out=poz=>plati(poz)?poz.u:null;
const muj=x=>x.g===h.me(),zacal=x=>Number.isFinite(x.t)&&x.t>=1;
// l: potvrzení kamarádi [{u, n, g kdo ho pozval, t počet tréninků}]. Vrátí upozornění na nové odměny.
function take(l,poz){
  const ev=[],dej=(k,n,x,t)=>{h.put('telo-prizval',k,{n,d:today(),x});ev.push({i:'lide',n:t,s:`+${x} XP`,g:'kamaradi'})};let ma=odmeny().length;
  for(const x of l)if(muj(x)&&zacal(x)&&!raw()[x.u]&&ma<NEJ){ma++;dej(x.u,x.n,JA,`${x.n} už cvičí s tebou`)}
  const k=plati(poz)&&l.find(x=>x.u===poz.u);if(k&&!raw().ja&&h.treninku()>=1)dej('ja',k.n,ON,`Odměna za první trénink s aplikací`);
  return ev}
const karta=(kod,fr)=>{const o=odmeny(),plno=o.length>=NEJ,ceka=plno?[]:fr.filter(x=>x.zvan&&!raw()[x.uid]);
  return`<section class="fbox pvz"><div class="pvh"><span class="pvx num">+${JA}<small>XP</small></span><p class="x">${plno?'Pozval jsi deset kamarádů, víc XP už za to není. Zvát můžeš dál.':`Za každého, kdo se přidá a zapíše první trénink. Kamarád dostane ${ON} XP.`}</p></div>
  <button class="go tsave" data-k="posli">Poslat pozvánku</button><button class="tsave" data-k="kopie">Zkopírovat odkaz</button>
  <p class="dim note">Pošleš ji přes WhatsApp, Messenger, SMS nebo cokoliv jiného v telefonu.</p><small class="dim">Tvůj kód, kdyby ho kamarád musel opsat</small><div class="kod num">${kod}</div>
  ${o.length||ceka.length?`<ul class="rek pvl">${ceka.map(x=>`<li><span>${esc(x.n)}<small>čeká se na první trénink</small></span><b class="num dim">${JA} XP</b></li>`).join('')}${o.sort((a,b)=>a.d<b.d?1:-1).map(x=>`<li><span>${esc(x.n)}</span><b class="num">✓ +${f(x.x)} XP</b></li>`).join('')}</ul>`:''}</section>`};
return{JA,ON,NEJ,novy,out,muj,take,karta};
};
