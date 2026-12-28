/* Osobní rekordy (PR): jen cvik, kila a datum, bez sérií. Ručně zadané jsou v telo/pr, log podle id: {n název, g partie, p kresba, w kg, d datum}.
   K nim se přidají vyšší váhy z tréninků (viz all), ty mají c = id cviku.
   Kamarádi je vidí, jen když to člověk zapne (sdilene/ klíč o). Zápisy ve Cvicích nemění a cvik z katalogu se kvůli rekordu mezi moje cviky nepřidává. */
const REKORDY=h=>{
const{$,esc,f,pl,today,asDate,key,shift,num,plain}=h,D=/^\d{4}-\d\d-\d\d$/,pad=n=>String(n).padStart(2,'0');
const podle=(a,b)=>a.d<b.d?-1:a.d>b.d?1:a.w-b.w||(a.id<b.id?-1:1);
const rucni=()=>Object.entries(h.raw('pr')).filter(([,v])=>v&&typeof v==='object'&&typeof v.n==='string'&&v.w>0&&D.test(v.d)).map(([id,v])=>({id,...v})).sort(podle);
// Kresba podle toho, jakou má cvik teď; uložená je jen pro cviky, které už v Moje cviky nejsou
const ex=x=>({name:x.n,group:x.g,pic:h.vse().find(e=>e.pic&&h.plain(e.name)===h.plain(x.n))?.pic||x.p});
/* Podle čeho se pozná tentýž cvik: bench, dřep a mrtvý tah i pod různým názvem (Bench, Bench press), ostatní podle názvu.
   Varianta, na které se zvedá jinak, má vlastní rekord. */
const JINAK=/pauz|sumo|sirok|uzk|podhmat|natazen|rumun|jedne noze|deficit|podlozk|zvysen|blok|front|predn|nad hlav|vyskok|bez zateze|trap|kettle|sikm|negativ|gum|retez/;
const JMENO={bench:/bench|tlak/,drep:/drep|squat/,tah:/mrtv|dead/};
const kl=x=>{const n=plain(x.n),t=h.lift(ex(x));return t&&JMENO[t].test(n)&&!JINAK.test(n)?t:n};
/* PR z tréninku se nikam neukládá, počítá se ze zápisů. Oprava nebo smazání zápisu tak srovná i rekord.
   Platí jen pro cviky, u kterých už je ručně zadané PR, a jen pro zápisy od jeho data. */
function all(){
  const l=rucni(),m=new Map();for(const x of l){const k=kl(x),o=m.get(k);if(o)o.push(x);else m.set(k,[x])}
  if(!m.size)return l;const z=new Map();
  for(const e of h.vse()){const k=kl({n:e.name,g:e.group,p:h.fig(e)}),r=m.get(k);if(!r)continue;
    for(const y of h.entries(e)){if(!(y.d>=r[0].d)||y.d>today())continue;const w=Math.max(0,...y.s.map(q=>q&&q.r>0&&q.w>0?q.w:0));
      if(w){const a=z.get(k)||[];a.push({id:'t-'+e.id+'-'+y.d,n:r.at(-1).n,g:r.at(-1).g,p:r.at(-1).p,w,d:y.d,c:e.id});z.set(k,a)}}}
  const ven=[...l];for(const[k,a]of z){const r=m.get(k);let b=0;for(const x of [...r,...a].sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:!!x.c-!!y.c||y.w-x.w)){if(x.c&&x.w>b)ven.push(x);b=Math.max(b,x.w)}}
  return ven.sort(podle)}
const own=({id,...v})=>v,put=(id,v)=>h.put('telo-pr',id,v);
const kg=x=>f(x)+' kg',dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'. '+x.getFullYear()};
// l je historie podle data, b nejlepší výkon, z o kolik je lepší než ten před ním, o kdy padl ten předchozí
function skup(n,l){let b=l[0],z=null,o='';for(const x of l.slice(1))if(x.w>b.w){z=Math.round((x.w-b.w)*100)/100;o=b.d;b=x}return{n,l,b,o,z}}
// Moje cviky podle nejlepšího rekordu
function groups(){const m=new Map();for(const x of all()){const k=kl(x);m.get(k)?.push(x)??m.set(k,[x])}
  return[...m].map(([k,l])=>({k,...skup(l.at(-1).n,l)})).sort((a,b)=>b.b.w-a.b.w||(a.b.d<b.b.d?-1:1))}
let mon=0,on='';
const KOR='<svg class="kor" viewBox="0 0 40 26" aria-hidden="true"><path d="M4 22L2 6l10 7 8-11 8 11 10-7-2 16z" fill="#ffd02b" stroke="#14161c" stroke-width="2" stroke-linejoin="round"/></svg>';
// Jak dlouho rekord platí: ode dne, kdy padl
const drzi=d=>{const n=Math.max(0,Math.round((asDate(today())-asDate(d))/864e5));return n?'drží '+pl(n,'den','dny','dní'):'od dneška'};
/* x: {n jméno, w číslo, u jednotka, d datum rekordu nebo s popisek, t druhý popisek, g a p kresba cviku, nebo av profilovka, me já}.
   k otevře historii cviku, q otevře kartu kamaráda; bez nich se na stupeň nedá klepnout. */
const step=(x,i)=>{const T=x.k||x.q?'button':'div',s=x.d?drzi(x.d):x.s;return`<${T} class="stp p${i} ${x.me?'me':''}" ${x.k?`data-rk="${esc(x.k)}"`:x.q?`data-k="kdo" data-id="${esc(x.q)}"`:''}>${i===1?KOR:''}${x.av?`<span class="pfa">${x.av}</span>`:`<span class="pf ${h.gc(x.g)}">${h.pic(ex(x))}</span>`}<b class="pn2">${esc(x.n)}</b><span class="pb"><i aria-label="${i}. místo">${i}</i><b class="num">${f(x.w)}</b><small>${x.u||'kg'}</small>${s?`<small class="drz">${s}</small>`:''}${x.t?`<small class="drz tn">${x.t}</small>`:''}</span></${T}>`};
const stupne=(l,hotovo)=>{if(!hotovo)l=[...l].sort((a,b)=>b.w-a.w);return`<div class="stup">${[1,0,2].map(i=>l[i]?step(l[i],i+1):`<div class="stp p${i+1} vol"><span class="pb"><i>${i+1}</i><small>volné</small></span></div>`).join('')}</div>`};
// Další místa pod stupni
const dalsi=(l,od=3)=>l.length>od?`<ol class="zeb dal" start="${od+1}">${l.slice(od).map((x,i)=>{const T=x.q?'button':'div',s=x.d?drzi(x.d):x.s;return`<li class="${x.me?'ja':''}"><${T} class="zr" ${x.q?`data-k="kdo" data-id="${esc(x.q)}"`:''}><b class="num ps">${i+od+1}.</b>${x.av||''}<span class="x"><b>${esc(x.n)}</b>${s?`<small>${s}${x.t?', '+x.t:''}</small>`:''}</span><b class="num">${f(x.w)} ${x.u||'kg'}</b></${T}></li>`}).join('')}</ol>`:'';
const kr=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'+(d.slice(0,4)===today().slice(0,4)?'':' '+d.slice(0,4))};
/* Karta cviku v Moje PR: nejlepší výkon, jak dlouho platí, o kolik je lepší než ten před ním, vývoj a cesta k cíli.
   x: {k, n, l [{w, d}…] podle data, b nejlepší {n, g, p, w, d}, z o kolik, o od kdy}; bez k (u kamaráda) se na ni nedá klepnout. */
