/* Podněty pro tvůrce: nápad nebo chyba, kterou uživatel napíše v Nastavení. Odejde jen text, podpis, když ho vyplní, a verze aplikace.
   Ve službě jsou v podnety/{uid}_{0 až 9} {k druh, t text, n podpis, v verze, c čas}. Číst a mazat je smí jen tvůrce, hlídá to firestore.rules.
   Kdo nemá zapnuté kamarády, pošle podnět přes jednorázové přihlášení, které se hned smaže.
   Adresa #tvurce ukáže tvůrci, jak vložit pravidla do služby. Bez přístupu ke službě je k ničemu. */
const PODNETY=h=>{
const{$,esc,store,toast}=h,{DB,DOCS,Chyba,call,auth,encF}=SLUZBA,MAX=1000,KONZOLE='https://console.firebase.google.com/project/zapisnik-kamaradi/firestore/rules';
const g=()=>$('#podlg'),tvurce=()=>{const m=h.kam().me();return!!m&&(store.get('tvurce','')===m||h.raw('novi').tv===m)}; // tv v telo/novi se po smazání dat prohlížeče vrátí s účtem
const HL={sit:'Nejsi na internetu. Zkus to, až budeš, text tu zůstane.',plno:'Služba má dnes plno, zkus to zítra. Text tu zůstane.',nesmi:'Teď to nejde odeslat. Buď služba podněty ještě neumí, nebo tvůrce ještě nepřečetl deset tvých předchozích.'},hlas=e=>HL[e.k]||'Něco se nepovedlo. Zkus to znovu.';
const verze=async()=>{try{return((await caches.keys()).find(k=>/^zapisnik-[0-9a-f]{10}$/.test(k))||'').slice(9)}catch{return''}};
const uprav=(t,n)=>t.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,n);
async function posli(k,t,n,v){
  const x={k,t,n,v:v??await verze()},ja=h.kam().me(),r=ja?null:await auth('signUp',{email:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>(b%36).toString(36)).join('')+'@podnet.invalid',password:Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16)).join(''),returnSecureToken:true}),uid=ja||r.localId,tok=ja?await h.kam().api.token():r.idToken;
  try{const od=store.get('podnet-n',0);
    // Obsazené místo služba odmítne stejně jako chybějící právo, proto se zkusí i další
    for(let i=0;;i++)try{const m=ja?(od+i)%10:0;await call(DB+DOCS+':commit',{writes:[{update:{name:`${DOCS}/podnety/${uid}_${m}`,fields:encF(x)},updateTransforms:[{fieldPath:'c',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]},tok);if(ja)store.set('podnet-n',(m+1)%10);return}
      catch(e){if(!ja||i>8||e.k!=='nesmi'&&e.k!=='zmena')throw e}
  }finally{if(r)await auth('delete',{idToken:r.idToken}).catch(()=>{})}}
function form(){
  const d=store.get('podnet',{}),n=d.n??(h.kam().priv()?.n||'');let busy=false;
  g().innerHTML=`<form novalidate><h2 id="po-t" style="margin-top:0">Napsat tvůrci</h2><p class="dim note">Co by šlo zlepšit, co ti chybí nebo co nefunguje?</p><div class="seg" role="group" aria-label="Druh"><button type="button" data-pk="n" aria-pressed="${d.k!=='c'}">💡 Nápad</button><button type="button" data-pk="c" aria-pressed="${d.k==='c'}">🐞 Chyba</button></div>
  <label class="f">Zpráva<textarea id="po-x" rows="5" maxlength="${MAX}">${esc(d.t||'')}</textarea></label><label class="f">Podpis (nepovinné)<input id="po-n" maxlength="20" autocomplete="off" value="${esc(n)}"></label>
  <p class="dim note">Odešle se jen tahle zpráva, podpis a verze aplikace. Přečte si ji jen tvůrce aplikace. Tvoje zápisy se neposílají.</p><p class="er" id="po-e" role="alert"></p><div class="row"><button class="go x">Odeslat</button><button type="button" data-pk="ven">Zavřít</button></div></form>`;
  const cti=()=>({k:g().querySelector('[data-pk=c]').getAttribute('aria-pressed')==='true'?'c':'n',t:$('#po-x').value,n:$('#po-n').value}),uloz=()=>store.set('podnet',cti());
  g().oninput=uloz;g().onclick=e=>{const k=e.target.closest('[data-pk]')?.dataset.pk;if(!k)return;if(k==='ven')return g().close();for(const b of g().querySelectorAll('.seg button'))b.setAttribute('aria-pressed',b.dataset.pk===k);uloz()};
  g().onsubmit=async e=>{e.preventDefault();if(busy)return;const x=cti(),t=uprav(x.t,MAX),b=g().querySelector('.go');if(t.length<3)return $('#po-e').textContent='Napiš aspoň pár slov.';
    busy=true;b.disabled=true;$('#po-e').textContent='';try{await posli(x.k,t,uprav(x.n,20).replace(/\s+/g,' '));store.set('podnet',{n:x.n});g().close();toast('Díky, zpráva je odeslaná')}catch(q){busy=false;b.disabled=false;if($('#po-e'))$('#po-e').textContent=hlas(q)}};
  g().showModal()}

/* ---------- jen pro tvůrce ---------- */
// Jméno od nového člověka (novi.js) chodí stejnou cestou: pevný text a prázdná verze. Mezi podněty se neukazuje.
const PRVNI='Nový člověk se představil',prvni=x=>x.t===PRVNI&&!x.v;
const nacti=async()=>(await h.kam().api.dotaz('',{from:[{collectionId:'podnety'}],orderBy:[{field:{fieldPath:'c'},direction:'DESCENDING'}],limit:200})).map(d=>{const s=k=>d.fields?.[k]?.stringValue||'';return{id:d.name.split('/').pop(),k:s('k'),t:s('t'),n:s('n'),v:s('v'),c:d.fields?.c?.timestampValue||''}});
async function nove(){if(!tvurce())return[];let l;try{l=await nacti()}catch(e){if(e.k==='sit')throw e;return[]}
  const v=store.get('podnet-vid',''),z=l.filter(x=>x.c>v&&!prvni(x));if(z.length)store.set('podnet-vid',z[0].c);return z.slice(0,5).map(x=>({i:'lide',n:`${x.k==='c'?'🐞 Chyba':'💡 Nápad'}${x.n?' od: '+x.n:''}`,s:x.t.slice(0,120),g:'podnety'}))}
async function seznam(){
  let l=[],er='',ptam='',ceka=true;const kresli=()=>{g().innerHTML=`<h2 id="po-t" style="margin-top:0">Podněty od uživatelů</h2>${er?`<p class="er" role="alert">${esc(er)}</p>`:''}${ceka?'<p class="dim">Načítám…</p>':l.length?`<ul class="kol">${l.map(x=>`<li><small class="dim">${x.k==='c'?'🐞 Chyba':'💡 Nápad'}${x.n?', '+esc(x.n):''}${x.c?', '+new Date(x.c).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):''}</small><p class="pot">${esc(x.t)}</p>${x.v?`<small class="dim">verze ${esc(x.v)}</small>`:''}<span class="koa">${ptam===x.id?`<button class="danger" data-pd="smaz" data-id="${esc(x.id)}">Smazat</button><button data-pd="nech">Nechat</button>`:`<button class="bare" data-pd="pta" data-id="${esc(x.id)}">Vyřízeno, smazat</button>`}</span></li>`).join('')}</ul>`:er?'':'<p class="dim">Zatím ti nikdo nic nenapsal.</p>'}<button class="tsave" data-pd="ven">Zavřít</button>`};
  g().oninput=g().onsubmit=null;g().onclick=async e=>{const s=e.target.closest('[data-pd]')?.dataset;if(!s)return;if(s.pd==='ven')return g().close();er='';if(s.pd==='pta')ptam=s.id;else if(s.pd==='nech')ptam='';else try{await h.kam().api.commit([h.kam().api.del('podnety/'+s.id)]);l=l.filter(x=>x.id!==s.id);ptam=''}catch(q){er=hlas(q)}if(g().open)kresli()};
  kresli();if(!g().open)g().showModal();try{l=(await nacti()).filter(x=>!prvni(x))}catch(e){er=e.k==='nesmi'?'Služba ti podněty neukáže. Zkontroluj, jestli jsou vložená nová pravidla.':hlas(e)}ceka=false;if(g().open)kresli()}
// Části pravidel s mým označením místo TVURCE. Kdo už má vloženou zeď a podněty (jen), dostane jen část pro nové lidi.
const pravidla=async jen=>{const r=await fetch('firestore.rules',{cache:'no-store'}),t=await r.text(),m=t.match(/\/\/ >>> [^\n]*\n[\s\S]*?\/\/ <<<[^\n]*/g);if(!r.ok||m?.length!==2||!m.every(x=>x.includes("'TVURCE'")))throw new Chyba('sit');return'    '+(jen?m[1]:m.join('\n    ')).replaceAll("'TVURCE'",`'${h.kam().me()}'`)+'\n'};
async function nastaveni(){
  const me=h.kam().me();let t='',er='';if(me)try{const jen=await nacti().then(()=>true,e=>{if(e.k==='nesmi')return false;throw e});t=await pravidla(jen)}catch(e){er='Pravidla se nepodařilo načíst. Zkontroluj internet a otevři to znovu.'}
  g().oninput=g().onsubmit=null;g().innerHTML=`<h2 id="po-t" style="margin-top:0">Nastavení pro tvůrce</h2>${!me?'<p>Nejdřív si zapni Kamarády, podle toho tě služba pozná.</p>':`<p class="er" role="alert">${er}</p><ol class="kroky"><li>Zkopíruj pravidla.<button class="go tsave" data-pt="kopie" ${t?'':'disabled'}>Zkopírovat pravidla</button></li><li>Otevři službu Firebase a obnov stránku.<a class="tsave btna" href="${KONZOLE}" target="_blank" rel="noopener">Otevřít Firebase</a></li><li>Najdi řádek, který začíná <b>function inn()</b>, klepni těsně před slovo <b>function</b> a vlož to tam. Nic nemaž.</li><li>Dej <b>Publish</b> (Publikovat), chvilku počkej a vrať se sem.<button class="tsave" data-pt="zkus">Ověřit</button></li></ol>`}<p id="po-e" role="status"></p><button class="tsave" data-pt="ven">Zavřít</button>`;
  g().onclick=async e=>{const k=e.target.closest('[data-pt]')?.dataset.pt,m=x=>{if($('#po-e'))$('#po-e').textContent=x};if(!k)return;if(k==='ven')return g().close();
    if(k==='kopie')try{await navigator.clipboard.writeText(t);m('✓ Pravidla jsou zkopírovaná.')}catch{m('Kopírovat nejde. Otevři to v Chromu.')}
    else{m('Zkouším…');try{await nacti();await h.novi().nacti();store.set('tvurce',me);h.put('telo-novi','tv',me);m('✓ Hotovo, všechno funguje. Podněty a nové lidi najdeš v Nastavení, Ostatní.');h.redraw()}catch(q){m(q.k==='nesmi'?'Ještě to nejde. Zkontroluj, že jsi dal Publish, a za minutu to zkus znovu.':hlas(q))}}};
  if(!g().open)g().showModal()}
return{form,seznam,nastaveni,nove,tvurce,
  predstav:n=>posli('n',PRVNI,uprav(n,20).replace(/\s+/g,' '),''),jmena:async()=>(await nacti()).filter(prvni)};
};
