/* Čtení snědeného jídla ze screenshotu Kalorických tabulek přímo v telefonu. Obrázek se nikam neposílá.
   1. Přečte se celý screenshot a najdou se popisky (Snědeno, Bílkoviny, ...).
   2. Číslo u každého popisku se přečte ještě zvlášť ve dvou velikostech. Cíl („z 150 g“) se nebere.
   3. Za jisté se bere jen číslo, na kterém se čtení shodnou, a jen když kalorie sedí s makry. */
const JIDLO=(()=>{
// popisek: [pole, šířka popisku a posun čísla od jeho středu dolů (při šířce screenshotu 1280)]
const L={snedeno:['kcal',185,-74],bilkoviny:['b',214,88],sacharidy:['s',242,88],tuky:['t',113,88],vlaknina:['vl',207,88],cukry:['cu',142,88],sul:['sul',74,88]};
const MAX={kcal:15000,b:900,s:1900,t:900,vl:300,cu:1500,sul:100};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z]/g,''),mid=a=>[...a].sort((x,y)=>x-y)[a.length>>1],ID=[1,0,0,0,1,0,0,0];
const pad=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,back=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-n);
// Jednotka za číslem musí být vidět, jinak by se „g“ přečtené jako 9 stalo další číslicí
function value(t,k){
  t=t.replace(/\s+/g,'');const m=(k==='kcal'?/(?:^|\D)(\d{1,5})k?cal/:/(?:^|[^\d,.])(\d{1,4}(?:[.,]\d{1,2})?)g/).exec(t);if(!m)return null;
  const v=m[1].replace(',','.');return+v<=MAX[k]?v:null;
}
// Kdy screenshot vznikl: z obrázku, z názvu souboru, nebo podle souboru (to už jistě není, při sdílení se čas mění)
async function taken(file){
  const t=new TextDecoder('latin1').decode(await file.slice(0,65536).arrayBuffer()),m=/(20\d\d):(\d\d):(\d\d) \d\d:\d\d:\d\d/.exec(t)||/(20\d\d)[-_.]?([01]\d)[-_.]?([0-3]\d)/.exec(file.name||''),now=new Date();
  if(m){const d=new Date(+m[1],m[2]-1,+m[3]);if(d<=now&&d.getMonth()===m[2]-1)return{d,sure:true}}
  const d=new Date(file.lastModified||now);return{d:d<=now?d:now,sure:false};
}
// Datum je nahoře bez roku („14.3.“), nebo slovem. Rok se vezme tak, aby den nebyl v budoucnosti.
function date(l,at){
  for(const t of l){
    const m=/^\D*(\d{1,2})\.(\d{1,2})\.?(20\d\d)?\D*$/.exec(t.replace(/\s/g,''))||/^(\d\d)([01]\d)\.$/.exec(t.trim());
    if(m){const now=new Date();let y=m[3]?+m[3]:now.getFullYear(),d=new Date(y,m[2]-1,+m[1]);if(!m[3]&&d>now)d=new Date(--y,m[2]-1,+m[1]);
      if(d<=now&&d.getMonth()===m[2]-1&&d.getDate()===+m[1])return{date:key(d),dateSure:(now-d)/864e5<60};continue}
    const n={dnes:0,dneska:0,vcera:1,predevcirem:2}[plain(t)];if(n!==undefined)return{date:key(back(at.d,n)),dateSure:at.sure};
  }
  return{date:null,dateSure:false};
}
// Ořízne výřez přesně na řádek s číslem, aby do čtení nezasahoval popisek ani kroužek pod ním
function tight(im,[x0,y0,x1,y1]){
  x0=Math.round(x0);y0=Math.max(0,Math.round(y0));x1=Math.min(im.w,Math.round(x1));y1=Math.min(im.h,Math.round(y1));
  const h=new Uint32Array(256);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)h[im.g[y*im.w+x]]++;const bg=h.indexOf(Math.max(...h)),ink=(x,y)=>Math.abs(im.g[y*im.w+x]-bg)>45;
  const row=y=>{for(let x=x0;x<x1;x++)if(ink(x,y))return true;return false};
  let m=(y0+y1)>>1,s=0;while(m>=y0&&m<y1&&!row(m))m+=(s=s>0?-s-1:-s+1);if(m<y0||m>=y1)return null;
  let a=m,b=m;while(a>y0&&row(a-1))a--;while(b<y1-1&&row(b+1))b++;
  let l=x1,r=x0;for(let y=a;y<=b;y++)for(let x=x0;x<x1;x++)if(ink(x,y)){if(x<l)l=x;if(x>r)r=x}
  const p=Math.max(4,(b-a)*.15);return[Math.max(0,l-p),a-p,Math.min(im.w,r+p),b+p];
}
async function scan(file,say=()=>{}){
  say('Připravuju čtečku',0);await INBODY.load(say);
  const im=await INBODY.picture(file),at=await taken(file);
  // Tmavý vzhled se převrátí na tmavé písmo na světlém
  let sum=0;for(let i=0;i<im.g.length;i+=97)sum+=im.g[i];const dark=sum/(im.g.length/97)<128;
  if(dark)for(let i=0;i<im.g.length;i++)im.g[i]=255-im.g[i];
  const page=await INBODY.recognize(INBODY.paint(im.g,im.w,im.h),'11','',{blocks:true,text:false},p=>say('Hledám čísla',.2+p*.45)),W=[];
  for(const b of page.blocks||[])for(const a of b.paragraphs)for(const l of a.lines)for(const w of l.words)W.push({t:w.text,x0:w.bbox.x0,x1:w.bbox.x1,x:(w.bbox.x0+w.bbox.x1)/2,y:(w.bbox.y0+w.bbox.y1)/2});
  const found={};for(const w of W){const q=L[plain(w.t)];if(q)(found[q[0]]??=[]).push({...w,q,u:(w.x1-w.x0)/q[1]})}
  const all=Object.values(found).flat();
  if(!found.kcal&&Object.keys(found).length<3)throw'Tohle nevypadá jako přehled dne z Kalorických tabulek. Na screenshotu musí být vidět Snědeno a Nutrienty.';
  const u=mid(all.map(x=>x.u)),R={},keys=Object.keys(found);let i=0;
  const words=(x,y,dx,dy)=>W.filter(w=>Math.abs(w.x-x)<dx&&Math.abs(w.y-y)<dy).sort((a,b)=>a.x0-b.x0).map(w=>w.t).join(' ');
  const crop=(b,k,chars,psm)=>INBODY.recognize(INBODY.cut(im,ID,b,Math.max(.5,Math.min(3.2,k))).c(),psm,chars).then(r=>r.text);
  for(const k of keys){
    // Popisek jinde na stránce (třeba v názvu jídla) nemá pod sebou číslo s jednotkou
    let best=[];
    for(const p of found[k].filter(x=>Math.abs(x.u/u-1)<.35).slice(0,3)){
      const x=p.x,y=p.y+p.q[2]*u,dx=(k==='kcal'?150:140)*u,r=[value(words(x,y,dx,30*u),k)],box=[Math.max(0,x-dx),y-40*u,Math.min(im.w,x+dx),y+40*u];
      const b=tight(im,box);if(b)for(const[z,m]of k==='kcal'?[[1,'13'],[1.4,'13'],[2,'13']]:[[1.4,'7'],[2,'7'],[1,'13'],[2,'13']])r.push(value(await crop(b,z/u,k==='kcal'?'0123456789 kcal':'0123456789, g',m),k));
      const l=r.filter(v=>v!==null);if(l.length>best.length)best=l}
    R[k]=best;say('Čtu jednotlivá čísla',.65+.35*++i/(keys.length+1));
  }
  const s=found.kcal?.[0],top=W.filter(w=>s?w.y<s.y-150*u:w.y<im.h*.2),D=top.filter(w=>/^\d{1,2}\.\d{1,2}\.?(20\d\d)?$/.test(w.t)||/^(dnes|dneska|vcera|predevcirem)$/.test(plain(w.t))).sort((a,b)=>b.x-a.x),dl=D.map(w=>w.t);
  let dt=date(dl,at);
  // Datum s číslicemi se ověří druhým čtením. Když ho první čtení nenašlo, hledá se na svém místě vpravo nahoře.
  const w=D[0],spot=w?[w.x0-6*u,w.y-32*u,w.x1+6*u,w.y+32*u]:s&&[im.w-245*u,s.y-464*u,im.w-85*u,s.y-398*u];
  if(spot&&(!w||/\d/.test(w.t))){const b=spot[1]>=0&&tight(im,spot),l=[dt];if(b)for(const z of[1,1.4,2])l.push(date([await crop(b,z/u,'','13')],at));
    const g=l.filter(x=>x.date),t=INBODY.top(g.map(x=>x.date));dt={date:t.v,dateSure:t.n>=3&&g.find(x=>x.date===t.v).dateSure}}
  say('Čtu jednotlivá čísla',1);return{...judge(R),...dt};
}
function judge(R){
  const v={},sure={};
  for(const k in MAX){
    // Čárka se občas ztratí: 72,5 a 725 je totéž čtení. Pod 100 g ukazují tabulky vždy jedno desetinné místo.
    const r=R[k]||[],t=INBODY.top(r.map(x=>r.find(y=>y.includes('.')&&y.replace('.','')===x)||x));
    v[k]=t.v===null?null:+t.v;sure[k]=(t.n>=2&&t.n===t.all||t.n>=3)&&(k==='kcal'||t.v.includes('.')||v[k]>=100||!v[k])}
  if([v.kcal,v.b,v.s,v.t].every(x=>x!=null)){
    // Kalorie z databáze jídel se od součtu maker o pár procent liší vždycky
    const sum=4*v.b+4*v.s+9*v.t,ok=Math.abs(sum-v.kcal)<=Math.max(60,v.kcal*.08);
    if(!ok)sure.kcal=sure.b=sure.s=sure.t=false;return{v,sure,sum:ok?null:Math.round(sum)}}
  return{v,sure,sum:null};
}
return{scan,KEYS:Object.keys(MAX)};
})();
