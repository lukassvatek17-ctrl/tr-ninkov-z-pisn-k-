/* Kamarádi: dobrovolné porovnávání s lidmi, které si oba potvrdí. Dokud si člověk nevytvoří profil, nic se nikam neposílá.
   Do služby (Firebase) jde jen přezdívka, level, XP, série, počet tréninků, součet týdne a rekordy a profilovka, když je povolí.
   Kamarádi vidí i počet přátel; jména přátel jen když to zapnou obě strany.
   Rekordy (PR), cviky s tréninky po dnech, plán, váhu těla, jídlo, InBody a poslední den v aplikaci (sdilene/) jen když si je každý zvlášť zapne. Výchozí je vypnuto.
   Pozvánka na společný trénink (spolecne/) nese jen název tréninku, den a názvy cviků, bez vah.
   Profil nemá e-mail: aplikace si vymyslí náhodné přihlášení a uloží ho k zápisům, takže se obnoví i ze zálohy na novém telefonu.
   Spojení se službou je v sluzba.js, kdo co smí číst a měnit, hlídá firestore.rules. */
const KAMARADI=h=>{
const{DB,DOCS,Chyba,call,auth,encF,decF}=SLUZBA;
const{$,esc,f,pl,today,asDate,key,shift,store,telo,put,flush,toast,me}=h;
// Kamarády jde schovat v Nastavení (x_ka): nic se nenačítá ani neposílá, přihlášení a data zůstanou
const on=()=>SLUZBA.on()&&!telo.hid('ka'),ja=()=>telo.raw('kamaradi').ja||null;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',rnd=(n,abc)=>{let s='';while(s.length<n)for(const x of crypto.getRandomValues(new Uint8Array(n)))if(s.length<n&&x<256-256%abc.length)s+=abc[x%abc.length];return s};
const CODE=/^[A-HJ-NP-Z2-9]{10}$/,clean=s=>String(s||'').toUpperCase().replace(/.*#PRITEL-/s,'').replace(/[^A-Z0-9]/g,''),pretty=c=>`${c.slice(0,3)}-${c.slice(3,6)}-${c.slice(6)}`;
const monday=()=>{const x=asDate(today());return key(shift(x,-(x.getDay()+6)%7))},yest=()=>key(shift(asDate(today()),-1));
const nick=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,20);

/* ---------- služba ---------- */
let tok=null;
async function token(){
  const j=ja();if(!j)throw new Chyba('profil');
  if(tok?.uid===j.uid&&tok.to>Date.now())return tok.t;
  const r=await auth('signInWithPassword',{email:j.id,password:j.h,returnSecureToken:true});
  tok={uid:r.localId,t:r.idToken,to:Date.now()+(r.expiresIn-120)*1000};return tok.t;
}
const get=async p=>decF((await call(DB+DOCS+'/'+p,null,await token(),'GET')).fields);
const commit=async w=>call(DB+DOCS+':commit',{writes:w},await token());
const up=(p,d,mask)=>({update:{name:DOCS+'/'+p,fields:encF(d)},...(mask?{updateMask:{fieldPaths:mask},currentDocument:{exists:true}}:{})}),del=p=>({delete:DOCS+'/'+p});
// Dotaz do kolekce pod daným dokumentem, vrací dokumenty tak, jak přišly
const dotaz=async(p,q)=>(await call(DB+DOCS+(p?'/'+p:'')+':runQuery',{structuredQuery:q},await token())).filter(x=>x.document).map(x=>x.document);
const pairs=async()=>(await call(DB+DOCS+':runQuery',{structuredQuery:{from:[{collectionId:'pratele'}],where:{fieldFilter:{field:{fieldPath:'lide'},op:'ARRAY_CONTAINS',value:{stringValue:ja().uid}}},limit:100}},await token())).filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),...decF(x.document.fields)}));

/* ---------- co odchází ---------- */
function card(j){const m=me(),i=n=>Math.max(0,Math.floor(n)||0);
  return{n:j.n,kod:j.kod,l:i(m.l),x:i(m.x),s:i(m.s),sd:m.sd||'',t:i(m.t),wd:monday(),wx:i(m.wx),wt:i(m.wt),r:j.r?JSON.stringify(m.r.map(x=>[x.n.slice(0,40),x.w??null,x.r,x.d])):'[]',...(j.f&&h.foto()&&h.foto().length<=6e4?{f:h.foto()}:{})}}
// Kdyby služba profilovku ještě neuměla, pošle se zbytek bez ní
async function push(j,rest,c=card(j)){
  const w=({f,...o},all)=>commit([up('lide/'+j.uid,all&&f?{...o,f}:o),...rest]);
  try{await w(c,1);return true}catch(e){if(e.k!=='nesmi'||!c.f)throw e;await w(c);return false}
}
const save=v=>put('telo-kamaradi','ja',v);
// Pošle výsledky, jen když se od minula něco změnilo
async function send(force){
  const j=ja();if(!j)return;const c=card(j);if(c.r.length>400)c.r='[]';const s=JSON.stringify([j.uid,c]);
  if(!force&&store.get('kam-posl','')===s)return share2(j);
  store.set('kam-posl',await push(j,[up('kody/'+j.kod,{uid:j.uid,n:j.n})],c)?s:'');await share2(j);
}
const SD=[['o','Osobní rekordy (PR)'],['c','Cviky, váhy a tréninky po dnech, kdy právě cvičím a jak dlouho'],['p','Plán tréninků na další dny'],['w','Váha těla'],['j','Jídlo a makra'],['i','InBody, svaly a tuk'],['z','Přátele a můžou mě najít přátelé přátel'],['a','Naposledy v aplikaci, jen který den']];
let denied=false;
/* Přátelé pro profil: počet vždy, jména jen když to má zapnuté majitel profilu i ten přítel (klíč z).
   Kód se posílá kvůli tlačítku Přidat, bez něj služba žádost nepřijme. V aplikaci se neukazuje. */
const pratele=j=>{const l=cache().l.filter(x=>x.ok);return{...(j.v?.z?{z:1}:{}),...(l.length?{f:[l.length,j.v?.z?l.filter(x=>x.zv&&CODE.test(x.d?.kod||'')).slice(0,100).map(x=>[x.n,x.uid,x.d.kod]):[]]}:{})}};
// Povolené podrobnosti. Co se vypne, ze služby zmizí. Neznámý stav (nový telefon) se srovná podle nastavení.
async function share2(j){
  const V=h.vyzvy().out(),Q=h.pozvani().out(),G=h.privedl().out(j.poz),M=h.zed().out(),P=pratele(j),on=SD.some(([k])=>j.v?.[k])||V.length>0||Q.length>0||!!G||!!M||!!P.f,s=on?JSON.stringify({...h.sdilene(j.v||{}),...(j.v?.a?{a:today()}:{}),...P,...(V.length?{v:V}:{}),...(Q.length?{q:Q}:{}),...(G?{g:G}:{}),...(M?{m:M}:{})}):'',o=store.get('kam-sd',null);if(o&&o.u===j.uid&&o.s===s){denied=false;return}
  try{await commit([on?up('sdilene/'+j.uid,{d:s}):del('sdilene/'+j.uid)]);store.set('kam-sd',{u:j.uid,s});denied=false}catch(e){if(e.k!=='nesmi')throw e;denied=on}
}
let st,running=null,err='',busy=false,at=0;
const cache=()=>{const c=store.get('kam',null);return c&&c.uid===ja()?.uid?c:{uid:ja()?.uid,l:[]}};
function sync(force){
  if(!SLUZBA.on()||!ja()||busy)return Promise.resolve();
  // Schovaní kamarádi: dopošle se jen změna soukromí, která se nestihla odeslat
  if(!on())return!store.get('kam-dluh',0)?Promise.resolve():running??=(async()=>{try{await send();if(!denied)store.set('kam-dluh',0)}catch{}finally{running=null}})();
  return running??=(async()=>{const uid=ja().uid;try{await send();
    const old=cache(),l=(await pairs()).map(p=>{const o=p.lide.find(x=>x!==uid);return{id:p.id,uid:o,n:p.n[o]||'?',ok:p.ok,moje:p.od===uid,p:p.p?.[o]||'',ja:p.p?.[uid]||''}});
    const V=[],R=[],PZ=[],PR=[],TR=[];await Promise.all(l.filter(x=>x.ok).map(async x=>{try{x.d=await get('lide/'+x.uid);x.n=x.d.n}catch(e){if(e.k!=='neni'&&e.k!=='nesmi')throw e;x.d=null}
      try{x.z=zvan(await get('spolecne/'+x.id))}catch(e){if(e.k!=='neni'&&e.k!=='nesmi')throw e;x.z=null}
      if(x.z?.ok)h.spolu(x.z.d,x.uid,x.n);
      // Podrobnosti a výzvy. Když se nenačtou, výzvy zůstanou, jak byly.
      let o;try{o={at:Date.now(),d:JSON.parse((await get('sdilene/'+x.uid)).d)||{}}}catch(e){if(e.k==='sit')throw e;o={at:Date.now(),d:null,e:e.k}}seen.set(x.uid,o);if(o.d||o.e==='neni'||o.e==='nesmi')x.zv=o.d?.z===1;else x.zv=!!old.l.find(y=>y.uid===x.uid)?.zv;
      // Co z podrobností zůstane v telefonu pro žebříčky a kartu: nejlepší PR, počet přátel, dnešní trénink
      const S=o.d||o.e==='neni'||o.e==='nesmi'?o.d||{}:null,p=old.l.find(y=>y.uid===x.uid)||{};if(S){x.o=Array.isArray(S.o)?h.rekordy.nej(S.o):null;x.pp=arr([S.f])[0]?.[0];x.dn=dnes_(S);x.na=day(S.a)?S.a:'';x.bz=bezici(S.b);TR.push(...zacal(x,p.bo),...odcvicil(x,S.t,p.tr));x.zvan=S.g===uid;x.zd=h.zed().cti(S.m)}else{x.zd=p.zd;x.tr=p.tr;x.o=p.o;x.pp=p.pp;x.dn=p.dn;x.na=p.na;x.bz=p.bz;x.bo=p.bo;x.zvan=p.zvan}PR.push({u:x.uid,n:x.n,g:o.d?.g,t:x.d?.t});V.push({u:x.uid,n:x.n,v:o.d?o.d.v:[]});if(o.d||o.e==='neni'||o.e==='nesmi')R.push({u:x.uid,n:x.n,o:o.d?.o});PZ.push({u:x.uid,n:x.n,q:o.d?o.d.q:o.e==='neni'||o.e==='nesmi'?[]:null})}));
    if(ja()?.uid===uid){odmitl(l);store.set('kam',{uid,l,at:Date.now()});at=Date.now();err='';try{await share2(ja());if(!denied)store.set('kam-dluh',0)}catch(e){if(e.k==='plno')throw e}if(!on())return;const vy=[...h.vyzvy().take(V),...h.rekordy.novinky(R),...h.pozvani().take(PZ),...h.privedl().take(PR,ja().poz),...await h.zed().nove(),...await h.podnety().nove(),...await h.novi().nove()];if(TR.length&&!h.upoOff()){h.upo(...TR);const t=TR[0];toast(t.n,()=>h.otevri(t),'Ukázat')}news(old.l,l,!!old.at);if(vy.length&&!h.upoOff()){h.upo(...vy);toast(vy[0].n,()=>h.otevri(vy[0]),'Ukázat')}}
  }catch(e){err=e.k||'jina'}finally{running=null;h.redraw()}})();
}
// Po uložení zápisu se výsledky pošlou s malým zpožděním, ať se nevolá po každém klepnutí
const later=()=>{if(!ja()||!on()&&!store.get('kam-dluh',0))return;clearTimeout(st);st=setTimeout(()=>sync(),6000)};
// Trénink, který kamarádovi právě běží: [začátek v ms, druh, barva]. Po třech hodinách už neplatí, třeba když ho zapomněl ukončit nebo je bez internetu.
const bezici=b=>Array.isArray(b)&&Number.isFinite(b[0])?[b[0],typeof b[1]==='string'?b[1].slice(0,40):'',/^k[0-9fx]$/.test(b[2])?b[2]:'kx']:null;
const cvici=x=>x.bz&&Date.now()-x.bz[0]<108e5&&x.bz[0]-Date.now()<6e5?x.bz:null;
// Upozorní jednou na každý začátek. Přepnutí na jiný trénink krátce po začátku se podruhé nehlásí.
function zacal(x,od=0){
  x.bo=od;const b=cvici(x);if(!b||b[0]<=od)return[];x.bo=b[0];if(b[0]-od<12e5)return[];
  return[{i:'cinka',n:`${x.n} právě cvičí`,s:`${b[1]?b[1]+', z':'Z'}ačátek v ${new Date(b[0]).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'})}`,g:'kamaradi',u:x.uid}]}