const pred=d=>{const n=Math.round((asDate(today())-asDate(d))/864e5);return n<1?'dnes':n===1?'včera':`před ${f(n)} dny`};
function vyvoj(l){
  const p=[];for(const y of l)if(!p.length||y.w>p.at(-1).w)p.push(y);if(p.length<2)return'';
  const t=d=>+asDate(d),a=t(p[0].d),z=Math.max(t(p.at(-1).d)-a,1),lo=p[0].w,hi=p.at(-1).w,xy=p.map(y=>[4+(t(y.d)-a)/z*92,36-(y.w-lo)/(hi-lo)*28]);
  return`<span class="vyv"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M${xy.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}"/></svg>${xy.map(([x,y],i)=>`<i class="${i===xy.length-1?'ted':''}" style="left:${x.toFixed(1)}%;top:${(y*2.5).toFixed(1)}%"></i>`).join('')}</span>`}
function karta(x){
  const T=x.k?'button':'div',c=x.k&&cile().find(y=>kl(y)===x.k&&!y.s),v=vyvoj(x.l),p=c?Math.max(0,Math.min(100,(x.b.w-(c.z||0))/(c.w-(c.z||0))*100)):0;
  return`<li ${x.k?`data-karta="pr:${esc(x.k)}"`:''}><${T} class="pk ${h.gc(x.b.g)}" ${x.k?`data-rk="${esc(x.k)}"`:''}><span class="pkh"><span class="x"><span class="rn">${esc(x.n)}</span><b class="num">${f(x.b.w)}<small>kg</small></b></span>${h.pic(ex(x.b))}</span><span class="pkc"><span class="num">📅 ${dm(x.b.d)}, ${pred(x.b.d)}</span>${x.z?`<span class="lep num">📈 +${f(x.z)} kg od ${kr(x.o)}</span>`:'<span>🌱 první PR</span>'}</span>${v}${c?`<span class="pkg"><span class="clb"><i style="width:${p.toFixed(0)}%"></i></span><small>🎯 cíl ${kg(c.w)} do ${kr(c.d)}, ${zbyva(c,x)}</small></span>`:''}</${T}></li>`}
// Nová PR od daného dne: jen ta, která překonala předchozí, nebo první u cviku
const nove=od=>groups().flatMap(x=>{let b=0;return x.l.filter(y=>{const o=b,lep=y.w>b;if(lep){b=y.w;y.z=o?Math.round((y.w-o)*100)/100:0}return lep&&y.d>=od})}).map(y=>({n:y.n,g:y.g,p:y.p,w:y.w,d:y.d,z:y.z}));
let vse=false;
/* ---------- kamarádi ---------- */
// Co odejde, když to člověk povolí: [název, partie, kresba, [[kg, datum]…]]
const ven=()=>groups().slice(0,150).map(x=>[x.n.slice(0,60),x.b.g,x.b.p||'',x.l.slice(-12).concat(x.l.slice(-12).includes(x.b)?[]:[x.b]).map(y=>[y.w,y.d])]);
// Data od kamaráda se nejdřív zkontrolují
function cti(l){
  return(Array.isArray(l)?l:[]).slice(0,150).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0].trim()&&Array.isArray(x[3])).map(x=>{
    const e=x[3].slice(0,20).filter(y=>Array.isArray(y)&&Number.isFinite(y[0])&&y[0]>0&&y[0]<=1000&&D.test(y[1])).map(y=>({w:y[0],d:y[1]})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.w-b.w);
    if(!e.length)return null;const b=e.reduce((m,y)=>y.w>m.w?y:m);return{n:x[0].trim().slice(0,60),g:h.GROUPS.includes(x[1])?x[1]:'',p:/^[\w-]{1,30}$/.test(x[2])?x[2]:'',e,w:b.w,d:b.d}}).filter(Boolean).sort((a,b)=>b.w-a.w)}
function kamarad(l){
  if(!Array.isArray(l))return'';const g=cti(l),t=h.hd('tp','Rekordy');if(!g.length)return t+'<p class="dim">Zatím žádný PR.</p>';
  return`${t}<ul class="pks">${g.slice(0,6).map(x=>karta(skup(x.n,x.e.map(y=>({...y,n:x.n,g:x.g,p:x.p}))))).join('')}</ul><details><summary>Všechny PR (${g.length})</summary><ul class="rek">${g.map(x=>`<li><span>${esc(x.n)}<small>${x.e.slice(-4).reverse().map(y=>`${kr(y.d)} ${kg(y.w)}`).join(' · ')}</small></span><b class="num">${kg(x.w)}</b></li>`).join('')}</ul></details>`}
