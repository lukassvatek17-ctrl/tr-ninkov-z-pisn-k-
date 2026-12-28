/* Tělo: ranní váha, jídlo, cíl kalorií a InBody. Data jsou v kolekci telo, každý dokument má mapu log podle data. */
const TELO=h=>{
const{$,esc,f,isN,num,pad,today,asDate,key,shift,cap,store,put,toast}=h;
// Zápis stravy je vypnutý; uložená data zůstávají, true ho znovu ukáže
const STRAVA=false;
// Fáze: rozmezí změny průměru za týden v kg, eat a r1 až r2 je příjem proti udržovacím kaloriím. Bez volby platí Bulk.
const PH={bulk:{n:'Bulk',eat:250,r1:150,r2:350,lo:.15,hi:.3,r:'+0,15 až +0,3 kg',low:'pomalu',high:'rychle'},udrz:{n:'Udržování',eat:0,r1:-100,r2:100,lo:-.15,hi:.15,r:'nejvýš 0,15 kg nahoru nebo dolů',low:'ubývá',high:'přibývá'},cut:{n:'Cut',eat:-400,r1:-750,r2:-350,lo:-.7,hi:-.3,r:'−0,3 až −0,7 kg',low:'moc rychle',high:'pomalu'}};
const H0='0000-00-00';
let data={},B=null,mon=0,span=store.get('telo-graf','1'),editId=null;
const CIS=new Map(),cis=(a,b)=>{const k=a+'|'+b;let x=CIS.get(k);if(!x)CIS.set(k,x=new Intl.NumberFormat('cs-CZ',{minimumFractionDigits:a,maximumFractionDigits:b}));return x};
const sg=(x,n=2)=>(x>0?'+':x<0?'−':'')+cis(0,n).format(Math.abs(x));
const kg=x=>cis(1,2).format(x);
const dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'},dmy=d=>d===H0?'bez data':dm(d)+' '+d.slice(0,4);
const s=x=>isN(x)?String(x).replace('.',','):'';
// Uložené záznamy i to, co ještě čeká na odeslání
// Spojené se počítá znovu, až když se jedno z obojího změní. Výsledek je společný, proto se do něj nesmí zapisovat.
const RAW=new Map(),slouc=k=>{const a=data[k]?.log,b=h.pending()['telo-'+k];let x=RAW.get(k);if(!x||x.a!==a||x.b!==b)RAW.set(k,x={a,b,v:{...a,...b},l:null});return x};
const raw=k=>slouc(k).v;
// Co si člověk v Nastavení skryl: s spánek, j jídlo a kalorie, a aktivita, i InBody, m Moje tréninky, tl tg ts tv tu záložky dole
// us Úspěchy a ka Kamarádi jsou dvě půlky jedné záložky: bez obou zmizí celá, bez kamarádů zmizí i Rekordy s kamarády
const hid=k=>{const n=raw('nastaveni'),x=k=>n['x_'+k]===1;return k==='tu'?x('tu')||x('us')&&x('ka'):k==='us'||k==='ka'?x('tu')||x(k):k==='rk'?x('rk')||x('tu')||x('ka'):x(k)};
const log=k=>{const x=slouc(k),l=x.v;return(x.l??=Object.keys(l).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&l[d]!=null).sort().map(d=>({d,v:l[d]}))).slice()};
const at=(k,d)=>/^\d{4}-\d\d-\d\d$/.test(d)?raw(k)[d]??undefined:undefined;
const weights=()=>log('vaha').filter(x=>isN(x.v));
const phases=()=>log('faze').filter(x=>PH[x.v]);
const phaseOn=d=>phases().filter(x=>x.d<=d).pop()?.v||'bulk';
// Od kdy běží současná fáze; prázdné, když běží od začátku
function phaseFrom(){let from='',p='bulk';for(const x of phases())if(x.d<=today()&&x.v!==p){p=x.v;from=x.d}return from}
function grade(z,ph){const p=PH[ph];if(z>=p.lo&&z<=p.hi)return{k:'ok',l:'v cíli'};
  if(z<p.lo)return ph==='bulk'&&z<0?{k:'drop',l:'pokles'}:{k:ph==='cut'?'fast':ph==='udrz'?'drop':'slow',l:p.low};
  return ph==='cut'&&z<0?{k:'slow',l:p.high}:{k:'fast',l:ph==='cut'?'nárůst':p.high}}
const monday=d=>{const x=asDate(d);return key(shift(x,-(x.getDay()+6)%7))};
const r2=x=>Math.round(x*100)/100;
// Průměr týdne se hodnotí až od 4 vážení
function weeks(){const g={};for(const x of weights())(g[monday(x.d)]??=[]).push(x.v);let p=null;
  return Object.keys(g).sort().map(d=>{const a=g[d],avg=r2(a.reduce((q,x)=>q+x,0)/a.length),z=p===null?null:r2(avg-p);p=avg;
    return{d,avg,z,n:a.length,...(a.length<4?{k:'part',l:'málo vážení'}:z===null?{k:'',l:'první týden'}:grade(z,phaseOn(key(shift(asDate(d),6)))))}})}
// Snědené jídlo dne je v telo/strava {kcal, b, s, t, vl, cu, sul}, hlavně ze screenshotu Kalorických tabulek; starší ruční kcal jsou v aktivitě
const real=d=>{const x=at('strava',d)?.kcal,y=at('aktivita',d)?.kc;return isN(x)?x:isN(y)?y:null};
// Kolik ten den snědl; bez zápisu nastavená makra. Dnešek ještě není celý, proto se na delší výpočty bere z maker.
const eaten=d=>(d===today()?null:real(d))??goalOn(d)?.v.kcal??null;
// Průměr opravdu snědeného mezi dny a až b, aspoň ze 4 zapsaných dnů
function ate(a,b){const l=[];for(let d=a;d<=b;d=plus(d,1)){const x=real(d);if(x!==null)l.push(x)}return l.length>3?{avg:r10(mean(l)),n:l.length}:null}
const goalOn=d=>log('cile').filter(x=>x.d<=d&&isN(x.v.kcal)).pop();
function form(d){const w=at('vaha',d),j=at('strava',d)||{};return{d,w:s(w),kcal:s(j.kcal),b:s(j.b),s:s(j.s),t:s(j.t),wasw:isN(w),wasf:at('strava',d)!=null}}
const keep=()=>store.set('telo-form',B&&(B.dw||B.df)?B:null);