// Nový trénink kamaráda dnes nebo včera, jen z toho, co sdílí. Dokud mu dnešní trénink běží, počká se, až ho dokončí. x.tr je poslední den, o kterém už zvoneček ví.
function odcvicil(x,t,od){
  const V=yest(),T=today(),z=od||V,l=arr(t).filter(y=>day(y[0])&&y[0]>z&&y[0]>=V&&y[0]<=T&&!(y[0]===T&&cvici(x))&&typeof y[1]==='string'&&y[2]!=='r').sort((a,b)=>a[0]<b[0]?1:-1);
  x.tr=l[0]?.[0]||z;return l.map(y=>({i:'cinka',n:`${x.n} má za sebou ${y[1].slice(0,40)}`,s:(y[0]===T?'Dnes':'Včera')+(c=>c?', '+pl(c,'cvik','cviky','cviků'):'')(arr(y[3]).length),g:'kamaradi',u:x.uid,d:y[0]}))}
function news(old,l,known){
  if(!known)return;const was=id=>old.find(x=>x.id===id),ev=[];
  for(const x of l){const o=was(x.id);
    if(x.ok&&x.moje&&o&&!o.ok)ev.push({i:'lide',n:`${x.n} tě má v kamarádech`,g:'kamaradi',u:x.uid});
    if(x.z?.ok&&x.z.od!==x.uid&&o?.z&&!o.z.ok)ev.push({i:'srdce',n:`${x.n} s tebou jde cvičit`,s:`${x.z.n}, ${den(x.z.d)}`,g:'treninky',c:'spolu',u:x.uid,d:x.z.d});
    if(x.ne&&!o?.ne)ev.push({i:'srdce',n:`Pozvánka odmítnutá: ${x.n}`,s:`${x.ne.n}, ${den(x.ne.d)}`,g:'kamaradi',c:'poz',u:x.uid});
    if(x.ok&&x.p===today()&&o?.p!==x.p)ev.push({i:'lide',n:`Podpora od: ${x.n} 💪`,g:'kamaradi',u:x.uid})}
  for(const x of l){const o=was(x.id);if(ceka(x)&&ceka(o)&&x.z.k&&x.z.k!==o.z.k&&x.z.d===o.z.d)ev.push({i:'srdce',n:`${x.n} tě znovu zve na trénink`,s:`${x.z.n}, ${den(x.z.d)}`,g:'kamaradi',c:'cek',ck:'t'+x.id,u:x.uid})}
  if(h.upoOff())return;if(ev.length)h.upo(...ev);const uk=x=>h.otevri(ev.find(e=>e.u===x.uid));
  const r=l.find(x=>!x.ok&&!x.moje&&!was(x.id));if(r)return toast(`${r.n} si tě chce přidat do kamarádů`,()=>h.go('kamaradi'),'Ukázat');
  const a=l.find(x=>x.ok&&x.moje&&was(x.id)&&!was(x.id).ok);if(a)return toast(`${a.n} tě má v kamarádech`,()=>uk(a),'Ukázat');
  const zn=x=>{const o=was(x.id);return ceka(o)&&!!x.z.k&&x.z.k!==o.z.k&&x.z.d===o.z.d},z=l.find(x=>ceka(x)&&(!ceka(was(x.id))||zn(x)));if(z)return toast(`${z.n} tě ${zn(z)?'znovu ':''}zve na trénink`,()=>h.otevri({g:'kamaradi',c:'cek',ck:'t'+z.id}),'Ukázat');
  const y=l.find(x=>x.z?.ok&&x.z.od!==x.uid&&was(x.id)?.z&&!was(x.id).z.ok);if(y)return toast(`♥ ${y.n} s tebou jde cvičit`,()=>uk(y),'Ukázat');
  const o=l.find(x=>x.ne&&!was(x.id)?.ne);if(o)return toast(`Pozvánka odmítnutá: ${o.n}`,()=>uk(o),'Ukázat');
  const p=l.find(x=>x.ok&&x.p===today()&&was(x.id)?.p!==x.p);if(p)toast(`💪 Podpora od: ${p.n}`,()=>uk(p),'Ukázat');
}
const wait=()=>!on()?0:ja()?h.vyzvy().count()+h.pozvani().count()+cache().l.filter(x=>!x.ok&&!x.moje||ceka(x)).length:store.get('kam-pozvan','')?1:0;

/* ---------- společný trénink ---------- */
// Pozvánka ze služby: {od, d den, ok, n název, x: [[název cviku, partie, obrázek]], k den odeslání}
function zvan(o){
  try{const t=JSON.parse(o.t),x=Array.isArray(t.x)?t.x.filter(y=>Array.isArray(y)&&typeof y[0]==='string'&&y[0].trim()).slice(0,40).map(y=>[y[0].trim().slice(0,60),String(y[1]||''),String(y[2]||'')]):[];
    return x.length&&/^\d{4}-\d\d-\d\d$/.test(o.d)?{od:o.od,d:o.d,ok:o.ok===true,n:nick(t.n)||'Trénink',x,...(/^\d{4}-\d\d-\d\d$/.test(t.k)?{k:t.k}:{})}:null}catch{return null}
}
const plati=x=>x?.ok&&x.z&&!x.z.ok&&x.z.d>=today(),ceka=x=>!!plati(x)&&x.z.od===x.uid;
const kdy=d=>d===today()?'dnes':d===key(shift(asDate(today()),1))?'zítra':asDate(d).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'numeric'});
const zadosti=l=>l.map(x=>`<section class="fbox ask"><h2>${esc(x.n)} si tě chce přidat</h2><p>Po potvrzení uvidíte navzájem svoje výsledky. Potvrď jen toho, koho znáš.</p><div class="two"><button class="go" data-k="yes" data-id="${x.id}">Potvrdit</button><button data-k="no" data-id="${x.id}">Odmítnout</button></div></section>`).join('');
const den=d=>asDate(d).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'numeric'});
const zv=x=>`<section class="fbox zve"><h2><span class="hrt">♥</span> ${esc(x.n)} tě zve na trénink</h2><p><b>${esc(x.z.n)}</b>, ${kdy(x.z.d)}</p><p class="dim">${x.z.x.map(y=>esc(y[0])).join(', ')}</p><div class="two"><button class="go" data-sk="ano" data-id="${x.id}">Přijmout</button><button data-sk="ne" data-id="${x.id}">Odmítnout</button></div></section>`,zve=()=>!on()||!ja()?'':cache().l.filter(ceka).map(zv).join('');
// Odmítnutí pozvánku ve službě smaže. Pozná se tak, že moje čekající pozvánka zmizela, aniž bych ji zrušil tady.
function odmitl(l){for(const x of l){const o=cache().l.find(y=>y.id===x.id);if(!x.ok||!o)continue;
  if(!x.z&&plati(o)&&o.z.od!==x.uid)x.ne={n:o.z.n,d:o.z.d};else if(!x.z&&o.ne?.d>=today())x.ne=o.ne}}
