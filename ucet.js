/* Účet: dobrovolné ukládání všech zápisů mimo telefon. Bez účtu aplikace funguje dál a nic neposílá.
   Každý cvik a každá část Váhy je jeden dokument ucty/<uid>/d/<kolekce>-<id>, pole j = celý obsah jako text ('null' = smazáno), t = čas uložení.
   Telefon si pamatuje, co na účtu bylo naposledy (databáze zapisnik-ucet), a podle toho pozná, kdo co změnil. Sloučí se po jednotlivých dnech.
   Soubory InBody jdou na účet jen se zapnutým telo/soubory: soubor-<datum> je popis (null obsah = smazáno), souborx-<datum>-<čas>-<číslo> kousky souboru.
   Heslo se nikam neukládá, v telefonu zůstává jen přihlášení od služby. Do zálohy nepatří. */
const UCET=h=>{
const{$,esc,store,toast,pl,flush}=h,{DB,DOCS,Chyba,call,auth,renew}=SLUZBA,COLS=['cviky','telo'];
const me=()=>store.get('ucet',null),isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);

/* ---------- porovnání a sloučení ---------- */
const canon=v=>Array.isArray(v)?'['+v.map(x=>canon(x??null)).join()+']':isO(v)?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join()+'}':JSON.stringify(v??null);
const same=(a,b)=>a===undefined||b===undefined?a===b:canon(a)===canon(b);
// b = poslední společný stav, l = telefon, r = účet. Co se změnilo jen na jedné straně, platí; při sporu vyhraje telefon.
const pick=(b,l,r)=>same(l,b)?r:l;
const fields=(b,l,r,deep)=>{const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const x=deep&&k==='log'&&isO(l.log)&&isO(r.log)?fields(isO(b?.log)?b.log:{},l.log,r.log):pick(b?.[k],l[k],r[k]);if(x!==undefined)o[k]=x}return o};
function merge(b,l,r){
  if(same(l,r)||same(r,b))return l;if(same(l,b))return r;
  if(!l||!r)return l||r;if(l.smazano||r.smazano)return l.smazano?l:r;
  return fields(b,l,r,true);
}

/* ---------- co na účtu bylo naposledy ---------- */
let dbp=null;
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const open=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('zapisnik-ucet',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>d.close();d.onclose=()=>dbp=null;ok(d)};r.onerror=()=>no(r.error)}).catch(e=>{dbp=null;throw e});
async function readBase(uid){const s=(await open()).transaction('b').objectStore('b'),[k,v]=await Promise.all([wait(s.getAllKeys()),wait(s.getAll())]),m=new Map(k.map((x,i)=>[x,v[i]])),i=m.get('#');m.delete('#');return i?.uid===uid?{at:i.at,m}:{at:'',m:new Map()}}
async function saveBase(uid,at,l,clear){const t=(await open()).transaction('b','readwrite'),s=t.objectStore('b'),end=new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error)});if(clear)s.clear();for(const[k,v]of l)s.put(v,k);s.put({uid,at},'#');await end}
const dropBase=()=>open().then(d=>wait(d.transaction('b','readwrite').objectStore('b').clear()));