const plus=(d,n)=>key(shift(asDate(d),n));
const mk=v=>isN(v.b)&&isN(v.s)&&isN(v.t)?`B ${f(v.b)} · S ${f(v.s)} · T ${f(v.t)} g`:'';
// Návrh podle posledního skončeného týdne. Mění se jen sacharidy (4 kcal na gram), cíl se změní až po potvrzení.
// Meze v gramech na kilo váhy: bílkoviny aspoň 1,6 (v cutu 1,8), tuky aspoň 0,7, sacharidy aspoň 100 g celkem.
const up5=x=>Math.ceil(x/5)*5,MINT=.7,MINS=100,minB=ph=>ph==='cut'?1.8:1.6;
const mass=()=>weeks().filter(x=>x.n>=4).pop()?.avg||weights().pop()?.v||null;
// Změna o dk kcal: hýbe se se sacharidy, bílkoviny a tuky jen když jsou pod mezí, nebo když už sacharidy není kam ubrat
function split(v,dk,ph){
  const n={...v},m=mass(),r=x=>Math.round(x/5)*5;
  if(isN(v.s)&&isN(v.b)&&isN(v.t)){
    if(m){n.b=Math.max(v.b,up5(m*minB(ph)));n.t=Math.max(v.t,up5(m*MINT))}
    let left=v.s+(dk-4*(n.b-v.b)-9*(n.t-v.t))/4;const low=Math.min(v.s,MINS);
    if(left<low){const t=n.t;n.t=Math.max(m?Math.min(t,up5(m*MINT)):t,t-r((low-left)*4/9));left=low}
    n.s=left===low?low:v.s+r(left-v.s);n.kcal=v.kcal+4*(n.b-v.b)+4*(n.s-v.s)+9*(n.t-v.t);
  }else{if(isN(v.s))n.s=Math.max(0,v.s+dk/4);n.kcal=v.kcal+dk}
  n.note=`úprava podle váhy, ${sg(n.kcal-v.kcal,0)||'0'} kcal`;return n;
}
function why(a){
  const m=mass(),o=a.g.v,n=a.n||o,ph=phaseOn(today()),per=x=>f(Math.round(x/m*10)/10),l=[];if(!m)return'';
  const lb=minB(ph),mb=up5(m*lb),mt=up5(m*MINT);
  if(isN(n.b))l.push(`<li><strong>Bílkoviny:</strong> ${n.b>o.b?`zvedni je na ${f(n.b)} g, to je aspoň ${f(lb)} g na kilo váhy. Drží svaly.`:`${f(n.b)} g je ${per(n.b)} g na kilo váhy. ${n.b>=m*lb?`Stačí aspoň ${f(lb)} g na kilo, proto zůstávají.`:`Zkus se dostat aspoň na ${mb} g, tedy ${f(lb)} g na kilo.`}`}</li>`);
  if(isN(n.s))l.push(`<li><strong>Sacharidy:</strong> ${n.s!==o.s?'mění se hlavně ony, protože bílkoviny a tuky mají svoje minimum.':a.n?'níž už nejdou, zůstávají na minimu.':'přidávat nebo ubírat se bude hlavně tady.'}</li>`);
  if(isN(n.t))l.push(`<li><strong>Tuky:</strong> ${n.t>o.t?`zvedni je na ${f(n.t)} g, to je minimum 0,7 g na kilo váhy.`:n.t<o.t?`uber je na ${f(n.t)} g, sacharidy už níž nejdou. Minimum je ${mt} g.`:`${f(n.t)} g je ${per(n.t)} g na kilo váhy. ${n.t>=m*MINT?`Pod ${mt} g (0,7 g na kilo) nejdu, proto zůstávají.`:`Zkus se dostat aspoň na ${mt} g, tedy 0,7 g na kilo.`}`}</li>`);
  const sum=isN(n.b)&&isN(n.s)&&isN(n.t)?4*n.b+4*n.s+9*n.t:null;
  return`<ul class="why">${l.join('')}</ul>${sum!==null&&Math.abs(sum-n.kcal)>75?`<p class="note">Pozor, makra dávají dohromady ${f(sum)} kcal, ale nastavené máš ${f(n.kcal)}. Zkontroluj je tlačítkem Změnit.</p>`:''}`;
}
function advice(ws){
  const now=monday(today()),g=goalOn(today()),W=d=>ws.find(x=>x.d===d&&x.n>=4),w=W(plus(now,-7)),p=W(plus(now,-14)),q=W(plus(now,-21)),c=ws.find(x=>x.d===now),next=dm(plus(now,7));
  if(!ws.length)return null;
  const z=w&&p?r2(w.avg-p.avg):null,z2=p&&q?r2(p.avg-q.avg):null,cp=ws.find(x=>x.d===plus(now,-7));
  const run=c?` Tento týden je zatím ${kg(c.avg)} kg${cp?` (${sg(r2(c.avg-cp.avg))} kg)`:''}.`:'';
  if(!g)return{k:'',t:'Nastav si denní makra',d:'Pak ti po každém týdnu spočítám, co přidat nebo ubrat.'};
  const ph=phaseOn(today()),P=PH[ph],from=phaseFrom(),week=d=>monday(d)===d?d:plus(monday(d),7),full=week(from>g.d?from:g.d),b=bmr();
  const change=dk=>{const n=split(g.v,dk,ph),ds=n.s-g.v.s,only=n.b===g.v.b&&n.t===g.v.t&&isN(ds);return{g,n,run,t:only?label(ds):n.kcal===g.v.kcal?'Uprav poměr maker':`${n.kcal>g.v.kcal?'Přidej':'Uber'} ${f(Math.abs(n.kcal-g.v.kcal))} kcal denně`}};
  const label=ds=>ds>0?`Přidej ${ds} g sacharidů denně`:`Uber ${-ds} g sacharidů denně`,keep=(t,d,k='',on=next)=>({k,t,d,g,on,run});
  if(b&&g.v.kcal<b.v){return{k:'fast',d:`Teď máš nastaveno míň, než kolik tělo spálí v úplném klidu (${f(b.v)} kcal). To je na delší dobu moc málo.`,...change(Math.ceil((b.v-g.v.kcal)/20)*20)}}
  if(from>g.d&&full>plus(now,-7)){
    const e=upkeep(),on=dm(plus(full,7)),t=`${P.n} běží, makra jsou ještě ze staré fáze`;
    if(!e)return keep(t,'Přesné číslo pro novou fázi spočítám, až budu mít dost vážení. Do té doby jez jako dosud.','',on);
    let dk=Math.round((e.m+P.eat-g.v.kcal)/20)*20;if(b)dk=Math.max(dk,Math.ceil((b.v-g.v.kcal)/20)*20);
    if(Math.abs(dk)<100)return keep(`${P.n} běží, makra na něj sedí`,'Není potřeba je měnit.','ok',on);
    return{k:'slow',d:`${t}. Tohle číslo vychází z toho, co váha dělá při tom, co máš nastaveno. Pak ho budu ladit po týdnech.`,...change(dk)}}
  if(full>plus(now,-7))return keep('Nech nová makra běžet',`Platí od ${dm(g.d)}, potřebují aspoň jeden celý týden.`,'',dm(plus(full,7)));
  if(z===null){const c=ws.find(x=>x.d===plus(now,w?-14:-7))?.n||0;return{...keep('',`${w?'Předminulý':'Minulý'} týden ${c?`máš jen ${c}× váženo`:'nemáš žádné vážení'}, na radu potřebuju dva týdny po sobě aspoň se 4 váženími. Zatím jez jako dosud.`),none:1}}
  // Co minulý týden opravdu jedl: když se to od nastavených maker liší o 100 kcal a víc, rada z toho vychází
  const e=ate([plus(now,-7),g.d].sort()[1],plus(now,-1)),off=e&&Math.abs(e.avg-g.v.kcal)>=100?e.avg-g.v.kcal:0;
  const was=`Minulý týden ${kg(w.avg)} kg, změna ${sg(z)||'0'} kg.`+(off?` Jedl jsi průměrně ${f(e.avg)} kcal, to je o ${f(Math.abs(off))} ${off>0?'víc':'míň'}, než máš nastaveno.`:'');
  if(z>=P.lo&&z<=P.hi)return keep('Jsi v cíli, nic neměň',was+(off?' Váha sedí při tom, co opravdu jíš, takže jez dál stejně.':''),'ok');
  // Přidat při pomalém bulku radí hned, všechno ostatní až po dvou týdnech po sobě
  const lowZ=z<P.lo,two=z2!==null&&(lowZ?z2<P.lo:z2>P.hi)&&full<=plus(now,-14);
  if(!(ph==='bulk'&&lowZ)&&!two)return keep('Kalorie zatím nech',was+` To je ${ph==='bulk'?'rychle':ph==='cut'?lowZ?'rychlý úbytek':z<0?'pomalý úbytek':'na cut málo':lowZ?'úbytek':'nárůst'}, ale zatím jen jeden týden.`);
  const ds=lowZ?25:ph==='bulk'&&z>=.5?-35:-25;
  if(off&&off>0!==ds>0)return{...keep(off<0?'Nejdřív dojídej nastavená makra':'Nejdřív se drž nastavených maker',was+` Makra proto zatím neměním. Zkus týden jíst ${f(g.v.kcal)} kcal a uvidíme, co udělá váha.`),vt:off<0?'Dojídej svá makra':'Drž se svých maker',vc:off<0?'up':'down'};
  const dk=off?Math.round((off+ds*4)/20)*20:ds*4;
  if(ds<0&&b&&g.v.kcal+dk<b.v)return keep('Kalorie už dál neubírej',was+' S dalším ubráním bys byl pod bazálem. Radši přidej pohyb, nebo si dej na čas udržování.','fast');
  return{k:ds>0?'slow':'fast',d:was+(ph!=='bulk'?` Cíl fáze ${P.n} je ${P.r} za týden a už druhý týden to nesedí.`:(z<0?' Váha klesla.':ds>0?' To je pomalu, cíl je aspoň +0,15 kg.':' Už druhý týden je to rychle, cíl je nejvýš +0,3 kg.')+(ds>0&&!off?' Těch 25 g je zhruba jeden větší banán.':''))+(off?' Nová čísla počítám od toho, co opravdu jíš.':''),...change(dk)};
}
// Jedno číslo, kolik teď jíst: nastavená makra, nebo návrh, když je čas je změnit. Rozmezí z odhadu spotřeby je jen pro informaci.
const ICO={ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',none:'<path d="M12 7v6M12 17v.5"/>'};
// Verdikt jedním pohledem: nech, přidej, uber, nebo zatím bez rady
function verdict(a){const c=a.n?a.n.kcal-a.g.v.kcal:0;return a.vt?{c:a.vc,t:a.vt}:!a.g||a.none?{c:'none',t:a.g?'Zatím bez rady':a.t}:!a.n?{c:'ok',t:'Kalorie nech'}:c?{c:c>0?'up':'down',t:`${c>0?'Přidej':'Uber'} ${f(Math.abs(c))} kcal`}:{c:'up',t:'Uprav poměr maker'}}
const weekSpan=()=>{const m=monday(today());return`${dm(m)} až ${dm(plus(m,6))}`};
function eatHtml(a){
  const edit=`<button data-tdlg="cile" ${at('cile',today())?`data-id="${today()}"`:''}>${goalOn(today())?'Změnit':'Nastavit makra'}</button>`;
  if(!a)return`<section class="adv v-none"><div class="advh"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO.none}</svg><div><small>Týdenní rada</small><b>Začni ranní váhou</b></div></div><div class="advb makra"><p>Po dvou týdnech vážení ti poradím, kolik jíst.</p>${edit}</div></section>`;
  const v=verdict(a),head=`<div class="advh"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[v.c]}</svg><div><small>Rada na týden ${weekSpan()}</small><b>${v.t}</b></div></div>`;
  if(!a.g)return`<section class="adv v-${v.c}">${head}<div class="advb makra"><p>${a.d}</p>${edit}</div></section>`;
  const k=(a.n||a.g.v).kcal,g=a.g.v,tile=([k,l])=>`<div class="big"><b class="num">${isN(g[k])?f(g[k])+' g':'–'}</b>${l}</div>`;
  return`<section class="adv v-${v.c}">${head}<div class="advb makra"><div class="row kcr"><p class="kc num x"><strong>${f(k)}</strong> kcal denně</p>${edit}</div>${a.n?offer(a):`<div class="six">${NAMES.slice(0,3).map(tile).join('')}</div>`}
  <p class="dim note">${GM.slice(3).filter(([k])=>isN(g[k])).map(([k,l])=>`${l.replace(' (g)','')} ${f(g[k])} g`).join(' · ')||'&nbsp;'}</p>
  ${(e=>e?`<p class="dim note">Minulý týden jsi opravdu jedl průměrně <b class="num">${f(e.avg)} kcal</b>${e.n<7?` (${e.n} ${e.n<5?'dny':'dnů'})`:''}.</p>`:'')(ate(plus(monday(today()),-7),plus(monday(today()),-1)))}
  <details><summary>Proč</summary><p>${a.t&&(a.n?a.n.kcal!==g.kcal:a.t!=='Kalorie zatím nech')?`<strong>${a.t}.</strong> `:''}${a.d}</p><p>${a.n?'Než nová makra nastavíš, platí dosavadní. Pak je nech běžet aspoň celý týden.':`Další rada přijde v pondělí ${a.on}${/\.$/.test(a.on)?'':'.'}`}${a.run}</p>${why(a)}<p>Rozhoduje průměrná váha za celý týden, ne jeden den. Nastavená makra platí od ${dmy(a.g.d)}.</p></details></div></section>`;
}
// Krátké upozornění v Cvicích: jednou za týden, zmizí po zavření nebo po otevření Váhy
const seenAdv=()=>store.set('rada',monday(today()));
function notice(){
  if(hid('j')||hid('tv')||store.get('rada','')===monday(today())||!weights().length&&!log('cile').length)return'';const a=advice(weeks());if(!a)return'';const v=verdict(a);
  return`<div class="radan v-${v.c}"><button data-go="vaha-tyden"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[v.c]}</svg><span><small>Rada na týden ${weekSpan()}</small><b>${v.t}</b>${a.g?`<small>${a.none?'Málo vážení, jez dál':'Jez'} ${f((a.n||a.g.v).kcal)} kcal denně</small>`:''}</span></button><button class="no" data-radano aria-label="Zavřít radu">✕</button></div>`;
}
// Bazál z posledního InBody, nebo ručně zadaný, podle toho, co je novější
function bmr(){const i=log('inbody').filter(x=>x.d!==H0&&isN(x.v.bmr_kcal)).pop(),m=log('bmr').filter(x=>isN(x.v)).pop();return m&&(!i||m.d>=i.d)?{v:m.v,d:m.d,own:1}:i?{v:i.v.bmr_kcal,d:i.d}:guess()}
// Odhad bazálu ze základních údajů (Mifflin a St Jeor), když není InBody ani ruční číslo
function guess(){const o=raw('profil'),m=mass(),y=+today().slice(0,4)-o.rok;return m&&isN(o.vyska)&&y>=10&&y<=100&&(o.pohlavi==='m'||o.pohlavi==='z')?{v:r10(10*m+6.25*o.vyska-5*y+(o.pohlavi==='m'?5:-161)),d:today(),est:1}:null}
// Odhad udržovacích kalorií: průměrný příjem minus energie v tom, o kolik se váha hýbe (7700 kcal na kg).
// Počítá se z posledních 4 týdnů a jen když je vážení dost a výsledek není moc nejistý.
function upkeep(){
  const all=weights(),e=all[all.length-1];if(!e||e.d<plus(today(),-7))return null;
  // Týden po změně kalorií se vynechá: tehdy váhu mění hlavně voda, ne tuk a svaly
  const cl=log('cile').filter(x=>isN(x.v.kcal)),moved=cl.filter((x,i)=>i&&x.d<=e.d&&Math.abs(x.v.kcal-cl[i-1].v.kcal)>=100).pop(),from=[plus(e.d,-27),moved?plus(moved.d,7):''].sort().pop();
  const w=all.filter(x=>x.d>=from),n=w.length,X=w.map(x=>day(x.d)),span=X[n-1]-X[0];if(n<10||span<13)return null;
  let eat=0;for(let i=0;i<=span;i++){const c=eaten(plus(w[0].d,i));if(c===null)return null;eat+=c}eat/=span+1;
  const mx=X.reduce((a,b)=>a+b)/n,my=w.reduce((a,x)=>a+x.v,0)/n,sxx=X.reduce((a,x)=>a+(x-mx)**2,0),k=w.reduce((a,x,i)=>a+(X[i]-mx)*(x.v-my),0)/sxx;
  const er=Math.sqrt(w.reduce((a,x,i)=>a+(x.v-my-k*(X[i]-mx))**2,0)/(n-2)/sxx),half=Math.max(200,Math.ceil(3*er*7700/50)*50);
  return half>600?null:{m:r50(eat-k*7700),half,n,days:span+1,eat,wk:k*7};
}
// Co váha opravdu dělá: průměrná změna za poslední skončené týdny v téhle fázi
function trend(ws){const now=monday(today()),from=phaseFrom(),a=ws.filter(x=>x.n>=4&&x.d<now&&x.d>=plus(now,-35)&&(!from||x.d>=monday(from)));if(a.length<2)return null;
  const p=a[0],q=a[a.length-1],w=Math.round((day(q.d)-day(p.d))/7);return{z:r2((q.avg-p.avg)/w),w,n:a.length,q}}
/* Aktivita po dnech: telo/aktivita, log {datum: {kr kroky, a: [{dr druh, m minuty, tk kcal z hodinek}], kc snědené kcal}}; co chybí, není zapsané, a: [] je den bez tréninku.
   Starší zápisy mají jednu aktivitu přímo v dr, m, tk (dr null = bez tréninku); čtou se dál, převede je až nové uložení dne.
   met je náročnost bez klidového výdeje, krok kolik kroků za minutu se při ní ujde (aby se nepočítaly podruhé). */
// Náročnosti jsou podle tabulek Compendium of Physical Activities, vždy bez klidové části (o 1 méně)
const ACT={gym:{n:'Posilovna',met:3,krok:15},beh:{n:'Běh',met:8,krok:160},chuze:{n:'Chůze',met:2.5,krok:110},kolo:{n:'Kolo',met:6,krok:0},plav:{n:'Plavání',met:5,krok:0},
  fotbal:{n:'Fotbal',met:6.5,krok:100},florbal:{n:'Florbal',met:6.5,krok:100},basket:{n:'Basketbal',met:5.5,krok:90},volejbal:{n:'Volejbal',met:3,krok:40},hazena:{n:'Házená',met:7,krok:100},hokej:{n:'Hokej',met:7,krok:0},
  tenis:{n:'Tenis',met:6,krok:70},badminton:{n:'Badminton',met:4.5,krok:60},squash:{n:'Squash',met:6.5,krok:70},stoltenis:{n:'Stolní tenis',met:3,krok:30},padel:{n:'Padel',met:5,krok:60},golf:{n:'Golf',met:3.8,krok:70},
  box:{n:'Box',met:6,krok:40},bojove:{n:'Bojové sporty',met:7,krok:30},
  turistika:{n:'Turistika',met:5,krok:100},lezeni:{n:'Lezení',met:5.5,krok:0},brusle:{n:'Kolečkové brusle',met:6,krok:0},jizda:{n:'Jízda na koni',met:4.5,krok:0},voda:{n:'Kajak a paddleboard',met:4,krok:0},
  lyze:{n:'Lyžování a snowboard',met:4.5,krok:0},bezky:{n:'Běžky',met:7.5,krok:0},led:{n:'Bruslení na ledě',met:6,krok:0},
  svihadlo:{n:'Švihadlo',met:10,krok:0},tanec:{n:'Tanec',met:4.5,krok:80},joga:{n:'Jóga a pilates',met:1.8,krok:0},aerobik:{n:'Aerobik a skupinové lekce',met:6,krok:80},kruhac:{n:'Kruhový trénink',met:6.5,krok:40},vesl:{n:'Veslovací trenažér',met:5.5,krok:0},elipt:{n:'Eliptický trenažér',met:4,krok:0},schody:{n:'Schody',met:7,krok:0},
  sport:{n:'Jiný sport',met:5,krok:80}};
// Na očích je pět základních aktivit a z ostatních ty, které člověk opravdu zapisuje. Zbytek je pod Další sporty.
const ACTZ=['gym','beh','chuze','kolo','plav'],ACTS=[['Míč a rakety','fotbal florbal basket volejbal hazena hokej tenis badminton squash stoltenis padel golf'],['Box a bojové sporty','box bojove'],['Venku','turistika lezeni brusle jizda voda'],['Zima','lyze bezky led'],['Tanec, lekce a stroje','tanec joga aerobik kruhac svihadlo vesl elipt schody'],['Něco jiného','sport']];
const actCasto=()=>{const n={},od=plus(today(),-120);for(const x of acts())if(x.d>=od)for(const y of x.v.a||[])if(!ACTZ.includes(y.dr))n[y.dr]=(n[y.dr]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,4)};
// Běžný den: trávení (asi 10 % jídla), stání a drobný pohyb přidají k bazálu asi 30 %
const BASE=1.3,KROK=.000375;
const r10=x=>Math.round(x/10)*10,r50=x=>Math.round(x/50)*50,massOn=d=>weights().filter(x=>x.d<=d).pop()?.v||weights()[0]?.v||null,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const norm=v=>({kr:v.kr,kc:v.kc,a:Array.isArray(v.a)?v.a.filter(x=>x&&ACT[x.dr]):ACT[v.dr]?[{dr:v.dr,m:v.m,tk:v.tk}]:v.dr===null?[]:undefined});
const acts=()=>log('aktivita').filter(x=>x.v&&typeof x.v==='object').map(x=>({d:x.d,v:norm(x.v)}));
// Hodinky obvykle počítají i klidový výdej (asi 1 kcal na kilo a hodinu), ten už je v bazálu
const oneK=(x,m)=>isN(x.tk)?Math.max(0,x.tk-(isN(x.m)?m*x.m/60:0)):isN(x.m)?ACT[x.dr].met*m*x.m/60:0;
const trainK=(v,m)=>(v.a||[]).reduce((q,x)=>q+oneK(x,m),0);
// Krok má zhruba 0,75 m a chůze stojí navíc asi 0,5 kcal na kilo a kilometr
const stepK=(v,m)=>isN(v.kr)?Math.max(0,v.kr-(v.a||[]).reduce((q,x)=>q+(isN(x.m)?ACT[x.dr].krok*x.m:0),0))*m*KROK:null;
const fix=()=>log('korekce').filter(x=>isN(x.v)).pop()?.v||0;
// Průměrný den za poslední 4 týdny, jen ze dnů, které jsou opravdu zapsané i s kroky. Nezapsaný den není den bez pohybu, prostě o něm nic nevíme.
// Volné a tréninkové dny se váží podle toho, jak často trénuje, aby nevadilo, že si některé zapisuje častěji.
const FULL=4;
function usual(){
  const from=plus(today(),-27),ok=d=>d>=from&&d<=today(),a=acts().filter(x=>ok(x.d)&&massOn(x.d)),L=a.filter(x=>isN(x.v.kr)).map(x=>({t:!!x.v.a?.length,s:stepK(x.v,massOn(x.d)),k:trainK(x.v,massOn(x.d))}));
  const T=L.filter(x=>x.t),V=L.filter(x=>!x.t),n=L.length,avgS=n>2?mean(L.map(x=>x.s)):null;
  if(n<FULL||!V.length&&n<6)return{s:null,t:0,n,one:avgS,free:V.length>0};
  const on=new Set([...h.trained().filter(ok),...a.filter(x=>x.v.a?.length).map(x=>x.d)]),known=new Set([...on,...L.length?a.filter(x=>x.v.a).map(x=>x.d):[],...h.rests().filter(ok)]),share=!T.length?0:!V.length?1:on.size/known.size;
  return{s:share*(mean(T.map(x=>x.s))||0)+(1-share)*(mean(V.map(x=>x.s))||0),t:share*(mean(T.map(x=>x.k))||0),n,one:avgS,free:V.length>0};
}
// Kolik průměrně denně spálí: bazál, běžný den, kroky a aktivity. Vývoj váhy slouží jen ke kontrole.
function spend(){const b=bmr(),u=usual(),k=fix(),e=upkeep();return{b,u,k,e,avg:b&&u.s!==null?b.v*BASE+u.s+u.t+k:null}}
// Jeden den. Bez kroků se vezme obvyklý počet; bez pohybu nebo bazálu se nic nepočítá.
function dayBalance(v,d,c){
  const m=massOn(d),fd=at('strava',d)?.kcal,inn=isN(fd)?fd:isN(v.kc)?v.kc:goalOn(d)?.v.kcal??null;if(!m||!c.b||v.a===undefined&&!isN(v.kr))return{inn,out:null};
  const own=stepK(v,m),S=own??c.u.one;if(S===null)return{inn,out:null,need:1};
  const out=c.b.v*BASE+S+trainK(v,m)+c.k;return{inn,out,S,own:own!==null,m,z:inn===null?null:inn-out};
}
const word3=(n,a,b,c)=>n===1?a:n>1&&n<5?b:c;
const inPlus=z=>r50(z)?`Asi ${f(Math.abs(r50(z)))} kcal ${z>0?'v plusu':'v minusu'}`:'Zhruba na nule',balT=z=>{const x=r50(z);return x?sg(x,0):'0'};
// Barva podle fáze: zelená v ideálním rozmezí, oranžová do 50 kcal vedle (přesněji to odhad nepozná), jinak červená
function band(z,ph){const P=PH[ph],x=r50(z),cut=ph==='cut',under=x<P.r1,over=x>P.r2;if(!under&&!over)return{c:'z-ok',t:'ideál'};
  const t=cut?(over?x>0?'v plusu':'málo':'moc'):under?'málo':'moc',near=under?P.r1-x<=50:x-P.r2<=50;return near?{c:'z-near',t:'těsně '+t}:{c:'z-bad',t}}
const ideal=ph=>{const P=PH[ph],a=ph==='cut'?P.r2:P.r1,b=ph==='cut'?P.r1:P.r2;return`${sg(a,0)} až ${sg(b,0)} kcal`};
const mark=(z,ph)=>{const q=band(z,ph);return`<span class="zt ${q.c}">${q.t}</span>`};
let actW=0,tab='d',openW=false;
const actText=v=>[isN(v.kr)?`${f(v.kr)} ${word3(v.kr,'krok','kroky','kroků')}`:'',...(v.a||[]).map(x=>ACT[x.dr].n+(isN(x.m)?` ${f(x.m)} min`:'')+(isN(x.tk)?` (${f(x.tk)} kcal)`:''))].filter(Boolean).join(', ')||(v.a?'Bez tréninku':'Jen jídlo');
const parts=(v,x,c)=>[['Bazál',f(c.b.v)],['Trávení a běžný den',sg(r10(c.b.v*(BASE-1)),0)],[x.own?'Kroky':'Kroky (tvůj průměr)',sg(r10(x.S),0)||'0'],...(v.a||[]).map(y=>[ACT[y.dr].n,sg(r10(oneK(y,x.m)),0)||'0']),...(c.k?[['Oprava podle váhy',sg(c.k,0)]]:[])];
function actHtml(){
  const c=spend(),mo=plus(monday(today()),7*actW),by=new Map([...log('strava').filter(x=>isN(x.v.kcal)).map(x=>[x.d,{}]),...acts().map(x=>[x.d,x.v])]),days=Array.from({length:7},(_,i)=>plus(mo,i)).filter(d=>d<=today()),R=days.filter(d=>by.has(d)).map(d=>({d,...dayBalance(by.get(d),d,c)})),Z=R.filter(x=>x.z!=null),wph=phaseOn(actW?plus(mo,6):today()),P=PH[wph],avg=mean(Z.map(x=>x.z));
  const enough=Z.length>5||Z.length>3&&Z.some(x=>!by.get(x.d).a?.length),W=['Po','Út','St','Čt','Pá','So','Ne'],kilo=f(Math.round((massOn(today())||80)*KROK*1000));
  const V=Z.map(x=>x.z),top=Math.max(P.r2+100,250,...V.map(r50)),bot=Math.min(P.r1-100,-150,...V.map(r50)),Y=x=>((top-x)/(top-bot)*100).toFixed(1),all=Array.from({length:7},(_,i)=>plus(mo,i));
  return`<section class="fbox akt"><div class="row pn"><h2 class="x">${actW?`${dm(mo)} až ${dm(plus(mo,6))}`:'Tento týden'}</h2><button data-aw="-1" aria-label="Předchozí týden">‹</button><button data-aw="1" aria-label="Další týden" ${actW<0?'':'disabled'}>›</button></div>
  <p class="idl dim">Ideál pro ${P.n}: <b class="num z-ok">${ideal(wph)}</b></p>
  <div class="dc">${[P.r2,P.r1,0].filter((x,i)=>x||Math.min(Math.abs(P.r1),Math.abs(P.r2))/(top-bot)>.1).map(x=>`<span class="ax num ${x?'z-ok':''}" style="top:calc(18px + (100% - 62px)*${Y(x)/100})">${sg(x,0)||'0'}</span>`).join('')}<span class="ax un">kcal</span><i class="dz" style="top:calc(18px + (100% - 62px)*${Y(P.r2)/100});height:calc((100% - 62px)*${(Y(P.r1)-Y(P.r2))/100})"></i><i class="d0" style="top:calc(18px + (100% - 62px)*${Y(0)/100})"></i>${all.map((d,i)=>{const v=by.get(d),x=R.find(y=>y.d===d),has=x&&x.z!=null,q=has&&band(x.z,phaseOn(d)),r=has?r50(x.z):0;
    return`<button data-tdlg="aktivita" data-id="${d}" ${d>today()?'disabled':''} class="${d===today()?'now':''}" aria-label="${dmy(d)}: ${has?`${balT(x.z)} kcal, ${q.t}`:v?actText(v):'zapsat'}"><span class="dp">${has?`<i class="${q.c}" style="top:${Y(Math.max(r,0))}%;height:${Math.abs(Y(0)-Y(r)).toFixed(1)}%"></i><b class="num ${q.c}" style="${r>=0?`bottom:${(100-Y(r)).toFixed(1)}%`:`top:${Y(r)}%`}">${balT(x.z)}</b>`:d>today()?'':`<b class="ad" style="top:calc(${Y(0)}% - 13px)">${v?'…':'+'}</b>`}</span><span class="dn">${W[i]}<small>${asDate(d).getDate()}.</small></span></button>`}).join('')}</div>
  ${!c.b?'<p class="dim note">Aby šlo spočítat plus nebo minus, zadej bazál.</p>':enough?`<div class="row gl"><span class="x">Průměr na den</span><b class="num ${band(avg,wph).c}">${balT(avg)} kcal</b>${mark(avg,wph)}</div>`:`<p class="dim note">${Z.length?'Průměr ukážu od 4 dnů, i s dnem bez tréninku.':'Klepni na den a zapiš kroky a trénink, nebo je zapisuj v záložce Dnes.'}</p>`}
  <details data-keep="dny" ${store.get('telo-dny',false)?'open':''}><summary>Zápisy po dnech</summary><ul>${[...days].reverse().map(d=>{const v=by.get(d),x=R.find(y=>y.d===d);return`<li><button data-tdlg="aktivita" data-id="${d}"><span class="dn">${W[(asDate(d).getDay()+6)%7]}<small>${dm(d)}</small></span><span class="x">${v?esc(actText(v)):'<i>Zapsat</i>'}${x&&x.out!==null?`<small>spáleno asi ${f(r50(x.out))}${x.inn===null?'':`, snědeno ${f(x.inn)}`}</small>`:x?.need?'<small>doplň kroky, pak to spočítám</small>':v&&at('strava',d)?`<small>snědeno ${f(x.inn)}, doplň kroky a trénink</small>`:''}${at('strava',d)&&mk(at('strava',d))?`<small>${mk(at('strava',d))}</small>`:''}</span>${x&&x.z!=null?`<b class="num ${band(x.z,phaseOn(d)).c}">${balT(x.z)}<small>${band(x.z,phaseOn(d)).t}</small></b>`:v?'':'<b>+</b>'}</button></li>`}).join('')}</ul></details>
  <details><summary>Jak se to počítá</summary><p><strong>Jedna červená nevadí.</strong> Den s tréninkem vychází níž než volný den, důležitý je průměr týdne.</p>
  <p><strong>Spáleno</strong> je bazál + trávení a běžný den (30 % bazálu) + kroky + každá aktivita. Rozpis uvidíš po klepnutí na den. Je to odhad, může být o 200 až 300 kcal vedle.</p>
  <p><strong>Barvy:</strong> zelená je v ideálu, oranžová do 50 kcal vedle, červená málo nebo moc. Málo na Cutu znamená malý minus. Každý den se hodnotí podle fáze, která tehdy platila.</p>
  <p><strong>Aktivity</strong> se počítají na kilo váhy a hodinu: ${ACTZ.map(k=>`${ACT[k].n.toLowerCase()} ${f(ACT[k].met)}`).join(', ')} kcal. U ostatních sportů vidíš odhad za hodinu přímo při výběru. Je pro běžné tempo, při závodě to bývá víc. Kcal z hodinek mají přednost. Hodinky do nich většinou počítají i klid, ten se odečte, když zadáš i minuty.</p>
  <p><strong>Kroky:</strong> 1 000 kroků je zhruba ${kilo} kcal. Kroky udělané při aktivitách se odečtou, aby se nepočítaly dvakrát.</p>
  <p><strong>Snědeno</strong> je číslo ze screenshotu Kalorických tabulek. Dny bez něj počítají s nastavenými makry. Rada nahoře vychází z váhy a z toho, co jsi opravdu jedl, kroky ji nemění.</p></details></section>`;
}
function actDialog(d,add){
  const old=at('aktivita',d)??null,v=old?norm(old):{},dl=$('#tdlg'),g=goalOn(d),c=spend(),fo=at('strava',d);dl.dataset.kind='aktivita';const hm=massOn(d);
  // Rozepsané aktivity jako text z políček
  let A=old?(v.a||[]).map(x=>({dr:x.dr,m:s(x.m),tk:s(x.tk)})):h.trained().includes(d)?[{dr:'gym',m:'',tk:''}]:[];
  if(add&&!A.some(x=>x.dr===add))A.push({dr:add,m:'',tk:''});
  const F=(id,l,val,ph='')=>`<label class="f">${l}<input id="g-${id}" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${s(val)}"></label>`;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">${d===today()?'Dnes':cap(asDate(d).toLocaleDateString('cs-CZ',{weekday:'long'}))} ${dm(d)}</h2>${F('kr','Počet kroků',v.kr,'Třeba 8000')}
  <div id="g-al"></div><div class="f"><span>Přidat aktivitu</span><div class="sgs">${[...ACTZ,...actCasto()].map(k=>`<button type="button" data-dr="${k}">+ ${ACT[k].n}</button>`).join('')}<button type="button" class="dspb" data-dsp aria-expanded="false" aria-controls="g-dsp">Další sporty</button></div>
  <div id="g-dsp" hidden>${ACTS.map(([n,l])=>`<h3>${n}</h3><div class="sgs">${l.split(' ').map(k=>`<button type="button" data-dr="${k}">+ ${ACT[k].n}${hm?`<small>asi ${f(r10(ACT[k].met*hm))} kcal/h</small>`:''}</button>`).join('')}</div>`).join('')}</div></div>
  ${fo?foodHtml(fo,g?.v):F('kc','Snědeno (kcal)',v.kc,g?`Podle maker ${f(g.v.kcal)}`:'')}
  <div class="act-r num" id="g-res" role="status"></div><p id="g-err" role="alert"></p><div class="row" style="margin-top:12px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div>${old?'<button type="button" class="bare rmday" data-adel style="margin-top:10px;color:var(--down)">Smazat zápis dne</button>':''}</form>`;
  const list=()=>{$('#g-al').innerHTML=A.length?A.map((x,i)=>`<section class="sday" aria-label="${ACT[x.dr].n}"><div class="row"><b class="x">${ACT[x.dr].n}</b><button type="button" data-ax="${i}" aria-label="Odebrat: ${ACT[x.dr].n}">✕</button></div><div class="row"><label class="f">Délka (minuty)<input data-ai="${i}" data-af="m" inputmode="numeric" autocomplete="off" placeholder="Třeba 60" value="${esc(x.m)}"></label><label class="f">Spáleno (kcal)<input data-ai="${i}" data-af="tk" inputmode="numeric" autocomplete="off" placeholder="Z hodinek" value="${esc(x.tk)}"></label></div></section>`).join('')+'<p class="dim note">Spáleno vyplň, jen když ho znáš z hodinek. U posilovny bývá vyšší než ve skutečnosti. Jinak se spočítá z minut.</p>':'<p class="dim note">Zatím bez tréninku.</p>'};
  const read=()=>{const o={},bad=[],n=(t,lo,hi,l)=>{t=String(t).trim().replace(/\s/g,'');if(!t)return;const x=/^\d+$/.test(t)?+t:NaN;if(x>=lo&&x<=hi)return x;bad.push(l)},p=(q,k,x)=>{if(x!==undefined)q[k]=x};
    p(o,'kr',n($('#g-kr').value,0,120000,'kroky'));p(o,'kc',fo?v.kc:n($('#g-kc').value,0,15000,'snědené kcal'));
    const a=A.map(x=>{const y={dr:x.dr};p(y,'m',n(x.m,1,900,`délku (${ACT[x.dr].n.toLowerCase()})`));p(y,'tk',n(x.tk,0,8000,`spálené kcal (${ACT[x.dr].n.toLowerCase()})`));return y});
    if(a.length||isN(o.kr)||!isN(o.kc)&&!fo)o.a=a;return{o,bad}};
  const live=()=>{$('#g-err').textContent='';const{o,bad}=read(),any=isN(o.kr)||o.a?.some(x=>isN(x.m)||isN(x.tk)),x=!bad.length&&any?dayBalance(o,d,c):null;
    $('#g-res').innerHTML=!x?'':x.out===null?`<p class="dim note">${x.need?'Doplň i kroky, bez nich by výsledek vyšel nízko.':c.b?'Na výpočet je potřeba aspoň jedno vážení.':'Na výpočet je potřeba bazál, zadáš ho v Těle.'}</p>`:`<dl>${parts(o,x,c).map(([l,k])=>`<dt>${l}</dt><dd>${k}</dd>`).join('')}<dt><strong>Spáleno asi</strong></dt><dd><strong>${f(r50(x.out))}</strong></dd>${x.inn===null?'':`<dt>Snědeno</dt><dd>${f(x.inn)}</dd>`}</dl>${x.z===null?'':`<strong class="${band(x.z,phaseOn(d)).c}">${inPlus(x.z)}</strong> ${mark(x.z,phaseOn(d))}<p class="dim note">Ideál pro ${PH[phaseOn(d)].n} je ${ideal(phaseOn(d))}.</p>`}`};
  dl.oninput=e=>{const q=e.target.dataset;if(q.af)A[q.ai][q.af]=e.target.value;live()};list();live();dl.showModal();dl.scrollTop=0;
  const save=(x,m)=>{put('telo-aktivita',d,x);dl.close();const y=scrollY;body();scrollTo(0,y);toast(m,()=>{put('telo-aktivita',d,old);body()})};
  dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;
    // Rozepsané kroky a trénink se před přechodem na jídlo uloží
    if('fed'in q){const{o,bad}=read();if(!bad.length&&(isN(o.kr)||o.a?.length)&&JSON.stringify(o)!==JSON.stringify(old?norm(old):{})){if(o.a?.some(x=>!isN(x.m)&&!isN(x.tk)))return $('#g-err').textContent='Doplň délku tréninku, nebo spálené kcal.';put('telo-aktivita',d,o)}return foodForm(d)}
    if('dsp'in q){const z=$('#g-dsp');z.hidden=!z.hidden;b.setAttribute('aria-expanded',!z.hidden);b.textContent=z.hidden?'Další sporty':'Skrýt další sporty';return}
    if(q.dr){if(A.length<8){A.push({dr:q.dr,m:'',tk:''});list();live();$(`[data-ai="${A.length-1}"]`,dl).focus()}return}
    if(q.ax){A.splice(+q.ax,1);list();return live()}if('gx'in q)dl.close();if('adel'in q)save(null,'Zápis dne smazán')};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const{o,bad}=read(),er=t=>$('#g-err').textContent=t;if(bad.length)return er('Zkontroluj '+bad.join(' a ')+'.');const no=o.a?.find(x=>!isN(x.m)&&!isN(x.tk));if(no)return er(`Doplň délku, nebo spálené kcal (${ACT[no.dr].n.toLowerCase()}).`);save(o,'Uloženo')};
}
// Ukazatel se stupnicí: zelené pásmo je ideál, značka je skutečnost. Co je mimo stupnici, zůstane na jejím kraji. N: vysvětlení nuly, s ním je i hodnota napsaná nad značkou.
function gauge(v,lo,hi,a,b,c,l,fm,W,N=''){
  const X=x=>(Math.max(0,Math.min(1,(x-a)/(b-a)))*100).toFixed(1),T=[];
  for(const x of[lo,hi,0,a,b])if(x>=a&&x<=b&&T.every(y=>Math.abs(X(x)-X(y))>=13))T.push(x);
  const mid=(x,y)=>((+X(x)+ +X(y))/2).toFixed(1);
  return`${N&&v!==null?`<div class="gx gv num" aria-hidden="true"><b class="${c}" style="left:${X(v)}%;transform:translateX(-${X(v)}%)">${v<a?'‹ ':''}${fm(v)||'0'}${v>b?' ›':''}</b></div>`:''}<div class="gau" role="img" aria-label="${l}"><i class="gz" style="left:${X(lo)}%;width:${(X(hi)-X(lo)).toFixed(1)}%"></i>${a<0&&b>0?`<i class="g0" style="left:${X(0)}%"></i>`:''}${v===null?'':`<i class="gm ${c}" style="left:${X(v)}%"></i>`}</div>
  <div class="gx num" aria-hidden="true">${T.map(x=>`<span class="${x===lo||x===hi?'z-ok':''}" style="left:${X(x)}%">${fm(x)||'0'}</span>`).join('')}</div><div class="gx gw" aria-hidden="true">${[[a,lo,W[0],''],[lo,hi,'ideál','z-ok'],[hi,b,W[1],'']].map(([x,y,t,k])=>`<span class="${k}" style="left:${mid(x,y)}%">${t}</span>`).join('')}</div>${N?`<p class="gn"><i></i>${N}</p>`:''}`;
}
// Osa kalorií, společná pro den i pro průměr: vlevo snědeno míň, vpravo víc, než se spálilo
const osa=(z,ph,l,N)=>{const P=PH[ph],q=z===null?null:band(z,ph);return gauge(z===null?null:r50(z),P.r1,P.r2,Math.min(P.r1-350,-100),Math.max(P.r2+350,250),q?.c,l,x=>sg(x,0),ph==='cut'?['moc','málo']:['málo','moc'],N)};
// Co která pásma osy znamenají, podle fáze
const PASMA={bulk:['na nabírání svalů je to málo.','svaly mají z čeho růst a tuku přibývá málo.','víc se ukládá do tuku.'],udrz:['váha půjde spíš dolů.','váha se drží.','váha půjde spíš nahoru.'],cut:['hubneš moc rychle a můžeš přijít i o svaly.','tuk ubývá a svaly spíš zůstanou.','hubnutí půjde pomalu. Nad 0 spíš přibíráš.']};
let denF='';
function osaInfo(){if(!denF)return'Kolik jsi snědl a spálil a jestli to sedí k tvému cíli. Je to odhad.';const P=PH[denF],[a,b,c]=PASMA[denF],cut=denF==='cut';
  return`Osa ukazuje, o kolik jsi snědl víc nebo míň, než jsi spálil. Kolečko jsi ty, na 0 jsi snědl přesně tolik, co jsi spálil.\n${cut?'Moc':'Málo'} (pod ${sg(P.r1,0)}): ${a}\nIdeál (${sg(P.r1,0)} až ${sg(P.r2,0)}): ${b}\n${cut?'Málo':'Moc'} (nad ${sg(P.r2,0)}): ${c}\nSpáleno je jen odhad a jeden den nic neznamená, důležitý je průměr za týden.`}