// Pozvánku bez odpovědi jde po třech dnech poslat znovu, na stejný den. U starších pozvánek není vidět, kdy odešly, tam jde hned.
const jdeZnovu=x=>plati(x)&&x.z.od!==x.uid&&(!x.z.k||x.z.k<=key(shift(asDate(today()),-3)));
// Moje pozvánky a společné tréninky, které teprve budou, i s odpovědí
const stavy=fr=>fr.filter(x=>!ceka(x)&&(x.z?.d>=today()||x.ne)).map(x=>{const z=x.z||x.ne,[c,t]=x.ne&&!x.z?['ne','✕ Odmítnuto']:x.z.ok?['ano','✓ Přijato']:['','Čeká na odpověď'];
  return`<div class="row snt fbox" data-u="${esc(x.uid)}"><span class="x">${esc(x.n)}: ${esc(z.n)}, ${kdy(z.d)}<small class="odp ${c}">${t}</small></span>${jdeZnovu(x)?`<button data-sk="znovu" data-id="${x.id}">Poslat znovu</button>`:''}${c==='ano'?'':`<button class="bare" data-sk="${c?'skryt':'zrus'}" data-id="${x.id}">${c?'Skrýt':'Zrušit'}</button>`}</div>`}).join('');
const setZ=(id,z)=>{const c=cache();for(const x of c.l)if(x.id===id){x.z=z;delete x.ne}store.set('kam',c)};
// Okno s výběrem kamaráda a dne
function pozvat(t){
  if(!ja()||!cache().l.some(x=>x.ok)){h.go('kamaradi');return toast(ja()?'Nejdřív si přidej kamaráda':'Nejdřív si zapni kamarády')}
  const g=$('#ydlg'),l=cache().l.filter(x=>x.ok),max=key(shift(asDate(today()),14));
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">Cvičit s kamarádem</h2><p class="dim note">Kamarádovi pošlu název tréninku a cviky. Tvoje váhy a opakování neuvidí. Pozvánku uvidí, až aplikaci otevře.</p>
  <label class="f">Kamarád<select id="z-k">${l.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('')}</select></label><label class="f">Den<input type="date" id="z-d" min="${today()}" max="${max}" value="${today()}"></label><p id="z-e" class="er" role="alert"></p>
  <div class="row" style="margin-top:16px"><button class="x go" data-zs>Poslat pozvánku</button><button data-zc>Zrušit</button></div>`;
  g.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if('zc'in b.dataset)return g.close();if(!('zs'in b.dataset))return;
    const id=$('#z-k').value,d=$('#z-d').value,err=m=>{const p=$('#z-e');if(p)p.textContent=m;b.disabled=false};if(!d||d<today()||d>max)return err('Vyber den od dneška, nejdéle za dva týdny.');
    b.disabled=true;$('#z-e').textContent='';
    // Nejdřív stav ve službě, ať se nepřepíše jeho pozvánka ani už přijatý trénink
    try{let z=null;try{z=zvan(await get('spolecne/'+id))}catch(e){if(e.k!=='neni')throw e}
      const x=cache().l.find(y=>y.id===id);if(!x)return g.close();if(z?.ok)h.spolu(z.d,x.uid,x.n);if(z&&ceka({...x,z})){setZ(id,z);h.redraw(true);return err(`${x.n} tě už zve na ${z.n}. Odpověz nejdřív na tu pozvánku.`)}
      const o={od:ja().uid,d,t:JSON.stringify({...t,k:today()}),ok:false};await commit([up('spolecne/'+id,o)]);setZ(id,zvan(o));h.upo({i:'srdce',n:`Pozvánka odeslaná: ${x.n}`,s:`${t.n}, ${den(d)}`,g:'kamaradi',c:'poz',u:x.uid,r:1});g.close();toast(`Pozvánka odeslaná, ${x.n} ji uvidí v aplikaci`)}
    catch(e){err(e.k==='sit'?'Nejsi na internetu. Zkus to, až budeš.':e.k==='nesmi'?'Tohle služba zatím nepovoluje.':HL[e.k]||HL.jina)}};
  g.showModal();
}
function odpoved({sk,id}){
  const x=cache().l.find(y=>y.id===id),z=x?.z;if(sk==='znovu')return x&&jdeZnovu(x)&&act(async()=>{
    // Nejdřív stav ve službě, kamarád mezitím mohl odpovědět
    let t=null;try{t=zvan(await get('spolecne/'+id))}catch(e){if(e.k!=='neni'&&e.k!=='nesmi')throw e}
    if(!t||t.ok||t.od!==ja().uid){await refresh();throw say('Kamarád už mezitím odpověděl.')}
    const o={od:ja().uid,d:z.d,t:JSON.stringify({n:z.n,x:z.x,k:today()}),ok:false};await commit([up('spolecne/'+id,o)]);setZ(id,zvan(o))},`Pozvánka poslaná znovu: ${x.n}`);
  if(sk==='skryt'){setZ(id,null);return h.redraw(true)}if(!z)return;
  if(sk!=='ano')return act(async()=>{await commit([del('spolecne/'+id)]);setZ(id,null);h.upo({i:'srdce',n:`${sk==='zrus'?'Pozvánka zrušená':'Pozvánka odmítnutá tebou'}: ${x.n}`,s:`${z.n}, ${den(z.d)}`,g:'kamaradi',r:1})},sk==='zrus'?'Pozvánka zrušená':'Pozvánka odmítnutá');
  let go='';act(async()=>{try{await commit([up('spolecne/'+id,{ok:true},['ok'])])}catch(e){if(e.k==='neni'||e.k==='nesmi'||e.k==='zmena'){setZ(id,null);throw say('Pozvánka už neplatí.')}throw e}
    setZ(id,{...z,ok:true});h.spolu(z.d,x.uid,x.n);h.upo({i:'srdce',n:`Jdeš cvičit s: ${x.n}`,s:`${z.n}, ${den(z.d)}`,g:'treninky',c:'spolu',u:x.uid,d:z.d,r:1});go=await h.prijmi(z)}).then(()=>{if(go){h.go('sablona-'+go);setTimeout(()=>toast(`Trénink ${z.n} máš připravený, doplň svoje váhy`),80)}});
}

/* ---------- obrazovka ---------- */
const HL={sit:'Nejde to bez internetu. Ukazuju poslední známý stav.',plno:'Služba má dnes plno, zkus to zítra. Zápisy v telefonu to neovlivní.',profil:'Tenhle profil už ve službě není. Smaž ho tady a založ si nový.',nesmi:'Služba to nepovolila. Zkus to znovu.',jina:'Něco se nepovedlo. Zkus to znovu.',neni:'Takový kód neexistuje. Zkontroluj ho s kamarádem.'};
const live=x=>x.d&&x.d.sd>=yest()?x.d.s:0,week=x=>x.d&&x.d.wd===monday()?x.d:{wx:0,wt:0};
let draft='',nm='',rec=false,vis=null,conf='',msg='',open=false;
document.addEventListener('toggle',e=>{if(e.target.isConnected&&'kd'in(e.target.dataset||{}))open=e.target.open},true);
// Zaškrtnuté volby: rozepsané, uložené v profilu, nebo vybrané v úvodu
const zaklad=()=>vis||ja()?.v||store.get('kam-volby',null)||{};
const recs=x=>{try{const l=JSON.parse(x.d?.r||'[]');return Array.isArray(l)?l.slice(0,3).filter(y=>Array.isArray(y)&&typeof y[0]==='string'&&Number.isFinite(y[2])):[]}catch{return[]}};
function intro(){const c=store.get('kam-pozvan','');return`<section class="fbox"><h2>Soutěž s kamarády</h2>${c?'<p><b>Máš pozvánku.</b> Založ si profil a kamarádovi pošlu žádost. Po prvním tréninku dostanete oba XP.</p>':''}<p>Uvidíte navzájem level, sérii a počet tréninků. Každý týden máte společný žebříček.</p>
  <label class="f">Přezdívka<input id="k-n" maxlength="20" autocomplete="off" value="${esc(nm||nick(h.jmeno()))}"></label>
  <label class="f">Kód od kamaráda, když tě někdo pozval<input id="k-k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXX-XXX-XXXX" value="${esc(draft||(c?pretty(c):''))}"></label>
  <label class="check"><input type="checkbox" id="k-r" ${rec?'checked':''}><span>Ukazovat i moje poslední osobní rekordy</span></label>
  <p class="co">Co ještě kamarádi uvidí</p>${SD.map(([k,l])=>`<label class="check"><input type="checkbox" data-v="${k}" ${zaklad()[k]?'checked':''}><span>${l}</span></label>`).join('')}<p class="dim note">Vyber si, co chceš. Nic z toho není nutné a kdykoliv to změníš.</p>
  <button class="go tsave" data-k="start" ${busy?'disabled':''}>${busy?'Zakládám…':'Zapnout kamarády'}</button><p id="k-e" class="er" role="alert">${esc(msg)}</p>
  <details><summary>Co se kam posílá</summary><ul class="tips"><li>Do služby Firebase od Googlu odejde přezdívka, level, XP, série, počet tréninků a den posledního zápisu. Rekordy a profilovka jen když je povolíš.</li><li>Kamarádi vidí i to, kolik máš přátel. Jména se ukážou, jen když to máte zapnuté ty i ten přítel. Přátelé přátel ti pak můžou poslat žádost.</li><li>Osobní rekordy, cviky, plán, váha těla, jídlo a InBody a poslední den v aplikaci jsou vypnuté, dokud si je sám nezaškrtneš. Změníš to v Můj profil a soukromí.</li><li>Poslední den v aplikaci je jen datum, bez hodiny.</li><li>Když ukazuješ cviky a zahájíš trénink, odejde jeho druh a začátek, a kamarádům přijde upozornění. Po ukončení se to smaže.</li><li>Když tě do aplikace někdo pozval, 60 dní se k tvým výsledkům přidá i to, kdo to byl. Podle toho mu přijdou XP.</li><li>Když aplikaci někdo otevře úplně poprvé, tvůrce se dozví, že je někdo nový, a jméno jen tehdy, když ho ten člověk sám napíše. Nic dalšího o něm ani o zápisech.</li><li>Zeď je vypnutá, dokud si ji nezapneš. Pak kamarádi uvidí tvoje nová PR i s kily a vyhrané výzvy. Komentář nebo reakci uvidí všichni kamarádi toho, komu je napíšeš, i s tvou přezdívkou.</li><li>Když někoho pozveš na společný trénink, odejde název tréninku, den a názvy cviků, bez vah.</li><li>U výzvy odejde název cviku, dny a tvůj výsledek: procenta, opakování nebo počet tréninků. Váha jen u výzvy na kg, a to tvoje až po přijetí. Vždycky to tam předem stojí.</li><li>Když kamaráda pozveš na stupně, odejde název cviku a koho zveš. Kila ne.</li><li>Uvidí to jen kamarádi, které si oba potvrdíte.</li><li>Kdykoliv to jde vypnout a všechno ze služby smazat.</li></ul></details></section>`}
// Přidání kamaráda má vlastní adresu, aby šlo zpátky i tlačítkem telefonu
const pri=()=>location.hash==='#kamaradi-pridat'&&!!ja(),chyba=()=>err?`<p class="er" role="alert">${HL[err]||HL.jina}</p>`:'';
const pridani=(j,fr,sent)=>`<section class="fbox"><h2>Už aplikaci má</h2><small class="dim">Tvůj kód, pošli mu ho</small><div class="row mkod"><b class="kod num x">${pretty(j.kod)}</b><button data-k="kopk">Kopírovat</button></div><label class="f">Nebo zadej jeho kód<input id="k-k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXX-XXX-XXXX" value="${esc(draft)}"></label><button class="go tsave" data-k="pridej" ${busy?'disabled':''}>Poslat žádost</button><p id="k-e" class="er" role="alert">${esc(msg)}</p><p class="dim note">Uvidíte se, až žádost ten druhý potvrdí.</p>
  ${sent.map(x=>`<div class="row snt"><span class="x">${esc(x.n)}<small>Čeká na potvrzení</small></span><button class="bare" data-k="no" data-id="${x.id}">Zrušit</button></div>`).join('')}</section>${h.privedl().karta(fr)}`;
const pridat=(j,fr,sent)=>`<button class="bare kzp" data-go="kamaradi">‹ Zpět</button><h2 class="kpn">Přidat kamaráda</h2>${chyba()}${pridani(j,fr,sent)}`;
// Všechno, na co je potřeba odpovědět. Žádost jde potvrdit rovnou, u pozvánek se napřed ukáže, o co jde a co se odešle.
const rozb=new Set();document.addEventListener('toggle',e=>{const k=e.target.isConnected&&e.target.dataset?.cek;if(k)e.target.open?rozb.add(k):rozb.delete(k)},true);
function cekaNa(ask,fr){
  const by=u=>fr.find(x=>x.uid===u),l=[...fr.filter(ceka).map(x=>({k:'t'+x.id,u:x.uid,n:x.n,s:'tě zve na trénink: '+x.z.n,h:zv(x)})),...h.vyzvy().cekaji(),...h.pozvani().cekaji()],n=ask.length+l.length;
  return n?`<section class="fbox cek"><h2>Čeká na tebe <i class="dot">${n}</i></h2>${ask.map(x=>`<div class="row">${h.av(x.n)}<span class="x"><b>${esc(x.n)}</b><small>chce se přidat</small></span><button class="go" data-k="yes" data-id="${x.id}" aria-label="Potvrdit: ${esc(x.n)}">Potvrdit</button><button data-k="no" data-id="${x.id}" aria-label="Odmítnout: ${esc(x.n)}">✕</button></div>`).join('')}${ask.length?'<p class="dim note">Po potvrzení uvidíte navzájem svoje výsledky. Potvrď jen toho, koho znáš.</p>':''}
  ${l.map(x=>`<details data-cek="${esc(x.k)}" ${rozb.has(x.k)?'open':''}><summary>${by(x.u)?face(by(x.u)):h.av(x.n)}<span class="x"><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span><span class="cz"></span></summary>${x.h}</details>`).join('')}</section>`:''}
// Poslední den kamaráda v aplikaci, jen když ho ukazuje. Hodina se neposílá.
const naps=x=>!x.na?'':`Naposledy v aplikaci: ${x.na>=today()?'dnes':x.na===yest()?'včera':asDate(x.na).toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric',...(x.na.slice(0,4)===today().slice(0,4)?{}:{year:'numeric'})})}`;
// Kamarád v seznamu: kdo to je a co dnes dělá, podpora jedním klepnutím
function radek(x){
  const d=x.d,q=x.ja===today(),t=x.dn?.[0]===today()?x.dn:null,pp=Number.isFinite(x.pp)?x.pp:0,s=live(x),V=t?.[1]==='Volno';
  // Pruh vlevo: zelený po tréninku, v barvě rest day při volnu, jinak šedý
  return`<li class="${!t?'':V?'vol':t[3]+(t[2]?'':' hot')}"><button class="kdo" data-k="kdo" data-id="${x.id}">${face(x)}<span class="x"><b>${esc(x.n)}</b><small>${d?`Level ${f(d.l)}${s?` · <span aria-label="${pl(s,'den','dny','dní')} v řadě">🔥 ${f(s)}</span>`:''}${pp?` · ${pl(pp,'přítel','přátelé','přátel')}`:''}`:'Výsledky teď nejsou k dispozici'}</small>${cvici(x)?`<span class="st">Právě cvičí${x.bz[1]?': '+esc(x.bz[1]):''}</span>`:t?`<span class="st">${V?'Dnes volno':t[2]?'Dnes v plánu: '+esc(t[1]):'✓ Dnes hotovo: '+esc(t[1])}</span>`:''}${x.na?`<small>${naps(x)}</small>`:''}${x.p===today()?'<small>💪 Dnes tě podporuje</small>':''}</span></button><button class="pal ${q?'ok':''}" data-k="palec" data-id="${x.id}" ${q?'disabled':''} aria-label="${q?'Dnes podpořeno':'Podpořit'}: ${esc(x.n)}">💪</button></li>`}
function zebricek(fr,mine){
  const all=[mine,...fr].sort((a,b)=>week(b).wx-week(a).wx||week(b).wt-week(a).wt||a.n.localeCompare(b.n,'cs')),top=Math.max(1,...all.map(x=>week(x).wx)),sum=all.reduce((s,x)=>s+week(x).wt,0),goal=3*all.length;
  return KARTA('km:zeb',`<section class="fbox" data-ven><h2>${EM('zeb')}Žebříček týdne</h2><ol class="zeb">${all.map(x=>{const w=week(x),pos=all.findIndex(y=>week(y).wx===w.wx)+1,t=x.me?'div':'button';return`<li class="${x.me?'ja':''}"><${t} class="zr" ${x.me?'':`data-k="kdo" data-id="${x.id}"`}><b class="num ps">${pos}.</b>${x.me?h.av(x.n):face(x)}<span class="x"><b>${esc(x.n)}${x.me?' <small>ty</small>':''}</b><span class="xpb"><i style="width:${(w.wx/top*100).toFixed(0)}%"></i></span></span><b class="num">${f(w.wx)} XP</b></${t}></li>`}).join('')}</ol><p class="dim note">Počítají se XP za zápisy a tréninky od pondělí. Trénink nejvýš 5× týdně, takže odpočinek tě o výhru nepřipraví.</p></section>`)
  +KARTA('km:spol',`<section class="fbox" data-ven><div class="row"><h2 class="x">${EM('vyz')}Společná výzva</h2><b class="num">${f(Math.min(sum,goal))} z ${f(goal)}</b></div><p>${sum>=goal?'Splněno, dali jste to dohromady.':`Dejte tenhle týden dohromady ${pl(goal,'trénink','tréninky','tréninků')}.`}</p><span class="xpb"><i style="width:${Math.min(100,sum/goal*100).toFixed(0)}%"></i></span></section>`)
  +KARTA('km:parta',parta(fr,mine),[mine,...fr.filter(x=>x.d)].sort((a,b)=>b.d.x-a.d.x)[0].n)}
function body(){
  const j=ja();if(!j)return intro();
  const c=cache(),mine={uid:j.uid,n:j.n,d:card(j),me:1},fr=c.l.filter(x=>x.ok),sent=c.l.filter(x=>!x.ok&&x.moje);
  if(pri())return pridat(j,fr,sent);
  const tab=['v','b'].includes(store.get('kam-tab','z'))?store.get('kam-tab'):'z',vy=h.vyzvy().count();
  return`${chyba()}
  ${cekaNa(c.l.filter(x=>!x.ok&&!x.moje),fr)}
  ${fr.length?`${KARTA('km:kam',`<div class="row knh" data-ven><h2 class="x">${EM('kam')}Kamarádi</h2><button data-go="kamaradi-pridat">+ Přidat</button></div><ul class="kl">${fr.map(radek).join('')}</ul>${sent.length?`<button class="bare kcp" data-go="kamaradi-pridat">Na potvrzení čeká: ${sent.map(x=>esc(x.n)).join(', ')} ›</button>`:''}`)}
  ${stavy(fr)}
  <div class="seg" role="group" aria-label="Co ukázat">${[['z','Zeď'],['v','Výzvy',vy],['b','Žebříček']].map(([k,l,n])=>`<button data-k="tab" data-kt="${k}" aria-pressed="${tab===k}">${l}${n?` <i class="dot">${n}</i>`:''}</button>`).join('')}</div>
  <div class="kcast">${tab==='z'?KARTA('km:zed',`<div data-ven>${h.zed().html()}</div>`):tab==='v'?KARTA('km:vyzvy',`<div data-ven>${h.vyzvy().html()}</div>`):zebricek(fr,mine)}</div>`
  :`<section class="fbox"><h2>Zatím tu nikdo není</h2><p>Pošli kamarádovi svůj kód nebo pozvánku. Až to oba potvrdíte, uvidíte tu jeden druhého.</p></section>${pridani(j,fr,sent)}`}
  ${KARTA('km:profil',`<details data-kd ${open?'open':''}><summary>Můj profil a soukromí</summary><label class="f">Přezdívka<input id="k-n" maxlength="20" autocomplete="off" value="${esc(nm||j.n)}"></label><label class="check"><input type="checkbox" id="k-r" ${j.r?'checked':''}><span>Ukazovat i moje poslední osobní rekordy</span></label><p class="co">Co ještě kamarádi uvidí</p>${SD.map(([k,l])=>`<label class="check"><input type="checkbox" data-v="${k}" ${zaklad()[k]?'checked':''}><span>${l}</span></label>`).join('')}<p class="dim note">Uvidí to všichni tvoji kamarádi. Když to vypneš, ze služby se to smaže.</p>${denied?'<p class="er">Tohle služba zatím nepovoluje, ostatní funguje dál.</p>':''}<button class="tsave" data-k="uloz">Uložit profil</button>
  <button class="tsave" data-k="kod">Vyměnit kód za nový</button><p class="dim note">Starý kód přestane platit. Kamarádi zůstanou.</p>
  ${conf==='vse'?`<p>Smaže se profil, výsledky i všechna přátelství ve službě. Zápisy v telefonu zůstanou.</p><div class="two"><button class="danger" data-k="smaz">Smazat</button><button data-k="nech">Nechat</button></div>`:'<button class="tsave danger" data-k="vse">Vypnout a smazat ze služby</button>'}
  <p class="dim note">Přihlášení k profilu je součástí zálohy, na novém telefonu se obnoví. Zálohu proto nikomu neposílej.</p></details>`)}`;
}
const face=x=>h.face(x.d?.f,x.n);
// Dnešní trénink kamaráda [datum, název, je to teprve plán], když ho ukazuje
function dnes_(d){const t=today(),a=arr(d.t).find(x=>x[0]===t),b=arr(d.p).find(x=>x[0]===t),x=a||b;return x&&typeof x[1]==='string'?[t,x[1].slice(0,40),a?0:1,/^k[0-9fx]$/.test(x[2])?x[2]:'kx']:null}
// Kdo vede partu podle všech XP
const parta=(fr,me)=>{const l=[me,...fr.filter(x=>x.d)].sort((a,b)=>b.d.x-a.d.x).map(x=>({n:x.n+(x.me?' (ty)':''),w:x.d.l,u:'level',s:f(x.d.x)+' XP',t:pl(Math.max(0,Math.floor(x.d.t)||0),'trénink','tréninky','tréninků'),me:x.me,q:x.me?'':x.id,av:x.me?h.av(x.n):face(x)}));
  return`<section class="sin prt"><h2>${EM('parta')}Kdo vede partu</h2>${h.rekordy.stupne(l.slice(0,3),1)}</section>${h.rekordy.dalsi(l)}`};
function karta(x){
  const d=x.d,q=x.ja===today(),t=x.dn?.[0]===today()?x.dn:null,pp=Number.isFinite(x.pp)?x.pp:0,s=live(x);
  return`<section class="fbox kmk"><button class="kdo" data-k="kdo" data-id="${x.id}">${face(x)}<span class="x"><b>${esc(x.n)}</b><small>${d?`Level ${f(d.l)}${pp?` · ${pl(pp,'přítel','přátelé','přátel')}`:''}`:'Výsledky teď nejsou k dispozici'}</small>${t?`<small class="dn ${t[1]==='Volno'?'':t[3]}">Dnes: ${t[1]==='Volno'?'volno':esc(t[1])+(t[2]?' (v plánu)':' ✓')}</small>`:''}${x.p===today()?'<small>💪 Dnes tě podporuje</small>':''}</span>${s?`<span class="ohn num" aria-label="${pl(s,'den','dny','dní')} v řadě">🔥 ${f(s)}</span>`:''}</button><div class="tri"><button data-k="palec" data-id="${x.id}" ${q?'disabled':''} aria-label="Podpořit ${esc(x.n)}">💪${q?' ✓':' Podpořit'}</button><button data-vy="nova" data-id="${x.uid}" aria-label="Vyzvat ${esc(x.n)}">⚔️ Vyzvat</button><button data-k="kdo" data-id="${x.id}" aria-label="Profil ${esc(x.n)}">Profil</button></div></section>`}
// Stejná karta v okně, otevírá se klepnutím na hráče v Rekordech s kamarády
function hrac(id){const x=cache().l.find(y=>y.id===id&&y.ok),g=$('#udlg');if(!x)return;g.innerHTML=`<div class="hrc">${karta(x)}<button class="tsave" data-ux>Zavřít</button></div>`;
  g.onclick=e=>{const b=e.target.closest('button');if(e.target===g||b&&'ux'in b.dataset)return g.close();if(!b)return;if(b.dataset.k==='kdo'){conf='';return profile(id)}g.close();if(b.dataset.vy)h.vyzvy().click(b.dataset);else click(b)};g.showModal()}
// Profil kamaráda: jen to, co o sobě posílá, a srovnání se mnou
function profile(id,kdy=''){
  cilD=kdy;  const x=cache().l.find(y=>y.id===id&&y.ok),g=$('#udlg'),j=ja();if(!x||!j)return;const d=x.d,r=recs(x),m=card(j),w=week(x),q=x.ja===today();
  const line=(l,a,b,z=y=>y)=>`<tr><th scope="row">${l}</th><td class="num ${a>b?'win':''}">${f(z(a))}</td><td class="num ${b>a?'win':''}">${f(z(b))}</td></tr>`;
  g.innerHTML=`<div class="det fri"><div class="ftop">${face(x)}<div class="x"><h2>${esc(x.n)}</h2>${d?`<p>Level ${f(d.l)}, ${h.rank(d.l)}</p>`:''}${Number.isFinite(x.pp)&&x.pp>0?`<p class="dim">👥 ${pl(x.pp,'přítel','přátelé','přátel')}</p>`:''}${x.na?`<p class="dim">${naps(x)}</p>`:''}</div></div><div class="fsh" id="fdw"></div>${d?`
  <table><thead><tr><td></td><th scope="col">Ty</th><th scope="col">${esc(x.n)}</th></tr></thead><tbody><tr class="gr"><th colspan="3">Tento týden</th></tr>${line('XP',m.wx,w.wx)}${line('Tréninky',m.wt,w.wt)}<tr class="gr"><th colspan="3">Celkem</th></tr>${line('Level',m.l,d.l)}${line('XP',m.x,d.x)}${line('Dní v řadě',m.s,live(x))}${line('Tréninky',m.t,d.t)}</tbody></table>
  <div class="fsh" id="fpo"><h3>Poslední rekordy</h3>${r.length?`<ul class="rek">${r.map(y=>`<li><span>${esc(y[0].slice(0,40))}</span><b class="num">${Number.isFinite(y[1])&&y[1]?f(y[1])+' kg × ':''}${f(y[2])}${h.jd(y[0])||(Number.isFinite(y[1])&&y[1]?'':' opak.')}</b></li>`).join('')}</ul>`:'<p class="dim">Zatím žádné, nebo je kamarád neukazuje.</p>'}</div>`:'<p>Výsledky teď nejsou k dispozici.</p>'}
  <div class="fsh" id="fpr"></div><div class="fsh" id="fsh"></div>
  ${conf===id?`<p>Opravdu odebrat? Přestanete vidět výsledky toho druhého.</p><div class="two"><button class="danger" data-k="no" data-id="${id}">Odebrat</button><button data-k="nech">Nechat</button></div>`:`<button class="go" data-k="palec" data-id="${id}" ${q?'disabled':''}>${q?'Dnes podpořeno 💪':'Podpořit 💪'}</button><button class="tsave" data-vy="nova" data-id="${esc(x.uid)}">⚔️ Vyzvat</button><div class="two"><button data-k="odeb" data-id="${id}">Odebrat</button><button data-ux>Zavřít</button></div>`}</div>`;
  g.onclick=e=>{const b=e.target.closest('button');if(e.target===g||b&&'ux'in b.dataset){conf='';return g.close()}if(!b)return;const k=b.dataset.k,B=b.dataset;if(B.fz)return prepni(b);if(B.vy){g.close();return h.vyzvy().click(B)}if(B.fw||B.fd){if(B.fw){tyd.w+=+B.fw;tyd.d=''}else tyd.d=B.fd;$('#fdn').innerHTML=tydny();return $(B.fd?`[data-fd="${B.fd}"]`:`[data-fw="${B.fw}"]`,g)?.focus({preventScroll:true})}if(k==='odeb'||k==='nech'){conf=k==='odeb'?id:'';profile(id)}else if(k){g.close();click(b)}};
  casti($('#fpo'));if(!g.open)g.showModal();more(x);
}
// Části profilu jde sbalit klepnutím na nadpis. Co je sbalené, platí u všech kamarádů a zůstane to tak (localStorage kam-sb).
const sbal=()=>{const l=store.get('kam-sb',[]);return Array.isArray(l)?l:[]},sipka=z=>`<path d="${z?'M5 9l7 7 7-7':'M5 15l7-7 7 7'}"/>`;
const jeH=x=>/^H[23]$/.test(x.tagName);
function casti(e){
  for(const n of e?[...e.children].filter(jeH):[]){
    const k=n.textContent.replace(/\(.*/,'').trim(),z=sbal().includes(k),b=document.createElement('button'),o=document.createElement('div');
    b.className='bare fzb';b.dataset.fz=k;b.setAttribute('aria-expanded',!z);b.append(...n.childNodes);b.insertAdjacentHTML('beforeend',`<svg class="fzs" viewBox="0 0 24 24" aria-hidden="true">${sipka(z)}</svg>`);
    o.className='fzo';o.hidden=z;while(n.nextElementSibling&&!jeH(n.nextElementSibling))o.append(n.nextElementSibling);n.append(b);n.after(o)}}
function prepni(b,z=b.getAttribute('aria-expanded')==='true'){
  const k=b.dataset.fz,l=sbal().filter(x=>x!==k);store.set('kam-sb',z?[...l,k]:l);b.setAttribute('aria-expanded',!z);b.lastElementChild.innerHTML=sipka(z);b.parentElement.nextElementSibling.hidden=z}
// Podrobnosti, které kamarád povolil. Stahují se až při otevření profilu.
const seen=new Map(),num=x=>Number.isFinite(x),day=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)?+d.slice(8)+'. '+ +d.slice(5,7)+'.':'',arr=x=>Array.isArray(x)?x.filter(Array.isArray).slice(0,200):[];
async function more(x){
  let o=seen.get(x.uid);const put_=t=>{const e=$('#fsh');if(e&&e.dataset.u!==t){e.dataset.u=t;e.innerHTML=t;casti(e)}};
  if(!o||Date.now()-o.at>60000){if(!o)put_('<p class="dim">Načítám…</p>');
    try{o={at:Date.now(),d:JSON.parse((await get('sdilene/'+x.uid)).d)||{}}}catch(e){o={at:e.k==='sit'?0:Date.now(),d:null,e:e.k}}seen.set(x.uid,o)}
  const w=$('#fdw'),D=h.rekordy.kamarad(o.d?.o)+dny(o.d||{});if(w&&w.dataset.u!==D){w.dataset.u=D;w.innerHTML=D;casti(w);const b=cilD&&$('#fdn')?.parentElement.previousElementSibling;if(b){b.nextElementSibling.hidden&&prepni(b.firstChild,false);b.scrollIntoView({block:'start'})}}
  const F=$('#fpr'),L=okruh(x,o.d||{});if(F&&F.dataset.u!==L){F.dataset.u=L;F.innerHTML=L;casti(F)}
  if($('#fsh'))put_(o.e==='sit'?'<p class="dim">Podrobnosti nejdou bez internetu načíst.</p>':details(o.d||{},x.n));
}
const sets=l=>{l=arr(l).slice(0,6);const w=l[0]?.[0],same=l.every(s=>s[0]===w),r=s=>num(s[1])?f(s[1]):'–';return!l.length?'':same?`${num(w)&&w?f(w)+' kg × ':''}${l.map(r).join(' / ')}`:l.map(s=>`${num(s[0])?f(s[0]):0}×${r(s)}`).join(' / ')+' kg'};
// Partie a kresba cviku kamaráda: partie z toho, co sám sdílí, jinak podle názvu v knihovně. Neznámý cvik zůstane neutrální.
const cviky=d=>{const m=new Map(),ok=g=>h.GROUPS.includes(g);for(const x of[...arr(d.o),...arr(d.c)])if(typeof x[0]==='string'&&ok(x[1]))m.set(h.plain(x[0].trim()),x[1]);
  return n=>{const k=h.podleNazvu(n),g=m.get(h.plain(n.trim()))||k?.g||'';return{name:n,group:g,pic:k&&(!g||k.g===g)?k.p:''}}};
const kresba=x=>x.group?h.mini(x):h.mini(x).replace(/class="mini [^"]*"/,'class="mini nez"');
// Tréninky kamaráda po dnech: co odcvičil a co má v plánu
let tyd={w:0,d:'',m:new Map()},cilD='';const pond=d=>{const x=asDate(d);return key(shift(x,-(x.getDay()+6)%7))};
// Otevře kamaráda rovnou na jednom dni, vede sem upozornění
function ukaz(u,d){const x=cache().l.find(y=>y.uid===u&&y.ok);if(!x)return toast('Tenhle kamarád už v seznamu není');conf='';profile(x.id,d)}
function dny(d){
  const m=new Map(),add=(l,pl)=>{for(const x of arr(l))if(day(x[0])&&typeof x[1]==='string'&&!m.has(x[0]))m.set(x[0],{n:x[1].slice(0,40),c:/^(k[0-9fx]|r)$/.test(x[2])?x[2]:'kx',x:arr(x[3]).filter(y=>typeof y[0]==='string').slice(0,30),pl,m:!pl&&Number.isInteger(x[4])&&x[4]>0&&x[4]<=600?x[4]:0})};
  add(d.t);add(d.p,1);if(!Array.isArray(d.t)&&!Array.isArray(d.p))return'';
  tyd={w:m.has(cilD)?Math.round((asDate(pond(cilD))-asDate(pond(today())))/6048e5):0,d:m.has(cilD)?cilD:m.has(today())?today():[...m.keys()].filter(k=>k<today()).sort().at(-1)||'',m,p:Array.isArray(d.p),t:Array.isArray(d.t),cv:cviky(d)};
  return`<h3 class="ih">${h.ik('tg')}Tréninky po dnech</h3><div class="tcal tyd" id="fdn">${tydny()}</div>`}
function tydny(){
  const T=today(),n=asDate(T),mon=shift(n,-(n.getDay()+6)%7+7*tyd.w),s=x=>x.getDate()+'. '+(x.getMonth()+1)+'.',ds=Array.from({length:7},(_,i)=>key(shift(mon,i))),
    o=ds.includes(tyd.d)?tyd.d:'',x=tyd.m.get(o),L=['Po','Út','St','Čt','Pá','So','Ne'];
  return`<div class="row pn"><button data-fw="-1" ${tyd.t&&tyd.w>-3?'':'disabled'} aria-label="Předchozí týden">‹</button><b class="x">${tyd.w===0?'Tento týden':tyd.w===1?'Příští týden':tyd.w===-1?'Minulý týden':s(mon)+' – '+s(shift(mon,6))}</b><button data-fw="1" ${tyd.w<(tyd.p?2:0)?'':'disabled'} aria-label="Další týden">›</button></div>
  <div class="cal">${L.map(l=>`<span>${l}</span>`).join('')}${ds.map(k=>{const y=tyd.m.get(k);return`<button class="num ${y?y.c==='r'?'rest'+(y.pl?' fut':''):(y.pl?'pln ':'on ')+y.c:''} ${k===T?'now':''}" data-fd="${k}" aria-pressed="${k===o}" aria-label="${day(k)} ${y?(y.pl?'v plánu ':'')+esc(y.n):'nic'}">${+k.slice(8)}<small>${y?esc(y.n==='Full body'?'Full':y.n):''}</small></button>`}).join('')}</div>
  <div class="leg lst"><span><i></i>Hotové</span>${tyd.p?'<span><i class="pl"></i>Naplánované</span>':''}${tyd.w===0?'<span><i class="dn"></i>Dnes</span>':''}</div>${tyd.p?'':'<p class="dim note">Svůj plán kamarád nesdílí.</p>'}
  ${o?`<p class="den">${asDate(o).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'numeric'}).replace(/^./,c=>c.toUpperCase())}: ${x?(x.pl?'v plánu ':'')+esc(x.n)+(x.m?', '+h.delka(x.m):''):o>T?tyd.p?'nic v plánu':'plán neukazuje':'nic'}</p>${x?.x.length?`<ul class="tcv">${x.x.map(y=>{const c=tyd.cv(y[0].slice(0,60)),l=arr(y[1]).slice(0,10).map(s=>[num(s[0])?s[0]:null,num(s[1])?s[1]:null]);return`<li>${kresba(c)}<div class="x"><b>${esc(c.name)}</b>${h.serie(l,c.group,sets(y[1])+h.jd(y[0]),h.jd(y[0])||'×')||(x.pl?'':'<small>Odcvičeno</small>')}</div></li>`}).join('')}</ul>`:''}`:'<p class="den dim">Klepni na den a uvidíš cviky.</p>'}`}