/* Nové PR kamaráda proti tomu, co telefon viděl naposled (localStorage kam-pr). Poprvé se nic nehlásí, starší než týden taky ne. */
function novinky(l){
  const s={...h.store.get('kam-pr',{})},ev=[],dole=[],od=key(shift(asDate(today()),-7));
  for(const{u,n,o}of l){if(!Array.isArray(o)){delete s[u];continue}const now=Object.fromEntries(cti(o).map(x=>[h.plain(x.n),x])),was=s[u];
    if(was){const w=Object.entries(now).filter(([k,x])=>x.d>=od&&!(was[k]>=x.w)).map(([,x])=>x);
      for(const x of w){const t=TRI.find(y=>y.t===h.lift(ex(x)))||x,m=vyk(t,groups().map(y=>({...y.b,n:y.n}))),pred=Math.max(0,...vsechny(t,Object.values(now)).map(y=>was[h.plain(y.n)]||0));
        if(m&&h.priv()?.o&&pred<=m.w&&x.w>m.w){x.pred=1;dole.push({j:n,n:x.n,w:x.w,m:m.w})}}
      if(w.length)ev.push({i:'pohar',n:`${n} má nový PR: ${w[0].n} ${kg(w[0].w)}`,s:w.length>1?'A ještě '+w.slice(1,4).map(x=>`${x.n} ${kg(x.w)}`).join(', '):was[h.plain(w[0].n)]?`O ${kg(Math.round((w[0].w-was[h.plain(w[0].n)])*100)/100)} víc než předtím`:'První u tohohle cviku',g:'kamaradi',u,...(w[0].pred?{s:'Je teď před tebou. Vezmi si to zpátky.'}:{})})}
    s[u]=Object.fromEntries(Object.entries(now).map(([k,x])=>[k,x.w]))}
  h.store.set('kam-pr',s);if(dole.length)h.dole(dole);return ev}
const sdilet=()=>{const p=h.priv();return p===undefined?'':p?`<label class="sw rsd"><span class="x"><b>Ukázat kamarádům</b><small>${p.denied?'Služba to teď nepovoluje':p.o?'Vidí tvoje PR a jak ses zlepšoval':'Teď je nevidí nikdo'}</small></span><input type="checkbox" role="switch" data-np="o" ${p.o?'checked':''}></label>`:'<button class="tsave rsd" data-go="kamaradi">Ukázat kamarádům</button>'};
// Den v kalendáři má barvu partie cviku, víc partií v jednom dni se rozdělí na pruhy
const pruhy=l=>{const g=[...new Set(l.map(x=>h.gc(x.g)))].slice(0,3);return g.length<2?'':`--b:linear-gradient(135deg,${g.map((c,i)=>`var(--${c}) ${i*100/g.length}% ${(i+1)*100/g.length}%`).join(',')})`};
function cal(){
  const n=asDate(today()),a=new Date(n.getFullYear(),n.getMonth()-mon,1),len=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),m=a.getFullYear()+'-'+pad(a.getMonth()+1),l=all(),by=new Map();for(const x of l)if(x.d.startsWith(m))by.set(x.d,[...(by.get(x.d)||[]),x]);
  if(!on.startsWith(m)||!by.has(on))on=[...by.keys()].sort().at(-1)||'';const t=a.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}),c=[...by.values()].flat().length;
  const zv=h.zab('rk-kal'),hl=`<div class="row hsr"><h2 class="x">${EM('kal')}Kalendář</h2>${h.sr('rk-kal','Kalendář',c?pl(c,'rekord','rekordy','rekordů'):'')}</div>`;if(zv)return hl;
  return`${hl}<section class="fbox tcal rcal"><div class="row pn"><button data-rmon="1" ${l[0]&&l[0].d.slice(0,7)<m?'':'disabled'} aria-label="Předchozí měsíc">‹</button><b class="x">${t[0].toUpperCase()+t.slice(1)}<small>${c?pl(c,'rekord','rekordy','rekordů'):'zatím žádný rekord'}</small></b><button data-rmon="-1" ${mon?'':'disabled'} aria-label="Další měsíc">›</button></div>
  <div class="cal">${['Po','Út','St','Čt','Pá','So','Ne'].map(x=>`<span>${x}</span>`).join('')}${'<i></i>'.repeat((a.getDay()+6)%7)}${Array.from({length:len},(_,i)=>{const d=m+'-'+pad(i+1),x=by.get(d);return`<button class="num ${x?'on prd '+h.gc(x[0].g):''} ${d===today()?'now':''}" ${x?`style="${pruhy(x)}" data-rday="${d}" aria-pressed="${d===on}" aria-label="${dm(d)}, ${pl(x.length,'rekord','rekordy','rekordů')}"`:d>today()?'disabled':`data-rnew="${d}" aria-label="${dm(d)}, přidat PR"`}>${i+1}<small>${x?x.length>1?x.length+'×':'★':''}</small></button>`}).join('')}</div>
  ${on?`<h3>${dm(on)}</h3><ul class="ibl">${by.get(on).map(x=>`<li class="${h.gc(x.g)}"><span class="x">${esc(x.n)}</span><b class="num">${kg(x.w)}</b></li>`).join('')}</ul>`:''}<p class="dim note">Klepni na den a přidáš PR s jeho datem.</p></section>`}
/* ---------- rekordy s kamarády ---------- */
/* Každý cvik má vlastní stupně: bench, dřep a mrtvý tah od začátku, další si člověk přidá (telo/nastaveni rkz, log {n,g,p}).
   Cviky, ve kterých mám PR, se přidají samy (m:1) a jsou sbalené, ať se každé PR z Moje PR ukáže i tady.
   Kamarádi jsou tu jen ti, kdo rekordy ukazují; jejich nejlepší výkony drží seznam kamarádů v telefonu (x.o). */