/* Bulk, nebo cut podle posledního InBody. Hranice tuku pro muže: do 10 % nabírat, od 20 % shazovat (rippedbody.com/cut-or-bulk), ženy o 8 víc;
   10 až 16 % spíš bulk, mezi 16 a 20 % se drží současná fáze. Podváha (BMI pod 18,5) nebo málo tuku nikdy nedostane radu hubnout. Fázi jen doporučí, nepřepíná ji. */
const STARY=90;
function radaFaze(){
  const x=log('inbody').filter(x=>x.d!==H0&&x.d<=today()&&isN(x.v.tuk_pct)).pop(),o=raw('profil'),pd=o.pohlavi,ph=phaseOn(today()),age=isN(o.rok)?+today().slice(0,4)-o.rok:null;
  if(!x)return{need:'sken',d:'Přidej sken InBody a poradím ti podle tělesného tuku.'};
  if(pd!=='m'&&pd!=='z')return{need:'profil',d:'Vyplň v Nastavení pohlaví. Muži a ženy mají zdravý tuk jinde.'};
  if(age!==null&&age<18)return{d:'Do 18 let bulk ani cut neradím, tělo ještě roste. Jez dost a poraď se s trenérem nebo doktorem.'};
  if(asDate(today())-asDate(x.d)>STARY*864e5)return{need:'sken',d:`Poslední sken je z ${dmy(x.d)}, na radu je moc starý. Změř se znovu.`};
  const t=x.v.tuk_pct,q=pd==='z'?8:0,lo=10+q,mid=16+q,hi=20+q,w=mass()||x.v.vaha_kg,bmi=isN(o.vyska)&&o.vyska>0&&w?w/(o.vyska/100)**2:x.v.bmi,smi=isN(x.v.smi)&&x.v.smi<(pd==='z'?5.7:7),
    low=isN(bmi)&&bmi<18.5,R=(k,d)=>({k,ph,t,x,d:d+(k!==ph?` Teď máš nastaveno ${PH[ph].n}. ${hid('a')?'':'Přepneš to níž, makra se pak přizpůsobí.'}`:'')});
  if(low)return R('bulk',`Na svoji výšku vážíš málo (BMI ${f(Math.round(bmi*10)/10)}), hubnout teď není dobrý nápad. Jestli hubneš a nechceš, řekni to doktorovi.`);
  if(t<=lo)return R('bulk',`Tuku máš ${f(t)} %, níž už nechoď. Přidej jídlo a naber svaly.`);
  if(t>=hi)return R('cut',`Tuku máš ${f(t)} %. Od ${hi} % se vyplatí nejdřív shodit, další nabírání by přidávalo hlavně tuk.${smi?' Svalů máš zatím málo, tak hubni pomalu, jez dost bílkovin a cvič dál naplno.':''}`);
  if(t<mid||smi)return R('bulk',`Tuku máš ${f(t)} %${smi?' a svalů zatím málo':''}, máš prostor nabírat svaly. Skonči nejpozději kolem ${hi} % tuku.${ph==='cut'?` Jestli chceš být víc vyrýsovaný, cut klidně dodělej, jen nechoď pod ${lo} %.`:''}`);
  return R(ph,ph==='bulk'?`Tuku máš ${f(t)} %, v bulku můžeš pokračovat. Kolem ${hi} % přejdi na cut.`:ph==='cut'?`Tuku máš ${f(t)} %, v cutu můžeš pokračovat. Pod ${lo} % nechoď.`:`Tuku máš ${f(t)} %, dává smysl obojí. Chceš víc svalů, dej bulk. Chceš být víc vyrýsovaný, dej cut.`);
}
function radaHtml(){
  const a=radaFaze(),go=a.need==='sken'?'<button class="tsave" data-tt="i">Otevřít InBody</button>':a.need==='profil'?'<button class="tsave" data-go="nastaveni">Otevřít Nastavení</button>':'';
  return`<section class="fbox rdf"><h2>Bulk, nebo cut?</h2>${a.k?`<p class="rdv">${a.k===a.ph?'Pokračuj, sedí ti':'Doporučuju'} <b>${PH[a.k].n}</b></p>`:''}<p>${a.d}</p>${go}${a.k?`<p class="dim note">Podle InBody z ${dmy(a.x.d)}. Je to orientační rada, ne lékařská, a InBody se může o pár procent splést.</p>`:''}</section>`}
// Další měření: InBody doporučuje každé 2 až 4 týdny, beru 4, ať je změna větší než chyba měření.
// Vlastní termín je v telo/profil.inbdal jako "datum posledního skenu|termín", takže po dalším skenu sám přestane platit
const MERIT=28,vlastni=d=>{const[a,b]=String(raw('profil').inbdal||'').split('|');return a===d&&/^\d{4}-\d\d-\d\d$/.test(b||'')&&b>d?b:null},pristi=d=>vlastni(d)||plus(d,MERIT);
const dnu=(a,b)=>Math.round((asDate(b)-asDate(a))/864e5),za=z=>z===0?'dnes':z===1?'zítra':`za ${word3(z,'1 den',`${z} dny`,`${z} dnů`)}`,pred=z=>z===0?'dnes':z===1?'včera':`před ${z} dny`;
const dmr=d=>d===H0?'bez data':dm(d)+' '+d.slice(2,4),casT=v=>v?.cas?` v ${+v.cas.slice(0,2)}:${v.cas.slice(3)}`:'';
const rokd=d=>d.slice(0,4)===today().slice(0,4)?dm(d):dmy(d);
function stateHtml(ws,g){
  const c=spend(),{b,u,k,avg}=c,eat=g&&ate([plus(today(),-14),g.d,phaseFrom()].sort().pop(),plus(today(),-1)),inn=eat?eat.avg:g?.v.kcal,ph=phaseOn(today()),P=PH[ph],from=phaseFrom(),z=avg!==null&&inn?inn-avg:null,q=z===null?null:band(z,ph),d=b&&inn?inn-b.v:null;
  const t=trend(ws),gr=t&&grade(t.z,ph),real=t&&(t.z>=PH.bulk.lo?'bulk':t.z<=-.15?'cut':'udrz');
  // Když poslední týden už fázi odpovídá, nevaruj, jen řekni, že to kolísá
  const turn=t&&real!==ph&&(t.q.k==='ok'||ph==='bulk'&&t.q.z>P.hi||ph==='cut'&&t.q.z!==null&&t.q.z<P.lo),off=t&&t.n>2&&real!==ph&&!turn;
  const w=t&&(gr.k==='ok'?['z-ok','ideál']:turn?['z-near','kolísá']:t.n<3?['z-near','zatím krátce']:['z-bad',gr.l]),line=(l,v,m)=>`<div class="row gl"><span class="x">${l}</span><b class="num ${m?m[0]:''}">${v}</b>${m?`<span class="zt ${m[0]}">${m[1]}</span>`:''}</div>`;
  return`<section class="fbox faze"><h2>Moje fáze</h2><div class="seg" role="group" aria-label="Fáze">${Object.entries(PH).map(([k,x])=>`<button data-ph="${k}" aria-pressed="${k===ph}">${x.n}</button>`).join('')}</div>
  <div class="gb kcg">${z===null?line('Průměr kalorií','–')+`<p class="dim note">${!inn?'Nastav si denní makra.':!b?'Zadej bazál, pak to spočítám.':`Odhad zatím nejde udělat, máš ${u.n===1?'jen 1 den':u.n?`jen ${u.n} ${u.n<5?'dny':'dnů'}`:'zatím žádné dny'} s kroky. ${u.n<FULL?`Zapiš níž ještě ${word3(FULL-u.n,'1 den',`${FULL-u.n} dny`,`${FULL-u.n} dnů`)}`:'Zapiš níž ještě den'}${u.free?'':', aspoň jeden bez tréninku'}.`}</p>${b?'':'<button class="tsave" data-tdlg="bmr">Zadat bazál</button>'}`:line('Průměr kalorií',`${balT(z)} kcal`,[q.c,q.t])}${osa(z,ph,`Průměr kalorií${z===null?'':' '+balT(z)}, ideál ${ideal(ph)}`,'0: snědeno stejně jako spáleno')}${z===null?'':`<p class="dim gt">Na den, ze ${u.n} zapsaných dnů za 4 týdny</p>`}</div>
  <div class="gb">${t?line('Váha za týden',`${sg(t.z)||'0'} kg`,w):line('Váha za týden','–')}${gauge(t?t.z:null,P.lo,P.hi,Math.min(r2(P.lo-.35),-.1),Math.max(r2(P.hi+.35),.1),t&&w[0],`Váha za týden${t?` ${sg(t.z)||'0'} kg`:''}, cíl ${P.r}`,x=>sg(x),ph==='cut'?['rychle','pomalu']:ph==='bulk'?['pomalu','rychle']:['ubývá','přibývá'])}<p class="dim gt">${t?`Průměr za ${t.w===1?'poslední týden':`${t.w} ${t.w<5?'týdny':'týdnů'}`}${turn?`, minulý ${sg(t.q.z)} kg`:''}`:'Ukážu po dvou celých týdnech vážení.'}</p></div>
  ${off?`<p class="warn"><b>Nesedí to s fází.</b> Máš nastaveno ${P.n}, ale váha ${real==='bulk'?'roste':real==='cut'?'klesá':'stojí'}.</p>`:''}
  ${d!==null&&d<0?`<p class="warn"><b>Jíš o ${f(-d)} kcal míň, než je bazál.</b> To je na delší dobu moc málo.</p>`:''}
  ${checkHtml(c)}
  <div class="six st"><div><b class="num">${inn?f(inn):'–'}</b>${eat?'opravdu jíš':'jíš'}</div><div><b class="num">${avg!==null?'~'+f(r50(avg)):'–'}</b>spálíš</div><div><b class="num">${b?f(b.v):'–'}</b>bazál</div></div>
  <details><summary>Co ta čísla znamenají</summary>
  ${avg!==null&&inn?`<p>V průměru spálíš asi ${f(r50(avg))} kcal denně a ${eat?`opravdu jíš ${f(inn)} kcal (průměr z ${eat.n} dnů)`:`jíst máš ${f(inn)} kcal`}, to je ${inPlus(z).toLowerCase()}.</p>`:''}
  <p>${b?`<strong>Bazál</strong> je jen to, co bys spálil, kdybys celý den ležel.${d>0?` Jíš o ${f(d)} kcal víc, ale není to přebytek. Většinu spotřebuješ pohybem a tréninkem.`:''}`:'<strong>Bazál</strong> je to, co tělo spálí v úplném klidu. Je v InBody skenu, nebo ho zadej ručně.'}</p>
  ${avg!==null?`<p><strong>Průměrný den:</strong> bazál ${f(b.v)}, trávení a běžný den ${sg(r10(b.v*(BASE-1)),0)}, kroky ${sg(r10(u.s),0)||'0'}, aktivity ${sg(r10(u.t),0)||'0'}${k?`, oprava podle váhy ${sg(k,0)}`:''}. Počítá se ze zapsaných dnů za 4 týdny, zatím ${u.n===1?'z 1 dne':`z ${u.n} dnů`}. Dny bez zápisu se do průměru nepočítají.</p>`:''}${c.e?`<p><strong>Kontrola podle váhy:</strong> ${c.e.n} vážení za ${c.e.days} dní při příjmu ${f(r10(c.e.eat))} kcal ukazují na výdej asi ${f(c.e.m)} kcal, s přesností ±${f(c.e.half)}. První týden po změně kalorií se vynechává, protože se tehdy mění hlavně voda.</p>`:''}
  <p>Barva ukazuje, jak to sedí s fází ${P.n}${from?`, která běží od ${dm(from)}`:'.'}</p>${k?`<p><button class="bare" data-fix="0" style="padding-inline:0">Zrušit opravu podle váhy</button></p>`:''}${bmrHtml(b)}</details></section>`;
}
const bmrHtml=b=>`<p>${b?.est?`Bazál ${f(b.v)} kcal je odhad z výšky, věku a váhy.`:b?`Bazál ${f(b.v)} kcal je ${b.own?'zadaný ručně':'z InBody'} ${dmy(b.d)}.`:'Bazál zatím chybí.'}</p><button class="bare" data-tdlg="bmr" style="padding-inline:0">${b?'Změnit bazál':'Zadat bazál'}</button>`;
// Kontrola výpočtu podle váhy: co by váha měla dělat při spočítaném rozdílu a co dělá. Opravu nabídne až po 14 zapsaných dnech.
const NEED=14;
function checkHtml(c){
  if(!c.e||c.avg===null)return'';const dif=c.e.m-c.avg;if(Math.abs(dif)<=250)return c.u.n>=NEED?'<p class="dim note">Váha výpočtu odpovídá.</p>':'';
  const plan=(c.e.eat-c.avg)/1100,kgw=x=>`${sg(Math.round(x*10)/10,1)||'0'} kg`,to=Math.max(-600,Math.min(600,r50(c.k+dif)));
  return`<details class="warn chk"><summary>Váha říká něco jiného</summary><p>Podle tohohle výpočtu by se měla měnit asi o ${kgw(plan)} za týden, ale mění se o ${kgw(c.e.wk)}. ${dif>0?'Nejčastěji to znamená, že ve skutečnosti jíš míň, než máš nastaveno, nebo se hýbeš víc, než je zapsáno.':'Nejčastěji to znamená, že jíš víc, než máš nastaveno, nebo hodinky a kroky ukazují moc.'} Krátkodobě to dělá i voda.${c.u.n>=NEED?'':` Až budeš mít zapsaných ${NEED} dní (zatím ${c.u.n}), nabídnu opravu výpočtu.`}</p>${c.u.n>=NEED&&to!==c.k?`<button class="tsave" data-fix="${to}">Opravit výpočet na ${sg(to,0)||'0'} kcal denně</button>`:''}</details>`;
}
const NAMES=[['b','Bílkoviny'],['s','Sacharidy'],['t','Tuky'],['kcal','Kalorie']];
const offer=a=>a.n?`<div class="tw plan"><table><thead><tr><th></th><th>teď</th><th>nově</th><th></th></tr></thead><tbody>${NAMES.filter(x=>isN(a.g.v[x[0]])).map(([k,l])=>{const o=a.g.v[k],v=a.n[k],u=k==='kcal'?'':' g';return`<tr class="${o===v?'':'chg'}"><th>${l}</th><td class="num">${f(o)}${u}</td><td class="num"><b>${f(v)}${u}</b></td><td class="num">${o===v?'stejně':sg(v-o)+u}</td></tr>`}).join('')}</tbody></table></div><button class="go tsave" data-accept>Nastavit nová makra</button><p class="note">Nová čísla si pak přepiš i do kalorické aplikace.</p>`:'';