// Přátelé kamaráda: kdo je a tlačítko, které pošle žádost
function okruh(x,d){
  if(!Array.isArray(d.f)||!num(d.f[0]))return'';const m=ja().uid,mam=cache().l,ids=new Set(),l=arr(d.f[1]).map(([n,u,k])=>({n:nick(n),u:String(u),k:String(k)})).filter(y=>y.n&&CODE.test(y.k)&&/^\w{10,60}$/.test(y.u)&&!ids.has(y.u)&&ids.add(y.u)),c=Math.max(l.length,Math.floor(d.f[0])),z=c-l.length;
  return`<h3 class="ih">${h.ik('tu')}Přátelé (${f(c)})</h3>${l.length?`<ul class="prp">${l.map(y=>{const o=mam.find(q=>q.uid===y.u);return`<li><span class="x">${esc(y.n)}</span>${y.u===m?'<small>to jsi ty</small>':o?`<small>${o.ok?'kamarád':o.moje?'žádost čeká':'chce si tě přidat'}</small>`:`<button data-k="pratel" data-id="${y.u}" data-kod="${y.k}" aria-label="Přidat: ${esc(y.n)}">Přidat</button>`}</li>`}).join('')}</ul>`:''}${z?`<p class="dim note">${l.length?`${pl(z,'další se jménem neukazuje','další se jménem neukazují','dalších se jménem neukazuje')}.`:'Jménem se zatím nikdo neukazuje.'} Jméno je vidět, až když to má v Soukromí zapnuté ${esc(x.n)} i ten přítel.</p>`:''}`}