const TRI=[{t:'bench',n:'Bench press',g:'Hrudník',p:'bench'},{t:'drep',n:'Dřep',g:'Nohy',p:'squat'},{t:'tah',n:'Mrtvý tah',g:'Záda',p:'dead'}];
const vlast=()=>{const l=h.raw('nastaveni').rkz;return Array.isArray(l)?l.filter(x=>x&&typeof x.n==='string'):[]};
// Odebrané stupně: klíče v telo/nastaveni rkx. PR zůstávají, stupně se vrátí přes Přidat stupně.
const bez=()=>{const l=h.raw('nastaveni').rkx;return Array.isArray(l)?l.filter(x=>typeof x==='string'):[]};
const setBez=l=>{const s=bez(),t=casyB();h.store.set('rkx-t',Object.fromEntries(l.filter(k=>t[k]||!s.includes(k)).map(k=>[k,t[k]||Date.now()])));h.put('telo-nastaveni','rkx',l.length?l:null)};
// Odkaz na vrácení je na stránce jen 5 minut od odebrání, i když se aplikace mezitím zavře. Kdy se co odebralo, drží localStorage rkx-t.
const ZPET=5*6e4,casyB=()=>{const t=h.store.get('rkx-t',null);return t&&typeof t==='object'?t:{}},cerstve=()=>{const t=casyB(),n=Date.now();return bez().filter(k=>t[k]<=n&&n-t[k]<ZPET)};let zpT;
const zpetHtml=()=>{const l=cerstve();clearTimeout(zpT);if(!l.length)return'';const t=casyB();zpT=setTimeout(()=>{const b=document.querySelector('[data-rzpt]');if(b)b.outerHTML=zpetHtml()},Math.min(...l.map(k=>t[k]+ZPET-Date.now()))+50);return`<button class="bare" data-rzpt>Vrátit odebrané stupně (${l.length})</button>`};
const nej=o=>cti(o).map(x=>[x.n,x.g,x.p,x.w,x.d]);
// Nejlepší výkon člověka v tom cviku; stejný cvik se u hlavních tří pozná i pod jiným názvem
const vsechny=(b,l)=>l.filter(x=>b.t?h.lift(ex(x))===b.t:h.plain(x.n)===h.plain(b.n)),vyk=(b,l)=>vsechny(b,l).sort((x,y)=>y.w-x.w||(x.d<y.d?-1:1))[0];
function poradi(b){
  const ja=groups().map(x=>({...x.b,n:x.n})),l=[],m=vyk(b,ja);if(m)l.push({n:h.ja()+' (ty)',w:m.w,d:m.d,me:1,av:h.av()});
  for(const x of h.friends()){const o=Array.isArray(x.o)?vyk(b,x.o.map(([n,g,p,w,d])=>({n,g,p,w,d}))):null;if(o)l.push({n:x.n,w:o.w,d:o.d,q:x.id,av:h.face(x)})}
  return l.sort((a,b)=>b.w-a.w||(a.d<b.d?-1:1))}
function deska(b,i){
  const k=(b.m?'rko-':'rk-')+(b.t||h.plain(b.n)),z=h.zab(k),l=poradi(b),me=l.some(x=>x.me);
  return`<button class="pru ${h.gc(b.g)}" data-zab="${esc(k)}" aria-expanded="${!z}">${h.pic(ex(b))}<b>${esc(b.n)}</b><small>${l.length?l[0].me?'vedeš ty':'vede '+esc(l[0].n):'volno'}</small><svg class="sip" viewBox="0 0 24 24" aria-hidden="true"><path d="${z?'M5 9l7 7 7-7':'M5 15l7-7 7 7'}"/></svg></button>${z?'':`<section class="sin">${stupne(l.slice(0,3))}</section>${dalsi(l)}<button class="tsave" data-radd="${i}">${me?'Přidat nový PR':'Přidat můj PR'}</button>${h.friends().length?`<button class="tsave" data-rpz="${i}">Pozvat kamaráda na stupně</button>`:''}<button class="bare" data-rzru="${i}">Odebrat stupně</button>`}`}
// Pro pozvání na stupně: má kamarád v tom cviku výkon, můj nejlepší výkon a nejtěžší váha ze zápisů
const deskaZ=x=>TRI.find(t=>t.t===h.lift(ex(x))&&kl(x)===t.t)||x;
const maVykon=(u,x)=>{const o=h.friends().find(y=>y.uid===u)?.o;return Array.isArray(o)&&!!vyk(deskaZ(x),o.map(([n,g,p,w,d])=>({n,g,p,w,d})))};
const muj=x=>vyk(deskaZ(x),groups().map(y=>({...y.b,n:y.n})))||null;
const zTreninku=x=>vsechny(deskaZ(x),h.vse().map(e=>({n:e.name,g:e.group,p:h.fig(e),e}))).map(y=>nejtezsi(y.e)).filter(Boolean).sort((a,b)=>b.w-a.w)[0]||null;
function desky(){const l=[...TRI,...vlast()],z=bez();return[...l,...groups().filter(x=>!l.some(b=>vsechny(b,[x.b]).length)).map(x=>({n:x.n,g:x.b.g,p:x.b.p,m:1}))].filter(b=>!z.includes(b.t||h.plain(b.n)))}
function odeberStupne(b){const o=vlast(),z=bez(),k=b.t||h.plain(b.n),v=o.filter(x=>h.plain(x.n)!==h.plain(b.n)),dej=(a,c)=>{h.put('telo-nastaveni','rkz',a.length?a:null);setBez(c);const y=scrollY;h.redraw();scrollTo(0,y)};
  dej(b.t?o:v,[...z.filter(x=>x!==k),k]);h.toast(`Stupně odebrané: ${b.n}. PR zůstalo.`,()=>dej(o,z))}
function spolu(){
  const fr=h.friends(),ne=fr.filter(x=>!Array.isArray(x.o)).length;
  return`${sdilet()}${fr.length?'':`<section class="fbox"><p>Zatím tu jsi jen ty. Přidej si kamarády a uvidíš, kdo zvedne víc.</p><button class="go tsave" data-go="kamaradi">Přidat kamarády</button></section>`}${desky().map((b,i)=>KARTA('rk:'+esc(h.plain(b.n)),deska(b,i))).join('')}${fr.length?'<p class="dim note">Klepni na hráče a uvidíš jeho kartu.</p>':''}<button class="ybtn rpl" data-rpl>+ Přidat stupně pro další cvik</button>${zpetHtml()}${ne?`<p class="dim note">${pl(ne,'kamarád rekordy neukazuje','kamarádi rekordy neukazují','kamarádů rekordy neukazuje')}. Zapíná se to přepínačem Ukázat kamarádům, nebo kamaráda pozvi u cviku.</p>`:''}`}
function pridejStupne(){h.pick(h.exs(),null,y=>{const e=y.id?h.ex(y.id):h.kat(y.k);if(!e)return;
  const o=vlast(),n={n:e.name.slice(0,60),g:e.group,p:e.pic||''},z=bez(),kz=z.find(x=>x===h.plain(n.n)||x===h.lift(e));
  if(kz){const d=l=>{setBez(l);h.redraw()};d(z.filter(x=>x!==kz));if(h.lift(e)||desky().some(b=>h.plain(b.n)===h.plain(n.n)))return h.toast('Stupně jsou zpátky: '+(TRI.find(t=>t.t===kz)?.n||n.n),()=>d(z))}
  if(h.lift(e)||o.some(x=>h.plain(x.n)===h.plain(n.n)))return h.toast('Tyhle stupně už tu máš');if(o.length>=20)return h.toast('Víc než 20 dalších stupňů přidat nejde');
  const set=l=>{h.put('telo-nastaveni','rkz',l);h.redraw()};set([...o,n]);h.toast('Stupně přidané: '+n.n,()=>set(o))})}
