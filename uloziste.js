/* Úložiště v telefonu (IndexedDB). Samo nic nikam neposílá, na účet zápisy kopíruje ucet.js.
   Má stejné rozhraní jako databáze, se kterou zápisník vznikl: doc().update/set, collection().doc/onSnapshot. */
const ULOZISTE=(()=>{
const COLS=['cviky','telo'],subs={cviky:new Set(),telo:new Set()};
let dbp=null;
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function open(){
  return dbp??=new Promise((ok,no)=>{const r=indexedDB.open('zapisnik',1);
    r.onupgradeneeded=()=>{for(const c of[...COLS,'pojistka'])r.result.createObjectStore(c)};
    r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>d.close();d.onclose=()=>dbp=null;ok(d)};r.onerror=()=>no(r.error)}).catch(e=>{dbp=null;throw e});
}
// Celá změna proběhne v jedné transakci: buď se uloží všechno, nebo nic.
async function tx(stores,mode,fn){
  const t=(await open()).transaction(stores,mode,mode==='readwrite'?{durability:'strict'}:undefined);
  const done=new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error||new Error('abort'))});
  done.catch(()=>{});
  let v;try{v=await fn(t)}catch(e){try{t.abort()}catch{}throw e}
  await done;return v;
}
async function readCol(t,c){const s=t.objectStore(c),[k,v]=await Promise.all([wait(s.getAllKeys()),wait(s.getAll())]);return k.map((id,i)=>[id,v[i]])}
const snap=l=>({metadata:{fromCache:false},empty:!l.length,docs:l.map(([id,v])=>({id,data:()=>v}))});
const chan='BroadcastChannel'in self?new BroadcastChannel('zapisnik'):null;
const emit=async c=>{if(!subs[c].size)return;const l=await tx([c],'readonly',t=>readCol(t,c));for(const f of subs[c])f(snap(l))};
const changed=c=>{chan?.postMessage(c);emit(c).catch(()=>{})};
if(chan)chan.onmessage=e=>{if(COLS.includes(e.data))emit(e.data).catch(()=>{})};
// Zápisy v logu se přidávají ke stávajícím, ostatní pole se přepíšou.
const join=(old,v)=>({...(old||{}),...v,...(v.log?{log:{...(old?.log||{}),...v.log}}:{})});
const write=async(c,id,fn)=>{await tx([c],'readwrite',async t=>{const s=t.objectStore(c);await wait(s.put(fn(await wait(s.get(id))),id))});changed(c)};
const ref=(c,id)=>({id,update:v=>write(c,id,o=>join(o,v)),set:v=>write(c,id,()=>v)});
const db={doc:p=>ref(...p.split('/')),collection:c=>({
  doc:(id='n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))=>ref(c,id),
  onSnapshot(f,err){subs[c].add(f);tx([c],'readonly',t=>readCol(t,c)).then(l=>f(snap(l)),err)}})};

const all=t=>Promise.all(COLS.map(c=>readCol(t,c))).then(a=>Object.fromEntries(COLS.map((c,i)=>[c,Object.fromEntries(a[i])])));
const dump=()=>tx(COLS,'readonly',all);
const fill=(t,data)=>Promise.all(COLS.flatMap(c=>{const s=t.objectStore(c);return[wait(s.clear()),...Object.entries(data[c]).map(([id,v])=>wait(s.put(v,id)))]}));
// Co už v telefonu je, má přednost; ze zálohy se jen doplní, co chybí. Cvik smazaný v telefonu zůstane smazaný.
function merge(now,add){const out={};for(const c of COLS){out[c]={...now[c]};for(const[id,v]of Object.entries(add[c])){const o=now[c][id];out[c][id]=o?o.smazano||v.smazano?o:{...v,...o,log:{...(v.log||{}),...(o.log||{})}}:v}}return out}
// Před obnovou se odloží současný stav, aby šla vrátit zpět.
const restore=(data,replace,only)=>tx([...COLS,'pojistka'],'readwrite',async t=>{const now=await all(t);await wait(t.objectStore('pojistka').put(now,'pred-obnovou'));
  // Přihlášení ke kamarádům, které záloha nezná, zůstane
  if(replace&&!only&&!data.telo.kamaradi&&now.telo.kamaradi)data={...data,telo:{...data.telo,kamaradi:now.telo.kamaradi}};
  await fill(t,replace?data:merge(now,data))});
const undo=()=>tx([...COLS,'pojistka'],'readwrite',async t=>{const s=t.objectStore('pojistka'),old=await wait(s.get('pred-obnovou'));if(old){await fill(t,old);await wait(s.delete('pred-obnovou'))}});
// Víc cviků najednou: přidají se všechny, nebo žádný
const many=async(c,l)=>{await tx([c],'readwrite',t=>{const s=t.objectStore(c);return Promise.all(l.map(([id,v])=>wait(v?s.put(v,id):s.delete(id))))});changed(c)};
// Změny z účtu: fn dostane stav v telefonu a vrátí nový (null = smazat, stejný = beze změny)
const apply=async l=>{const ch=new Set();await tx(COLS,'readwrite',async t=>{for(const[c,id,fn]of l){const s=t.objectStore(c),o=await wait(s.get(id))??null,n=fn(o);if(n===o)continue;ch.add(c);await wait(n===null?s.delete(id):s.put(n,id))}});for(const c of ch)changed(c);return ch.size>0};
return{db,dump,restore,undo,many,apply};
})();