function details(d,n){
  const li=(a,b,c)=>`<li><span>${a}${c?`<small>${c}</small>`:''}</span><b class="num">${b}</b></li>`,c=arr(d.c).filter(x=>typeof x[0]==='string'),w=arr(d.w).filter(x=>day(x[0])&&num(x[1])),j=arr(d.j).filter(x=>day(x[0])&&num(x[1])),i=arr(d.i).filter(x=>day(x[0])),o=[];
  if(c.length)o.push(`<h3 class="ih">${h.ik('tl')}Cviky</h3>`+[...h.GROUPS,''].map(g=>{const l=c.filter(x=>g?x[1]===g:!h.GROUPS.includes(x[1]));return l.length?`<details><summary>${g||'Ostatní'} (${l.length})</summary><ul class="rek">${l.map(x=>li(esc(x[0].slice(0,60)),sets(x[3])+(arr(x[3]).length?h.jd(x[0]):''),[day(x[2]),Array.isArray(x[4])&&num(x[4][1])?'nejlepší '+(num(x[4][0])&&x[4][0]?f(x[4][0])+' kg × ':'')+f(x[4][1]):''].filter(Boolean).join(', '))).join('')}</ul></details>`:''}).join(''));
  if(w.length){const a=w.at(-1),b=w[0],z=Math.round((a[1]-b[1])*10)/10;o.push(`<h3 class="ih">${h.ik('w')}Váha těla</h3><p><b class="num">${f(a[1])} kg</b>, ${day(a[0])}${w.length>1?`, od ${day(b[0])} ${z>0?'+':z<0?'−':''}${f(Math.abs(z))} kg`:''}</p><details><summary>Poslední vážení</summary><ul class="rek">${w.slice(-14).reverse().map(x=>li(day(x[0]),f(x[1])+' kg')).join('')}</ul></details>`)}
  if(j.length)o.push(`<h3 class="ih">${h.ik('j')}Jídlo</h3><ul class="rek">${j.slice(-7).reverse().map(x=>li(day(x[0]),f(x[1])+' kcal',[['B',2],['S',3],['T',4]].filter(([,k])=>num(x[k])).map(([l,k])=>l+' '+f(x[k])+' g').join(', '))).join('')}</ul>`);
  if(i.length)o.push(`<h3 class="ih">${h.ik('i')}InBody</h3><ul class="rek">${i.slice().reverse().map(x=>li(day(x[0])+' '+x[0].slice(0,4),[num(x[1])?f(x[1])+' kg svalů':'',num(x[2])?f(x[2])+' % tuku':''].filter(Boolean).join(', '))).join('')}</ul>`);
  return o.join('')||(Array.isArray(d.t)||Array.isArray(d.p)||Array.isArray(d.o)?'':`<p class="dim">Rekordy, tréninky, plán, váhu, jídlo ani InBody ${esc(n)} neukazuje. Zapíná se to v Nastavení, část Soukromí.</p>`);
}
function screen(){if(ja()&&Date.now()-at>60000&&!running&&!busy&&(err!=='sit'||Date.now()-tried>60000)){tried=Date.now();sync()}return body()}
let tried=0;
async function act(fn,done,inl){if(busy)return;busy=true;msg='';h.redraw(true);try{await running;await fn();busy=false;if(done)toast(done)}catch(e){msg=e.t||HL[e.k==='sit'?'x':e.k]||(e.k==='sit'?'Nejsi na internetu. Zkus to, až budeš.':HL.jina);if(!inl){const t=msg;msg='';busy=false;h.redraw(true);return toast(t)}}busy=false;h.redraw(true)}
const say=t=>{const e=new Chyba('t');e.t=t;return e};
async function start(){
  const n=nick(nm),c=clean(draft);if(!n)throw say('Napiš si přezdívku.');if(c&&!CODE.test(c))throw say('Kód má deset znaků, třeba ABC-DEF-GH23. Když žádný nemáš, nech pole prázdné.');
  const id=rnd(24,'abcdefghijklmnopqrstuvwxyz')+'@zapisnik.invalid',pw=rnd(32,ABC),r=await auth('signUp',{email:id,password:pw,returnSecureToken:true});
  save({id,h:pw,uid:r.localId,kod:rnd(10,ABC),n,r:rec,v:zaklad()});vis=null;store.set('kam-volby',null);store.set('kam-vb',1);await flush();nm='';await send(true);
  store.set('kam-pozvan','');if(c)try{await add()}catch(e){await refresh();throw e}await refresh();
}
async function refresh(){busy=false;at=0;await sync();busy=true}
async function add(uid){
  const c=clean(draft),j=ja(),novy=h.privedl().novy();if(!CODE.test(c))throw say('Kód má deset znaků, třeba ABC-DEF-GH23.');if(c===j.kod)throw say('To je tvůj vlastní kód.');
  await send();const k=await get('kody/'+c);if(uid&&k.uid!==uid)throw new Chyba('neni');const o=cache().l.find(x=>x.uid===k.uid);if(o)throw say(o.ok?`${o.n} už v kamarádech máš.`:o.moje?`Žádost už čeká na potvrzení.`:`Žádost od ${o.n} už máš, potvrď ji nahoře.`);
  const l=[j.uid,k.uid].sort();await commit([{...up('pratele/'+l.join('_'),{lide:l,od:j.uid,ok:false,n:{[j.uid]:j.n,[k.uid]:k.n},p:{},k:c}),currentDocument:{exists:false}}]);draft='';
  // Nový člověk si zapamatuje, kdo ho pozval. Přítel kamaráda se jako pozvání nepočítá.
  if(!uid&&novy)save({...ja(),poz:{u:k.uid,n:nick(k.n),d:today()}});
}
// Pozvánky se mažou před přátelstvím, bez něj už by na ně nebylo právo. Starší pravidla je neznají.
async function bezPozvanek(l){for(const id of l)try{await commit([del('spolecne/'+id)])}catch(e){if(e.k!=='nesmi')throw e}}
async function wipe(){
  const j=ja();try{await send();try{await commit([del('sdilene/'+j.uid)])}catch(e){if(e.k!=='nesmi')throw e}const l=await pairs();await h.zed().uklid(l.filter(x=>x.ok).map(x=>x.lide.find(y=>y!==j.uid)));await bezPozvanek(l.filter(x=>x.ok).map(x=>x.id));await commit([...l.map(x=>del('pratele/'+x.id)),del('kody/'+j.kod),del('lide/'+j.uid)]);await auth('delete',{idToken:await token()})}catch(e){if(e.k!=='profil')throw e}
  save(null);await flush();tok=null;store.set('kam',null);store.set('kam-posl','');store.set('kam-sd',null);vis=null;denied=false;conf='';err='';
}
const kopie=(t,m)=>{const ne=()=>toast('Kopírovat nejde, pošli kamarádovi svůj kód');navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast(m),ne):ne()};
const link=()=>`${location.origin}${location.pathname}#pritel-${ja().kod}`;
function click(b){
  const k=b.dataset.k,id=b.dataset.id;if(!k)return false;const read=()=>{if($('#k-n'))nm=$('#k-n').value;if($('#k-r'))rec=$('#k-r').checked;if($('#k-k'))draft=$('#k-k').value;const c=document.querySelectorAll('#app [data-v]');if(c.length)vis=Object.fromEntries([...c].map(x=>[x.dataset.v,x.checked]))};read();
  if(k==='kdo'){conf='';profile(id)}
  else if(k==='tab'){store.set('kam-tab',b.dataset.kt);h.redraw(true)}
  else if(k==='start')act(start,'Kamarádi jsou zapnutí',1);
  else if(k==='posli'){const text=`Pojď cvičit se mnou v Tréninkovém zápisníku. Otevři odkaz a nainstaluj si ho. Můj kód: ${pretty(ja().kod)}`;if(navigator.share)navigator.share({title:'Tréninkový zápisník',text,url:link()}).catch(e=>{if(e.name!=='AbortError')kopie(text+' '+link(),'Sdílení nejde otevřít, pozvánka je zkopírovaná')});else kopie(text+' '+link(),'Pozvánka je zkopírovaná')}
  else if(k==='kopie')kopie(link(),'Odkaz je zkopírovaný');
  else if(k==='kopk')kopie(pretty(ja().kod),'Kód je zkopírovaný');
  else if(k==='pridej'){if(!clean(draft)){draft='';msg='';h.redraw(true)}else act(async()=>{await add();await refresh()},'Žádost odeslaná',1)}
  // Přítel kamaráda: žádost jde přes jeho kód, který se na obrazovce neukáže
  else if(k==='pratel'){const kod=b.dataset.kod;act(async()=>{const o=draft;draft=kod;try{await add(id)}catch(e){if(e.k==='neni')throw say('Tahle žádost teď nejde poslat. Zkus to později.');throw e}finally{draft=o}await refresh()},'Žádost odeslaná')}
  else if(k==='yes')act(async()=>{await commit([up('pratele/'+id,{ok:true},['ok'])]);await refresh()},'Jste kamarádi');
  else if(k==='no')act(async()=>{conf='';const o=cache().l.find(x=>x.id===id);if(o?.ok){await h.zed().uklid([o.uid],o.uid);await bezPozvanek([id])}await commit([del('pratele/'+id)]);await refresh()});
  else if(k==='palec')act(async()=>{await commit([up('pratele/'+id,{p:{[ja().uid]:today()}},['p.`'+ja().uid+'`'])]);await refresh()},'Podpora odeslaná 💪');
  else if(k==='uloz')act(async()=>{const n=nick(nm);if(!n)throw say('Napiš si přezdívku.');save({...ja(),n,r:rec,v:vis||ja().v||{}});await flush();nm='';vis=null;await send(true)},'Uloženo');
  else if(k==='kod')act(async()=>{const j=ja(),kod=rnd(10,ABC);await push({...j,kod},[del('kody/'+j.kod),up('kody/'+kod,{uid:j.uid,n:j.n})]);save({...j,kod});await flush()},'Máš nový kód');
  else if(k==='smaz')act(wipe,'Smazáno ze služby');
  else{conf=k==='vse'?'vse':'';h.redraw(true)}
  return true;
}
// Pozvánka z odkazu: kód se jen předvyplní, žádost odešle až člověk
let schov=0;
function invite(c){c=clean(c);if(!CODE.test(c)||!SLUZBA.on())return;if(!on())!schov&&(schov=1)&&setTimeout(()=>toast('Kamarády máš schované. Zapni je v Nastavení, Zobrazení a kód se předvyplní.'),400);if(ja())draft=c;else store.set('kam-pozvan',c)}
const input=t=>{if(t.id==='k-n')nm=t.value;else if(t.id==='k-k'){draft=t.value;if(msg){msg='';const e=$('#k-e');if(e)e.textContent=''}}else if(t.id==='k-r')rec=t.checked;else if(t.dataset.v)vis={...zaklad(),[t.dataset.v]:t.checked}};
// Po odchodu ze záložky nezůstane viset chyba ani rozepsaný nesmysl
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#kamaradi')&&!location.hash.startsWith('#pritel-')){msg='';if(!CODE.test(clean(draft)))draft=''}});
const back=()=>{if(Date.now()-at>9e5)sync()};
const zmena=()=>{store.set('kam-dluh',1);later()};
const share=()=>ja()&&on()?!!ja().f:null,setShare=v=>{save({...ja(),f:v});zmena()};
// Totéž pro Nastavení: přepínače platí hned, ze služby se vypnuté smaže při nejbližším odeslání
const priv=()=>{const j=ja();return j&&{n:j.n,r:!!j.r,f:!!j.f,...Object.fromEntries(SD.map(([k])=>[k,!!j.v?.[k]])),denied}};
function setPriv(k,x){const j=ja();if(!j)return;vis=null;save(k==='r'||k==='f'?{...j,[k]:x}:{...j,v:{...(j.v||{}),[k]:x}});zmena()}
// Totéž najednou, z úvodu a z okna. Kdo ještě nemá profil, tomu volby počkají v telefonu a použijí se, až si kamarády zapne.
const volby=()=>`<div class="vbl">${SD.map(([k,l])=>`<label class="check"><input type="checkbox" data-vb="${k}" ${zaklad()[k]?'checked':''}><span>${l}</span></label>`).join('')}</div>`;
function ulozVolby(el){
  const v=Object.fromEntries([...el.querySelectorAll('[data-vb]')].map(x=>[x.dataset.vb,x.checked])),j=ja();vis=null;store.set('kam-vb',1);
  if(!j)return store.set('kam-volby',v);if(SD.every(([k])=>!!j.v?.[k]===!!v[k]))return;save({...j,v:{...(j.v||{}),...v}});zmena()}