/* ---------- služba ---------- */
let tok=null;
const keep=r=>{tok={uid:r.localId||r.user_id,t:r.idToken||r.id_token,to:Date.now()+((r.expiresIn||r.expires_in)-120)*1000};return tok};
async function token(){
  const u=me();if(!u)throw new Chyba('odhlaseno');if(tok?.uid===u.uid&&tok.to>Date.now())return tok.t;
  let r;try{r=await renew(u.r)}catch(e){if(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(e.m))e.k='znovu';throw e}
  if(me()?.uid!==u.uid)throw new Chyba('odhlaseno');store.set('ucet',{...u,r:r.refresh_token});return keep(r).t;
}
const root=uid=>`${DOCS}/ucty/${uid}`;
// Obsah dokumentů podle jmen
const docs=async(t,names)=>names.length?(await call(`${DB}${DOCS}:batchGet`,{documents:names},t,'POST',60000)).filter(x=>x.found).map(x=>x.found):[];
const SOUB=/\/souborx?-[^/]*$/;let sbNove=false;
// Dokumenty změněné od času `from`, po stránkách. Napřed jen jména, ať se s nimi nestahují kousky souborů.
async function pull(uid,t,from,max=0){
  const out=[];let at='',cur=null;
  for(;;){
    const l=await call(`${DB}${root(uid)}:runQuery`,{structuredQuery:{select:{fields:[{fieldPath:'t'}]},from:[{collectionId:'d'}],...(from?{where:{fieldFilter:{field:{fieldPath:'t'},op:'GREATER_THAN_OR_EQUAL',value:{timestampValue:from}}}}:{}),orderBy:[{field:{fieldPath:'t'},direction:'ASCENDING'},{field:{fieldPath:'__name__'},direction:'ASCENDING'}],...(cur?{startAt:{values:cur,before:false}}:{}),limit:max||100}},t,'POST',60000);
    at||=l.find(x=>x.readTime)?.readTime||'';const d=l.filter(x=>x.document).map(x=>x.document);
    if(d.some(x=>SOUB.test(x.name)))sbNove=true;
    for(const x of await docs(t,d.map(x=>x.name).filter(n=>!SOUB.test(n)))){const id=x.name.split('/').pop(),m=/^(cviky|telo)-([\w-]{1,64})$/.exec(id);if(!m)continue;let v;try{v=JSON.parse(x.fields.j.stringValue)}catch{continue}if(v===null||isO(v)&&(v.log==null||isO(v.log)))out.push({k:id,c:m[1],id:m[2],v,u:x.updateTime})}
    if(max||d.length<100)return{at,l:out};const z=d.at(-1);cur=[{timestampValue:z.fields.t.timestampValue},{referenceValue:z.name}];
  }
}
const commit=(t,writes)=>call(`${DB}${DOCS}:commit`,{writes},t,'POST',60000);
const flat=d=>new Map(COLS.flatMap(c=>Object.entries(d[c]).map(([id,v])=>[c+'-'+id,v])));
const full=m=>[...m.values()].some(v=>v&&!v.smazano&&(typeof v.name==='string'||Object.values(v.log||{}).some(x=>x!=null)));
const has=async()=>full(flat(await ULOZISTE.dump()));

// Chybí úplně všechno, nebo všechny cviky, i když jich na účtu bylo víc. Smazaný cvik v telefonu zůstává s poznámkou smazano, takže tohle samo od sebe nevznikne.
const lost=(m,d)=>m.size>0&&(!flat(d).size||!Object.keys(d.cviky).length&&[...m].filter(([k,b])=>k.startsWith('cviky-')&&b.v!=='null').length>2);