const casti=()=>[!h.hid('rk')&&h.priv()!==undefined&&['k','Rekordy s kamarády'],!h.hid('rm')&&['m','Moje PR']].filter(Boolean);
let cast=h.store.get('rt','');
/* ---------- cíle ---------- */
// telo/cilpr podle názvu cviku: {n, g, p, w cílová váha, d do kdy, z od kolika se začalo, s den splnění}
// Cíl splněný v tréninku nemá značku s, pozná se podle rekordu
const cile=(g=groups())=>Object.entries(h.raw('cilpr')).filter(([,v])=>v&&typeof v.n==='string'&&v.w>0&&D.test(v.d)).map(([k,v])=>({k,...v,...(v.s?{}:{s:g.find(x=>x.k===kl(v))?.l.find(x=>x.w>=v.w)?.d})})).sort((a,b)=>!!a.s-!!b.s||(a.d<b.d?-1:1));
const dni=d=>Math.round((asDate(d)-asDate(today()))/864e5);
function zbyva(c,b){const x=b?.b.w||0,m=Math.round((c.w-x)*100)/100,t=dni(c.d);
  return c.s?`✓ splněno ${kr(c.s)}`:`chybí ${kg(m)}, ${t>0?`${t===1?'zbývá':t<5?'zbývají':'zbývá'} ${pl(t,'den','dny','dní')}`:t?'termín už uplynul':'termín je dnes'}`}
function cil(c){const b=groups().find(x=>x.k===kl(c)),x=b?.b.w||0,z=c.z||0,p=c.s?100:Math.max(0,Math.min(100,(x-z)/(c.w-z)*100));
  return`<li><button class="cl ${h.gc(c.g)}" data-rcil="${esc(c.k)}">${h.pic(ex(c))}<span class="x"><span class="rn">${esc(c.n)}</span><b class="num">${x&&!c.s?f(x)+' → ':''}${kg(c.w)}</b><span class="clb"><i style="width:${p.toFixed(0)}%"></i></span><small>do ${kr(c.d)} · ${zbyva(c,b)}</small></span></button></li>`}
function cileHtml(){const l=cile();return`<div class="row hsr ${l.length?'':'nes'}"><h2 class="x">${EM('cile')}Cíle</h2><button class="ybtn" data-rcil="">+ Přidat cíl</button>${l.length?h.sr('rk-cil','Cíle',l.length):''}</div>${!l.length?'<p class="dim note">Napiš si, kolik chceš zvednout a do kdy.</p>':h.zab('rk-cil')?'':`<ul class="rks">${l.map(cil).join('')}</ul>`}`}
function cilDlg(k,zac){
  const old=cile().find(c=>c.k===k)||cile().find(c=>kl(c)===k),g=$('#ydlg');let x=old||zac?{n:(old||zac).n,g:(old||zac).g,p:(old||zac).p}:null;const v=old&&!old.s?old:null;
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">${EM('cile')}Cíl</h2><button class="cvb" id="r-e" type="button"></button><label class="f">Kolik kilo chceš zvednout<input id="r-w" class="rw num" inputmode="decimal" autocomplete="off" placeholder="0" value="${v?f(v.w):''}"></label><label class="f">Do kdy<input id="r-d" type="date" min="${today()}" value="${v&&v.d>=today()?v.d:''}"></label><p id="r-err" role="alert" style="color:var(--down)"></p><div class="row" style="margin-top:14px"><button class="x" data-rc>Zavřít</button><button class="x go" data-rs>Uložit</button></div>${old?'<button class="bare rmday" data-rdel>Smazat cíl</button>':''}`;
  const best=()=>x&&groups().find(y=>y.k===kl(x))?.b,draw=()=>{const b=best();$('#r-e').innerHTML=x?`${h.mini(ex(x))}<b>${esc(x.n)}${b?`<br><small>teď ${kg(b.w)}</small>`:''}</b>${old?'':'<small>Změnit</small>'}`:`${h.mini({name:'',group:'Hrudník',pic:'bench'})}<b>Vybrat cvik</b>`};draw();
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
    if(b.id==='r-e')return old?null:h.pick(h.exs(),h.exs().find(e=>x&&h.plain(e.name)===h.plain(x.n))?.id,y=>{const e=y.id?h.ex(y.id):h.kat(y.k);if(!e)return;x={n:e.name.slice(0,60),g:e.group,p:e.pic||''};draw()});
    if('rc'in s)return g.close();
    if('rdel'in s){const{k:_,...o}=old,s0=h.raw('cilpr')[old.k]?.s;if(s0)o.s=s0;else delete o.s;g.close();h.put('telo-cilpr',old.k,null);h.redraw();return h.toast('Cíl smazaný',()=>{h.put('telo-cilpr',old.k,o);h.redraw()})}
    if(!('rs'in s))return;const w=num($('#r-w').value),d=$('#r-d').value,err=t=>{$('#r-err').textContent=t},m=best()?.w||0;
    if(!x)return err('Vyber cvik.');if(!(w>0&&w<=1000))return err('Napiš kila jako číslo, třeba 110.');if(w<=m)return err(`Tohle už máš, tvůj PR je ${kg(m)}. Dej si víc.`);if(!D.test(d)||d<today())return err('Vyber den od dneška dál.');
    g.close();for(const c of cile())if(kl(c)===kl(x)&&c.k!==plain(x.n))h.put('telo-cilpr',c.k,null);h.put('telo-cilpr',plain(x.n),{...x,w:Math.round(w*100)/100,d,z:v?v.z||0:m});h.redraw();h.toast('Cíl uložený')};
  g.showModal()}