// Okno s volbami: po založení účtu a jednou pro ty, kdo už kamarády mají. Samo nic nezapne, zavřít jde bez uložení.
function okno(){
  const g=$('#vbdlg'),j=ja();if(g.open||!on()||!j&&SD.every(([k])=>zaklad()[k]))return;vis=null;store.set('kam-vb',1);
  g.innerHTML=`<h2 id="vb-t" tabindex="-1" style="margin-top:0">Co uvidí kamarádi?</h2><p>${j?'Můžeš si vybrat, co svým kamarádům ukážeš. Zaškrtnuté je to, co vidí už teď. Nové je Naposledy v aplikaci. Kdo ukazuje cviky, u toho nově uvidí i to, že právě cvičí.':'Vyber si, co jim chceš ukázat. Dokud si nezapneš Kamarády, nic z toho nikam neodejde.'}</p>${volby()}<p class="dim note">Nic se nezapne samo. Kdykoliv to změníš v Úspěchy a kamarádi, Kamarádi${j?', Můj profil a soukromí':''}.</p><div class="two"><button class="go" data-vbk="ok">Uložit</button><button data-vbk="ne">Teď ne</button></div>`;
  g.onclick=e=>{const k=e.target.closest('[data-vbk]')?.dataset.vbk;if(!k)return;if(k==='ok'){ulozVolby(g);toast('Uloženo')}g.close();if(k==='ok')h.redraw(true)};g.showModal();$('#vb-t').focus({preventScroll:true})}