// Jedno kolo: stáhnout změny, sloučit, odeslat, co je v telefonu jinak
async function round(uid,all){
  await flush();const t=await token();let{at,m}=await readBase(uid);
  // Telefon bez zápisů s pamětí účtu znamená ztracená data, ne smazání: načte se všechno znovu
  if(all||lost(m,await ULOZISTE.dump())){at='';m=new Map()}
  const p=await pull(uid,t,at&&new Date(Date.parse(at)-6e4).toISOString()),news=p.l.filter(x=>m.get(x.k)?.u!==x.u);
  await ULOZISTE.apply(news.map(x=>[x.c,x.id,l=>{const b=m.get(x.k),n=merge(b?JSON.parse(b.v):undefined,l,x.v);return same(n,l)?l:n}]));
  const nb=news.map(x=>[x.k,{v:canon(x.v),u:x.u}]);for(const[k,v]of nb)m.set(k,v);
  await saveBase(uid,p.at||at,nb,!at);
  const now=flat(await ULOZISTE.dump()),out=[];
  for(const k of new Set([...now.keys(),...m.keys()])){const v=canon(now.get(k)??null),b=m.get(k);if(b?b.v!==v:v!=='null')out.push([k,v,b?.u])}
  while(out.length){
    const part=[];let n=0;while(out.length&&part.length<200&&(!part.length||n+out[0][1].length<5e5)){n+=out[0][1].length;part.push(out.shift())}
    const r=await commit(t,part.map(([k,v,u])=>({update:{name:`${root(uid)}/d/${k}`,fields:{j:{stringValue:v}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:u?{updateTime:u}:{exists:false}})));
    await saveBase(uid,p.at||at,part.map(([k,v],i)=>[k,{v,u:r.writeResults[i].updateTime||r.commitTime}]));
  }
}
/* ---------- soubory InBody ---------- */
const KUS=6e5,SBMAX=12e6,sbOn=()=>h.raw('soubory').ano===true;
const zapis=(uid,k,v)=>({update:{name:`${root(uid)}/d/${k}`,fields:{j:{stringValue:v}}},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const jmena=async(uid,t,p)=>{const out=[];let od=`${root(uid)}/d/${p}-`;for(;;){const op=(o,v)=>({fieldFilter:{field:{fieldPath:'__name__'},op:o,value:{referenceValue:v}}}),l=(await call(`${DB}${root(uid)}:runQuery`,{structuredQuery:{select:{fields:[{fieldPath:'__name__'}]},from:[{collectionId:'d'}],where:{compositeFilter:{op:'AND',filters:[op(out.length?'GREATER_THAN':'GREATER_THAN_OR_EQUAL',od),op('LESS_THAN',`${root(uid)}/d/${p}.`)]}},orderBy:[{field:{fieldPath:'__name__'},direction:'ASCENDING'}],limit:300}},t,'POST',60000)).filter(x=>x.document).map(x=>x.document.name);out.push(...l);if(l.length<300)return out;od=l.at(-1)}};
const pryc=async(t,l)=>{for(let i=0;i<l.length;i+=200)await commit(t,l.slice(i,i+200).map(n=>({delete:n})))};
// Platí novější: přidání i smazání má čas. Co v telefonu jen chybí a není ve smazaných, se stáhne.
async function soubory(uid){
  await SKENY.nacti();const t=await token();
  if(!sbOn()){if(store.get('sb-pryc',0)){await pryc(t,[...await jmena(uid,t,'soubor'),...await jmena(uid,t,'souborx')]);store.set('sb-pryc',0)}store.set('sb-na',[]);return}
  const uc=new Map();for(const x of await docs(t,await jmena(uid,t,'soubor')))try{const v=JSON.parse(x.fields.j.stringValue);if(isO(v))uc.set(x.name.split('/').pop().slice(7),v)}catch{}
  const tel=new Map(SKENY.vsechny()),sm=SKENY.smazane();let kusy=null,zmena=false;const na=[];
  const stare=async(d,nech)=>{kusy??=await jmena(uid,t,'souborx');const z=`/souborx-${d}-`;await pryc(t,kusy.filter(n=>n.includes(z)&&!(nech&&n.includes(z+nech+'-'))))};
  for(const d of new Set([...uc.keys(),...tel.keys(),...Object.keys(sm)])){
    if(me()?.uid!==uid||!sbOn())return;const l=tel.get(d),u=uc.get(d),uk=u?u.k||0:-1;
    if(l&&(l.k||0)>uk){
      if(l.s>SBMAX)continue;const f=await SKENY.vem(d);if(!f)continue;const k=l.k||0,c=Math.ceil(f.size/KUS);
      for(let i=0;i<c;i++)await commit(await token(),[zapis(uid,`souborx-${d}-${k}-${i}`,await b64(f.slice(i*KUS,(i+1)*KUS)))]);
      if((SKENY.meta(d)?.k||0)!==k||!SKENY.meta(d)||!sbOn())continue;
      await commit(t,[zapis(uid,'soubor-'+d,JSON.stringify({n:l.n,t:l.t,s:l.s,k,c}))]);if(u&&!u.x)await stare(d,k);na.push(d);
    }else if(!l&&sm[d]>uk){if(u&&!u.x){await commit(t,[zapis(uid,'soubor-'+d,JSON.stringify({x:1,k:sm[d]}))]);await stare(d)}}
    else if(u?.x){if(l){await SKENY.smaz(d,true);zmena=true}}
    else if(u&&(!l||(l.k||0)<uk)){
      const b=[];for(let i=0;i<u.c;i++){const[x]=await docs(await token(),[`${root(uid)}/d/souborx-${d}-${u.k||0}-${i}`]);if(!x)break;b.push(Uint8Array.from(atob(x.fields.j.stringValue),q=>q.charCodeAt(0)))}
      const f=new File(b,u.n,{type:u.t});if(f.size!==u.s)continue;
      const te=SKENY.meta(d);if((te?.k||0)!==(l?.k||0)||!!te!==!!l||SKENY.smazane()[d]>uk)continue;
      await SKENY.dej(d,f,u.k||0);zmena=true;na.push(d);
    }else if(l&&u)na.push(d);
  }
  store.set('sb-na',na);if(zmena)h.soubory();
}
let sbG=0,sbErr='';
// Po uložení zápisů, a jen když je co dělat. Chyba u souborů nesmí zastavit ukládání zápisů.
async function sbKolo(uid){
  const ma=sbOn(),p=store.get('sb-pryc',0);if(!ma&&!p){sbNove=false;return}
  if(!p&&!sbNove&&!store.get('sb-ceka',0)&&store.get('sb-ok',0)&&store.get('sb-uid','')===uid)return;
  const g=sbG;try{await soubory(uid);sbNove=false;sbErr='';store.set('sb-uid',uid);store.set('sb-ok',Date.now());if(g===sbG)store.set('sb-ceka',0)}catch(e){sbErr=e.k||'telefon';store.set('sb-ceka',1)}
  h.soubory();
}
SKENY.priZmene(()=>{if(!me())return;sbG++;store.set('sb-ceka',1);if(sbOn())later()});
const sbZapni=on=>{sbG++;store.set('sb-pryc',on?0:1);store.set('sb-ceka',1);h.uloz('ano',on?true:null);later()};
const lock=fn=>navigator.locks?navigator.locks.request('zapisnik-ucet',fn):fn();
let running=null,err='',tm,gen=0;
function sync(){
  const u=me();if(!u||u.x)return Promise.resolve();
  return running??=(async()=>{const g=gen;draw();try{
    await lock(async()=>{for(let i=0;;i++)try{if(me()?.uid!==u.uid)return;await round(u.uid,i>1);return await sbKolo(u.uid)}catch(e){if(i>3||e.k!=='zmena'&&e.k!=='neni')throw e}});
    if(me()?.uid===u.uid){err='';store.set('ucet-ok',Date.now());if(g===gen)store.set('ucet-ceka',0)}
  }catch(e){err=e.k||'telefon';if(err==='znovu'&&me()?.uid===u.uid)store.set('ucet',{...me(),x:/TOKEN_EXPIRED/.test(e.m)?'heslo':/USER_/.test(e.m)?'ucet':1,xk:Date.now()});if(err==='odhlaseno')err=''}finally{running=null;draw()}})();
}
// Po každém zápisu se chvíli počká, ať se neposílá po každém klepnutí
const later=()=>{if(!me())return;gen++;store.set('ucet-ceka',1);clearTimeout(tm);tm=setTimeout(async()=>{if(running)await running;sync()},4000)};
const seen=()=>{const u=me();if(!u)return;if(document.hidden){if(store.get('ucet-ceka',0)){clearTimeout(tm);sync()}}else if(store.get('ucet-ceka',0)||Date.now()-store.get('ucet-ok',0)>6e4)sync()};
document.addEventListener('visibilitychange',seen);addEventListener('online',()=>sync());
setInterval(()=>{if(!document.hidden&&store.get('ucet-ceka',0)&&navigator.onLine)sync()},6e4);

/* ---------- přihlášení ---------- */
const MSG={sit:'Nejde to bez internetu. Zkus to, až budeš připojený.',plno:'Služba má dnes plno, zkus to později.',nesmi:'Účty zatím ve službě nejsou zapnuté. Zápisy zůstaly v telefonu.',znovu:'Přihlášení vypršelo. Přihlas se znovu.',telefon:'V telefonu se to nepovedlo uložit. Zkontroluj volné místo.',jina:'Něco se nepovedlo. Zkus to znovu.'};
const WHY={heslo:', nejspíš po změně hesla',ucet:', protože účet už ve službě není nebo je vypnutý'};
const say=e=>{const m=e?.m||'';return/EMAIL_EXISTS/.test(m)?'S tímhle e-mailem už účet je. Klepni na Mám účet.':/INVALID_EMAIL|MISSING_EMAIL/.test(m)?'Zkontroluj e-mail.':/WEAK_PASSWORD|PASSWORD_DOES_NOT/.test(m)?'Heslo je moc jednoduché, zvol delší.':/TOO_MANY/.test(m)?'Moc pokusů za sebou. Zkus to za chvíli.':e?.k==='profil'?'E-mail nebo heslo nesedí.':MSG[e?.k]||MSG.jina};
const login=(r,mail)=>{keep(r);err='';store.set('ucet-ok',0);store.set('ucet-ceka',1);store.set('sb-ok',0);store.set('sb-pryc',0);store.set('sb-na',[]);store.set('ucet',{uid:r.localId,mail,r:r.refreshToken})};
let mode='',hold=null,busy=false,typed='';
const dl=$('#acdlg');
const pass=(l,a)=>`<label class="f">${l}<input id="u-h" type="password" autocomplete="${a}" maxlength="200"></label><label class="check"><input type="checkbox" id="u-s"><span>Ukázat heslo</span></label>`;
const mail=()=>`<label class="f">E-mail<input id="u-m" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="200" value="${esc(typed||me()?.mail||'')}"></label>`;
const foot='<p id="u-e" class="er" role="alert"></p>',shut='<button type="button" class="bare" data-u="zavri">Zavřít</button>';
const what=`<details><summary>Co se ukládá a kdo to uvidí</summary><ul class="tips"><li>Všechno, co si zapíšeš: cviky, tréninky, váha, jídlo, spánek, InBody, údaje v profilu i profilovka.</li><li>Nahrané listy InBody (PDF a obrázky) jen když si to zapneš v Nahraných skenech.</li><li>Ukládá se to do služby Firebase od Googlu. Ostatní uživatelé se k tomu nedostanou.</li><li>Správce aplikace má ke službě přístup, takže by uložené zápisy mohl vidět. Heslo nevidí.</li><li>Účet jde kdykoliv smazat i se vším, co je na něm.</li></ul></details>`;
function form(m){
  mode=m;const F={
    novy:()=>`<h2>Založit účet</h2><p>Zápisy se budou samy ukládat i mimo telefon. V novém telefonu se jen přihlásíš.</p>${mail()}<p class="dim note">Zkontroluj ho, přijde na něj odkaz, když zapomeneš heslo.</p>${pass('Heslo, aspoň 8 znaků','new-password')}${foot}<button class="go tsave">Založit účet</button><button type="button" class="tsave" data-u="mam">Mám účet</button>${what}`,
    mam:()=>`<h2>Přihlásit se</h2>${mail()}${pass('Heslo','current-password')}${foot}<button class="go tsave">Přihlásit se</button><button type="button" class="bare" data-u="heslo">Zapomněl jsem heslo</button>${me()?'':'<button type="button" class="bare" data-u="novy">Založit nový účet</button>'}`,
    heslo:()=>`<h2>Nové heslo</h2><p>Na e-mail ti přijde odkaz, kde si heslo nastavíš. Podívej se i do spamu.</p>${mail()}${foot}<button class="go tsave">Poslat odkaz</button><button type="button" class="tsave" data-u="mam">Zpět na přihlášení</button>`,
    spoj:()=>`<h2>Zápisy jsou v telefonu i na účtu</h2><p>Co s nimi?</p><button type="button" class="go tsave" data-u="spoj">Spojit dohromady</button><p class="dim note">Nic se neztratí. Když se stejný den liší, platí zápis z telefonu.</p><button type="button" class="tsave" data-u="nahrad">Nechat jen ty z účtu</button><p class="dim note">Zápisy v tomhle telefonu se smažou a nejde to vrátit.</p>${foot}`,
    odhlas:()=>`<h2>Odhlásit se?</h2><p>Zápisy v telefonu zůstanou, jen se přestanou ukládat na účet.</p>${foot}<button class="go tsave">Odhlásit se</button>`,
    smaz:()=>`<h2>Smazat účet?</h2><p>Z účtu se smažou všechny zápisy a nejde to vrátit. V tomhle telefonu zůstanou.</p>${pass('Pro jistotu napiš heslo','current-password')}${foot}<button class="danger tsave">Smazat účet</button>`};
  dl.innerHTML=`<form novalidate>${F[m]()}${shut}</form>`;if(!dl.open)dl.showModal();
}
const oops=t=>{const e=$('#u-e');if(e)e.textContent=t};
async function act(fn){if(busy)return;busy=true;oops('');const b=[...dl.querySelectorAll('button')],m=dl.querySelector('.tsave'),t=m?.textContent;for(const x of b)x.disabled=true;if(m)m.textContent='Chvilku…';
  try{await fn()}catch(e){oops(typeof e==='string'?e:say(e))}finally{busy=false;for(const x of b)x.disabled=false;if(m?.isConnected)m.textContent=t}}
const end=m=>{dl.close();draw();if(m)toast(m)};
// Načte se jen účet, zápisy v telefonu nahradí
async function load(uid,t){
  const p=await pull(uid,t,''),d={cviky:{},telo:{}};for(const x of p.l)if(x.v)d[x.c][x.id]=x.v;
  login(hold.r,hold.mail);try{await lock(async()=>{await ULOZISTE.restore(d,true,true);await saveBase(uid,p.at,p.l.map(x=>[x.k,{v:canon(x.v),u:x.u}]),true)})}catch(e){store.set('ucet',null);throw e}
  for(const k of['pending','drafts'])store.set(k,{});for(const k of['sestava','kam','zpetne','kam-sd'])store.set(k,null);store.set('kam-posl','');
  store.set('ucet-ok',Date.now());store.set('ucet-ceka',0);store.set('zprava','ucet');navigator.storage?.persist?.().catch(()=>{});location.hash=h.home();location.reload();
}
async function joinUp(m){login(hold.r,hold.mail);hold=null;await sync();if(err){const e=err;if(e==='nesmi'){store.set('ucet',null)}throw{k:e}}navigator.storage?.persist?.().catch(()=>{});end(m)}
const F={
  novy:async()=>{const m=typed=$('#u-m').value.trim(),p=$('#u-h').value;if(!/^\S+@\S+\.\S+$/.test(m))throw'Zkontroluj e-mail.';if(p.length<8)throw'Heslo musí mít aspoň 8 znaků.';
    const r=await auth('signUp',{email:m,password:p,returnSecureToken:true});
    // Když služba účty ještě nepovoluje, nezůstane po pokusu nic
    try{await pull(r.localId,r.idToken,'',1)}catch(e){await auth('delete',{idToken:r.idToken}).catch(()=>{});throw e}
    hold={r,mail:m};await joinUp('Účet je založený, zápisy jsou uložené');h.zalozen?.()},
  mam:async()=>{const m=typed=$('#u-m').value.trim(),p=$('#u-h').value;if(!m||!p)throw'Napiš e-mail a heslo.';
    const r=await auth('signInWithPassword',{email:m,password:p,returnSecureToken:true}),uid=r.localId;hold={r,mail:m};
    const known=(await readBase(uid)).m.size>0,mine=await has();if(known&&mine)return joinUp('Přihlášeno, zápisy jsou uložené');
    const there=(await pull(uid,r.idToken,'',1)).l.length>0;if(!there)return joinUp('Přihlášeno, zápisy jsou uložené');
    if(!mine)return load(uid,r.idToken);form('spoj')},
  heslo:async()=>{const m=typed=$('#u-m').value.trim();if(!/^\S+@\S+\.\S+$/.test(m))throw'Zkontroluj e-mail.';
    try{await auth('sendOobCode',{requestType:'PASSWORD_RESET',email:m},{'x-firebase-locale':'cs'})}catch(e){if(e.k!=='profil')throw e}
    form('mam');oops('');toast('Pokud s tímhle e-mailem účet je, odkaz je na cestě')},
  odhlas:async()=>{if(!me()?.x)await Promise.race([sync(),new Promise(r=>setTimeout(r,8000))]);store.set('ucet',null);tok=null;err='';end('Odhlášeno, zápisy v telefonu zůstaly')},
  smaz:async()=>{const u=me(),p=$('#u-h').value;if(!p)throw'Napiš heslo.';const r=await auth('signInWithPassword',{email:u.mail,password:p,returnSecureToken:true});if(r.localId!==u.uid)throw'Tenhle e-mail patří jinému účtu. Odhlas se a přihlas znovu.';
    store.set('ucet',null);tok=null;err='';
    try{await lock(async()=>{for(;;){const l=(await names(u.uid,r.idToken));if(!l.length)break;await commit(r.idToken,l.map(n=>({delete:n})))}await auth('delete',{idToken:r.idToken})})}catch(e){store.set('ucet',{...u,r:r.refreshToken});throw e}
    await dropBase().catch(()=>{});end('Účet je smazaný')}};
const names=async(uid,t)=>(await call(`${DB}${root(uid)}:runQuery`,{structuredQuery:{select:{fields:[{fieldPath:'__name__'}]},from:[{collectionId:'d'}],limit:200}},t,'POST',60000)).filter(x=>x.document).map(x=>x.document.name);
dl.addEventListener('submit',e=>{e.preventDefault();if(F[mode])act(F[mode])});
dl.addEventListener('change',e=>{if(e.target.id==='u-s')$('#u-h').type=e.target.checked?'text':'password'});
dl.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
dl.addEventListener('close',()=>{if(!dl.open){hold=null;dl.innerHTML=''}});
dl.addEventListener('click',e=>{const k=e.target.closest('[data-u]')?.dataset.u;if(!k||busy)return;if($('#u-m'))typed=$('#u-m').value.trim();
  if(k==='zavri')dl.close();else if(k==='spoj')act(()=>joinUp('Zápisy jsou spojené a uložené'));else if(k==='nahrad')act(()=>load(hold.r.localId,hold.r.idToken));else form(k)});

/* ---------- v Nastavení ---------- */
const when=t=>{const d=new Date(t),n=new Date(),hm=`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;return d.toDateString()===n.toDateString()?'dnes v '+hm:`${d.getDate()}. ${d.getMonth()+1}. v ${hm}`};
function state(){const t=store.get('ucet-ok',0),w=store.get('ucet-ceka',0);if(me().x)return['er',MSG.znovu+(me().xk?` Stalo se to ${when(me().xk)}${WHY[me().x]||''}.`:'')+' Zápisy v telefonu zůstaly.'];if(running)return['','Ukládám…'];
  if(err&&err!=='sit')return['er',MSG[err]||MSG.jina];if(w)return['',err==='sit'||!navigator.onLine?'Čeká na internet, pak se uloží samo.':'Za chvilku se uloží.'];return['ok',t?`Všechno uloženo ${when(t)}.`:'']}
function card(){
  const u=me();if(!u)return`<section class="fbox ucet"><h2>Účet</h2><p>Založ si účet a zápisy se budou samy ukládat i mimo telefon. V novém telefonu se jen přihlásíš.</p><button class="go tsave" data-uc="novy">Založit účet</button><button class="tsave" data-uc="mam">Mám účet, přihlásit</button></section>`;
  const[c,t]=state();return`<section class="fbox ucet"><h2>Účet</h2><p class="uml"><b>${esc(u.mail)}</b><span id="ust" class="${c}" role="status">${t}</span></p>${u.x?'<button class="go tsave" data-uc="mam">Přihlásit znovu</button>':'<button class="tsave" data-uc="ted">Uložit teď</button>'}
  <details><summary>Odhlásit nebo smazat účet</summary><button class="tsave" data-uc="heslo">Změnit heslo</button><button class="tsave" data-uc="odhlas">Odhlásit se</button><button class="tsave danger" data-uc="smaz">Smazat účet</button></details></section>`;
}
function draw(){const e=$('#ust');if(e&&me()&&!me().x){const[c,t]=state();e.className=c;e.textContent=t}else h.redraw()}
const start=k=>{if(k==='ted'){sync();return}typed='';form(k)};
const hello=()=>{if(store.get('zprava',null)==='ucet'){store.set('zprava',null);toast('Přihlášeno, zápisy z účtu jsou v telefonu')}};
return{sb:{on:sbOn,zapni:sbZapni,na:d=>store.get('sb-na',[]).includes(d),moc:s=>s>SBMAX,er:()=>sbErr&&(sbErr==='sit'?'Čeká na internet, pak se to uloží samo.':MSG[sbErr]||MSG.jina)},on:SLUZBA.on,me,card,start,later,sync,hello,merge};
};