// Cíl po termínu: hláška jednou za cíl a termín, pak nový termín, nebo smazání. Sám se nikdy nesmaže.
const poTerminu=()=>h.hid('tp')||h.hid('rm')?null:cile().filter(c=>!c.s&&c.d<today()&&!h.store.get('cil-po',[]).includes(c.k+'|'+c.d)).map(c=>{const m=groups().find(x=>x.k===kl(c))?.b.w||0;return{k:c.k,n:c.n,w:c.w,d:c.d,m,x:Math.round((c.w-m)*100)/100}})[0]||null;
const videno=c=>h.store.set('cil-po',[...h.store.get('cil-po',[]),c.k+'|'+c.d].slice(-50));
function smazCil(k){const o=h.raw('cilpr')[k];if(!o)return;h.put('telo-cilpr',k,null);h.redraw();h.toast('Cíl smazaný',()=>{h.put('telo-cilpr',k,o);h.redraw()})}
function moje(){const g0=groups(),g=h.serad(g0,x=>x.k,'pr'),l=vse?g:g.slice(0,6);
  return g.length?`${KARTA('rm:max',`<div class="row hsr"><h2 class="x">${EM('max')}Moje maxima</h2>${h.sr('rk-vse','Moje maxima',g.length)}</div>${h.zab('rk-vse')?'':`<ul class="pks">${l.map(karta).join('')}</ul>${g.length>6?`<button class="tsave" data-rvse>${vse?'Ukázat jen 6':`Ukázat všech ${g.length}`}</button>`:''}<p class="dim note">Klepni na kartu a uvidíš historii. Když v tréninku zvedneš víc, nové PR se zapíše samo.</p>`}`)}${sdilet()}${KARTA('rm:cile',cileHtml())}${KARTA('rm:kal',cal())}`:`<section class="fbox rpr">${h.art('pohar')}<h2>Zatím žádný PR</h2><p>Vyber cvik, napiš kila a den, kdy to padlo. Série tu nejsou, jen tvoje maximum.</p><button class="go tsave" data-rnew="">Přidat první PR</button></section>${cileHtml()}${sdilet()}`}
function screen(){
  const c=casti(),t=c.some(x=>x[0]===cast)?cast:c[0]?.[0]||'m';
  $('#app').innerHTML=`${h.head('rek')}<main class="in vaha rekz"><div class="row rh">${h.hd('tp','Rekordy','x')}<button class="ybtn" data-rnew="">Přidat PR</button></div>${c.length>1?`<div class="seg" role="group" aria-label="Rekordy">${c.map(([k,l])=>`<button data-rt="${k}" aria-pressed="${k===t}">${l}</button>`).join('')}</div>`:''}${t==='k'?spolu():moje()}</main>`}
/* Předběhnutí kamaráda: do teď měl víc než já (nebo stejně) a tímhle PR je za mnou. Bez dřívějšího PR to předběhnutí není.
   Ukládá se do telo/predbeh {u, n cvik, d}; stejný výkon téhož kamaráda se počítá jen jednou. */
function predbehl(v,prev){
  if(!prev||v.w<=prev.w)return[];const t=TRI.find(x=>x.t===h.lift(ex(v)))||v;
  return h.friends().filter(x=>Array.isArray(x.o)).map(x=>{const o=vyk(t,x.o.map(([n,g,p,w,d])=>({n,g,p,w,d})));return o&&prev.w<=o.w&&v.w>o.w?{k:x.uid+'~'+(t.t||h.plain(v.n))+'~'+o.w,j:x.n,v:{u:x.uid,n:v.n,d:v.d}}:null}).filter(x=>x&&!h.raw('predbeh')[x.k])}
// Trénink: nejlepší výkon před uložením zápisu a po něm. Když je nový lepší, vrátí oslavu.
const nejl=e=>{const k=kl({n:e.name,g:e.group,p:h.fig(e)});return groups().find(x=>x.k===k)?.b};
function poTreninku(e,d,prev){
  const v=prev&&nejl(e);if(!v||v.c!==e.id||v.d!==d||v.w<=prev.w)return null;
  const c=cile().find(y=>kl(y)===kl(v)&&y.s===d&&y.w>prev.w),za=predbehl(v,prev);for(const y of za)h.put('telo-predbeh',y.k,y.v);
  return{t:c?'🎯 Cíl splněný!':'Nový rekord!',n:v.n,w:kg(v.w),d:`O ${kg(Math.round((v.w-prev.w)*100)/100)} víc než tvoje PR. Je zapsaný i v Rekordech.`,s:h.pic(ex(v)),c:h.gc(v.g),za:za.map(y=>y.j),cil:!!c}}
/* ---------- PR v detailu cviku ---------- */
// Nejtěžší váha ze zápisů a kdy padla poprvé. Výchozí hodnoty cviku datum nemají, tam se na něj aplikace zeptá.
function nejtezsi(e){let b=null;for(const y of h.entries(e)){if(y.d>today())continue;const w=Math.max(0,...y.s.map(q=>q&&q.r>0&&q.w>0?q.w:0));if(w&&w<=1000&&(!b||w>b.w))b={w,d:y.d}}return b}
function uCviku(e){
  if(h.hid('tp')||h.hid('rm'))return'';const p=nejl(e);
  if(p)return`<button class="prb ma" data-pra="ma"><span class="x">🏆 PR <b class="num">${kg(p.w)}</b><small>${dm(p.d)}, vyšší váha se zapíše sama</small></span><span class="dim">Historie</span></button>`;
  const b=nejtezsi(e);return b?`<button class="prb" data-pra="add">🏆 Přidat do PR<b class="num">${kg(b.w)}</b></button>`:'<p class="dim note">🏆 PR přidáš, až tu bude první váha.</p>'}
// Z nabídky cviku: ukáže PR, nebo ho přidá; bez zapsané váhy se na ni zeptá
const zMenu=e=>nejl(e)?klikCvik(e,'ma'):nejtezsi(e)?klikCvik(e,'add'):dlg({n:e.name.slice(0,60),g:e.group,p:h.fig(e)});
function klikCvik(e,s){
  if(s==='ma'){const k=kl({n:e.name,g:e.group,p:h.fig(e)});return detail(k)}
  const b=nejtezsi(e),x={n:e.name.slice(0,60),g:e.group,p:h.fig(e)};if(!b||nejl(e))return;
  if(!b.d)return dlg({...x,w:b.w});
  const id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);put(id,{...x,w:Math.round(b.w*100)/100,d:b.d});h.redraw();h.toast(`PR přidaný: ${kg(b.w)}, ${dm(b.d)}`,()=>{put(id,null);h.redraw()})}