// Snědeno proti nastaveným makrům
const foodHtml=(v,g)=>`<section class="sday fday" aria-label="Snědeno"><div class="row"><b class="x">Snědeno ${f(v.kcal)} kcal</b><button type="button" data-fed>Upravit</button></div><div class="six">${GM.filter(([k])=>isN(v[k])).map(([k,l],i)=>`<div class="${i<3?'big':''}"><b class="num">${f(v[k])} g</b>${l.replace(' (g)','')}${isN(g?.[k])?`<small>z ${f(g[k])} g</small>`:''}</div>`).join('')}</div></section>`;
// Kontrola a uložení jídla. pre = čísla ze screenshotu {v, sure, date, dateSure, sum}, more = kolik screenshotů ještě čeká
function foodForm(id,pre,more=[],no=''){
  const dl=$('#tdlg'),old=id?at('strava',id):null,v=pre?pre.v:old||{},chk=k=>pre&&(v[k]==null||!pre.sure[k]),todo=pre?FM.filter(([k])=>chk(k)).length+(pre.dateSure?0:1):0;dl.dataset.kind='jidlo';dl.oninput=null;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">${pre?'Jídlo ze screenshotu':'Snědené jídlo'}${no}</h2>${pre?`<div class="verdict ${todo?'todo':'up'}" role="status"><b>${todo?'Zkontroluj oranžová čísla':'Přečteno'}</b>${pre.sum?`Makra dávají dohromady ${f(pre.sum)} kcal, to s přečtenými kaloriemi nesedí.`:todo?'Nepodařilo se je přečíst jistě, nebo na screenshotu nejsou.':'Porovnej čísla se screenshotem a ulož je.'}</div>`:''}
  <label class="f">Datum<input type="date" id="g-d" required max="${today()}" value="${pre?pre.date||'':id||today()}" class="${pre&&!pre.dateSure?'chk':''}">${pre&&!pre.dateSure?`<small class="hint">${pre.date?'zkontroluj':'nepřečteno, doplň'}</small>`:''}</label><p class="hint" id="g-over" role="status"></p>
  <div class="four">${FM.map(([k,l])=>`<label class="f">${l}<input id="g-${k}" inputmode="decimal" autocomplete="off" class="${chk(k)?'chk':''}" value="${s(v[k])}">${chk(k)?`<small class="hint">${v[k]==null?'nepřečteno':'zkontroluj'}</small>`:''}</label>`).join('')}</div><p class="dim note">Co nevíš, nech prázdné. Stačí kalorie.</p>
  <p id="g-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">${more.length?'Uložit a další':'Uložit'}</button><button type="button" data-gx>Zrušit</button></div>${old&&!pre?'<button type="button" class="bare rmday" data-gdel>Smazat jídlo dne</button>':''}</form>`;
  if(!dl.open)dl.showModal();dl.scrollTop=0;
  for(const x of dl.querySelectorAll('.chk'))x.addEventListener('input',()=>{x.classList.remove('chk');x.parentNode.querySelector('.hint')?.remove()},{once:true});
  const over=()=>{const d=$('#g-d').value,o=d&&d!==(pre?'':id)?at('strava',d):null;$('#g-over').textContent=o?`${dm(d)} už máš zapsáno ${f(o.kcal)} kcal. Uložením to přepíšeš.`:''};$('#g-d').onchange=over;over();
  const done=(d,x,m)=>{const was=at('strava',d)??null,back=id&&!pre&&d!==id?at('strava',id):null;if(back)put('telo-strava',id,null);put('telo-strava',d,x);const y=scrollY;body();
    if(more.length)foodScan(more);else{dl.close();scrollTo(0,y);toast(m,()=>{put('telo-strava',d,was);if(back)put('telo-strava',id,back);body()})}};
  dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('gx'in b.dataset)dl.close();if('gdel'in b.dataset){more=[];done(id,null,'Jídlo smazáno')}};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const d=$('#g-d').value,o={};if(!d||d>today())return $('#g-err').textContent='Zkontroluj datum.';
    for(const[k,,hi]of FM){const t=$('#g-'+k).value.trim();o[k]=t?num(t):null;if(t&&(o[k]===null||o[k]<0||o[k]>hi)||k==='kcal'&&!(o[k]>0)){$('#g-err').textContent=k==='kcal'&&!t?'Doplň kalorie.':'Zkontroluj označené číslo.';return $('#g-'+k).focus()}}
    done(d,o,`Jídlo uloženo: ${f(o.kcal)} kcal, ${d===today()?'dnes':dm(d)}`)};
}
// Přečte screenshoty jeden po druhém. Každý se ukládá zvlášť až po kontrole.
let foodAll=0;
async function foodScan(files,start){
  if(start)foodAll=files.length;const[file,...more]=files,dl=$('#tdlg'),me=++run,no=foodAll>1?` ${foodAll-more.length} z ${foodAll}`:'';dl.dataset.kind='jidlo';dl.oninput=null;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Jídlo ze screenshotu${no}</h2><p id="g-say" role="status">Otevírám…</p><div class="ocrb" id="g-bar" style="background:var(--soft)"><i></i></div><p class="dim note">Obrázek zůstane v telefonu. Poprvé se stáhne čtečka, nejvýš ${INBODY.MB} MB, pak to jde i bez internetu.</p><div class="row" style="margin-top:16px"><button type="button" class="x" data-gx>Zrušit</button></div></form>`;
  dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('gx'in b.dataset)dl.close();if('again'in b.dataset)pickFood();if('skip'in b.dataset)foodScan(more);if('hand'in b.dataset)foodForm(today(),null,more)};
  if(!dl.open)dl.showModal();
  let r=null,er='';try{r=await JIDLO.scan(file,(m,p)=>{if(me!==run)return;if($('#g-say').textContent!==m+'…')$('#g-say').textContent=m+'…';$('#g-bar').firstChild.style.width=Math.round(p*100)+'%'})}catch(e){er=typeof e==='string'?e:'Čtení se nepovedlo. Zkus to znovu.'}
  if(me!==run)return;if(r)return foodForm(null,r,more,no);
  INBODY.stop();$('#g-bar').hidden=true;$('#g-say').textContent=er;$('#g-say').className='note bad';
  $('.row',dl).insertAdjacentHTML('afterbegin',more.length?'<button type="button" class="go x" data-skip>Další screenshot</button>':'<button type="button" class="go x" data-again>Vybrat jiný</button><button type="button" class="x" data-hand>Zapsat ručně</button>');
}
function pickFood(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.hidden=true;i.onchange=()=>{const l=[...i.files];i.remove();if(l.length)foodScan(l,1)};document.body.append(i);i.click()}

