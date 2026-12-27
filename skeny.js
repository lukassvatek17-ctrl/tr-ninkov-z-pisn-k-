/* Nahrané listy InBody (obrázek nebo PDF), jeden soubor ke každému skenu podle jeho data.
   Mají vlastní databázi v telefonu, takže nejsou v záloze ani u kamarádů. Na účet jdou, jen když si to člověk zapne (ucet.js, telo/soubory).
   PDF se kreslí čtečkou pdf.js, stáhne se až při prvním použití. */
const SKENY=(()=>{
const DIR='cteni/pdf1/',MAX=25e6,PDFMB=2;
// Smazané soubory (datum skenu → kdy), ať účet pozná smazání od ztráty. zmena() se zavolá po každé změně v telefonu.
const SM='zapisnik-sb-sm',smazane=()=>{try{return JSON.parse(localStorage.getItem(SM))||{}}catch{return{}}},zapomen=(d,k)=>{const o=smazane();if(k)o[d]=k;else delete o[d];try{localStorage.setItem(SM,JSON.stringify(o))}catch{}};
let zmena=()=>{};
let dbp=null;const meta=new Map();
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const open=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('zapisnik-soubory',1);r.onupgradeneeded=()=>{r.result.createObjectStore('soubor');r.result.createObjectStore('meta')};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>d.close();d.onclose=()=>dbp=null;ok(d)};r.onerror=()=>no(r.error)}).catch(e=>{dbp=null;throw e});
async function tx(mode,fn){const t=(await open()).transaction(['soubor','meta'],mode),done=new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error||new Error('abort'))});done.catch(()=>{});
  let v;try{v=await fn(t.objectStore('soubor'),t.objectStore('meta'))}catch(e){try{t.abort()}catch{}throw e}await done;return v}
const pdf=f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name||'');
// Seznam se načte jednou po otevření, pak se drží v paměti
const nacti=async()=>{const[k,v]=await tx('readonly',(s,m)=>Promise.all([wait(m.getAllKeys()),wait(m.getAll())]));meta.clear();k.forEach((d,i)=>meta.set(d,v[i]));return meta.size};
// k = kdy byl přidaný; kopie z účtu si nese původní čas a změnu nehlásí
const dej=async(d,f,k)=>{if(!pdf(f)&&!String(f.type).startsWith('image/'))throw'Přidat jde obrázek nebo PDF.';if(f.size>MAX)throw'Soubor je moc velký, vejde se nejvýš 25 MB.';
  const m={n:(f.name||'sken').slice(0,120),t:pdf(f)?'application/pdf':f.type,s:f.size,k:k??Date.now()},b=new Blob([await f.arrayBuffer()],{type:m.t});
  await tx('readwrite',(s,q)=>Promise.all([wait(s.put(b,d)),wait(q.put(m,d))]));meta.set(d,m);zapomen(d);if(k===undefined)zmena()};
const vem=async d=>{const b=await tx('readonly',s=>wait(s.get(d))),m=meta.get(d);return b&&m?new File([b],m.n,{type:m.t}):null};
const smaz=async(d,ucet)=>{await tx('readwrite',(s,m)=>Promise.all([wait(s.delete(d)),wait(m.delete(d))]));meta.delete(d);if(!ucet){zapomen(d,Date.now());zmena()}};
// Změna data skenu: soubor jde s ním
const presun=async(a,b)=>{if(a===b||!meta.has(a))return;const m={...meta.get(a),k:Date.now()};await tx('readwrite',async(s,q)=>{const f=await wait(s.get(a));await Promise.all([wait(s.put(f,b)),wait(q.put(m,b)),wait(s.delete(a)),wait(q.delete(a))])});meta.delete(a);meta.set(b,m);zapomen(b);zapomen(a,m.k);zmena()};
/* ---------- PDF ---------- */
let P=null;
// Nakreslí stránky PDF. sirka: kolik bodů na šířku, max: kolik stránek nejvýš.
async function stranky(f,sirka,max=5){
  try{if(!P){P=await import(new URL(DIR+'pdf.min.mjs',location.href).href);P.GlobalWorkerOptions.workerSrc=new URL(DIR+'pdf.worker.min.mjs',location.href).href}}catch{throw'Čtečku PDF se nepodařilo stáhnout. Poprvé je k tomu potřeba internet.'}
  const u=P.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,useSystemFonts:true});let d;
  try{d=await u.promise}catch(e){throw e?.name==='PasswordException'?'PDF je zamčené heslem. Ulož si ho bez hesla, nebo pošli obrázek.':'Tohle PDF nejde otevřít.'}
  try{const o=[];for(let i=1;i<=Math.min(max,d.numPages);i++){const s=await d.getPage(i),z=s.getViewport({scale:1}),v=s.getViewport({scale:Math.min(6,sirka/z.width)}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);await s.render({canvasContext:c.getContext('2d'),viewport:v,background:'#fff'}).promise;o.push(c)}return o}finally{u.destroy()}}
return{nacti,dej,vem,smaz,presun,stranky,pdf,PDFMB,meta:d=>meta.get(d)||null,vsechny:()=>[...meta],smazane,priZmene:f=>zmena=f};
})();