/* ---------- přidání a oprava ---------- */
function dlg(o,old){ // o: {n,g,p,w,d}, old: upravovaný záznam
  const g=$('#ydlg');let x=o.n?{n:o.n,g:o.g,p:o.p}:null;
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">🏆 ${old?'Upravit PR':'Nový PR'}</h2><button class="cvb" id="r-e" type="button"></button><label class="f">Kolik kilo<input id="r-w" class="rw num" inputmode="decimal" autocomplete="off" placeholder="0" value="${o.w?f(o.w):''}"></label><label class="f">Kdy to padlo<input id="r-d" type="date" max="${today()}" value="${o.d||today()}"></label><p id="r-err" role="alert" style="color:var(--down)"></p><div class="row" style="margin-top:14px"><button class="x" data-rc>Zavřít</button><button class="x go" data-rs>Uložit</button></div>${old?'<button class="bare rmday" data-rdel>Smazat tenhle PR</button>':''}`;
  const draw=()=>{const b=x&&groups().find(y=>y.k===kl(x))?.b;$('#r-e').innerHTML=x?`${h.mini(ex(x))}<b>${esc(x.n)}${b&&!old?`<br><small>zatím nejvíc ${kg(b.w)}</small>`:''}</b><small>Změnit</small>`:`${h.mini({name:'',group:'Hrudník',pic:'bench'})}<b>Vybrat cvik</b>`};draw();
  const pick=()=>h.pick(h.exs(),h.exs().find(e=>x&&plain(e.name)===plain(x.n))?.id,y=>{const e=y.id?h.ex(y.id):h.kat(y.k);if(!e)return;x={n:e.name.slice(0,60),g:e.group,p:e.pic||''};draw();$('#r-w').focus()});
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
    if(b.id==='r-e')return pick();if('rc'in s)return g.close();
    if('rdel'in s){g.close();put(old.id,null);h.redraw();return h.toast('PR smazaný',()=>{put(old.id,own(old));h.redraw()})}
    if(!('rs'in s))return;
    const w=num($('#r-w').value),d=$('#r-d').value,err=t=>{$('#r-err').textContent=t};
    if(!x)return err('Vyber cvik.');if(!(w>0&&w<=1000))return err('Napiš kila jako číslo, třeba 102,5.');if(!D.test(d)||d>today())return err('Datum nemůže být v budoucnu.');
    // Oslava jen za nový nejlepší výkon, ne za opravu nebo dopsání staršího slabšího
    const prev=groups().find(y=>y.k===kl(x))?.b,id=old?.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v={...x,w:Math.round(w*100)/100,d};
    g.close();on=d;const n=asDate(today()),q=asDate(d);mon=(n.getFullYear()-q.getFullYear())*12+n.getMonth()-q.getMonth();const za=old?[]:predbehl(v,prev),ci=cile().find(c=>kl(c)===kl(x)&&!c.s);put(id,v);for(const y of za)h.put('telo-predbeh',y.k,y.v);
    const spl=ci&&v.w>=ci.w;if(spl){const{k,...o}=ci;h.put('telo-cilpr',k,{...o,s:d})}h.redraw();
    if(!old&&(!prev||w>prev.w))return h.slava({t:spl?'🎯 Cíl splněný!':prev?'Nový rekord!':'První PR je tam',n:x.n,w:kg(v.w),d:prev?`O ${kg(Math.round((v.w-prev.w)*100)/100)} víc než minule.`:'Od teď je co překonávat.',s:h.pic(ex(x)),c:h.gc(x.g),za:za.map(y=>y.j),cil:spl});
    h.toast('Uloženo',old?()=>{put(id,own(old));h.redraw()}:()=>{put(id,null);h.redraw()})};
  g.showModal();if(!o.n&&!old)$('#r-e').focus()}
/* Smaže celé PR cviku: všechny ručně zadané výkony. Ty z tréninků se samy nepočítají, dokud PR zase nezaloží; zápisy tréninků zůstávají.
   Cíl zůstane. Splněný se pozná podle PR, proto se mu den splnění uloží, jinak by se zase otevřel. */
function smazPr(x,g){
  const c=cile().filter(y=>kl(y)===x.k),ot=c.find(y=>!y.s);
  g.innerHTML=`<div class="shr"><h2 id="u-t">Smazat PR: ${esc(x.n)}?</h2><p>Zmizí ${kg(x.b.w)} i celá historie tohohle PR a kamarádi ho neuvidí. Zápisy tréninků zůstanou.</p><p class="dim">PR se samo nevrátí, dokud ho zase nepřidáš.${ot?` Cíl ${kg(ot.w)} ti zůstane, smazat ho můžeš zvlášť v Cílech.`:''}</p><div class="row" style="margin-top:14px"><button class="x" data-ux>Nechat</button><button class="x smz" data-rsa>Smazat</button></div></div>`;
  g.onclick=e=>{const s=e.target.closest('button')?.dataset;if(!s)return;if('ux'in s)return g.close();if(!('rsa'in s))return;
    const l=x.l.filter(y=>!y.c).map(({z,...y})=>[y.id,own(y)]),raw=h.raw('cilpr'),cs=c.filter(y=>y.s&&raw[y.k]&&!raw[y.k].s).map(y=>[y.k,{...raw[y.k]},y.s]);g.close();
    for(const[k,v,d]of cs)h.put('telo-cilpr',k,{...v,s:d});for(const[id]of l)put(id,null);h.redraw();
    h.toast(`PR smazané: ${x.n}`,()=>{for(const[id,v]of l)put(id,v);for(const[k,v]of cs)h.put('telo-cilpr',k,v);h.redraw()})};if(!g.open)g.showModal()}
function detail(k){
  const x=groups().find(y=>y.k===k);if(!x)return;const g=$('#udlg');let b=0;const l=x.l.map(y=>{const z=b?Math.round((y.w-b)*100)/100:null;b=Math.max(b,y.w);return{...y,z}}).reverse();
  g.innerHTML=`<div class="shr"><div class="cvh">${h.mini(ex(x.b))}<div class="x"><h2>${esc(x.n)}</h2><p class="rdv"><b class="num">${kg(x.b.w)}</b> ${dm(x.b.d)}</p></div></div><h3>Historie</h3><ul class="ibl">${l.map(y=>`<li><span class="x">${kr(y.d)}</span><b class="num">${kg(y.w)}</b><small class="num ${y.z>0?'up':''}">${y.z===null?'první':y.z>0?'+'+f(y.z):''}</small>${y.c?`<button class="bare" data-rcv="${esc(y.c)}" aria-label="PR z tréninku ${dm(y.d)}, otevřít cvik">Z tréninku</button>`:`<button class="bare" data-red="${y.id}" aria-label="Upravit PR z ${dm(y.d)}">Upravit</button>`}</li>`).join('')}</ul><div class="row" style="margin-top:14px"><button class="x" data-ux>Zavřít</button><button class="x go" data-radd>Přidat PR</button></div><button class="tsave" data-rcl>${cile().some(c=>kl(c)===x.k)?'Upravit cíl':'Nastavit cíl'}</button><button class="tsave smz" data-rsm>Smazat PR</button></div>`;
  g.onclick=e=>{const s=e.target.closest('button')?.dataset;if(!s)return;if('ux'in s)return g.close();if(s.rcv){g.close();return h.go('cvik-'+s.rcv)}if('rcl'in s){g.close();return cilDlg(x.k,{n:x.n,g:x.b.g,p:x.b.p})}if('radd'in s){g.close();return dlg({n:x.n,g:x.b.g,p:x.b.p})}if('rsm'in s)return smazPr(x,g);if(s.red){const o=x.l.find(y=>y.id===s.red);g.close();if(o)dlg(o,o)}};
  g.showModal()}