// Výsledek jednoho dne: co je zapsáno, plus nebo minus a makra proti cíli
let kr={d:'',v:''};
// Spánek: telo/spanek, hodiny podle dne probuzení. Uloží se rovnou klepnutím.
const SP=[5,6,6.5,7,7.5,8,8.5,9];let openS=false;
const sleeps=()=>log('spanek').filter(x=>isN(x.v)),hod=x=>f(Math.round(x*10)/10)+' h',nights=n=>word3(n,'1 noc',`${n} noci`,`${n} nocí`);
const sleepAvg=a=>{const l=sleeps().filter(x=>x.d>=a&&x.d<=plus(a,6)).map(x=>x.v);return l.length?{v:mean(l),n:l.length}:null};
function sleepTile(d,card){
  const v=at('spanek',d),q=sleepAvg(monday(d)),pick=!isN(v)||openS;
  return card('s','Spánek',isN(v)?hod(v):'',pick?`<p class="dim">Kolik hodin jsi spal${d===today()?' dnes v noci':' tu noc'}?</p><div class="spb">${SP.map(x=>`<button data-sp="${x}" aria-pressed="${x===v}">${f(x)}</button>`).join('')}</div><div class="krs"><label for="t-sp">Jinak</label><input id="t-sp" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Třeba 7,25"><button data-spo>Uložit</button></div><p id="e-sp" class="er" role="alert"></p>${isN(v)?'<button class="bare" data-sp="">Smazat zápis</button>':''}`
    :`<div class="row"><span class="x dim">${q?`Průměr týdne ${hod(q.v)} (${nights(q.n)})`:''}</span><button class="bare" data-spe>Upravit</button></div>`);
}
function saveSp(t){
  const d=B.d,old=at('spanek',d)??null,v=t===''?null:num(t),re=()=>{const y=scrollY;document.activeElement?.blur();body();scrollTo(0,y)};
  if(t!==''&&!(v>=0.5&&v<=20))return $('#e-sp').textContent='Zkontroluj počet hodin.';
  openS=false;put('telo-spanek',d,v);re();toast(v===null?'Spánek smazán':`Uloženo: ${hod(v)} spánku`,()=>{put('telo-spanek',d,old);re()});
}
function sleepWeek(){
  const m=monday(today()),a=sleepAvg(m),p=sleepAvg(plus(m,-7)),z=a&&p?a.v-p.v:null;
  // Hranice 7 hodin: od ní výš je noc zelená, pod ní červená. Průměr má vlastní čáru.
  const D=Array.from({length:7},(_,i)=>plus(m,i)),V=D.map(d=>at('spanek',d)),top=Math.max(10,...V.filter(isN)),px=v=>(v/top*108).toFixed(0),ok=v=>Math.round(v*10)/10>=7?'s-ok':'s-lo';
  return`<section class="fbox slp"><div class="row gl">${h.hd('s','Spánek za týden','x')}<b class="num ${a?ok(a.v):''}">${a?hod(a.v):'–'}</b></div><div class="sbg"><div class="sbs">${['Po','Út','St','Čt','Pá','So','Ne'].map((l,i)=>{const d=D[i],v=V[i];return`<button data-spd="${d}" ${d>today()?'disabled':''} aria-label="${dm(d)}: ${isN(v)?hod(v)+(ok(v)==='s-ok'?', dost':', málo'):'nezapsáno'}"><span>${isN(v)?`<b class="num">${f(v)}</b><i class="${ok(v)}" style="height:${px(v)}px"></i>`:''}</span>${l}</button>`}).join('')}</div><i class="s7" style="top:${130-px(7)}px"></i><b class="s7t num" style="top:${130-px(7)}px">7 h</b>${a?`<i class="sav" style="top:${130-px(a.v)}px"></i><b class="spt num" style="top:${130-px(a.v)}px">⌀ ${f(Math.round(a.v*10)/10)}</b>`:''}</div>
  <div class="leg"><span><i class="s-ok"></i>7 h a víc</span><span><i class="s-lo"></i>míň než 7 h</span>${a?'<span><i class="s-av"></i>průměr týdne</span>':''}</div>
  <p class="dim note">${a?`Průměr za ${nights(a.n)} tento týden${z===null?'':Math.abs(z)<.1?', stejně jako minule':`, ${hod(Math.abs(z))} ${z>0?'víc':'míň'} než minulý týden`}. `:'Klepni na den a zapiš, kolik jsi spal. '}Dospělým se doporučuje aspoň 7 hodin.</p></section>`;
}
// Týden bez kalorií, když je jídlo skryté
function plainWeek(ws){
  const x=ws.at(-1),m=monday(today()),k=acts().filter(y=>y.d>=m&&y.d<=today()),kr=k.filter(y=>isN(y.v.kr)).map(y=>y.v.kr),n=k.reduce((q,y)=>q+(y.v.a?.length||0),0),c=(v,l)=>`<div><b class="num">${v}</b>${l}</div>`;
  return`<section class="fbox"><h2>Tento týden</h2><div class="six two">${c(x?.d===m?kg(x.avg)+' kg':'–','průměrná váha')}${c(x?.d===m&&x.z!==null?(sg(x.z)||'0')+' kg':'–','proti minulému')}${hid('a')?'':c(kr.length?f(Math.round(mean(kr))):'–','kroků denně')+c(f(n),word3(n,'aktivita','aktivity','aktivit'))}</div></section>`;
}
function tilesHtml(d){
  const w=at('vaha',d),fo=at('strava',d),m=at('aktivita',d)?.kc,k=isN(fo?.kcal)?fo.kcal:m,a=acts().find(x=>x.d===d)?.v,l=a?.a||[],own=h.trained().includes(d)&&!l.some(x=>x.dr==='gym'),day=d===today()?'dnes':'ten den';
  const card=(ico,t,v,x)=>KARTA('td:'+ico,`<section class="fbox zap z-${ico}"><div class="row"><svg viewBox="0 0 24 24" aria-hidden="true">${ZI[ico]}</svg><h2 class="x">${t}</h2>${v?`<b class="num">${v}</b><span class="z-ok" aria-label="zapsáno">✓</span>`:''}</div>${x}</section>`,v?'':'zapsat');
  return`${B.wasw&&!B.dw&&!openW?card('w','Ranní váha',`${kg(w)} kg`,'<button class="bare" data-wopen>Upravit</button>'):''}
  ${hid('s')?'':sleepTile(d,card)}
  ${hid('j')?'':card('f','Jídlo',isN(k)?`${f(k)} kcal`:'',isN(k)?`${mk(fo||{})?`<p class="dim">${mk(fo)}</p>`:''}<div class="btns"><button data-fday="${d}">Upravit</button><button data-food>Nový screenshot</button></div>`:`<p class="dim">Nahraj přehled dne z Kalorických tabulek, nebo zapiš kalorie sám.</p><div class="btns"><button class="go" data-food>Nahrát screenshot</button><button data-fday="${d}">Zapsat ručně</button></div>`)}
  ${hid('a')?'':card('a','Aktivita',a&&(isN(a.kr)||a.a)?isN(a.kr)?word3(a.kr,'1 krok',`${f(a.kr)} kroky`,`${f(a.kr)} kroků`):word3(l.length,'1 aktivita',`${l.length} aktivity`,`${l.length} aktivit`):'',`<div class="krs"><label for="t-kr">Kroky</label><input id="t-kr" inputmode="numeric" autocomplete="off" enterkeyhint="done" placeholder="Třeba 8000" value="${esc(kr.d===d?kr.v:s(a?.kr))}"><button class="go" data-krs="${d}">Uložit</button></div><p id="e-kr" class="er" role="alert"></p>
  ${l.length?`<ul class="akl">${l.map(x=>`<li><button data-tdlg="aktivita" data-id="${d}"><span class="x">${ACT[x.dr].n}</span><b class="num">${[isN(x.m)?f(x.m)+' min':'',isN(x.tk)?f(x.tk)+' kcal':''].filter(Boolean).join(', ')}</b><span class="dim">›</span></button></li>`).join('')}</ul>`:''}
  ${own?`<p class="dim">Posilovnu máš ${day} v Kalendáři. Přidej, jak dlouho trvala, ať se spočítá spáleno.</p>`:''}<button class="tsave" data-tdlg="aktivita" data-id="${d}" data-plus="${own?'gym':''}">+ ${own?'Přidat délku tréninku':l.length?'Přidat další aktivitu':'Přidat trénink nebo sport'}</button>`)}`;
}
function dayHtml(d){
  if(hid('j'))return'';const noA=hid('a');
  const c=spend(),a=acts().find(x=>x.d===d)?.v,g=goalOn(d),fd=at('strava',d),ate1=real(d)!==null,x=dayBalance(a||{},d,c),ph=phaseOn(d),P=PH[ph],q=x.z==null?null:band(x.z,ph),need=!g&&!ate1?'Nastav si denní makra.':!c.b?'Zadej bazál, pak to spočítám.':!massOn(d)?'Zapiš ranní váhu, pak to spočítám.':!a?.a&&!isN(a?.kr)?'Zapiš aktivitu a uvidíš, jestli jsi v plusu.':'Doplň u aktivity kroky.';
  denF=q&&!noA?ph:'';
  const eatM=GM.slice(0,3).some(([k])=>isN(fd?.[k])),mac=!eatM?'':GM.slice(0,3).map(([k,l])=>{const v=fd?.[k],t=g?.v[k];return isN(v)||isN(t)?`<div class="mb"><div class="row"><span class="x">${l.replace(' (g)','')}</span><span class="num">${isN(v)?`<b>${f(v)}</b>${isN(t)?` z ${f(t)}`:''}`:`cíl <b>${f(t)}</b>`} g</span></div><div class="xb"><i class="c-${k}" style="width:${isN(v)&&t?Math.min(100,v/t*100).toFixed(0):0}%"></i></div></div>`:''}).join('');
  const rest=GM.slice(3).filter(([k])=>isN(fd?.[k])||isN(g?.v[k])).map(([k,l])=>`${l.replace(' (g)','')} ${isN(fd?.[k])?f(fd[k])+(isN(g?.v[k])?` z ${f(g.v[k])}`:''):f(g.v[k])} g`).join(' · ');
  return`<section class="fbox daycard"><div class="row gl"><h2 class="x">Výsledek dne</h2>${q&&!noA?`<b class="num ${q.c}">${balT(x.z)} kcal</b><span class="zt ${q.c}">${q.t}</span>`:''}</div>
  ${noA?'':q?osa(x.z,ph,`${balT(x.z)} kcal, ideál ${ideal(ph)}, 0 znamená snědeno stejně jako spáleno`,'0: snědeno stejně jako spáleno'):`<p class="dim note">${need}</p>${c.b?'':'<button class="tsave" data-tdlg="bmr">Zadat bazál</button>'}`}
  <div class="six two"><div><b class="num">${x.inn===null?'–':f(x.inn)}</b>${ate1?'snědeno':'jídlo podle maker'}</div>${noA?`<div><b class="num">${isN(g?.v.kcal)?f(g.v.kcal):'–'}</b>cíl</div>`:`<div><b class="num">${x.out==null?'–':'~'+f(r50(x.out))}</b>spáleno</div>`}</div>
  ${mac?`<div class="mbs">${mac}</div>${rest?`<p class="dim note">${rest}</p>`:''}`:g&&mk(g.v)?`<p class="mno"><b>${ate1?'Makra tenhle den nemáš zapsaná.':'Cíl na den'}</b><span class="num">${mk(g.v)}</span></p>`:''}
  <button class="bare" data-tdlg="cile" ${at('cile',today())?`data-id="${today()}"`:''} style="padding-inline:0">${g?'Změnit denní makra':'Nastavit denní makra'}</button></section>`;
}
// Týdenní rada jedním řádkem, celá je v Týdnu
const ZI={w:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 11a4.2 4.2 0 0 1 8 0zM12 11l1.2-2"/>',f:'<path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M18 21V3c-2.6 1-4 4-4 8v2h4"/>',s:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z"/>',a:'<path d="M3 17V9l3 1.5L9 7l4 5 6 1.5c1.5.4 2 1.5 2 3.5zM3 17h18"/>'};
// Rychlý zápis kroků, aktivity dne zůstanou
function saveKr(d){
  const t=$('#t-kr').value.trim().replace(/\s/g,''),old=at('aktivita',d)??null,o=old?norm(old):{},v=/^\d+$/.test(t)?+t:NaN;
  if(!(v<=120000)&&(t||!isN(o.kr)))return $('#e-kr').textContent=t?'Kroky: zkontroluj číslo.':'Napiš počet kroků.';
  if(t){o.kr=v;o.a??=[]}else delete o.kr;const now=isN(o.kr)||o.a?.length||isN(o.kc)?o:null;
  document.activeElement?.blur();kr={d:'',v:''};put('telo-aktivita',d,now);const re=()=>{const y=scrollY;body();scrollTo(0,y)};re();toast(t?`Uloženo: ${f(v)} kroků`:'Kroky smazány',()=>{put('telo-aktivita',d,old);re()});
}
function adviceLine(a){const v=a?verdict(a):{c:'none',t:'Začni ranní váhou'};return`<button class="advl v-${v.c}" data-tt="t"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[v.c]}</svg><span class="x"><small>Rada na tento týden</small><b>${v.t}</b></span><span>›</span></button>`}
function screen(){
  if(location.hash==='#vaha-tyden'){history.replaceState(null,'','#vaha');tab='t'}
  if(tab==='t'&&hid('j'))tab='v';
  if(data.vaha||data.cile)seenAdv();
  if(tab==='i'&&hid('i'))tab='d';
  B=B||store.get('telo-form',null)||form(today());if(!B.dw&&!B.df&&B.auto&&B.auto!==today())B=form(today());if(B.d===today())B.auto=today();
  const F=(id,l,ph='')=>`<label class="f">${l}<input id="t-${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${esc(B[id])}"></label>`;
  $('#app').innerHTML=`${h.head('telo')}
  <main class="in vaha">${h.hd('tv','Tělo','pt')}<div class="seg" role="group" aria-label="Tělo">${[['d','Dnes'],['v','Váha'],['t','Jídlo'],['i','InBody']].filter(([k])=>k==='i'?!hid('i'):k!=='t'||!hid('j')).map(([k,l])=>`<button data-tt="${k}" aria-pressed="${k===tab}">${l}</button>`).join('')}</div><p class="dim tsub" id="t-sub"></p>${tab!=='d'?'':`<div class="row dnav"><button data-dd="-1" aria-label="Předchozí den">‹</button><label class="x"><b>${B.d===today()?'Dnes':B.d===plus(today(),-1)?'Včera':cap(asDate(B.d).toLocaleDateString('cs-CZ',{weekday:'long'}))}</b><span class="num">${dm(B.d)} ▾</span><input id="t-d" type="date" max="${today()}" value="${B.d}" aria-label="Jiný den"></label><button data-dd="1" ${B.d<today()?'':'disabled'} aria-label="Další den">›</button></div>${B.wasw&&!B.dw&&!openW?'':`<section class="wbox">${h.hd('w','Ranní váha')}
  <div class="wt"><button data-tw="-0.1" aria-label="Ubrat 0,1 kg">−</button><input id="t-w" aria-label="Ranní váha v kg" enterkeyhint="done" inputmode="decimal" autocomplete="off" placeholder="${s(weights().pop()?.v)}" value="${esc(B.w)}"><button data-tw="0.1" aria-label="Přidat 0,1 kg">+</button><button class="go" data-tsave="w" aria-label="${B.wasw?'Uložit změnu':'Uložit váhu'}">Uložit</button></div>
  <p id="e-w" class="er" role="alert"></p></section>`}`}
  ${STRAVA?`<section class="fbox"><h2>Strava ${B.d===today()?'dnes':dm(B.d)}</h2><div class="four">${F('kcal','Kalorie (kcal)')}${F('b','Bílkoviny (g)')}${F('s','Sacharidy (g)')}${F('t','Tuky (g)')}</div>
  <p id="e-f" class="er" role="alert"></p><button class="go tsave" data-tsave="f">${B.wasf?'Uložit změny':'Uložit stravu'}</button></section>`:''}<div id="t-body"></div></main>`;
  body();
}
function body(){
  const el=$('#t-body');if(!el)return;
  const w=weights(),lw=w[w.length-1],ws=weeks(),pn=PH[phaseOn(today())],adv=advice(ws),lk=ws.filter(x=>x.n>=4).pop(),g=goalOn(today()),ib=log('inbody'),li=ib.filter(x=>x.d!==H0).pop(),st=log('strava'),cl=log('cile');
  $('#t-sub').textContent=lw?`Naposledy ${kg(lw.v)} kg, ${lw.d===today()?'dnes':dmy(lw.d)}`:'Zapiš první ranní váhu.';
  const card=(v,l,m,c='')=>`<div class="${c}"><b class="num">${v}</b>${l}<small>${m}</small></div>`;
  const kPrum=!h.nast('vk_prum'),kOds=!h.nast('vk_ods');
  const n=new Date(),m0=new Date(n.getFullYear(),n.getMonth()-mon,1),len=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),lead=(m0.getDay()+6)%7;
  const inM=w.filter(x=>x.d.slice(0,7)===key(m0).slice(0,7)),vals=inM.map(x=>x.v),lo=Math.min(...vals),hi=Math.max(...vals),by=new Map(w.map(x=>[x.d,x.v])),ate=new Set(STRAVA?st.map(x=>x.d):[]);
  const mac=st[st.length-1],mm=mac?[['Bílkoviny',mac.v.b,4],['Sacharidy',mac.v.s,4],['Tuky',mac.v.t,9]]:[],full=mm.length&&mm.every(x=>isN(x[1])),sum=mm.reduce((a,x)=>a+x[1]*x[2],0);
  // Pod číslem změna proti předchozímu skenu: zlepšení zelené s fajfkou, zhoršení červené, údaje bez jasného směru šedé
  const c=(x,k)=>{const v=x.v[k],p=isN(v)&&x.d!==H0?ib.filter(q=>q.d!==H0&&q.d<x.d&&isN(q.v[k])).pop():null,z=p?r2(v-p.v[k]):null,g=SMER(k),t=z&&g?z*g>0?1:-1:0;
    return`<td>${isN(v)?f(v)+JED(k):typeof v==='string'?esc(v):'–'}${z===null?'':`<small class="${t>0?'up':t<0?'dn':''}">${z?`<span aria-hidden="true">${z>0?'▲':'▼'} </span>${sg(z)}${JED(k)}${t>0?' ✓':''}<span class="vh">${t>0?' lepší':t<0?' horší':''}</span>`:'beze změny'}</small>`}</td>`};
  const table=(cols)=>`<div class="tw"><table><thead><tr><th>Sken</th>${cols.map(x=>`<th>${x[2]===0?x[1]:`<button class="bare ibq" data-ibh="${x[0]}" aria-label="${x[1]}, vysvětlení">${x[1]}${INF}</button>`}</th>`).join('')}</tr></thead><tbody>${[...ib].reverse().map(x=>`<tr><th><button class="bare" data-ibs="${x.d}">${dmy(x.d).replace(/20(\d\d)$/,'$1')}</button></th>${cols.map(q=>c(x,q[0])).join('')}</tr>`).join('')}</tbody></table></div>`;
  const facts={v:`<div class="six st hl">${card(lk?kg(lk.avg)+' kg':'–','průměr týdne',lk?`od ${dm(lk.d)}`:'až po 4 váženích')}${card(lk&&lk.z!==null?sg(lk.z)||'0':'–','změna (kg)','proti minulému',lk&&lk.z!==null?'w-'+lk.k:'')}${card(lw?kg(lw.v)+' kg':'–','naposledy',lw?dm(lw.d):'')}</div>`};
  const tips=()=>`${KARTA('tj:makra',`<details><summary>Jak se makra měnila</summary><ul class="rows">${[...cl].reverse().map(({d,v})=>`<li><button class="ex" data-tdlg="cile" data-id="${d}"><span class="x"><b class="num">${f(v.kcal)} kcal</b><small>${mk(v)?mk(v)+'<br>':''}od ${dmy(d)}${v.note?', '+esc(v.note):''}</small></span></button></li>`).join('')}</ul></details>`)}
  ${KARTA('tj:kdy',`<details><summary>Kdy kalorie měnit</summary><ul class="tips"><li>Važ se každé ráno po záchodě, rozhoduje průměr týdne, ne jeden den.</li>${pn===PH.bulk?'<li>Cíl je růst o 0,15 až 0,3 kg za týden.</li><li>Když průměr nevyroste aspoň o 0,15 kg, přidej 100 kcal, to je 25 g sacharidů.</li><li>Když roste dva týdny po sobě o víc než 0,3 kg, uber 100 až 150 kcal, taky ze sacharidů.</li>':pn===PH.cut?'<li>Cíl je pokles o 0,3 až 0,7 kg za týden. První týden často zmizí víc, je to hlavně voda.</li><li>Když dva týdny po sobě klesá míň než o 0,3 kg, uber 100 kcal, to je 25 g sacharidů.</li><li>Když dva týdny po sobě klesá o víc než 0,7 kg, přidej 100 kcal, ať neztrácíš svaly.</li><li>Pod bazál nechoď.</li>':'<li>Cíl je, aby se průměr nehýbal o víc než 0,15 kg za týden.</li><li>Když dva týdny po sobě roste víc, uber 100 kcal, to je 25 g sacharidů.</li><li>Když dva týdny po sobě klesá víc, přidej 100 kcal.</li>'}<li>Měň jednu věc najednou a nech ji běžet aspoň 1 až 2 týdny.</li></ul></details>`)}
  ${(data.plan?.sections||[]).map((x,i)=>KARTA('tj:plan'+i,`<details><summary>${esc(x.h)}</summary><ul class="tips">${x.items.map(y=>`<li>${esc(y)}</li>`).join('')}</ul></details>`)).join('')}`;
  const den=tab==='d'?`${tilesHtml(B.d)}${KARTA('td:den',dayHtml(B.d))}${KARTA('td:rada',hid('j')?'':adviceLine(adv))}${KARTA('td:spt',hid('s')?'':sleepWeek())}`:'';
  // Karta s rozepsaným číslem zůstane, jak je, ostatní se vymění
  const pise=den&&['t-kr','t-sp'].includes(document.activeElement?.id)&&el.contains(document.activeElement)?document.activeElement.closest('[data-karta]'):null;
  if(pise){const t=document.createElement('div');t.innerHTML=den;for(const x of[...t.children]){const o=[...el.children].find(y=>y.dataset.karta===x.dataset.karta);if(o&&o!==pise)o.replaceWith(x)}}
  else el.innerHTML=tab==='d'?den:tab==='t'?`${KARTA('tj:rada',`<div id="t-adv">${eatHtml(adv)}</div>`)}${KARTA('tj:faze',hid('i')?'':radaHtml())}${hid('a')?'':KARTA('tj:stav',stateHtml(ws,g),pn.n)+KARTA('tj:akt',actHtml())}${tips()}  ${STRAVA?`<h2>Strava</h2>${st.length?`${full&&sum?`<p class="dim">Rozdělení energie ${dmy(mac.d)}</p><div class="mac" aria-hidden="true">${mm.map((x,i)=>`<i class="c${i+1}" style="flex-grow:${x[1]*x[2]}"></i>`).join('')}</div><div class="leg">${mm.map((x,i)=>`<span><i class="c${i+1}"></i>${x[0]} ${f(x[1])} g, ${Math.round(x[1]*x[2]/sum*100)} %</span>`).join('')}</div>`:''}
  <ul class="rows">${st.slice(-14).reverse().map(({d,v})=>{const q=goalOn(d);return`<li><button class="ex" data-day-open="${d}"><span class="x"><b class="num">${isN(v.kcal)?f(v.kcal)+' kcal':'kcal nezapsány'}</b><small>${dmy(d)}${isN(v.b)||isN(v.s)||isN(v.t)?`, B ${f(v.b)} · S ${f(v.s)} · T ${f(v.t)} g`:''}</small></span>${q&&isN(v.kcal)?`<span class="dim num">${v.kcal===q.v.kcal?'přesně cíl':sg(v.kcal-q.v.kcal)+' proti cíli'}</span>`:''}</button></li>`}).join('')}</ul>`:'<p class="dim">Zatím nic zapsaného.</p>'}`:''}`:tab==='v'?`${KARTA('tv:cisla',facts.v)}${KARTA('tv:tyden',hid('j')?plainWeek(ws):'')}
  ${KARTA('tv:vyvoj',`<section class="fbox"><h2>Vývoj váhy</h2><div class="seg" role="group" aria-label="Období grafu">${[['1','Měsíc'],['3','3 měsíce'],['0','Vše']].map(([k,l])=>`<button data-span="${k}" aria-pressed="${k===span}">${l}</button>`).join('')}</div>
  <p class="read num" id="r-w"></p><div class="plot" id="p-w"></div><div class="leg">${grafCo()==='p'?'':'<span><i class="c1"></i>Ranní váha</span>'}${grafCo()==='d'?'':'<span><i class="c2"></i>Průměr týdne</span>'}</div><details><summary>Jak graf číst</summary><p>Každý pruh je jeden týden, dole je datum pondělí.${span==='1'&&grafCo()!=='d'?' Nahoře je průměr týdne a rozdíl proti minulému.':''}</p></details></section>`,lw?kg(lw.v)+' kg':'')}
  ${KARTA('tv:cil',cilHtml(ws))}
  ${KARTA('tv:kal',`<section class="fbox"><h2>Kalendář vah</h2><div class="row pn" style="margin:0"><button data-mon="1" ${w[0]&&w[0].d<key(m0)?'':'disabled'}>‹ Starší</button><b class="x" style="text-align:center">${cap(m0.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}))}</b><button data-mon="-1" ${mon?'':'disabled'}>Novější ›</button></div>
  <div class="cal wcal ${kPrum?'':'bezt'} ${kOds?'':'bezo'}">${['Po','Út','St','Čt','Pá','So','Ne',...(kPrum?['Týden']:[])].map(x=>`<span>${x}</span>`).join('')}${Array.from({length:Math.ceil((lead+len)/7)},(_,r)=>{
    const q=ws.find(x=>x.d===key(shift(m0,r*7-lead)));
    return Array.from({length:7},(_,c)=>{const i=r*7+c-lead;if(i<0||i>=len)return'<i></i>';const d=key(shift(m0,i)),v=by.get(d);
      return`<button data-day-open="${d}" ${d>today()?'disabled':''} class="num ${isN(v)?'h'+(hi>lo?Math.min(5,1+Math.floor((v-lo)/(hi-lo)*5)):3):''} ${d===today()?'now':''}" aria-label="${dmy(d)}${isN(v)?', '+kg(v)+' kg':', bez váhy'}${ate.has(d)?', strava zapsaná':''}"><small>${i+1}${ate.has(d)?' •':''}</small>${isN(v)?kg(v):''}</button>`}).join('')
      +(!kPrum?'':q?`<div class="wk num w-${q.k}"><b>${kg(q.avg)}</b>${q.z===null?'':sg(q.z)}</div>`:'<div></div>')}).join('')}</div>
  ${kOds?`<div class="leg"><span class="scale">nižší <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><i class="h5"></i> vyšší váha</span></div>`:''}
  ${kPrum?`<details><summary>Co znamenají barvy</summary><p>Vpravo je průměr týdne a o kolik kg je to víc nebo míň než minulý týden. <b class="t-ok">Zelená</b> je v cíli fáze, oranžová a červená mimo něj. Teď je cíl ${pn.r}. Klepnutím na den ho otevřeš a opravíš.</p></details>`:''}</section>`,cap(m0.toLocaleDateString('cs-CZ',{month:'long'})))}
  ${KARTA('tv:tydny',ws.length?`<section class="fbox"><h2>Průměry po týdnech</h2><ul class="rows">${ws.slice(-8).reverse().map(x=>`<li><span class="x"><b class="num">${kg(x.avg)} kg</b><small>${dm(x.d)} – ${dm(key(shift(asDate(x.d),6)))}, ${x.n}× váženo</small></span><span class="num">${x.z===null?'':sg(x.z)+' kg'}</span><span class="tag w-${x.k}">${x.l}</span></li>`).join('')}</ul></section>`:'',ws.length?kg(ws.at(-1).avg)+' kg':'')}
`:ibHtml(ib,li,table);
  $('.osa [aria-pressed=true]')&&(o=>{const p=o.querySelector('[aria-pressed=true]');o.scrollLeft=p.dataset.ibs===li?.d?1e4:p.offsetLeft-o.clientWidth/2+p.offsetWidth/2})($('.osa'));
  draw();
}
/* ---------- grafy ---------- */
const day=d=>Math.round(asDate(d).getTime()/864e5);
function plot(box,read,series,o){
  const el=$(box);if(!el)return;const pts=series.flatMap(q=>q.pts);if(!pts.length){el.textContent='Zatím žádná data.';return}
  const W=el.clientWidth||340,HH=o.h||(o.weeks?260:220),l=40,r=o.weeks?4:14,b=26,t=o.weeks&&(W-44)/o.weeks.length>=44?48:16,xs=pts.map(p=>p.x),ys=[...pts.map(p=>p.y),...(isN(o.cil)?[o.cil]:[])],x0=o.x0??Math.min(...xs),x1=o.x1??Math.max(...xs),wk=o.weeks||[];
  const st=o.step||((Math.max(...ys)-Math.min(...ys))>4?2:1)*.5,y0=o.zero?0:Math.floor((Math.min(...ys)-.1)/st)*st,y1=Math.ceil((Math.max(...ys)+.1)/st)*st;
  const X=x=>o.weeks?l+(x-x0+.5)/(x1-x0+1)*(W-l-r):x1>x0?l+(x-x0)/(x1-x0)*(W-l-r-12)+6:(W+l)/2,Y=y=>t+(y1-y)/(y1-y0)*(HH-t-b);let g='';
  const ww=wk.length?(W-l-r)/wk.length:0,every=Math.ceil(46/(ww||46));
  wk.forEach((q,i)=>{const a=l+i*ww;g+=`<rect x="${a}" y="0" width="${ww}" height="${HH-b}" class="${i%2?'wb':'wa'}"/>`+(i?`<line x1="${a}" x2="${a}" y1="0" y2="${HH-b+6}" class="ws"/>`:'')+((wk.length-1-i)%every?'':`<text x="${a+ww/2}" y="${HH-6}" text-anchor="middle">${dm(q.d)}</text>`)+(t>40&&q.avg?`<text x="${a+ww/2}" y="18" text-anchor="middle" class="v">${kg(q.avg)}</text>`+(q.z===null?'':`<text x="${a+ww/2}" y="35" text-anchor="middle" class="z-${q.k}">${sg(q.z)}</text>`):'')});
  for(let y=y0;y<=y1+1e-9;y+=st)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(y)}" y2="${Y(y)}" class="gr"/><text x="${l-6}" y="${Y(y)+4}" text-anchor="end">${f(r2(y))}</text>`;
  const T=o.ticks||(()=>{const k=Math.max(2,Math.min(5,Math.floor(W/90),x1-x0+1));return Array.from({length:x1>x0?k:1},(_,i)=>Math.round(x0+(x1-x0)*i/(k-1||1)))})();
  const lab=x=>{const d=new Date(x*864e5+432e5);return o.rok?`${d.getUTCDate()}. ${d.getUTCMonth()+1}. ${String(d.getUTCFullYear()).slice(2)}`:d.getUTCDate()+'. '+(d.getUTCMonth()+1)+'.'};
  // Datum s rokem je dlouhé: poslední a první zůstanou, mezi ně jen co se vejde
  if(o.rok){const v=[...T].sort((a,b)=>b-a),k=[];for(const x of[v[0],v.at(-1),...v.slice(1,-1)])if(x!==undefined&&!k.includes(x)&&k.every(y=>Math.abs(X(x)-X(y))>=74))k.push(x);T.splice(0,T.length,...k.sort((a,b)=>a-b))}
  if(!o.weeks)T.forEach((x,i)=>{g+=`<text x="${X(x)}" y="${HH-6}" text-anchor="${T.length>1&&i===0?'start':T.length>1&&i===T.length-1?'end':'middle'}">${lab(x)}</text>`});
  if(isN(o.cil))g+=`<line x1="${l}" x2="${W-r}" y1="${Y(o.cil)}" y2="${Y(o.cil)}" class="cilc"/><text x="${W-r-4}" y="${Y(o.cil)-6}" text-anchor="end" class="cilt">cíl ${f(o.cil)} kg</text>`;
  for(const q of series){if(q.bars)for(const s of q.pts)g+=`<line x1="${X(Math.max(s.x,x0))}" x2="${X(Math.min(s.e,x1))+(s.e>s.x?0:4)}" y1="${Y(s.y)}" y2="${Y(s.y)}" stroke="var(--${q.c})" stroke-width="4" stroke-linecap="round"/>`;
    else{if(q.plocha&&q.pts.length>1)g+=`<polygon points="${X(q.pts[0].x)},${HH-b} ${q.pts.map(p=>X(p.x)+','+Y(p.y)).join(' ')} ${X(q.pts.at(-1).x)},${HH-b}" fill="var(--${q.c})" opacity=".16"/>`;g+=`<polyline points="${q.pts.map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="none" stroke="var(--${q.c})" stroke-width="2" stroke-linejoin="round"/>`+q.pts.map((p,i,l)=>`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="var(--${q.c})"/>`+(o.labels&&(l.length<7||i%Math.ceil(l.length/5)===(l.length-1)%Math.ceil(l.length/5))?`<text class="v" x="${X(p.x)}" y="${Y(p.y)-10}" text-anchor="${p.x===x0?'start':p.x===x1?'end':'middle'}">${f(p.y)}</text>`:'')).join('')}}
  el.innerHTML=`<svg width="${W}" height="${HH}" role="img" aria-label="${esc(o.label)}">${g}<line class="cr" y1="${t}" y2="${HH-b}" hidden/></svg>`;
  const main=series.find(q=>!q.bars).pts,cr=el.querySelector('.cr'),show=(p,on)=>{$(read).textContent=o.read(p);cr.toggleAttribute('hidden',!on);cr.setAttribute('x1',X(p.x));cr.setAttribute('x2',X(p.x))};
  show(main[main.length-1],false);
  el.onpointermove=el.onpointerdown=e=>{const bx=el.getBoundingClientRect(),px=(e.clientX-bx.left)*W/(bx.width||W);show(main.reduce((a,p)=>Math.abs(X(p.x)-px)<Math.abs(X(a.x)-px)?p:a),true)};
}
// Kdy bude na cílové váze (telo/profil.cilv): přímka přes týdenní průměry za posledních 6 týdnů
let openC=false;
function cilHtml(ws){
  const c=raw('profil').cilv,T=today(),l=ws.filter(x=>x.n>=2&&x.d>=plus(monday(T),-42)),a=l.at(-1);
  const form=`<div class="row cil"><input id="t-cil" class="x" inputmode="decimal" autocomplete="off" placeholder="Třeba 85" aria-label="Cílová váha v kg" value="${isN(c)?f(c):''}"><button class="go" data-cils>Uložit</button></div><p id="e-cil" class="er" role="alert"></p>`;
  let o='';
  if(isN(c)&&!openC){
    if(!a||a.d<plus(monday(T),-14))o='<p>Zvaž se tenhle týden aspoň dvakrát a spočítám to.</p>';
    else{const m=l.length,X=l.map(x=>(asDate(x.d)-asDate(l[0].d))/6048e5),mx=X.reduce((s,x)=>s+x,0)/m,my=l.reduce((s,x)=>s+x.avg,0)/m,q=X.reduce((s,x)=>s+(x-mx)**2,0),r=q?X.reduce((s,x,i)=>s+(x-mx)*(l[i].avg-my),0)/q:0,z=r2(c-a.avg),R=r2(r),t=R?z/r:0,when=asDate(plus(T,Math.max(0,Math.round(t*7))));
      o=Math.abs(z)<=.2?'<p class="big">Jsi na cílové váze.</p>':m<2?'<p>Potřebuju ještě jeden týden vážení, pak spočítám tempo.</p>'
        :!R||t<0?`<p>Zbývá <b class="num">${sg(z)} kg</b>, ale váha teď ${Math.abs(R)<.05?'stojí':'jde na druhou stranu'} (${R?sg(R):'0'} kg za týden).</p>`
        :`<p class="big">${t>104?'Za víc než 2 roky':t<=8?'Kolem '+when.toLocaleDateString('cs-CZ',{day:'numeric',month:'long',year:'numeric'}):cap(when.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}))}</p><p>Zbývá <b class="num">${sg(z)} kg</b> při tempu <b class="num">${sg(R)} kg</b> za týden.</p>`;
      if(m>1)o+=`<p class="dim note">Počítám z ${m} týdenních průměrů. ${m<4?'Je to zatím hrubý odhad, zpřesní se s dalšími týdny.':'Je to odhad, změní se s tempem.'}</p>`}
    o+='<button class="bare" data-cilo>Změnit cíl</button>'}
  else o=(isN(c)?'':'<p>Napiš, kolik chceš vážit, a odhadnu, kdy tam budeš.</p>')+form;
  return`<section class="fbox cilb"><h2>${isN(c)?`Kdy budeš na ${f(c)} kg`:'Cílová váha'}</h2>${o}</section>`}
function draw(){
  const w=weights(),n=new Date(),from=span==='0'?'':monday(key(new Date(n.getFullYear(),n.getMonth()-+span,n.getDate()))),q=w.filter(x=>x.d>=from),ws=weeks();
  if(q.length){
    // Každý týden má svůj pruh od pondělí do neděle, i když v něm žádná váha není
    const wl=[];for(let d=monday(q[0].d);d<=q[q.length-1].d;d=key(shift(asDate(d),7)))wl.push(ws.find(x=>x.d===d)||{d});
    const a=day(wl[0].d),co=grafCo();
    plot('#p-w','#r-w',[...(co==='p'?[{c:'c2',pts:wl.filter(x=>x.avg).map(x=>({x:day(x.d)+3,y:x.avg,d:x.d}))}]:[{c:'c1',pts:q.map(x=>({x:day(x.d),y:x.v,d:x.d}))}]),...(co?[]:[{c:'c2',bars:1,pts:wl.filter(x=>x.avg).map(x=>({x:day(x.d),e:day(x.d)+6,y:x.avg}))}])],{cil:h.nast('vg_cil')&&isN(raw('profil').cilv)?raw('profil').cilv:null,weeks:co==='d'?wl.map(x=>({d:x.d})):wl,x0:a,x1:a+wl.length*7-1,label:'Graf ranní váhy a týdenních průměrů, rozdělený po týdnech',read:p=>{if(co==='p')return`Týden od ${dmy(p.d)}: průměr ${kg(p.y)} kg`;const k=ws.find(x=>x.d===monday(p.d));return`${dmy(p.d)}: ${kg(p.y)} kg${k?', průměr týdne '+kg(k.avg)+' kg':''}`}})}
  else if($('#p-w'))$('#p-w').textContent='V tomhle období není žádná váha.';
  // Každé číslo má svůj graf, na jedné ose by se nedalo porovnat
  if($('#p-i')){const g=GRAF.find(q=>q[0]===ibGraf),l=log('inbody').filter(x=>x.d!==H0&&isN(x.v[ibGraf])),y=l.map(x=>x.v[ibGraf]),z=Math.max(...y)-Math.min(...y);
    plot('#p-i','#r-i',[{c:{svaly_kg:'c1',tuk_pct:'c2',vaha_kg:'c3'}[ibGraf],plocha:1,pts:l.map(x=>({x:day(x.d),y:x.v[ibGraf],d:x.d}))}],{h:190,step:z>10?5:z>4?2:1,labels:1,rok:1,ticks:l.map(x=>day(x.d)),label:`Graf: ${g[1]} podle InBody`,read:p=>`${dmy(p.d)}: ${f(p.y)} ${g[2]}`})}
}
document.addEventListener('toggle',e=>{if(e.target.dataset?.keep)store.set('telo-'+e.target.dataset.keep,e.target.open)},true);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if($('#p-w'))draw()},150)});

