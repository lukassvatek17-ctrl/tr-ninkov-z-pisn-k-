/* Zeď kamarádů: nová PR a vyhrané výzvy za posledních 30 dní, pod nimi reakce a krátké komentáře. Výchozí je vypnuto.
   Příspěvky jdou přes sdilene/ (klíč m), jen když si zeď člověk zapne. Komentáře jsou ve službě u majitele příspěvku: zed/{majitel}/k/{id}
   {od autor, n přezdívka, p příspěvek, t text nebo reakce, c čas}, reakce má id r_{autor}_{příspěvek}, takže je od každého nejvýš jedna.
   Čtou je jen potvrzení kamarádi majitele. Smazat je může autor i majitel, hlídá to firestore.rules.
   Nastavení je v telo/zed: ano, b_{uid} = přezdívka zablokovaného. Stažené komentáře jsou jen v telefonu (localStorage zed). */
const ZED=h=>{
const{$,esc,f,today,asDate,key,shift,store,toast}=h,D=/^\d{4}-\d\d-\d\d$/,ID=/^[pv][\w-]{1,60}$/,EMO=['💪','🔥','👏'],DNI=30,MAX=200;
const raw=()=>h.raw('zed'),ano=()=>raw().ano===true,me=()=>h.kam().me(),api=()=>h.kam().api,od=()=>key(shift(asDate(today()),-DNI));
const blok=()=>Object.entries(raw()).filter(([k,v])=>k.startsWith('b_')&&typeof v==='string').map(([k,n])=>({u:k.slice(2),n}));
const cisty=(t,n)=>String(t??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
// Krátké stálé označení příspěvku, stejné při každém odeslání
const otisk=s=>{let a=2166136261,b=5381;for(const c of s){const x=c.codePointAt(0);a=Math.imul(a^x,16777619)>>>0;b=(Math.imul(b,33)^x)>>>0}return'p'+a.toString(36)+b.toString(36)};

/* ---------- příspěvky ---------- */
// Řádek: [id, 0 PR nebo 1 vyhraná výzva, cvik, partie, kresba, kg, den, o kolik víc]
const moje=()=>[...h.rekordy().nove(od()).map(x=>[otisk(x.n+'|'+x.w+'|'+x.d),0,x.n.slice(0,60),x.g,x.p||'',x.w,x.d,x.z||0]),
  ...Object.entries(h.raw('vyzvy')).filter(([k,v])=>v&&v.r==='w'&&v.rd>=od()&&ID.test('v'+k)).map(([k,v])=>['v'+k,1,String(v.nm||'').slice(0,60),v.g||'',v.p||'',0,v.rd,0])].sort((a,b)=>a[6]<b[6]?1:-1).slice(0,20);
const out=()=>ano()?moje():null;
const cti=l=>!Array.isArray(l)?null:l.slice(0,20).filter(x=>Array.isArray(x)&&ID.test(x[0])&&typeof x[2]==='string'&&D.test(x[6])&&x[6]>=od()&&x[6]<=today()&&(x[1]===1||x[5]>0&&x[5]<=1000)).map(x=>[x[0],x[1]===1?1:0,cisty(x[2],60),h.GROUPS.includes(x[3])?x[3]:'',/^[\w-]{1,30}$/.test(x[4])?x[4]:'',+x[5]||0,x[6],x[7]>0&&x[7]<1000?+x[7]:0]);
const vse=()=>{const a=ano()?moje().map(x=>({u:me(),me:1,n:h.kam().priv()?.n||'Já',x})):[];
  for(const k of h.kam().friends())for(const x of cti(k.zd)||[])a.push({u:k.uid,n:k.n,k,x});return a.sort((a,b)=>a.x[6]<b.x[6]?1:a.x[6]>b.x[6]?-1:0)};

/* ---------- komentáře ---------- */
const pamet=()=>{const o=store.get('zed',null);return o&&o.me===me()?o:{me:me(),o:{}}};
const cteni=d=>{const x=d.fields||{},s=k=>x[k]?.stringValue||'';return{id:d.name.split('/').pop(),od:s('od'),n:cisty(s('n'),20)||'?',p:s('p'),t:cisty(s('t'),MAX),c:x.c?.timestampValue||''}};
const dotaz=async(u,extra)=>(await api().dotaz('zed/'+u,{from:[{collectionId:'k'}],...extra})).map(cteni);
const zed_=u=>dotaz(u,{orderBy:[{field:{fieldPath:'c'},direction:'DESCENDING'}],limit:300});
let at=0,beh=null,plno=3;
function nacti(force){
  if(beh||!me()||!force&&Date.now()-at<6e4)return beh||Promise.resolve();at=Date.now();
  return beh=(async()=>{const o=pamet(),n={me:me(),o:{}},stare=JSON.stringify(o.o);
    await Promise.all([...new Set(vse().map(x=>x.u))].map(async u=>{try{n.o[u]=await zed_(u)}catch(e){if(e.k!=='nesmi')n.o[u]=o.o[u]||[]}}));
    if(me()!==n.me)return;store.set('zed',n);if(JSON.stringify(n.o)!==stare)h.redraw()})().finally(()=>{beh=null})}
// Nové komentáře pod mými příspěvky, pro upozornění. Volá se při každém načtení kamarádů.
async function nove(){
  if(!ano())return[];let l;try{l=await zed_(me())}catch(e){if(e.k==='sit')throw e;return[]}
  const o=pamet();o.o[me()]=l;store.set('zed',o);const m=l.filter(x=>x.od!==me()&&!zakaz(x.od)),v=store.get('zed-vid','');if(l[0])store.set('zed-vid',l[0].c>v?l[0].c:v);
  const P=new Map(moje().map(x=>[x[0],x[2]]));
  return v?m.filter(x=>x.c>v&&P.has(x.p)).slice(0,5).map(x=>({i:'lide',n:x.id.startsWith('r_')?`Reakce od: ${x.n} ${x.t}`:`Komentář od: ${x.n}`,s:x.id.startsWith('r_')?P.get(x.p):x.t,g:'kamaradi',c:'zed',p:x.p,...(x.id.startsWith('r_')?{}:{k:1})})):[]}
const zakaz=u=>typeof raw()['b_'+u]==='string',pod=(u,p)=>(pamet().o[u]||[]).filter(x=>x.p===p&&!zakaz(x.od));
const kom=(u,p)=>pod(u,p).filter(x=>!x.id.startsWith('r_')).reverse(),rea=(u,p)=>pod(u,p).filter(x=>x.id.startsWith('r_')&&EMO.includes(x.t));
const zmen=(u,fn)=>{const o=pamet();o.o[u]=fn(o.o[u]||[]);store.set('zed',o)};

/* ---------- zápis do služby ---------- */
const HL={sit:'Nejsi na internetu. Zkus to, až budeš.',plno:'Služba má dnes plno, zkus to zítra.',nesmi:'Komentáře tu teď nejdou. Kamarád je má vypnuté, nebo je služba ještě nepovoluje.'},hlas=e=>HL[e.k]||'Něco se nepovedlo. Zkus to znovu.';
let busy=false;
async function akce(fn,chyba=toast){if(busy)return false;busy=true;try{await fn();return true}catch(e){chyba(hlas(e));return false}finally{busy=false}}
const zapis=async(u,id,p,t)=>{const x={od:me(),n:h.kam().priv().n,p,t};await api().send();
  await api().commit([{...api().up(`zed/${u}/k/${id}`,x),updateTransforms:[{fieldPath:'c',setToServerValue:'REQUEST_TIME'}]}]);zmen(u,l=>[{id,...x,c:new Date().toISOString()},...l.filter(y=>y.id!==id)])};
const smaz=async(u,id)=>{await api().commit([api().del(`zed/${u}/k/${id}`)]);zmen(u,l=>l.filter(y=>y.id!==id))};
const nastav=async(a,b)=>api().commit([api().up('zed/'+me(),{ano:a,blok:b})]);
const reakce=(u,p,e)=>akce(async()=>{const id=`r_${me()}_${p}`,m=rea(u,p).find(x=>x.od===me());m?.t===e?await smaz(u,id):await zapis(u,id,p,e)}).then(()=>h.redraw());
const prepni=a=>akce(async()=>{await nastav(a,blok().map(x=>x.u));h.put('telo-zed','ano',a||null);if(a)store.set('zed-vid',new Date().toISOString())},m=>toast(a&&/nejdou/.test(m)?'Zeď služba zatím nepovoluje. Zkus to později.':m)).then(x=>{h.redraw();if(x)h.kam().posli(a?'Zeď je zapnutá':'Zeď je vypnutá')});
// Zablokovaný dál zůstane kamarádem, jen nemůže psát pod moje příspěvky a jeho komentáře nevidím
const blokuj=(u,n)=>akce(async()=>{await nastav(ano(),[...new Set([...blok().map(x=>x.u),u])].slice(0,100));h.put('telo-zed','b_'+u,n)}),pust=u=>akce(async()=>{await nastav(ano(),blok().map(x=>x.u).filter(x=>x!==u));h.put('telo-zed','b_'+u,null)});
/* Úklid před odebráním kamaráda (u) nebo celého profilu (bez u), potom už by na to nebylo právo */
async function uklid(l,u){
  const kde=(id,v)=>dotaz(id,{where:{fieldFilter:{field:{fieldPath:'od'},op:'EQUAL',value:{stringValue:v}}},limit:400}).catch(e=>{if(e.k==='nesmi')return[];throw e}),w=[];
  for(const x of l)for(const y of await kde(x,me()))w.push(`zed/${x}/k/${y.id}`);
  try{for(const y of u?await kde(me(),u):await dotaz(me(),{limit:1000}))w.push(`zed/${me()}/k/${y.id}`)}catch(e){if(e.k!=='nesmi')throw e}
  if(!u)w.push('zed/'+me());for(let i=0;i<w.length;i+=300)try{await api().commit(w.slice(i,i+300).map(api().del))}catch(e){if(e.k!=='nesmi')throw e}
  if(!u){h.put('telo-zed','ano',null);store.set('zed',null)}}

/* ---------- obrazovka ---------- */
const kdy=d=>d===today()?'dnes':d===key(shift(asDate(today()),-1))?'včera':asDate(d).toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric'});
const co=x=>x[1]?`Vyhraná výzva${x[2]?': '+esc(x[2]):''}`:`${esc(x[2])} <span class="num">${f(x[5])} kg</span>`;
const av=q=>q.me?h.av(q.n):h.face(q.k),mini=x=>h.mini({name:x[2],group:x[3],pic:x[4]});
const post=q=>{const x=q.x,R=rea(q.u,x[0]),K=kom(q.u,x[0]),a=`data-u="${esc(q.u)}" data-p="${x[0]}"`,l=K.at(-1);
  return`<article class="zp"${q.me?` data-pr="${x[0]}"`:''}><div class="zph">${av(q)}<span class="x"><b>${esc(q.n)}${q.me?' (ty)':''}</b><small>${kdy(x[6])}</small></span></div><div class="cvh">${mini(x)}<p class="x"><small>${x[1]?'🏆 Výzva':'🎉 Nové PR'}</small><b>${co(x)}</b>${x[7]?`<small class="lep">+${f(x[7])} kg</small>`:''}</p></div>
  <div class="zre">${EMO.map(e=>{const n=R.filter(y=>y.t===e),j=n.some(y=>y.od===me());return`<button data-zd="r" data-e="${e}" ${a} aria-pressed="${j}" aria-label="Reakce ${e}, ${n.length}" title="${esc(n.map(y=>y.n).join(', '))}">${e}${n.length?` <b class="num">${n.length}</b>`:''}</button>`}).join('')}<button data-zd="k" ${a} aria-label="Komentáře, ${K.length}">💬${K.length?` <b class="num">${K.length}</b>`:' Napsat'}</button></div>${l?`<button class="bare zpo" data-zd="k" ${a}><b>${esc(l.n)}</b> ${esc(l.t)}</button>`:''}</article>`};
const nabid=v=>`<p>${v?'Tvoje PR tu zatím nejsou.':'Ukaž kamarádům nová PR a vyhrané výzvy. Můžou ti dát reakci nebo napsat komentář.'}</p><button class="${v?'':'go '}tsave" data-zd="ano">Zapnout moji zeď</button><p class="dim note">Všichni tvoji kamarádi uvidí tvoje nová PR i s kily a vyhrané výzvy za posledních 30 dní. Komentáře pod nimi uvidí taky jen oni.</p>`;
function html(){
  if(!h.kam().friends().length)return'';nacti();const l=vse(),b=blok();
  return`${l.slice(0,plno).map(post).join('')}${l.length>plno?'<button class="tsave" data-zd="vic">Ukázat starší</button>':''}<section class="fbox zdn">${ano()?`${l.length?'':'<p>Zatím tu nic není. Objeví se tu nová PR a vyhrané výzvy.</p>'}<details><summary>Nastavení zdi</summary><p class="dim note">Kamarádi vidí tvoje nová PR a vyhrané výzvy. Když zeď vypneš, zmizí jim i s komentáři.</p>${b.length?`<ul class="rows">${b.map(x=>`<li class="row"><span class="x">${esc(x.n)}<small class="dim">zablokovaný, nemůže psát</small></span><button data-zd="pust" data-u="${esc(x.u)}">Odblokovat</button></li>`).join('')}</ul>`:''}<button class="tsave" data-zd="ne">Vypnout moji zeď</button></details>`:nabid(l.length)}</section>`}
let text='',potvrd='';
function okno(u,p){
  const g=$('#kodlg'),q=vse().find(x=>x.u===u&&x.x[0]===p);if(!q)return;text='';potvrd='';
  const kresli=(er='')=>{const l=kom(u,p);g.innerHTML=`<div class="cvh">${mini(q.x)}<h2 id="ko-t" class="x" style="margin:0" tabindex="-1">${esc(q.n)}: ${co(q.x)}</h2></div>
    <ul class="kol">${l.map(x=>`<li><p><b>${esc(x.n)}</b> ${esc(x.t)}</p><small class="dim">${x.c?new Date(x.c).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):''}</small>${x.od===me()||q.me?potvrd===x.id?`<span class="koa"><button class="danger" data-ko="smaz" data-id="${esc(x.id)}">Smazat</button><button data-ko="nech">Nechat</button></span>`:`<span class="koa"><button class="bare" data-ko="pta" data-id="${esc(x.id)}">Smazat</button>${q.me&&x.od!==me()?`<button class="bare" data-ko="blok" data-u="${esc(x.od)}" data-n="${esc(x.n)}">Zablokovat</button>`:''}</span>`:''}</li>`).join('')||'<li class="dim">Zatím žádný komentář.</li>'}</ul>
    <form class="kof"><label class="f">Komentář<textarea id="ko-x" rows="2" maxlength="${MAX}" placeholder="Napiš něco pěkného">${esc(text)}</textarea></label><p class="er" role="alert">${esc(er)}</p><p class="dim note">Uvidí ho všichni ${q.me?'tvoji kamarádi':'kamarádi, které má '+esc(q.n)}.</p><div class="row"><button class="go x">Poslat</button><button type="button" data-ko="ven">Zavřít</button></div></form>`};
  g.oninput=e=>{if(e.target.id==='ko-x')text=e.target.value};
  g.onsubmit=async e=>{e.preventDefault();const t=cisty(text,MAX);if(!t)return kresli('Napiš nejdřív komentář.');if(EMO.includes(t))return kresli('Na reakce jsou tlačítka pod příspěvkem.');let er='';const b=g.querySelector('.go');b.disabled=true;
    if(await akce(()=>zapis(u,'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,10),p,t),m=>er=m))text='';if(g.open)kresli(er)};
  g.onclick=async e=>{const s=e.target.closest('button')?.dataset;if(e.target===g||s?.ko==='ven')return g.close();if(!s?.ko)return;let er='';const say=m=>er=m;
    if(s.ko==='pta')potvrd=s.id;else if(s.ko==='nech')potvrd='';else if(s.ko==='smaz'){if(await akce(()=>smaz(u,s.id),say))potvrd=''}
    else if(s.ko==='blok'&&await akce(()=>Promise.resolve())&&await blokuj(s.u,s.n))toast(`${s.n} už pod tvoje příspěvky nenapíše`);if(g.open)kresli(er)};
  g.onclose=()=>{g.replaceChildren();h.redraw()};kresli();g.showModal();$('#ko-t').focus()}
function click(s){
  if(s.zd==='r')reakce(s.u,s.p,s.e);else if(s.zd==='k')okno(s.u,s.p);else if(s.zd==='vic'){plno+=10;h.redraw()}
  else if(s.zd==='ano')prepni(true);else if(s.zd==='ne')prepni(false);else if(s.zd==='pust')pust(s.u).then(()=>h.redraw())}
// Souhrn vedle nadpisu, když je zeď sbalená
const nadpis=()=>{const n=vse().length;return n?String(n):''};
// Upozornění na reakci nebo komentář: najde můj příspěvek a ukáže ho, i kdyby byl schovaný pod Ukázat starší. Bez p (starší upozornění) podle cviku nebo textu komentáře.
function priprav({p,k,s}){
  const l=vse(),m=l.filter(x=>x.me),q=p?m.find(x=>x.x[0]===p):k?m.find(x=>kom(x.u,x.x[0]).some(y=>y.t===s)):m.find(x=>x.x[2]===s&&rea(x.u,x.x[0]).length)||m.find(x=>x.x[2]===s);
  if(!q)return'';plno=Math.max(plno,l.indexOf(q)+1);return q.x[0]}
return{priprav,okno:p=>okno(me(),p),ano,out,cti,nadpis,html,click,nove,uklid,nacti};
};