/* Podržení karty: {el, me: () => {n, t, l}} pro nabidka.js. */
function menu(t){
  const c=t.closest('[data-rcil]'),p=t.closest('.pk[data-rk]'),s=t.closest('[data-karta^="rk:"]');
  if(c?.dataset.rcil){const x=cile().find(y=>y.k===c.dataset.rcil);return x&&{el:c,me:()=>({obr:h.mini(ex(x)),n:x.n,t:`Cíl ${kg(x.w)} do ${dm(x.d)}`,l:[{i:'up',t:x.s?'Nastavit nový cíl':'Upravit cíl',f:()=>cilDlg(x.k)},{i:'sm',t:'Smazat cíl',s:'PR ani zápisy se nezmění',z:1,f:()=>smazCil(x.k)}]})}}
  const pr=(x,m='')=>{const r=x.l.filter(y=>!y.c),j=x.l.length===1&&r[0];return[{i:'up',t:j?`Upravit ${m}PR`:`Historie a úprava ${m?'mého ':''}PR`,s:kg(x.b.w)+', '+dm(x.b.d),f:()=>j?dlg(j,j):detail(x.k)},{i:'pl',t:'Přidat nový PR',f:()=>dlg({n:x.n,g:x.b.g,p:x.b.p})}]};
  if(p){const x=groups().find(y=>y.k===p.dataset.rk);return x&&{el:p,me:()=>({obr:h.mini(ex(x.b)),n:x.n,t:'',l:[...pr(x),{i:'pr',t:cile().some(y=>kl(y)===x.k&&!y.s)?'Upravit cíl':'Nastavit cíl',f:()=>cilDlg(x.k,{n:x.n,g:x.b.g,p:x.b.p})},{i:'sm',t:'Smazat PR',s:'Zeptá se, zápisy tréninků zůstanou',z:1,f:()=>smazPr(x,$('#udlg'))}]})}}
  if(!s)return null;const i=desky().findIndex(b=>'rk:'+h.plain(b.n)===s.dataset.karta),b=desky()[i];if(!b)return null;
  return{el:s,me:()=>{const x=groups().find(y=>vsechny(b,[{...y.b,n:y.n}]).length);return{obr:h.mini(ex(b)),n:b.n,t:'Stupně vítězů s kamarády',l:[...(x?pr(x,'můj '):[{i:'pl',t:'Přidat můj PR',f:()=>dlg({n:b.n,g:b.g,p:b.p})}]),...(h.friends().length?[{i:'tr',t:'Pozvat kamaráda na stupně',f:()=>h.pozvi({n:b.n,g:b.g,p:b.p})}]:[]),{i:'sm',t:'Odebrat stupně',s:'Zmizí jen tahle karta. PR zůstane v Moje PR a stupně jde kdykoliv vrátit',z:1,f:()=>odeberStupne(b)}]}}}}
function click(b){const s=b.dataset;
  if('rnew'in s){dlg({d:s.rnew});return true}
  if('rk'in s){detail(s.rk);return true}
  if(s.k==='kdo'){h.hrac(s.id);return true}
  if(s.rt){cast=s.rt;h.store.set('rt',cast);const y=scrollY;screen();scrollTo(0,y);$(`[data-rt=${cast}]`)?.focus({preventScroll:true});return true}
  if('rcil'in s){cilDlg(s.rcil);return true}
  if(s.rpz){const d=desky()[+s.rpz];if(d)h.pozvi({n:d.n,g:d.g,p:d.p});return true}
  if('rpl'in s){pridejStupne();return true}
  if(s.radd){const d=desky()[+s.radd],x=d&&groups().find(y=>y.k===kl(d)),b_=x?{n:x.n,g:x.b.g,p:x.b.p}:d;if(b_)dlg({n:b_.n,g:b_.g,p:b_.p});return true}
  if(s.rzru){const d=desky()[+s.rzru];if(d)odeberStupne(d);return true}
  if('rzpt'in s){const z=bez(),l=cerstve();setBez(z.filter(k=>!l.includes(k)));h.redraw();h.toast('Odebrané stupně jsou zpátky',()=>{setBez(z);h.redraw()});return true}
  if('rvse'in s){vse=!vse;const y=scrollY;screen();if(vse)scrollTo(0,y);return true}
  if(s.rday||s.rmon){if(s.rday)on=s.rday;else{mon=Math.max(0,mon+ +s.rmon);on=''}const y=scrollY;screen();scrollTo(0,y);return true}
  return false}
// Z upozornění na stupně: přepne na část s kamarády, rozbalí stupně toho cviku a vrátí klíč karty
function priprav(x){if(casti().some(y=>y[0]==='k')){cast='k';h.store.set('rt',cast)}const o=!x.g&&groups().find(y=>h.plain(y.n)===h.plain(x.n));if(o)x={...o.b,n:o.n};const b=desky().find(b=>vsechny(b,[x]).length);if(!b)return'';h.rozbal((b.m?'rko-':'rk-')+(b.t||h.plain(b.n)));return'rk:'+h.plain(b.n)}
return{priprav,menu,nove,maVykon,muj,zTreninku,zapis:(x,w,d)=>{const z=bez(),k=[h.lift(ex(x)),h.plain(x.n)];if(z.some(y=>k.includes(y)))setBez(z.filter(y=>!k.includes(y)));return put('r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),{n:x.n,g:x.g,p:x.p,w,d})},klice:()=>groups().map(x=>x.k),poTerminu,videno,smazCil,cilDlg,nejl,uCviku,klikCvik,zMenu,poTreninku,screen,redraw:h.redraw,click,ven,kamarad,novinky,nej,stupne,dalsi};
};