/* ---------- zápis ---------- */
const FL=[['w','Váha',30,300],['kcal','Kalorie',0,9999],['b','Bílkoviny',0,999],['s','Sacharidy',0,1999],['t','Tuky',0,999]];
function save(q){
  const v={},er=$('#e-'+q),d=B.d;er.textContent='';
  for(const[k,l,a,z]of FL.filter(x=>(x[0]==='w')===(q==='w'))){const t=String(B[k]).trim();v[k]=t?num(t):null;if(t&&(v[k]===null||v[k]<a||v[k]>z)){er.textContent=`${l}: zkontroluj číslo.`;$('#t-'+k).focus();return}}
  const kind=q==='w'?'vaha':'strava',old=at(kind,d)??null,now=q==='w'?v.w:Object.values(v).some(isN)?v:null;
  if(now===null&&old===null){er.textContent=q==='w'?'Napiš váhu.':'Vyplň aspoň kalorie.';return}
  const show=()=>{const n=form(d);for(const[k]of FL)if(k==='w'?q==='w':q!=='w')B[k]=n[k];B.wasw=n.wasw;B.wasf=n.wasf;B[q==='w'?'dw':'df']=0;keep();const y=scrollY;screen();scrollTo(0,y)};
  document.activeElement?.blur();put('telo-'+kind,d,now);openW=false;show();
  toast(now===null?'Záznam smazán':q==='w'?`Uloženo: ${kg(now)} kg, ${d===today()?'dnes':dm(d)}`:'Strava uložena',()=>{put('telo-'+kind,d,old);if(B.d===d)show();else body()});
}
// Malé i: co údaj znamená a kde v něm člověk je. Totéž otevře podržení prstu (info.js).
const INF='<i class="inf" aria-hidden="true">i</i>',ibI=(k,n)=>`<button class="ibi" data-ibh="${k}" aria-label="${n}, vysvětlení">${INF}</button>`;
const udaje=UDAJE({$,esc,f,isN,today,dmy,hodn:(v,p,k)=>hodn(v,p,k),profil:()=>raw('profil'),oprav:k=>cisloDialog(k),
  // Údaj z vybraného skenu, a když v něm chybí, tak z nejnovějšího, který ho má
  sken:k=>{const x=vybrany(),kk=[k,k+'_pct',k+'_kg'],ma=q=>q&&kk.some(y=>isN(q.v[y]));return ma(x)?x:log('inbody').filter(ma).pop()||x},
  uloz:l=>{for(const[k,v]of l)put('telo-profil',k,v);const y=scrollY;body();scrollTo(0,y)}});
const IB=[['vaha_kg','Váha (kg)'],['svaly_kg','Kosterní svaly (kg)'],['tuk_kg','Tuk (kg)'],['tuk_pct','Tuk (%)'],['bez_tuku_kg','Bez tuku (kg)'],['voda_l','Voda (l)'],['skore','Skóre'],['utrobni_tuk','Útrobní tuk'],['bmr_kcal','BMR (kcal)'],['pas_boky','Pas/boky'],['ruka_l_kg','Levá ruka (kg)'],['ruka_p_kg','Pravá ruka (kg)'],['trup_kg','Trup (kg)'],['noha_l_kg','Levá noha (kg)'],['noha_p_kg','Pravá noha (kg)'],['ruka_l_pct','Levá ruka (%)'],['ruka_p_pct','Pravá ruka (%)'],['trup_pct','Trup (%)'],['noha_l_pct','Levá noha (%)'],['noha_p_pct','Pravá noha (%)'],
  ['bilkoviny_kg','Bílkoviny (kg)'],['mineraly_kg','Minerály (kg)'],['bmi','BMI'],['smi','Index svalů SMI'],['obezita_pct','Stupeň obezity (%)'],['faze','Fázový úhel (°)'],['prijem_kcal','Doporučený příjem (kcal)'],
  ['cil_kg','Cílová váha (kg)'],['zmena_vaha','Doporučená změna váhy (kg)'],['zmena_tuk','Doporučená změna tuku (kg)'],['zmena_svaly','Doporučená změna svalů (kg)'],
  ...['kg','pct'].flatMap(u=>[['ruka_l','levá ruka'],['ruka_p','pravá ruka'],['trup','trup'],['noha_l','levá noha'],['noha_p','pravá noha']].map(([k,n])=>[`tuk_${k}_${u}`,`Tuk ${n} (${u==='kg'?'kg':'%'})`]))];
// Formulář po skupinách, první je otevřená vždycky
const SKUP=[['Hlavní čísla',k=>['vaha_kg','svaly_kg','tuk_kg','tuk_pct','skore','bmr_kcal'].includes(k)],['Svaly po částech těla',k=>/^(ruka|noha|trup)/.test(k)],['Tuk po částech těla',k=>/^tuk_(ruka|noha|trup)/.test(k)],['Ostatní čísla z listu',()=>true]];
// Tyhle dvě hodnoty můžou být záporné
const MINUS=['zmena_vaha','zmena_tuk'],znum=t=>{const m=/^([+\-−–]?)\s*(.+)$/.exec(t),v=m?num(m[2]):null;return v===null?null:m[1]&&m[1]!=='+'?-v:v};
// Přehled posledního skenu: [klíč, název, jednotka, 1 = víc je líp, -1 = míň je líp]
const LAST=[['Složení těla',[['vaha_kg','Váha','kg'],['svaly_kg','Kosterní svaly','kg',1],['tuk_kg','Tuk','kg',-1],['tuk_pct','Tuk','%',-1],['bez_tuku_kg','Hmota bez tuku','kg',1],['voda_l','Voda v těle','l'],['bilkoviny_kg','Bílkoviny','kg',1],['mineraly_kg','Minerály','kg']]],
  ['Hodnocení',[['skore','Skóre InBody','bodů',1],['bmi','BMI',''],['smi','Index svalů (SMI)','kg/m²',1],['utrobni_tuk','Útrobní tuk','úroveň',-1],['pas_boky','Poměr pas a boky','',-1],['obezita_pct','Stupeň obezity','%'],['faze','Fázový úhel','°',1]]],
  ['Energie a doporučení z listu',[['bmr_kcal','Bazál','kcal'],['prijem_kcal','Doporučený příjem','kcal'],['cil_kg','Cílová váha','kg'],['zmena_vaha','Změna váhy','kg'],['zmena_tuk','Změna tuku','kg'],['zmena_svaly','Změna svalů','kg']]]];
// Kam se má údaj hýbat: 1 nahoru, -1 dolů, 0 samo o sobě nic neříká
const SMER=k=>/^tuk_(ruka|noha|trup)/.test(k)?-1:/^(ruka|noha|trup)/.test(k)?1:LAST.flatMap(x=>x[1]).find(x=>x[0]===k)?.[3]||0;
// Jednotka za číslo do tabulky, pevná mezera drží číslo s jednotkou pohromadě
const JED=k=>{const u=/_pct$/.test(k)?'%':/^(tuk_)?(ruka|noha|trup)/.test(k)?'kg':LAST.flatMap(x=>x[1]).find(x=>x[0]===k)?.[2]||'';return!u||u==='úroveň'?'':u==='°'?u:'\u00a0'+u};
const LEG='Pod číslem je změna proti předchozímu skenu: <span class="t-up">zelená s ✓ je zlepšení</span>, <span class="t-dn">červená zhoršení</span>, šedá nic neznamená.';
// Obrazovka InBody: vybraný sken (null = poslední), měsíc kalendáře (null = podle skenu), co je v grafu a u postavy
let ibSel=null,ibMes=null,ibGraf='svaly_kg',ibCast='';
const GRAF=[['svaly_kg','Svaly','kg','Hmotnost kosterních svalů v kg. Jsou to svaly, které zatěžuješ tréninkem, bez srdce a vnitřních orgánů.','svalů',1],['tuk_pct','Tuk','%','Kolik procent tvé váhy je tuk.','tuku',-1],['vaha_kg','Váha','kg','Váha, kterou změřil přístroj InBody.','váhy',0]];
const mesic=(d,o=0)=>{const x=asDate(d);return key(new Date(x.getFullYear(),x.getMonth()+o,1)).slice(0,7)};
function vyberSken(d){ibSel=d;ibMes=null;h.rozbal('k:ti:kdy',0);body();const c=$('[data-karta="ti:posl"]');c?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
// Štítek u data: Aktuální má jen nejnovější sken, od staršího vede tlačítko zpátky
// Výběr skenu přímo v kartě, nejnovější je první. Platí pro čísla i pro postavu zároveň.
const vyber=(x,li)=>{const l=log('inbody').slice().reverse();return l.length<2?`<span class="dim">Sken ${dmy(x.d)}</span>`:`<select class="ibsl" data-ibvyb aria-label="Který sken ukázat">${l.map(q=>`<option value="${q.d}"${q.d===x.d?' selected':''}>${dmy(q.d)}${q.d===li?.d?' (Aktuální)':''}</option>`).join('')}</select>`};
function zmena(t){if(t.matches?.('[data-sbu]')){const on=t.checked;h.ucet().sb.zapni(on);const y=scrollY;body();scrollTo(0,y);$('[data-sbu]')?.focus();return toast(on?'Soubory se uloží i na účet':'Kopie se z účtu smažou, v telefonu zůstanou')}if(!t.matches?.('[data-ibvyb]'))return;const K=t.closest('[data-karta]')?.dataset.karta,kde=()=>$(`[data-karta="${K}"]`)?.getBoundingClientRect().top||0,y=kde();
  ibSel=t.value;ibMes=null;body();scrollBy(0,kde()-y);$(`[data-karta="${K}"] [data-ibvyb]`)?.focus({preventScroll:true})}
const stit=(x,li)=>!li?'':x.d===li.d?'<span class="akts">Aktuální</span>':'<span class="akts st">Starší sken</span><button class="bare" data-iba>Ukázat aktuální</button>';
// Kdo InBody opustí nebo se do aplikace vrátí později, uvidí zase nejnovější sken
let ibPryc=0;addEventListener('hashchange',()=>{if(!location.hash.startsWith('#vaha'))ibSel=ibMes=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ibPryc=Date.now();return}if(ibSel&&ibPryc&&Date.now()-ibPryc>3e5&&!document.querySelector('dialog[open]')){ibSel=ibMes=null;if(tab==='i')body()}});
function kdyHtml(ib,x,li){
  if(!li)return`<section class="fbox ibk"><h2>Kdy jsi byl na měření</h2><p class="cekam">Sken nemá datum, proto nejde říct, kdy jít znovu.</p><button class="tsave cekam" data-tdlg="inbody" data-id="${x.d}">Doplnit datum</button></section>`;
  const T=today(),n=pristi(li.d),z=dnu(T,n),bl=n<=T,m=ibMes||mesic(x.d===H0?li.d:x.d),a=asDate(m+'-01'),len=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),dny=new Set(ib.map(q=>q.d)),
    od=mesic((ib.find(q=>q.d!==H0)).d),ke=[mesic(n),mesic(T),mesic(li.d)].sort().pop();
  const den=(_,i)=>{const d=m+'-'+pad(i+1),s=dny.has(d),dal=d===n&&!s,c=`num ${s?'sk':dal?'dl':''} ${d===T?'now':''}`;
    return s?`<button class="${c}" data-ibs="${d}" aria-pressed="${d===x.d}" aria-label="Sken ${dmy(d)}">${i+1}<small>sken</small></button>`:dal?`<button class="${c}" data-tdlg="dalsi" aria-label="Další měření ${dmy(d)}, změnit datum">${i+1}<small>další</small></button>`:`<b class="${c}">${i+1}</b>`};
  return`<section class="fbox ibk"><h2>Kdy jsi byl na měření</h2>
  <div class="dva cekam"><div><small>Poslední</small><b class="num">${dmy(li.d)}</b><small>${pred(dnu(li.d,T))}</small></div><button class="dlx${bl?' ted':''}" data-tdlg="dalsi"><small>Další</small><b class="num">${dmy(n)}</b><small>${bl?'je čas jít znovu':za(z)}</small><u>Změnit datum</u></button></div>
  <div class="osa cekam" role="group" aria-label="Měření po sobě">${ib.map((q,i)=>`<button data-ibs="${q.d}" aria-pressed="${q.d===x.d}" aria-label="Sken ${dmy(q.d)}"><i class="num">${i+1}</i><span class="num">${dmr(q.d)}</span></button>`).join('')}<button class="bu" data-tdlg="dalsi" aria-label="Další měření ${dmy(n)}, změnit datum"><i></i><span class="num">${dmr(n)}</span></button></div>
  <p class="dim note cekam">Klepni na měření a uvidíš jeho čísla.</p>
  <div class="row pn"><button data-ibm="${mesic(m+'-01',-1)}" ${m>od?'':'disabled'} aria-label="Předchozí měsíc">‹</button><b class="x">${cap(a.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}))}</b><button data-ibm="${mesic(m+'-01',1)}" ${m<ke?'':'disabled'} aria-label="Další měsíc">›</button></div>
  <div class="cal">${['Po','Út','St','Čt','Pá','So','Ne'].map(q=>`<span>${q}</span>`).join('')}${'<i></i>'.repeat((a.getDay()+6)%7)}${Array.from({length:len},den).join('')}</div>
  <div class="leg"><span><i class="sk"></i>Sken</span><span><i class="dl"></i>Další měření</span><span><i class="dn"></i>Dnes</span><span><i class="vy"></i>Vybraný sken</span></div></section>`}
function skenHtml(ib,x,li){
  const v=x.v,p0=ib.filter(q=>q.d!==H0&&q.d<x.d),pr=p0.at(-1),wish=k=>k.startsWith('zmena_'),prev=k=>[...p0].reverse().find(q=>isN(q.v[k])),miss=IB.filter(([k])=>!isN(v[k])).length;
  const zm=(k,g)=>{const p=wish(k)||!isN(v[k])?null:prev(k);if(!p)return null;const z=r2(v[k]-p.v[k]);return{z,c:z&&g?z*g>0?'up':'dn':''}};
  const row=([k,n,u,g])=>{if(!isN(v[k]))return'';const z=zm(k,g);
    return`<li><button data-ibe="${k}"><span class="x">${n}</span><b class="num">${u==='úroveň'?u+' ':''}${wish(k)?sg(v[k])||'0':f(v[k])}${u&&u!=='úroveň'?(u==='°'?'':' ')+u:''}</b><small class="num ${z?.c||''}">${z===null?'':z.z?sg(z.z):'beze změny'}</small></button>${ibI(k,n)}</li>`};
  const hl=([k,n,u,g,c])=>{const z=zm(k,g);return`<div class="hb"><button data-ibe="${k}" style="--q:var(--${c})" aria-label="${n}, opravit"><small>${n}</small><b class="num">${isN(v[k])?f(v[k])+`<i>${u}</i>`:'–'}</b>${z?`<span class="z num ${z.c}">${z.z?`${z.z>0?'▲':'▼'} ${sg(z.z)} ${u}`:'beze změny'}</span>`:''}</button>${ibI(k,n)}</div>`};
  const cisla=LAST.map(([t,l])=>{const o=l.map(row).join('');return o?`<h3>${t}</h3><ul class="ibl ibk2">${o}</ul>`:''}).join('');
  return`<section class="fbox ibs"><h2>Sken ${dmy(x.d)}</h2>${li?`<p class="ibst cekam">${vyber(x,li)}${stit(x,li)}</p>`:''}<button class="bare ibd2 cekam" data-ibk="${x.d}">${x.d===H0?'Doplnit datum a čas':v.cas?`Měřeno${casT(v)}`:'Doplnit čas měření'} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16z"/></svg></button><p class="dim note cekam">${x.d===H0?'Doplň datum v Upravit sken, ať jde porovnat s ostatními.':pr?`Změna je proti předchozímu skenu, ${rokd(pr.d)}`:'Tohle je první sken, změnu uvidíš od druhého.'}</p>
  <div class="hlc cekam">${[['svaly_kg','Kosterní svaly','kg',1,'c1'],['tuk_pct','Tělesný tuk','%',-1,'c2'],['vaha_kg','Váha','kg',0,'c3'],['bmr_kcal','Bazál','kcal',0,'gold']].map(hl).join('')}</div>
  ${cisla?'<p class="dim note" style="margin-top:12px">Klepni na číslo a opravíš ho. Klepni na i, nebo název podrž, a uvidíš, co znamená a jak na tom jsi.</p>':''}${cisla}${miss?`<p class="dim note">Z listu tu ještě ${miss===1?'chybí 1 údaj':miss<5?`chybí ${miss} údaje`:`chybí ${miss} údajů`}. Nahraj obrázek nebo PDF tohohle listu a doplní se, vyplněná čísla zůstanou.</p>${nahraj(x.d)}`:''}
  <div class="ibb cekam"><button data-ibv><span class="mv">Všechna čísla</span><span class="mm">Méně čísel</span></button><button data-tdlg="inbody" data-id="${x.d}">Upravit sken</button></div></section>`}
// Hodnocení je opsané z listu (hod_…: pod, norm, nad). Bez něj podle procent: tuk 80 až 160 %, trup a nohy 90 až 110 % je norma.
// U rukou výrobce hranici neuvádí, proto se mezi 85 a 90 a mezi 110 a 115 % nic netvrdí.
const HOD={pod:'Pod',norm:'Normální',nad:'Nad'};
function hodn(v,p,k){
  const h=v['hod_'+p+k],x=v[p+k+'_pct'];if(HOD[h])return h;if(!isN(x))return'';
  if(p)return x<80?'pod':x>160?'nad':'norm';if(!k.startsWith('ruka'))return x<90?'pod':x>110?'nad':'norm';
  return x<85?'pod':x>115?'nad':x>=90&&x<=110?'norm':''}
const CASTI=[['ruka_l','Levá ruka'],['ruka_p','Pravá ruka'],['trup','Trup'],['noha_l','Levá noha'],['noha_p','Pravá noha']];
function castiHtml(x,table,li){
  const v=x.v,p=ibCast,ma=CASTI.some(([k])=>isN(v[p+k+'_kg'])||isN(v[p+k+'_pct'])),kg_=k=>v[p+k+'_kg'],pc=k=>v[p+k+'_pct'];
  const bub=([k,n])=>{const h=hodn(v,p,k);return`<button data-ibe="${p+k}" aria-label="${n}, opravit"><b class="num">${isN(kg_(k))?f(kg_(k))+' kg':'–'}</b><small>${n}</small><small class="num">${isN(pc(k))?f(pc(k))+' %':'– %'}</small><em class="${h==='norm'||!h?'':(h==='nad')===!p?'up':'dn'}">${HOD[h]||'–'}</em></button>`},syt=k=>isN(pc(k))?Math.min(1,Math.max(.3,.65+(pc(k)-100)/100)).toFixed(2):.3;
  const[lr,pr,tr,ln,pn]=CASTI;
  return`<section class="fbox ibc"><h2>Po částech těla</h2><p class="ibst">${vyber(x,li)}${stit(x,li)}</p><div class="seg" role="group" aria-label="Co ukázat na postavě"><button data-ibc="" aria-pressed="${!p}">Svaly</button><button data-ibc="tuk_" aria-pressed="${!!p}">Tuk</button></div>
  <div class="tel" style="--q:var(--${p?'c2':'c1'})"><div class="tc">${bub(lr)}${bub(ln)}</div><div class="tr"><svg viewBox="0 0 128 224" aria-hidden="true"><circle cx="64" cy="18" r="15" class="hl"/><path opacity="${syt('trup')}" d="M36 38h56q9 0 8 9l-9 60H37l-9-60q-1-9 8-9z"/><path opacity="${syt('ruka_l')}" d="M23 41q-10 3-12 16L4 109q-1 7 5 8t8-6l12-48z"/><path opacity="${syt('ruka_p')}" d="M105 41q10 3 12 16l7 52q1 7-5 8t-8-6L99 63z"/><path opacity="${syt('noha_l')}" d="M38 112h24l-4 102q0 6-8 6t-8-6z"/><path opacity="${syt('noha_p')}" d="M90 112H66l4 102q0 6 8 6t8-6z"/></svg>${bub(tr)}</div><div class="tc">${bub(pr)}${bub(pn)}</div></div>
  <p class="dim note">${ma?`Pod, Normální a Nad je hodnocení z listu, a když ho sken nemá, tak podle procent. 100 % je běžná hodnota${p?', nad 160 % je tuku moc':''}. Klepni na čtvereček a číslo opravíš, podrž ho a uvidíš vysvětlení.`:`${p?'Tuk':'Svaly'} po částech těla v tomhle skenu chybí. Nahraj jeho list a doplní se, nebo klepni na čtvereček a opiš je.`}</p>${ma?'':nahraj(x.d)}
  <details data-keep="ibc" ${store.get('telo-ibc',false)?'open':''}><summary>Porovnat skeny</summary><p class="dim note">${LEG}</p><h3>${p?'Tuk':'Svaly'} v procentech normy</h3>${table(CASTI.map(([k,n])=>[p+k+'_pct',n]))}<h3>V kilogramech</h3>${table(CASTI.map(([k,n])=>[p+k+'_kg',n]))}</details></section>`}