// Neruší při tréninku, při psaní ani přes jiné okno. Pak se zkusí za chvíli, nejpozději při dalším otevření.
function nabidni(n=0){
  if(!ja()||!on()||store.get('kam-vb',0))return;
  if(h.cvici()||document.hidden||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return void(n<8&&setTimeout(()=>nabidni(n+1),1e4));
  okno()}
function setNick(t){const n=nick(t),j=ja();if(!n||!j)return false;nm='';save({...j,n});later();return true}
// Podržení kamaráda v seznamu nebo v žebříčku (nabidka.js)
function menu(t){
  const b=t.closest('.kl li,.zeb li,.stp')?.querySelector('[data-k="kdo"]')||t.closest('[data-k="kdo"]'),x=b&&cache().l.find(y=>y.id===b.dataset.id&&y.ok);if(!x)return null;
  return{el:b.closest('li')||b,me:()=>({obr:face(x),n:x.n,t:'',l:[{i:'na',t:'Otevřít profil',f:()=>click({dataset:{k:'kdo',id:x.id}})},...(x.ja===today()?[]:[{i:'ob',t:'Podpořit 💪',f:()=>click({dataset:{k:'palec',id:x.id}})}]),{i:'pr',t:'Vyzvat',f:()=>h.vyzvy().click({vy:'nova',id:x.uid})},{i:'sm',t:'Odebrat kamaráda',s:'Ještě se zeptá',z:1,f:()=>{conf=x.id;profile(x.id)}}]})}}
return{volby,ulozVolby,okno,nabidni,rozbal:k=>rozb.add(k),menu,api:{token,commit,up,del,dotaz,send},ukaz,pozvan:()=>{const c=ja()||!on()?'':store.get('kam-pozvan','');return c&&pretty(c)},me:()=>ja()?.uid||'',friends:()=>ja()&&on()?cache().l.filter(x=>x.ok):[],posli:(t,undo)=>{h.redraw(true);act(async()=>{await send();if(denied)throw say('Služba to nepovolila. Zkus to znovu.')}).then(()=>{if(!msg)toast(t,undo)})},zadosti:()=>!on()||!ja()?'':zadosti(cache().l.filter(x=>!x.ok&&!x.moje)),cekaji:()=>!on()||!ja()?'':stavy(cache().l.filter(x=>plati(x))),zve:()=>zve()+(on()&&ja()?h.vyzvy().zvou()+h.pozvani().zvou():''),pozvat,odpoved,hrac,SD,priv,setPriv,setNick,share,setShare,on,screen,pri,click,input,sync,back,later,wait,invite,typing:()=>/^k-[nk]$/.test(document.activeElement?.id||'')};
};