const grafHtml=()=>{const g=GRAF.find(q=>q[0]===ibGraf);return`<section class="fbox"><h2>Jak se to mění</h2><div class="seg" role="group" aria-label="Co je v grafu">${GRAF.map(([k,n])=>`<button data-ibg="${k}" aria-pressed="${k===ibGraf}">${n}</button>`).join('')}</div><p class="dim note">${g[3]}</p><p class="read num" id="r-i"></p><div class="plot" id="p-i"></div>${(l=>{if(l.length<2)return'';const z=r2(l.at(-1).v[ibGraf]-l[0].v[ibGraf]);return`<p class="note"><b class="num ${z&&g[5]?z*g[5]>0?'t-up':'t-dn':''}">${z?sg(z)+' '+g[2]:'Beze změny'}</b> ${z?g[4]+' ':''}od prvního skenu, ${dmy(l[0].d)}.</p>`})(log('inbody').filter(q=>q.d!==H0&&isN(q.v[ibGraf])))}</section>`};
// Nahrané listy podle data. Starší sken bez souboru si ho může přidat, čísla se tím nezmění.
const vel=n=>n>=1e6?f(Math.round(n/1e5)/10)+' MB':Math.max(1,Math.round(n/1e3))+' kB';
const nahraj=d=>SKENY.meta(d)?`<button class="go tsave" data-ibz="${d}">Doplnit z nahraného listu</button>`:`<button class="go tsave" data-ibn="${d}">Nahrát tento sken</button>`;
// Vypínač kopií na účtu. Bez účtu jen odkaz na založení, sám se nezapne nikomu.
const sbUcet=()=>{const u=h.ucet();if(!u.on())return'';if(!u.me())return`<p class="dim note">Soubory jsou jen v tomhle telefonu. Když se smažou jeho data, zmizí. S účtem jdou ukládat i tam.</p><button class="tsave" data-go="nastaveni">Nastavení účtu</button>`;
  const on=u.sb.on(),e=on&&u.sb.er();return`<label class="sw rsd"><span class="x"><b>Ukládat i na účet</b><small>${on?'Po přihlášení se soubory samy vrátí':'Soubory jsou jen v tomhle telefonu'}</small></span><input type="checkbox" role="switch" data-sbu ${on?'checked':''}></label>${e?`<p class="er" role="status">Soubory na účet: ${esc(e)}</p>`:''}<p class="dim note">Kopie jsou ve službě Firebase od Googlu. Správce aplikace má ke službě přístup, takže by je mohl vidět. Kamarádi ne. Vypnutím se kopie z účtu smažou, v telefonu zůstanou.</p>`};
const sbStav=(d,m)=>{const u=h.ucet();return!u.me()||!u.sb.on()?'':u.sb.moc(m.s)?'na účet je moc velký':u.sb.na(d)?'i na účtu':'na účet se teprve uloží'};
const soubHtml=ib=>`<section class="fbox"><h2>Nahrané skeny</h2><ul class="ibf">${[...ib].reverse().map(x=>{const m=SKENY.meta(x.d);return`<li><span class="x"><b>${dmy(x.d)}</b><small>${[x.v.cas?casT(x.v).slice(3):'',m?`${m.t==='application/pdf'?'PDF':'obrázek'}, ${vel(m.s)}`:'bez souboru',m?sbStav(x.d,m):''].filter(Boolean).join(' · ')}</small></span>${m?`<button data-ibo="${x.d}" aria-label="Otevřít sken ${dmy(x.d)}">Otevřít</button>`:`<button class="bare" data-ibn="${x.d}" aria-label="Přidat soubor ke skenu ${dmy(x.d)}">Přidat soubor</button>`}</li>`}).join('')}</ul>${sbUcet()}</section>`;
const RADY='<details class="fbox ibr"><summary>Aby šlo skeny porovnat</summary><p>Měř se jednou za 2 až 4 týdny. Dřív se změna ztratí v nepřesnosti přístroje.</p><ul class="tips"><li>Choď ve stejnou denní dobu.</li><li>Aspoň 3 hodiny předtím nejez.</li><li>Ten den předtím necvič.</li><li>Pij jako obvykle a předtím si dojdi na záchod.</li><li>Sundej si šperky, těžké věci a ponožky.</li></ul></details>';
function ibHtml(ib,li,table){
  const x=ib.find(q=>q.d===ibSel)||li||ib.at(-1),b=bmr();
  return`<button class="ibp" data-tdlg="inbody"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span><b>Přidat nový sken</b><small>z fotky listu nebo ručně</small></span></button>
  ${x?`${KARTA('ti:kdy',kdyHtml(ib,x,li))}${KARTA('ti:posl',skenHtml(ib,x,li))}${KARTA('ti:graf',grafHtml(),li&&isN(li.v.svaly_kg)?f(li.v.svaly_kg)+' kg svalů':'')}${KARTA('ti:casti',castiHtml(x,table,li),'svaly a tuk')}${KARTA('ti:skeny',`<section class="fbox"><h2>Tabulka všech skenů</h2><p class="dim note">Klepni na název nahoře a uvidíš, co znamená a jaké rozmezí je dobré. ${LEG}</p>
  ${table([['vaha_kg','Váha'],['svaly_kg','Kosterní svaly'],['tuk_kg','Tuk v kg'],['tuk_pct','Tuk v %'],['bez_tuku_kg','Bez tuku'],['voda_l','Voda'],['skore','Skóre'],['utrobni_tuk','Útrobní tuk (úroveň)'],['bmr_kcal','Bazál'],['pas_boky','Pas/boky'],...[['bilkoviny_kg','Bílkoviny'],['mineraly_kg','Minerály'],['bmi','BMI'],['smi','SMI'],['obezita_pct','Obezita'],['faze','Fázový úhel'],['prijem_kcal','Příjem'],['cil_kg','Cílová váha']].filter(([k])=>ib.some(q=>isN(q.v[k])))])}
</section>`,String(ib.length))}${KARTA('ti:soubory',soubHtml(ib),(n=>n?String(n):'')(ib.filter(q=>SKENY.meta(q.d)).length))}`:KARTA('ti:nic','<section class="fbox"><p>Zatím žádný sken. Po prvním tu uvidíš svaly, tuk, kalendář měření a kdy jít znovu.</p></section>')}
  ${KARTA('ti:bazal',`<section class="fbox"><h2>Bazál</h2>${bmrHtml(b)}</section>`,b?f(b.v)+' kcal':'')}${KARTA('ti:rady',RADY)}`}
const GM=[['b','Bílkoviny (g)'],['s','Sacharidy (g)'],['t','Tuky (g)'],['vl','Vláknina (g)'],['cu','Cukry (g)'],['sul','Sůl (g)']];
const FM=[['kcal','Kalorie (kcal)',15000],...GM.map((x,i)=>[...x,[900,1900,900,300,1500,100][i]])];
// pre = čísla přečtená z obrázku: {v hodnoty, sure co je jisté, date, dateSure}
function bmrDialog(){
  const b=bmr(),dl=$('#tdlg');dl.dataset.kind='bmr';dl.oninput=null;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Bazální metabolismus</h2><label class="f">Kalorie za den (kcal)<input id="g-bmr" inputmode="numeric" autocomplete="off" value="${b?s(b.v):''}"></label><p class="dim note">Najdeš ho na listu InBody. Novější sken tohle číslo zase nahradí.</p><p id="g-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div></form>`;
  dl.showModal();dl.onclick=e=>{if(e.target.closest('[data-gx]'))dl.close()};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const v=num($('#g-bmr').value),old=at('bmr',today())??null;if(!(v>=600&&v<=5000))return $('#g-err').textContent='Zkontroluj číslo, bývá mezi 1 000 a 3 000.';
    put('telo-bmr',today(),v);dl.close();body();toast('Uloženo',()=>{put('telo-bmr',today(),old);body()})};
}
// Vlastní termín dalšího měření, jde vrátit na automatický
function dalsiDialog(){
  const li=log('inbody').filter(x=>x.d!==H0).pop();if(!li)return;const own=vlastni(li.d),dl=$('#tdlg'),au=plus(li.d,MERIT),T=today();dl.dataset.kind='dalsi';
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Další měření</h2><p class="dim">Poslední sken byl ${dmy(li.d)}.</p><label class="f">Kdy půjdeš znovu<input type="date" id="g-n" required min="${T}" value="${own||(au<T?T:au)}"></label><p id="g-var" class="hint" role="status"></p><p class="dim note">Po dalším skenu se termín zase spočítá sám, 4 týdny od něj.</p><p id="g-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div>${own?`<button type="button" class="bare rmday" data-gau>Vrátit na automatické, ${dmy(au)}</button>`:''}</form>`;
  const e=$('#g-n'),var_=()=>{const z=e.value?dnu(li.d,e.value):99;$('#g-var').textContent=z<14?'To je míň než 2 týdny od posledního. Změna se může ztratit v nepřesnosti přístroje, uložit to ale jde.':''};
  dl.oninput=var_;var_();dl.showModal();
  const dej=(v,t)=>{const old=raw('profil').inbdal??null;put('telo-profil','inbdal',v);dl.close();ibMes=null;body();toast(t,()=>{put('telo-profil','inbdal',old);body()})};
  dl.onclick=x=>{if(x.target.closest('[data-gx]'))dl.close();if(x.target.closest('[data-gau]'))dej(null,'Termín se zase počítá sám')};
  dl.firstChild.onsubmit=x=>{x.preventDefault();const d=e.value;if(!d||d<T||d<=li.d)return $('#g-err').textContent='Vyber den, který teprve bude.';dej(d===au?null:li.d+'|'+d,`Další měření ${dmy(d)}`)};
}
function dialog(kind,id,pre,add){
  if(kind==='bmr')return bmrDialog();
  if(kind==='dalsi')return dalsiDialog();
  if(kind==='aktivita')return actDialog(id,add);
  if(!pre)priloha=null;editId=id||null;const ib=kind==='inbody',old=id?at(kind,id):null,v=old||(ib?{}:{...(goalOn(today())?.v||{}),note:''}),dl=$('#tdlg');dl.dataset.kind=kind;
  const val=k=>s(pre?.v[k]??v[k]),miss=k=>pre&&pre.v[k]==null,chk=k=>pre&&(miss(k)?!isN(v[k]):!pre.sure[k]),was=k=>pre&&old&&!miss(k)&&(old[k]??null)!==pre.v[k];
  const todo=pre?IB.filter(([k])=>chk(k)).length+(pre.dateSure?0:1):0,diff=pre&&old?IB.filter(([k])=>was(k)).length:0;
  const hint=k=>chk(k)?`<small class="hint">${miss(k)?'nepřečteno, doplň':'zkontroluj'}</small>`:pre?.nove?.includes(k)?'<small class="hint nov">doplněno z listu</small>':isN(pre?.jine?.[k])?`<small class="hint old">na listu ${f(pre.jine[k])}</small>`:was(k)?`<small class="hint old">uloženo ${isN(old[k])?f(old[k]):'nic'}</small>`:'';
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">${ib?(id?'Upravit sken':'Nový sken InBody'):'Denní makra'}</h2>${pre?`<div class="verdict ${todo?'todo':'up'}" role="status"><b>${todo?`Zkontroluj ${todo} ${todo===1?'pole':todo<5?'pole':'polí'}`:'Přečteno'}</b>${todo?'Oranžově označená čísla se nepodařilo přečíst jistě.':'Čísla porovnej s listem a ulož.'}${pre.nove?` Doplnilo se ${pre.nove.length} ${pre.nove.length===1?'číslo':pre.nove.length<5?'čísla':'čísel'}, ostatní zůstala tvoje.${Object.keys(pre.jine).length?' Kde se list liší, je to napsané u čísla.':''}`:old?` Sken z ${dmy(id)} už máš uložený, ${diff?'uložením ho přepíšeš.':'čísla jsou stejná.'}`:''}</div>`:ib&&!id?`<div class="ocr" id="g-ocr"><div class="row"><button type="button" class="go x" data-gpic="g">Obrázek nebo PDF</button><button type="button" class="go x" data-gpic="c">Vyfotit</button></div>
  <input type="file" accept="image/*,application/pdf" id="g-pg" hidden><input type="file" accept="image/*" capture="environment" id="g-pc" hidden><p class="dim note" id="g-say">Načte čísla z listu InBody 270. List se uloží ke skenu, ${h.ucet().me()&&h.ucet().sb.on()?'do telefonu a na účet':'jen do telefonu'}. Poprvé se stáhne čtečka, asi ${INBODY.MB} MB, pro PDF ještě ${SKENY.PDFMB} MB. Pak to jde i bez internetu.</p><div class="ocrb" id="g-bar" hidden><i></i></div></div>`:''}<label class="f">${ib?'Datum':'Platí od'}<input type="date" id="g-d" ${id===H0?'':'required'} ${ib?`max="${today()}"`:''} value="${pre?pre.date||'':id===H0?'':id||today()}" class="${pre&&!pre.dateSure?'chk':''}">${pre&&!pre.dateSure?`<small class="hint">${pre.date?'zkontroluj':'nepřečteno, doplň'}</small>`:''}</label>${ib?`<label class="f">Čas měření<input type="time" id="g-t" value="${pre?.cas||v.cas||''}"></label><p class="dim note" id="g-soub" ${priloha?'':'hidden'}></p>`:''}
  ${ib?`${SKUP.map(([t,jde],i)=>{const l=IB.filter(([k])=>SKUP.find(q=>q[1](k))[0]===t),n=l.filter(([k])=>chk(k)).length,m=l.filter(([k])=>val(k)!=='').length,vn=`<div class="four">${l.map(([k,l])=>`<label class="f">${l}<input id="g-${k}" inputmode="${MINUS.includes(k)?'text':'decimal'}" autocomplete="off" class="${chk(k)?'chk':''}" value="${val(k)}">${hint(k)}</label>`).join('')}</div>`;return i?`<details class="ibd" ${n||pre?.nove?.some(k=>l.some(q=>q[0]===k))?'open':''}><summary>${t}<small>${n?`zkontroluj ${n}`:m?`vyplněno ${m} z ${l.length}`:'nepovinné'}</small></summary>${vn}</details>`:`<h3>${t}</h3>${vn}`}).join('')}<p class="dim note">Vyplň, co na listu máš, zbytek nech prázdný.</p>`:`<div class="four">${GM.map(([k,l])=>`<label class="f">${l}<input id="g-${k}" inputmode="decimal" autocomplete="off" value="${s(v[k])}"></label>`).join('')}</div><label class="f">Kalorie za den (kcal)<input id="g-kcal" inputmode="numeric" autocomplete="off" value="${s(v.kcal)}"></label><p class="dim note">Kalorie se dopočítají, když změníš bílkoviny, sacharidy nebo tuky. Starší dny si nechají hodnoty, které tehdy platily.</p><label class="f">Poznámka<input id="g-note" maxlength="200" value="${esc(v.note||'')}"></label>`}
  <p id="g-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div>${id?'<button type="button" class="bare rmday" data-gdel>Smazat</button>':''}</form>`;
  if(!dl.open)dl.showModal();dl.scrollTop=0;
  for(const x of dl.querySelectorAll('.chk'))x.addEventListener('input',()=>{x.classList.remove('chk');x.parentNode.querySelector('.hint')?.remove()},{once:true});
  prilohaUkaz();for(const x of dl.querySelectorAll('#g-pg,#g-pc'))x.onchange=()=>{const p=x.files[0];x.value='';if(p)scan(p)};
  dl.oninput=ib?null:e=>{if(!/^g-[bst]$/.test(e.target.id))return;const[b,c,t]=['b','s','t'].map(k=>num($('#g-'+k).value));if(isN(b)&&isN(c)&&isN(t))$('#g-kcal').value=s(Math.round(4*b+4*c+9*t))};
  dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('gx'in b.dataset)dl.close();if('gsx'in b.dataset){priloha=null;prilohaUkaz()}if(b.dataset.gpic)$('#g-p'+b.dataset.gpic).click();if('gdel'in b.dataset){dl.close();put('telo-'+kind,id,null);const zpet=ib?smazSoubor(id):null;body();toast('Smazáno',async()=>{put('telo-'+kind,id,v);await(await zpet)?.();body()})}};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const d=$('#g-d').value||id,o={...v};let bad='';
    for(const k of ib?IB.map(x=>x[0]):['kcal',...GM.map(x=>x[0])]){const t=$('#g-'+k).value.trim();o[k]=t?(MINUS.includes(k)?znum(t):num(t)):null;if(t&&o[k]===null)bad=bad||k}
    if(!bad&&ib&&!isN(o.vaha_kg)&&!isN(o.svaly_kg))bad='vaha_kg';if(!bad&&!ib&&!(o.kcal>=500))bad='kcal';
    if(!bad&&d!==id&&at(kind,d))return $('#g-err').textContent=ib?`Sken z ${dmy(d)} už máš uložený, nic jsem nepřepsal. Vyber jiný den, nebo uprav ten uložený.`:'Pro tohle datum už záznam je. Uprav ten.';
    if(bad){$('#g-err').textContent='Zkontroluj označené číslo.';const e=$('#g-'+bad),q=e.closest('details');if(q)q.open=true;return e.focus()}
    if(!ib)o.note=$('#g-note').value.trim();
    if(!ib){if(id&&d!==id)put('telo-'+kind,id,null);put('telo-'+kind,d,o);dl.close();body();return toast('Uloženo')}
    o.cas=$('#g-t').value||null;for(const[p,k]of CK){const h='hod_'+p+k;if(pre?.hod?.[p+k])o[h]=pre.hod[p+k];else if((o[p+k+'_pct']??null)!==(v[p+k+'_pct']??null))o[h]=null}
    const fl=priloha;dl.close();ulozSken(id,d,o,'Uloženo',fl)};
}
// Uloží sken, i na jiné datum: soubor a vlastní termín dalšího měření jdou s ním. Vše jde vrátit.
async function ulozSken(id,d,o,t,fl){
  const was=id?at('inbody',id):null,pr=id&&d!==id,term=raw('profil').inbdal??null,vl=pr?vlastni(id):null,mel=SKENY.meta(d),stary=fl&&mel?await SKENY.vem(d).catch(()=>null):null;
  if(pr)put('telo-inbody',id,null);put('telo-inbody',d,o);if(vl)put('telo-profil','inbdal',vl>d?d+'|'+vl:null);ibSel=d;ibMes=null;
  let ch='';try{if(pr)await SKENY.presun(id,d);if(fl)await SKENY.dej(d,fl)}catch(e){ch=typeof e==='string'?e:'Čísla jsou uložená, na soubor ale v telefonu není místo.'}
  const y=scrollY;body();scrollTo(0,y);
  toast(ch||(pr?`Datum změněno na ${dmy(d)}`:t),async()=>{put('telo-inbody',d,pr||!was?null:was);if(pr)put('telo-inbody',id,was);if(vl)put('telo-profil','inbdal',term);try{if(fl)await(stary?SKENY.dej(d,stary):SKENY.smaz(d));if(pr)await SKENY.presun(d,id)}catch{}ibSel=id;const y=scrollY;body();scrollTo(0,y)})}
const smazSoubor=async d=>{const s=SKENY.meta(d)?await SKENY.vem(d).catch(()=>null):null;if(!s)return null;await SKENY.smaz(d);body();return()=>SKENY.dej(d,s)};
const CK=['','tuk_'].flatMap(p=>CASTI.map(([k])=>[p,k]));
// Soubor, který se uloží se skenem
let priloha=null;
function prilohaUkaz(){const e=$('#g-soub');if(!e)return;e.hidden=!priloha;e.innerHTML=priloha?`Se skenem se uloží soubor <b>${esc(priloha.name||'sken')}</b>. <button type="button" class="bare" data-gsx>Nepřikládat</button>`:''}
/* Oprava jednoho čísla klepnutím. k: klíč čísla, nebo část těla (ruka_l, tuk_trup…), pak jsou tam kila, procenta i hodnocení */
const vybrany=()=>{const l=log('inbody');return l.find(x=>x.d===ibSel)||l.filter(x=>x.d!==H0).pop()||l.at(-1)};
function cisloDialog(k){
  const x=vybrany();if(!x)return;const v=x.v,cast=CK.find(([p,c])=>p+c===k),ks=cast?[k+'_kg',k+'_pct']:[k],L=k=>IB.find(q=>q[0]===k)[1],dl=$('#tdlg'),ma=ks.some(q=>isN(v[q])),h='hod_'+k,naz=cast?`${cast[0]?'Tuk: ':'Svaly: '}${CASTI.find(q=>q[0]===cast[1])[1].toLowerCase()}`:L(k).replace(/ \((?!.*\().*\)$/,'');
  dl.dataset.kind='cislo';dl.oninput=null;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">${naz}</h2><div class="verdict todo ibv2"><b>${ma?'Měníš číslo ze skenu':'Doplňuješ číslo do skenu'}</b>${ma?`Tohle je na skenu z ${dmy(x.d)}. Oprav to, jen když to nesedí s listem.`:`Opiš ho z listu z ${dmy(x.d)}.`}</div>
  <div class="${cast?'four':''}">${ks.map(q=>`<label class="f">${cast?q.endsWith('_kg')?'Kila (kg)':'Procenta (%)':L(q)}<input id="c-${q}" inputmode="${MINUS.includes(q)?'text':'decimal'}" autocomplete="off" value="${s(v[q])}">${isN(v[q])?`<small class="hint old">na skenu ${f(v[q])}</small>`:''}</label>`).join('')}</div>
  ${cast?`<label class="f">Hodnocení na listu<select id="c-h"><option value="">Podle procent</option>${Object.entries(HOD).map(([a,b])=>`<option value="${a}" ${v[h]===a?'selected':''}>${b}</option>`).join('')}</select></label>`:''}
  <p id="c-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit změnu</button><button type="button" data-gx>Zrušit</button></div></form>`;
  dl.showModal();dl.onclick=e=>{if(e.target.closest('[data-gx]'))dl.close()};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const o={...v};
    for(const q of ks){const t=$('#c-'+q).value.trim();o[q]=t?(MINUS.includes(q)?znum(t):num(t)):null;if(t&&o[q]===null){$('#c-err').textContent='Zkontroluj číslo.';return $('#c-'+q).focus()}}
    if(!isN(o.vaha_kg)&&!isN(o.svaly_kg))return $('#c-err').textContent='Sken musí mít aspoň váhu nebo svaly. Celý sken smažeš přes Upravit sken.';
    if(cast){const w=$('#c-h').value||null;o[h]=w===(v[h]??null)&&(o[k+'_pct']??null)!==(v[k+'_pct']??null)?null:w}
    dl.close();if([...ks,h].every(q=>(o[q]??null)===(v[q]??null)))return;ulozSken(x.d,x.d,o,'Číslo opravené')};
}
// Datum a čas měření
function kdyDialog(id){
  const v=at('inbody',id),dl=$('#tdlg');if(!v)return;dl.dataset.kind='kdy';dl.oninput=null;
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Kdy to bylo</h2><p class="dim">Datum a čas najdeš na listu nahoře. Čísla skenu se nezmění.</p><label class="f">Datum<input type="date" id="c-d" ${id===H0?'':'required'} max="${today()}" value="${id===H0?'':id}"></label><label class="f">Čas měření<input type="time" id="c-t" value="${v.cas||''}"></label><p id="c-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div></form>`;
  dl.showModal();dl.onclick=e=>{if(e.target.closest('[data-gx]'))dl.close()};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const d=$('#c-d').value||id;if(d!==id&&at('inbody',d))return $('#c-err').textContent=`Sken z ${dmy(d)} už máš uložený, nic jsem nepřepsal. Vyber jiný den.`;
    dl.close();ulozSken(id,d,{...v,cas:$('#c-t').value||null},'Čas uložený')};
}
/* ---------- nahrané soubory ---------- */
// Přidá soubor k uloženému skenu, čísla nechá být
function pridejSoubor(d){const i=document.createElement('input');i.type='file';i.accept='image/*,application/pdf';i.onchange=()=>{const x=i.files[0];if(!x)return;if($('#skdlg').open)$('#skdlg').close();chybi(d).length?doplnit(d,x):jenSoubor(d,x)};i.click()}
async function jenSoubor(d,x,t='Soubor je u skenu, čísla zůstala'){const old=SKENY.meta(d)?await SKENY.vem(d).catch(()=>null):null;
  try{await SKENY.dej(d,x)}catch(e){return toast(typeof e==='string'?e:'Na soubor v telefonu není místo.')}const y=scrollY;body();scrollTo(0,y);toast(t,async()=>{await(old?SKENY.dej(d,old):SKENY.smaz(d));body()})}
// Přečte list uloženého skenu a doplní jen to, co chybí. Vyplněná čísla nechá, uloží se až po kontrole.
const chybi=d=>IB.filter(([k])=>!isN(at('inbody',d)?.[k])).map(x=>x[0]);
function doplnit(d,file){
  const dl=$('#tdlg');dl.dataset.kind='doplnit';dl.oninput=null;dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">Doplnit sken${d===H0?'':' '+dmy(d)}</h2><p class="dim">Čísla, která už máš, zůstanou.</p><p id="g-say" role="status">Otevírám…</p><div class="ocrb" id="g-bar"><i></i></div><div class="row" style="margin-top:16px"><button type="button" class="go x" data-gj hidden>Uložit jen soubor</button><button type="button" data-gx>Zavřít</button></div></form>`;
  dl.firstChild.onsubmit=e=>e.preventDefault();dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('gx'in b.dataset)dl.close();if('gj'in b.dataset){dl.close();jenSoubor(d,file)}};
  if(!dl.open)dl.showModal();scan(file,d)}
function spoj(d,q,file){
  const v=at('inbody',d);if(!v)return $('#tdlg').close();
  if(d!==H0&&q.date&&q.dateSure&&q.date!==d){priloha=file;const je=!!at('inbody',q.date);dialog('inbody',je?q.date:null,q);return toast(`List je z ${dmy(q.date)}, ne z ${dmy(d)}. Otevřel jsem ho k jeho datu.`)}
  const n=chybi(d).filter(k=>isN(q.v[k])),o={},sure={},hod={},jine={};
  for(const[k]of IB){o[k]=isN(v[k])?v[k]:q.v[k]??null;sure[k]=isN(v[k])||q.sure[k];if(isN(v[k])&&isN(q.v[k])&&q.sure[k]&&q.v[k]!==v[k])jine[k]=q.v[k]}
  for(const[p,k]of CK)if(q.hod?.[p+k]&&!v['hod_'+p+k]&&o[p+k+'_pct']===q.v[p+k+'_pct'])hod[p+k]=q.hod[p+k];
  if(!n.length){$('#tdlg').close();return jenSoubor(d,file,'Soubor je u skenu, nic nového na něm není')}
  dialog('inbody',d,{v:o,sure,hod,cas:v.cas||q.cas,date:d===H0?q.date:d,dateSure:d!==H0||q.dateSure,nove:n,jine})}
let ukaz=0;$('#skdlg').addEventListener('close',()=>{ukaz++;for(const x of $('#skdlg').querySelectorAll('img'))URL.revokeObjectURL(x.src);$('#skdlg').innerHTML=''});
async function otevri(d){
  const dl=$('#skdlg'),me=++ukaz,v=at('inbody',d);dl.innerHTML=`<div class="skh"><h2>Sken ${dmy(d)}</h2><button data-sx>Zavřít</button></div>${v?.cas?`<p class="dim note">Měřeno${casT(v)}</p>`:''}<div class="skp" tabindex="0" aria-label="List skenu"><p class="dim">Otevírám…</p></div><div class="skb"><button class="go" data-ss>Sdílet nebo uložit</button><button data-sv>Vyměnit soubor</button><button class="bare" data-sd>Smazat soubor</button></div>`;
  dl.onclick=async e=>{const b=e.target.closest('button');if(e.target.closest('.skp')&&!b)return $('.skp',dl).classList.toggle('vic');if(!b)return;const q=b.dataset;if('sx'in q)return dl.close();if('sv'in q)return pridejSoubor(d);
    if('sd'in q){dl.close();const z=await smazSoubor(d);return toast('Soubor smazaný, čísla zůstala',async()=>{await z?.();body()})}
    const x=await SKENY.vem(d);if(!x)return;const ven=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(x);a.download=x.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};if(navigator.canShare?.({files:[x]}))navigator.share({files:[x]}).catch(e=>{if(e.name!=='AbortError')ven()});else ven()};
  if(!dl.open)dl.showModal();
  try{const x=await SKENY.vem(d);if(!x)throw'Soubor se nenašel.';const l=SKENY.pdf(x)?await SKENY.stranky(x,1400):[Object.assign(new Image(),{src:URL.createObjectURL(x),alt:'List InBody'})];if(me===ukaz)$('.skp',dl).replaceChildren(...l)}
  catch(e){if(me===ukaz)$('.skp',dl).innerHTML=`<p>${typeof e==='string'?esc(e):'Soubor se nepodařilo otevřít.'}</p>`}
}
SKENY.nacti().then(n=>{if(n&&tab==='i')body()}).catch(()=>{});
// Přečte list z obrázku a otevře předvyplněný formulář. Ukládá až tlačítko Uložit.
let run=0;$('#tdlg').addEventListener('close',()=>{run++;INBODY.stop()});
async function scan(file,kDatu){
  const me=++run,bar=$('#g-bar'),t=$('#g-say');for(const b of $('#tdlg').querySelectorAll('[data-gpic],[type=submit]'))b.disabled=true;
  bar.hidden=false;t.classList.remove('bad');t.setAttribute('role','status');const say=(m,p)=>{if(me!==run)return;if(t.textContent!==m+'…')t.textContent=m+'…';bar.firstChild.style.width=Math.round(p*100)+'%'};
  let r=null,er='';priloha=file;prilohaUkaz();try{if(SKENY.pdf(file)){say('Otevírám PDF',.02);let E;for(const c of await SKENY.stranky(file,1640,3)){try{r=await INBODY.scan(await new Promise(k=>c.toBlob(k,'image/png')),say);break}catch(e){E=e}}if(!r)throw E}else r=await INBODY.scan(file,say)}catch(e){er=typeof e==='string'?e:'Čtení se nepovedlo. Zkus to znovu, nebo čísla vyplň ručně.'}
  if(me!==run)return;INBODY.stop();
  if(r&&kDatu)return spoj(kDatu,r,file);
  if(r)return dialog('inbody',r.date&&at('inbody',r.date)?r.date:null,r);
  bar.hidden=true;t.textContent=er;if(SKENY.pdf(file)&&/PDF/.test(er)){priloha=null;prilohaUkaz()}t.classList.add('bad');for(const b of $('#tdlg').querySelectorAll('[data-gpic],[type=submit]'))b.disabled=false;const j=$('#tdlg [data-gj]');if(j)j.hidden=!priloha}
/* Podržení záznamu (nabidka.js): {el, me: () => {n, t, l}}. Smazání jde vždy hned vrátit, celý sken InBody se navíc zeptá. */
const zmena_=(k,d,x,m)=>{const old=at(k,d)??null,dej=v=>{put('telo-'+k,d,v);if(k==='vaha'||k==='strava'){B=B&&!(B.d===d)?B:form(B?.d||d);keep()}const y=scrollY;screen();scrollTo(0,y)};dej(x);toast(m,()=>dej(old))};
const klep=q=>click({dataset:q,classList:{contains:()=>false}});
const denT=d=>d===today()?'Dnes':cap(asDate(d).toLocaleDateString('cs-CZ',{weekday:'long'}))+' '+dmy(d);
const P=(d,k)=>({
  vaha:()=>isN(at('vaha',d))&&[{i:'up',t:'Upravit váhu',s:kg(at('vaha',d))+' kg',f:()=>klep({dayOpen:d})},{i:'sm',t:'Smazat váhu',z:1,f:()=>zmena_('vaha',d,null,'Váha smazaná')}],
  strava:()=>!hid('j')&&at('strava',d)&&[{i:'up',t:'Upravit jídlo',s:isN(at('strava',d).kcal)?f(at('strava',d).kcal)+' kcal':'',f:()=>foodForm(d)},{i:'sm',t:'Smazat jídlo',z:1,f:()=>zmena_('strava',d,null,'Jídlo smazané')}],
  spanek:()=>isN(at('spanek',d))&&[{i:'up',t:'Upravit spánek',s:hod(at('spanek',d)),f:()=>klep({spd:d})},{i:'sm',t:'Smazat spánek',z:1,f:()=>zmena_('spanek',d,null,'Spánek smazaný')}],
  aktivita:()=>at('aktivita',d)&&[{i:'up',t:'Upravit kroky a aktivity',f:()=>dialog('aktivita',d)},{i:'sm',t:'Smazat kroky a aktivity',z:1,f:()=>zmena_('aktivita',d,null,'Kroky a aktivity smazané')}]}[k]()||[]);
// Co je v grafu Vývoj váhy: '' váha i průměr týdne, d jen váha, p jen průměry týdnů
const grafCo=()=>h.nast('vg_co')||'';
// Úpravy jednotlivých karet v nabídce po podržení (upravy.js)
function karta(id){
  const v=(k,x,t)=>{h.rozbal('k:'+id,0);h.nastav(k,x,t)},dnes_=()=>({i:'up',t:isN(at('vaha',today()))?'Opravit dnešní váhu':'Zapsat dnešní váhu',f:()=>{openDay(today());openW=true;screen();$('#t-w')?.focus()}});
  if(id==='tv:kal'){const p=!h.nast('vk_prum'),o=!h.nast('vk_ods');return[dnes_(),...(mon?[{i:'ca',t:'Zpátky na tento měsíc',f:()=>{mon=0;const y=scrollY;body();scrollTo(0,y)}}]:[]),
    {i:p?'mi':'pl',t:p?'Skrýt průměr týdne':'Ukázat průměr týdne',s:p?'Dny budou větší':'Sloupec vpravo a změna proti minulému týdnu',f:()=>v('vk_prum',p?'0':null,p?'Průměr týdne skrytý':'Průměr týdne je zpátky')},
    {i:o?'mi':'pl',t:o?'Vypnout odstíny podle váhy':'Zapnout odstíny podle váhy',s:o?'':'Čím vyšší váha, tím tmavší den',f:()=>v('vk_ods',o?'0':null,o?'Odstíny vypnuté':'Odstíny zapnuté')}]}
  if(id==='tv:vyvoj'){const c=grafCo(),g=raw('profil').cilv,z=!!h.nast('vg_cil'),V=[['','Váha i průměr týdne'],['d','Jen ranní váha'],['p','Jen průměry týdnů']];
    return[{i:'tr',t:'Co graf ukazuje',s:V.find(x=>x[0]===c)[1],dal:1,f:()=>h.nabidka('Co graf ukazuje','',V.map(x=>({i:x[0]===c?'ob':'tr',t:x[1],s:x[0]===c?'Vybráno teď':'',f:()=>v('vg_co',x[0]||null,'Graf: '+x[1])})))},
      isN(g)?{i:z?'mi':'pl',t:z?'Skrýt čáru cílové váhy':'Ukázat čáru cílové váhy',s:f(g)+' kg',f:()=>v('vg_cil',z?null:'1',z?'Čára cíle skrytá':'Čára cíle v grafu')}:{i:'pl',t:'Nastavit cílovou váhu',s:'Pak ji můžeš mít i v grafu',f:cil_},dnes_()]}
  if(id==='tv:cil'){const g=raw('profil').cilv;return isN(g)?[{i:'up',t:'Změnit cíl',f:cil_},{i:'sm',t:'Smazat cíl',z:1,f:()=>{const d=x=>{put('telo-profil','cilv',x);const y=scrollY;body();scrollTo(0,y)};d(null);toast('Cílová váha smazaná',()=>d(g))}}]:[]}
  return[]}
function cil_(){h.ukaz('tv:cil');h.rozbal('k:tv:cil',0);openC=true;body();$('#t-cil')?.scrollIntoView({block:'center'});$('#t-cil')?.focus({preventScroll:true})}
function menu(t){
  const el=s=>t.closest(s),v=(e,d,...k)=>{const l=k.flatMap(x=>P(d,x));return l.length?{el:e,me:()=>({n:denT(d),t:'',l:[...l].sort((a,b)=>!!a.z-!!b.z)})}:null};let e;
  if(e=el('.akl li')){const d=e.querySelector('[data-id]').dataset.id,i=[...e.parentElement.children].indexOf(e),o=at('aktivita',d),a=o&&norm(o).a||[],x=a[i];if(!x)return null;
    return{el:e,me:()=>({n:ACT[x.dr].n,t:denT(d),l:[{i:'up',t:'Upravit',f:()=>dialog('aktivita',d)},{i:'sm',t:'Smazat aktivitu',s:'Kroky zůstanou',z:1,f:()=>{const b=a.filter((_,j)=>j!==i),n={...norm(o)};if(b.length)n.a=b;else delete n.a;zmena_('aktivita',d,b.length||isN(n.kr)||isN(n.kc)?n:null,'Aktivita smazaná')}}]})}}
  if((e=el('[data-karta^="td:"]'))&&B){const k={w:'vaha',s:'spanek',f:'strava',a:'aktivita'}[e.dataset.karta.slice(3)];if(k)return v(e,B.d,k)}
  if(e=el('[data-day-open]'))return v(e,e.dataset.dayOpen,'vaha','strava');
  if(e=el('[data-spd]'))return v(e,e.dataset.spd,'spanek');
  if(e=el('[data-tdlg="aktivita"][data-id]'))return v(e,e.dataset.id,'aktivita');
  if((e=el('.rows [data-tdlg="cile"][data-id]'))&&at('cile',e.dataset.id)){const d=e.dataset.id;return{el:e,me:()=>({n:'Denní makra',t:'Platí od '+dmy(d),l:[{i:'up',t:'Upravit makra',f:()=>dialog('cile',d)},{i:'sm',t:'Smazat makra',s:'Od toho dne budou platit předchozí',z:1,f:()=>zmena_('cile',d,null,'Makra smazaná')}]})}}
  const d=(e=el('.ibf li'))?e.querySelector('[data-ibo],[data-ibn]')?.dataset:(e=el('[data-ibs],.ibw [data-ibk]'))?.dataset,s_=d&&(d.ibo||d.ibn||d.ibs||d.ibk),x=s_&&at('inbody',s_);if(!x)return null;
  const m=SKENY.meta(s_),jm=s_===H0?'Sken bez data':'Sken '+dmy(s_),smaz=()=>h.nabidka('Opravdu smazat?',jm,[{i:'sm',t:'Smazat celý sken',s:m?'Všechna čísla i nahraný list':'Všechna čísla z tohohle měření',z:1,f:()=>smazSken(s_)}]);
  return{el:e,me:()=>({n:jm,t:'',l:[...(m?[{i:'na',t:'Otevřít nahraný list',f:()=>otevri(s_)}]:[]),{i:'up',t:'Upravit čísla',f:()=>dialog('inbody',s_)},{i:'ca',t:'Změnit datum a čas',f:()=>kdyDialog(s_)},{i:'pl',t:m?'Vyměnit soubor':'Přidat soubor',f:()=>pridejSoubor(s_)},...(m?[{i:'mi',t:'Smazat jen soubor',s:'Čísla zůstanou',f:async()=>{const z=await smazSoubor(s_);toast('Soubor smazaný, čísla zůstala',async()=>{await z?.();body()})}}]:[]),{i:'sm',t:'Smazat sken',z:1,dal:1,f:smaz}]})}}
function smazSken(id){const v=at('inbody',id);if(!v)return;put('telo-inbody',id,null);if(ibSel===id)ibSel=null;const zpet=smazSoubor(id),y=scrollY;body();scrollTo(0,y);toast('Sken smazaný',async()=>{put('telo-inbody',id,v);await(await zpet)?.();body()})}
function click(b){const q=b.dataset;
  if(q.tsave){save(q.tsave);return true}
  if(q.tt){openS=false;ibSel=ibMes=null;const up=b.classList.contains('advl');tab=q.tt;openW=false;screen();if(up)scrollTo(0,0);return true}
  if(q.dd){openS=false;const d=plus(B.d,+q.dd);if(d<=today()){B=form(d);openW=false;keep();screen()}return true}
  if('wopen'in q){openW=!openW||!B.wasw;screen();$('#t-w')?.focus();return true}
  if('sp'in q){saveSp(q.sp);return true}
  if('spo'in q){saveSp($('#t-sp').value.trim()||'x');return true}
  if('cilo'in q){openC=true;body();$('#t-cil')?.focus();return true}
  if('cils'in q){const t=$('#t-cil').value.trim(),v=t?num(t):null,old=raw('profil').cilv??null;if(t&&!(v>=30&&v<=300)){$('#e-cil').textContent='Napiš kila, třeba 85.';return true}openC=false;document.activeElement?.blur();put('telo-profil','cilv',v===null?null:Math.round(v*10)/10);const y=scrollY;body();scrollTo(0,y);toast(v===null?'Cílová váha smazaná':'Cílová váha uložená',()=>{put('telo-profil','cilv',old);body()});return true}
  if('spe'in q){openS=true;body();return true}
  if(q.spd){tab='d';openS=true;openW=false;B=form(q.spd);keep();screen();$('.z-s')?.scrollIntoView({block:'center'});return true}
  if(q.krs){saveKr(q.krs);return true}
  if(q.fday){foodForm(q.fday);return true}
  if(q.tw){const c=num(B.w)??weights().pop()?.v??80;B.w=s(r2(num(B.w)===null&&weights().length?c:Math.max(0,c+ +q.tw)));B.dw=1;$('#t-w').value=B.w;keep();return true}
  if(q.ph){const d=today(),old=at('faze',d)??null,was=phaseOn(plus(d,-1));if(q.ph===phaseOn(d))return true;
    put('telo-faze',d,q.ph===was?null:q.ph);const y=scrollY;body();scrollTo(0,y);toast('Fáze: '+PH[q.ph].n,()=>{put('telo-faze',d,old);body()});return true}
  if(q.span){span=q.span;store.set('telo-graf',span);body();return true}
  if('fix'in q){const old=at('korekce',today())??null;put('telo-korekce',today(),+q.fix);const y=scrollY;body();scrollTo(0,y);toast(+q.fix?`Výpočet opraven o ${sg(+q.fix,0)} kcal denně`:'Oprava zrušena',()=>{put('telo-korekce',today(),old);body()});return true}
  if(q.aw){actW=Math.min(0,actW+ +q.aw);const y=scrollY;body();scrollTo(0,y);return true}
  if(q.mon){mon=Math.max(0,mon+ +q.mon);const y=scrollY;body();scrollTo(0,y);return true}
  if(q.dayOpen){tab='d';openW=true;B=form(q.dayOpen);keep();screen();scrollTo(0,0);return true}
  if('accept'in q){const a=advice(weeks()),d=today();if(!a?.n)return true;const old=at('cile',d)??null;put('telo-cile',d,a.n);body();toast(`Nastaveno: ${isN(a.n.s)?f(a.n.s)+' g sacharidů, ':''}${f(a.n.kcal)} kcal`,()=>{put('telo-cile',d,old);body()});return true}
  if('food'in q){pickFood();return true}
  if(q.ibe){cisloDialog(q.ibe);return true}if(q.ibk){kdyDialog(q.ibk);return true}if(q.ibo){otevri(q.ibo);return true}if(q.ibn){pridejSoubor(q.ibn);return true}if(q.ibz){SKENY.vem(q.ibz).then(x=>x?doplnit(q.ibz,x):pridejSoubor(q.ibz),()=>pridejSoubor(q.ibz));return true}
  if(q.ibh){udaje.otevri(q.ibh);return true}
  if('iba'in q){ibSel=ibMes=null;const y=scrollY;body();scrollTo(0,y);return true}
  if(q.ibs){vyberSken(q.ibs);return true}
  if(q.ibm||q.ibg||'ibc'in q){if(q.ibm)ibMes=q.ibm;else if(q.ibg)ibGraf=q.ibg;else ibCast=q.ibc;const y=scrollY;body();scrollTo(0,y);return true}
  if('ibv'in q){const c=b.closest('[data-karta]');c.querySelector('.sr').click();if(c.classList.contains('sbal'))c.scrollIntoView({block:'nearest'});return true}
  if(q.tdlg){dialog(q.tdlg,q.id,undefined,q.plus);return true}
  return false}
function input(t){if(t.id==='t-sp'){$('#e-sp').textContent='';return true}if(t.id==='t-kr'){kr={d:B.d,v:t.value};$('#e-kr').textContent='';return true}const k=/^t-(w|kcal|b|s|t|d)$/.exec(t.id)?.[1];if(!k)return false;
  if(k==='d'){if(!t.value||t.value>today())return true;openW=false;const n=form(t.value);if(B.dw&&!n.w){n.w=B.w;n.dw=1}if(B.df&&!n.wasf){for(const x of['kcal','b','s','t'])n[x]=B[x];n.df=1}B=n;keep();screen();return true}
  B[k]=t.value;B[k==='w'?'dw':'df']=1;keep();return true}
const sel=()=>{if(tab!=='d')return null;B=B||store.get('telo-form',null)||form(today());return B.d},openDay=d=>{openS=false;tab='d';B=form(d);openW=false;keep();screen();scrollTo(0,0)};
return{soubory:()=>{if(tab==='i'&&$('.ibf')&&!$('dialog[open]')){const y=scrollY;body();scrollTo(0,y)}},menu,karta,zmena,osaInfo,udaj:k=>udaje.otevri(k),sel,openDay,ZI,goalOn,norm,food:l=>{tab='d';screen();foodScan(l,1)},log,plot,day,raw,hid,bmr,screen,body,notice,seenAdv,click,input,set:d=>{data=d;if(B&&!B.dw&&!B.df)B=form(B.d)},merge:(k,l)=>{data[k]={...(data[k]||{}),log:{...(data[k]?.log||{}),...l}}},snap:()=>B};
};
