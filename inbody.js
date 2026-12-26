/* Čtení listu InBody 270 (česky) z obrázku přímo v telefonu. Obrázek se nikam neposílá.
   1. Přečte se celý list a podle známých popisků se zjistí, jak na obrázku leží.
   2. Každé číslo se přečte ještě zvlášť na svém místě, dvakrát v jiné velikosti.
   3. Za jisté se bere jen číslo, na kterém se čtení shodnou, nebo které sedí s ostatními podle výpočtu. */
const INBODY=(()=>{
const DIR='cteni/v1/',FILES=['tesseract.min.js','worker.min.js','tesseract-core-simd-lstm.wasm.js','ces.traineddata.gz'],MB=6;
// Popisky na listu a jejich středy v rozlišení 1640 × 2310
const ANCH='slozeni 265,312 1120,462 262,1912;tela 360,312 1178,462 1249,520 357,1912;analyza 140,316 140,688 140,1035 317,1325 808,1325;vysledek 1127,333 1215,443 1486,465;inbody 1238,333;celkova 469,364;telesna 548,364;celkove 123,365;mnozstvi 215,365 469,513 118,892;tele 355,365;voda 614,365;vody 290,367 319,367;budovani 170,414;svalu 248,414 188,849 193,2061;bilkovina 483,414;odrazi 1349,440;zhodnoceni 1438,440;celkovy 1127,443;ktery 1289,443;svalnata 1245,462;osoba 1318,462;muze 1376,463;kosti 231,464;posileni 162,466;mineraly 478,466;bodu 1197,484;telesneho 554,513 123,914 126,1196 128,2139;ulozeni 159,514;tuku 622,514 1167,815 190,914 1333,1003 1195,1146 194,1196 1002,1257 913,1322 195,2139;nadbytecne 260,516;energie 362,516;faze 1100,520;celeho 1178,520;uhel 1306,520;hmotnost 486,563 1170,747 135,774 118,828 139,1972 123,2040;soucet 118,564;uvedeneho 267,564;vyse 182,566;svaltuk 280,684;kontrola 1125,705 1107,781 1107,815 1107,849;hmotnosti 1251,705 1190,781 1287,1754;cilova 1097,747;svalova 1180,849 449,1257;kosternich 122,850 126,2062;pomer 1113,892;obvodu 1210,893;pasu 1300,893;hyzdi 1396,895;uroven 1116,1000 1147,1062;utrobniho 1233,1000;nizka 1346,1034;obezity 269,1035 1157,1223;vysoky 1513,1037;parametry 1136,1114;prohledavani 1290,1114;index 96,1134;hmota 1101,1146 499,1257;procento 124,1174 125,2120;bazalni 1099,1182;metabolicka 1176,1182;mira 1241,1182;kcal 1377,1184 1377,1298;stupen 1098,1223;hodnoceni 472,1295 966,1295;doporuceny 1115,1301;kaloricky 1194,1301;segmentalni 166,1325 870,1834;svaloviny 446,1325;segmentova 653,1325;kalorii 1189,1350;cviceni 1319,1350;vydej 1107,1353;golf 1092,1391;hazena 1352,1391;chuze 1101,1426;joga 1340,1430;badminton 1119,1463;stolni 1343,1463;tenis 1392,1464 1096,1499;jizda 1342,1500;kole 1413,1501;basketbal 1361,1537;leva 585,1569;horolezectvi 1126,1571;skakani 1353,1572;svihadlo 1468,1572;pres 1410,1575;aerobik 1106,1607;fotbal 1100,1644;plavani 1351,1644;japonsky 1114,1682;taekwondo 1367,1717;podle 1109,1754 1103,1782;vasi 1154,1754;aktualni 1210,1754;minutoveho 1210,1782;prubehu 1295,1784;impedance 1142,1832;odhadovany 981,1835;historie 139,1912;predchozi 135,2185'.split(';').map(x=>{const[k,...p]=x.split(' ');return[k,p.map(q=>q.split(',').map(Number))]});
// pole: [x0, y0, x1, y1, desetinná místa, nejmíň, nejvíc]
const Z={
  vaha_kg:[735,555,830,590,1,25,300],voda_l:[735,347,830,383,1,10,120],tuk_kg:[735,503,830,538,1,1,200],
  skore:[1200,366,1301,424,0,20,130],pas_boky:[1115,933,1195,968,2,.5,1.5],utrobni_tuk:[1192,1046,1252,1082,0,1,30],
  bez_tuku_kg:[1278,1129,1357,1163,1,15,200],bmr_kcal:[1278,1167,1357,1201,0,600,5000],
  ruka_l_kg:[132,1387,246,1418,2,.3,15],ruka_l_pct:[130,1428,242,1458,1,30,250],ruka_p_kg:[360,1387,474,1418,2,.3,15],ruka_p_pct:[358,1428,470,1458,1,30,250],
  trup_kg:[242,1507,348,1538,1,5,80],trup_pct:[240,1547,350,1577,1,30,250],
  noha_l_kg:[128,1628,244,1658,2,2,35],noha_l_pct:[128,1668,240,1698,1,30,250],noha_p_kg:[356,1628,472,1658,2,2,35],noha_p_pct:[356,1668,468,1698,1,30,250],
  bilkoviny_kg:[735,398,830,434,1,2,60],mineraly_kg:[735,450,830,486,2,.5,20],
  faze:[1295,548,1357,582,1,1,20],cil_kg:[1290,733,1354,765,1,25,250],zmena_vaha:[1311,767,1354,799,1,0,150],zmena_tuk:[1311,801,1354,833,1,0,150],zmena_svaly:[1311,835,1354,867,1,0,80],
  obezita_pct:[1290,1206,1357,1238,0,50,350],smi:[1300,1244,1357,1276,1,3,20],prijem_kcal:[1278,1283,1357,1315,0,800,9000],
  tuk_ruka_l_kg:[626,1387,740,1418,1,.1,25],tuk_ruka_l_pct:[624,1428,736,1458,1,5,900],tuk_ruka_p_kg:[854,1387,968,1418,1,.1,25],tuk_ruka_p_pct:[852,1428,964,1458,1,5,900],
  tuk_trup_kg:[736,1507,842,1538,1,.1,90],tuk_trup_pct:[734,1547,844,1577,1,5,900],
  tuk_noha_l_kg:[622,1628,738,1658,1,.1,40],tuk_noha_l_pct:[622,1668,734,1698,1,5,900],tuk_noha_p_kg:[850,1628,966,1658,1,.1,40],tuk_noha_p_pct:[850,1668,962,1698,1,5,900]};
// Čísla na konci pruhů: [y pruhu, y0, y1, ...]; vodorovně se posouvají podle délky pruhu
const BAR={vaha_kg:[787,774,812,1,25,300],svaly_kg:[853,841,877,1,5,120],tuk_kg:[919,907,943,1,1,200],tuk_pct:[1199,1186,1222,1,1,75],bmi:[1134,1121,1157,1,10,80]};
const DATE=[760,199,935,234],TIME=[922,199,1006,234];
// Hodnocení pod čísly u částí těla: Pod, Normální, Nad
const HODN={ruka_l:[122,1466,246,1500],ruka_p:[350,1466,474,1500],trup:[232,1587,356,1621],noha_l:[120,1706,246,1740],noha_p:[348,1706,474,1740],
  tuk_ruka_l:[616,1466,740,1500],tuk_ruka_p:[846,1466,970,1500],tuk_trup:[726,1587,850,1621],tuk_noha_l:[616,1706,740,1740],tuk_noha_p:[844,1706,970,1740]};
const slovo=t=>{t=plain(t);return/orm|rmal/.test(t)?'norm':/^p.{0,2}d$|^po/.test(t)?'pod':/^n.{0,2}d$|^na/.test(t)?'nad':null};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const wait=(p,m)=>p.catch(()=>{throw m});

/* ---------- stažení čtečky ---------- */
let worker=null;
async function load(say){
  if(worker)return worker;
  let got=0;const sizes=[63e3,111e3,39e5,2225e3],sum=sizes.reduce((a,b)=>a+b);
  for(let i=0;i<FILES.length;i++){
    const r=await wait(fetch(DIR+FILES[i]),'Čtečku se nepodařilo stáhnout. Poprvé je k tomu potřeba internet.');
    if(!r.ok)throw'Čtečku se nepodařilo stáhnout. Zkus to za chvíli znovu.';
    const rd=r.body.getReader();let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;say('Připravuju čtečku',Math.min(1,(got+Math.min(n,sizes[i]))/sum)*.2)}got+=sizes[i];
  }
  if(!self.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=DIR+FILES[0];s.onload=ok;s.onerror=()=>no('Čtečku se nepodařilo spustit.');document.head.append(s)});
  const base=new URL(DIR,location.href).href;
  const w=await Tesseract.createWorker('ces',1,{workerPath:base+FILES[1],corePath:base+FILES[2],langPath:base.slice(0,-1),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')prog(m.progress)}});
  return worker=w;
}
let prog=()=>{};
const stop=()=>{worker?.terminate();worker=null};

/* ---------- obraz ---------- */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Screenshoty z Xiaomi mívají useknutý konec souboru. createImageBitmap je odmítne, obyčejný obrázek je otevře.
async function loose(file){
  const u=URL.createObjectURL(file),i=new Image();i.src=u;
  try{await i.decode();const c=canvas(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);return{width:c.width,height:c.height,c,close(){}}}catch{throw'Tenhle soubor nejde otevřít jako obrázek.'}finally{URL.revokeObjectURL(u)}
}
async function picture(file){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{b=await loose(file)}
  if(Math.min(b.width,b.height)<500)throw'Obrázek je moc malý, čísla by nešla přečíst. Pošli ho v původní velikosti.';
  const L=Math.max(b.width,b.height),k=L>2900?2900/L:L<2000?Math.min(2.5,2310/L):1,c=canvas(Math.round(b.width*k),Math.round(b.height*k)),x=c.getContext('2d',{willReadFrequently:true});
  x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b.c||b,0,0,c.width,c.height);b.close();
  const d=x.getImageData(0,0,c.width,c.height).data,g=new Uint8Array(c.width*c.height);for(let i=0;i<g.length;i++)g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;
  return{w:c.width,h:c.height,g,c};
}
// Srovná nerovnoměrné světlo: jas se vydělí jasem okolního papíru
function flat(im){
  const S=32,W=Math.ceil(im.w/S),H=Math.ceil(im.h/S),m=new Float32Array(W*H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const h=new Uint16Array(256);let n=0;for(let y=j*S;y<Math.min(im.h,j*S+S);y+=2)for(let x=i*S;x<Math.min(im.w,i*S+S);x+=2){h[im.g[y*im.w+x]]++;n++}let v=255,a=0;while(v>0&&(a+=h[v])<n*.2)v--;m[j*W+i]=v}
  let s=m;for(let r=0;r<2;r++){const o=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let q=0,n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const X=i+a,Y=j+b;if(X>=0&&Y>=0&&X<W&&Y<H){q+=s[Y*W+X];n++}}o[j*W+i]=q/n}s=o}
  const g=new Uint8Array(im.g.length);
  for(let y=0;y<im.h;y++){const v=Math.max(0,Math.min(H-1.001,y/S-.5)),j=v|0,b=v-j,J=Math.min(H-1,j+1);for(let x=0;x<im.w;x++){const u=Math.max(0,Math.min(W-1.001,x/S-.5)),i=u|0,a=u-i,I=Math.min(W-1,i+1);
    const q=(s[j*W+i]*(1-a)+s[j*W+I]*a)*(1-b)+(s[J*W+i]*(1-a)+s[J*W+I]*a)*b;g[y*im.w+x]=Math.min(255,im.g[y*im.w+x]/Math.max(q,30)*245)}}
  return{...im,g,c:paint(g,im.w,im.h)};
}
function paint(g,w,h){const c=canvas(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<g.length;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=g[i];d.data[i*4+3]=255}x.putImageData(d,0,0);return c}

/* ---------- jak list na obrázku leží ---------- */
// Řešení soustavy nejmenších čtverců (Gauss)
function solve(A,b){const n=A[0].length,M=Array.from({length:n},()=>new Float64Array(n+1));
  A.forEach((r,k)=>{for(let i=0;i<n;i++){for(let j=0;j<n;j++)M[i][j]+=r[i]*r[j];M[i][n]+=r[i]*b[k]}});
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;if(Math.abs(M[p][i])<1e-12)return null;[M[i],M[p]]=[M[p],M[i]];
    for(let r=0;r<n;r++)if(r!==i){const f=M[r][i]/M[i][i];for(let c=i;c<=n;c++)M[r][c]-=f*M[i][c]}}
  return M.map((r,i)=>r[n]/r[i])}
const at=(H,x,y)=>{x/=1000;y/=1000;const w=H[6]*x+H[7]*y+1;return[(H[0]*x+H[1]*y+H[2])/w*1000,(H[3]*x+H[4]*y+H[5])/w*1000]};
function fit(ps,persp){const A=[],b=[];for(const[x0,y0,u0,v0]of ps){const x=x0/1000,y=y0/1000,u=u0/1000,v=v0/1000;A.push(persp?[x,y,1,0,0,0,-u*x,-u*y]:[x,y,1,0,0,0],persp?[0,0,0,x,y,1,-v*x,-v*y]:[0,0,0,x,y,1]);b.push(u,v)}
  const s=solve(A,b);return s&&(persp?s:[...s,0,0])}
function locate(words){
  const map=new Map(ANCH),ps=[];
  for(const w of words){const p=map.get(plain(w.t));if(p)for(const[x,y]of p)ps.push([x,y,w.x,w.y,p.length])}
  const uni=ps.filter(p=>p[4]===1);if(uni.length<6)return null;
  const inl=(H,tol)=>{const l=ps.filter(p=>{const[u,v]=at(H,p[0],p[1]);return Math.hypot(u-p[2],v-p[3])<tol});return l};
  let best=[],sc=0;
  for(let i=0;i<uni.length;i++)for(let j=i+1;j<uni.length;j++){
    const a=uni[i],b=uni[j],dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy;if(n<250000)continue;
    const du=b[2]-a[2],dv=b[3]-a[3],p=(dx*du+dy*dv)/n,q=(dx*dv-dy*du)/n,s=Math.hypot(p,q);if(s<.2||s>3||Math.abs(Math.atan2(q,p))>.5)continue;
    const H=[p,-q,(a[2]-p*a[0]+q*a[1])/1000,q,p,(a[3]-q*a[0]-p*a[1])/1000,0,0],l=inl(H,45*s);if(l.length>best.length){best=l;sc=s}}
  if(best.length<10)return null;
  let H=fit(best,false);if(!H)return null;
  for(const[t,persp]of[[28,false],[20,true],[12,true],[8,true],[8,true]]){const l=inl(H,t*sc);if(l.length<(persp?14:8))break;const n=fit(l,persp);if(!n)break;H=n;best=l}
  // Popisky musí pokrýt list shora dolů i do stran, jinak by poloha čísel byla jen odhad
  const span=i=>Math.max(...best.map(p=>p[i]))-Math.min(...best.map(p=>p[i]));
  return best.length>=14&&span(0)>800&&span(1)>1000?{H,n:best.length}:null;
}
// Vyřízne kus listu narovnaný a zvětšený, s roztaženým kontrastem
function cut(im,H,[x0,y0,x1,y1],k){
  const w=Math.round((x1-x0)*k),h=Math.round((y1-y0)*k),o=new Float32Array(w*h),hist=new Uint32Array(256);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const[u,v]=at(H,x0+(i+.5)/k,y0+(j+.5)/k),a=Math.floor(u),b=Math.floor(v);let q=255;if(a>=0&&b>=0&&a<im.w-1&&b<im.h-1){const p=b*im.w+a,s=u-a,t=v-b;q=(im.g[p]*(1-s)+im.g[p+1]*s)*(1-t)+(im.g[p+im.w]*(1-s)+im.g[p+im.w+1]*s)*t}o[j*w+i]=q;hist[q|0]++}
  let lo=0,hi=255,a=0;while((a+=hist[lo])<w*h*.01&&lo<254)lo++;a=0;while((a+=hist[hi])<w*h*.35&&hi>1)hi--;
  const P=Math.round(12*k/2),W=w+2*P,HH=h+2*P,g=new Uint8Array(W*HH).fill(255),r=Math.max(40,hi-lo);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)g[(j+P)*W+i+P]=Math.max(0,Math.min(255,(o[j*w+i]-lo)/r*255));
  return{g,w,h,W,H:HH,P,c:()=>paint(g,W,HH)};
}
// Konec černošedého pruhu: poslední místo, kde je sloupec tmavý po celé výšce pruhu
function barEnd(im,H,y){const c=cut(im,H,[265,y-5,1015,y+5],1);let end=0,miss=0;
  for(let x=0;x<c.w;x++){let m=0;for(let j=0;j<c.h;j++)m+=c.g[(j+c.P)*c.W+x+c.P];if(m/c.h<175){if(miss<=9)end=x;miss=0}else if(++miss>9&&end)break}
  return end?265+end:null}

/* ---------- čísla ---------- */
// Desetinná čárka se občas ztratí; počet desetinných míst je na listu pevný, takže se dá vrátit na místo.
function number(t,dec,lo,hi){
  t=t.replace(/[^\d.,]/g,'').replace(/^[.,]+|[.,]+$/g,'');const m=/^(\d+)(?:[.,](\d+))?$/.exec(t);if(!m)return null;
  let v;if(m[2]!=null){if(m[2].length!==dec)return null;v=+(m[1]+'.'+m[2])}else if(!dec)v=+m[1];else{if(m[1].length<=dec)return null;v=+m[1]/10**dec}
  return v>=lo&&v<=hi?v:null}
async function read(im,H,box,k,psm='7',chars='0123456789,.kg%'){const w=worker,c=cut(im,H,box,k);await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:chars});const r=await w.recognize(c.c());return{t:r.data.text.replace(/\s+/g,''),c:r.data.confidence}}

async function scan(file,say=()=>{}){
  say('Připravuju čtečku',0);await load(say);
  let im=await picture(file),loc=null,words=[];
  for(const p of[0,1]){
    if(p)im=flat(im);
    prog=q=>say('Hledám čísla na listu',.2+p*.15+q*(p?.2:.35));
    await worker.setParameters({tessedit_pageseg_mode:'11',tessedit_char_whitelist:''});
    const r=await worker.recognize(im.c,{},{blocks:true,text:false});words=[];
    for(const b of r.data.blocks||[])for(const a of b.paragraphs)for(const l of a.lines)for(const w of l.words)words.push({t:w.text,c:w.confidence,x:(w.bbox.x0+w.bbox.x1)/2,y:(w.bbox.y0+w.bbox.y1)/2});
    if(loc=locate(words))break;
  }
  prog=()=>{};
  if(!loc)throw'Na obrázku jsem nepoznal list InBody 270. Vyfoť ho celý, rovně a bez odlesků, nebo čísla vyplň ručně.';
  const{H}=loc,keys=Object.keys(Z),steps=keys.length+Object.keys(BAR).length+Object.keys(HODN).length+2;let i=0;const tick=()=>say('Čtu jednotlivá čísla',.55+.45*++i/steps);
  const inside=(b)=>words.filter(w=>{const c=[(b[0]+b[2])/2,(b[1]+b[3])/2],[u,v]=at(H,...c),[u1]=at(H,b[2],c[1]),[,v1]=at(H,c[0],b[3]);return Math.abs(w.x-u)<Math.abs(u1-u)+6&&Math.abs(w.y-v)<Math.abs(v1-v)+4});
  const R={};const add=(k,v)=>{if(v!=null)(R[k]??=[]).push(v)};
  for(const k of keys){const[a,b,c,d,dec,lo,hi]=Z[k],box=[a,b,c,d];
    for(const s of[2,3])add(k,number((await read(im,H,box,s)).t,dec,lo,hi));
    const f=inside(box);if(f.length===1)add(k,number(f[0].t.split('/')[0],dec,lo,hi));tick()}
  for(const k in BAR){const[y,y0,y1,dec,lo,hi]=BAR[k],e=barEnd(im,H,y);
    if(e){const box=[e+5,y0,Math.min(1016,e+95),y1];for(const s of[2,3])add(k,number((await read(im,H,box,s)).t,dec,lo,hi));const f=inside(box);if(f.length===1)add(k,number(f[0].t,dec,lo,hi))}tick()}
  // Svaly jsou i v historii úplně vpravo, kde je dnešní měření
  {const h=inside([265,1992,1016,2064]).filter(w=>/\d/.test(w.t)).sort((a,b)=>b.x-a.x)[0];if(h)add('svaly_kg',number(h.t,1,5,120))}
  const D=[];for(const s of[2,3]){const m=/(\d\d)[.,](\d\d)[.,]?(20\d\d)/.exec((await read(im,H,DATE,s)).t);if(m)D.push(m)}
  for(const w of inside(DATE)){const m=/(\d\d)[.,](\d\d)[.,](20\d\d)/.exec(w.t);if(m)D.push(m)}tick();
  // Čas je vedle data. Vezme se, jen když se čtení shodnou.
  const C=[],cas=t=>{const m=/(?:^|\D)([01]?\d|2[0-3])[:.,]?([0-5]\d)$/.exec(t.replace(/\s/g,''));if(m)C.push(m[1].padStart(2,'0')+':'+m[2])};
  for(const s of[2,3])cas((await read(im,H,TIME,s,'7','0123456789:')).t);for(const w of inside(TIME))if(/^\d\d:\d\d$/.test(w.t))C.push(w.t);tick();const ct=top(C),hod={};
  for(const k in HODN){const l=[slovo(inside(HODN[k]).map(w=>w.t).join('')),slovo((await read(im,H,HODN[k],2,'7','')).t)].filter(Boolean),q=top(l);if(q.v&&q.n===l.length)hod[k]=q.v;tick()}
  return{...judge(R),...dateOf(D),cas:ct.n>1?ct.v:null,hod};
}
function dateOf(D){const l=D.map(m=>{const d=new Date(+m[3],m[2]-1,+m[1]);return d.getDate()===+m[1]&&d.getMonth()===m[2]-1&&d<=new Date()?`${m[3]}-${m[2]}-${m[1]}`:null}).filter(Boolean);
  const{v,n}=top(l);return{date:v,dateSure:n>1&&n===l.length}}
const top=l=>{const m=new Map();for(const x of l||[])m.set(x,(m.get(x)||0)+1);let v=null,n=0;for(const[a,b]of m)if(b>n){v=a;n=b}return{v,n,all:(l||[]).length,opts:[...m.keys()]}};
// Rozhodne, co je jisté. Vztahy na listu: tuk % = tuk / váha, bez tuku = váha − tuk = voda + bílkoviny + minerály, BMR = 370 + 21,6 × bez tuku.
function judge(R){
  const T={},v={},sure={};for(const k of new Set([...Object.keys(Z),...Object.keys(BAR)])){T[k]=top(R[k]);v[k]=T[k].v;sure[k]=T[k].n>=2&&T[k].n===T[k].all}
  const near=(a,b,t)=>a!=null&&b!=null&&Math.abs(a-b)<=t+1e-9;
  const rel=[[['vaha_kg','tuk_kg','bez_tuku_kg'],q=>near(q.vaha_kg-q.tuk_kg,q.bez_tuku_kg,.15)],[['vaha_kg','tuk_kg','tuk_pct'],q=>near(q.tuk_kg/q.vaha_kg*100,q.tuk_pct,.15)],
    [['bez_tuku_kg','bmr_kcal'],q=>near(370+21.6*q.bez_tuku_kg,q.bmr_kcal,2.2)],[['voda_l','bilkoviny_kg','mineraly_kg','bez_tuku_kg'],q=>near(q.voda_l+q.bilkoviny_kg+q.mineraly_kg,q.bez_tuku_kg,.2)]];
  const ok=q=>rel.map(([ks,f])=>ks.every(k=>q[k]!=null)?f(q):null);
  // Když se čtení neshodnou, vybere se kombinace, která vyhoví nejvíc vztahům
  const ks=['vaha_kg','tuk_kg','bez_tuku_kg','tuk_pct','bmr_kcal','voda_l','bilkoviny_kg','mineraly_kg'].filter(k=>T[k].opts.length>1);let best={...v},bs=-1;
  const walk=(i,q,w)=>{if(i===ks.length){const s=ok(q).filter(x=>x===true).length*100+w;if(s>bs){bs=s;best=q}return}for(const o of T[ks[i]].opts.slice(0,4))walk(i+1,{...q,[ks[i]]:o},w+R[ks[i]].filter(x=>x===o).length)};walk(0,{...v},0);
  Object.assign(v,best);const res=ok(v);
  const good=new Set(),bad=new Set();rel.forEach(([ks],i)=>{if(res[i]!==null)ks.forEach(k=>(res[i]?good:bad).add(k))});
  for(const k in v){if(good.has(k)&&!bad.has(k))sure[k]=true;else if(bad.has(k)&&!good.has(k))sure[k]=false;if(v[k]==null)sure[k]=false}
  if(v.svaly_kg!=null&&v.bez_tuku_kg!=null&&(v.svaly_kg/v.bez_tuku_kg>.68||v.svaly_kg/v.bez_tuku_kg<.4))sure.svaly_kg=false;
  // Levá a pravá strana se liší jen málo
  for(const[a,b]of[['ruka_l_','ruka_p_'],['noha_l_','noha_p_'],['tuk_noha_l_','tuk_noha_p_']])for(const u of['kg','pct']){const x=v[a+u],y=v[b+u];if(x!=null&&y!=null&&Math.abs(x-y)/Math.max(x,y)>.15)sure[a+u]=sure[b+u]=false}
  // Stupeň obezity je BMI proti ideálu, 22 u mužů a 21,5 u žen
  if(v.bmi!=null&&[22,21.5].some(i=>near(v.bmi/i*100,v.obezita_pct,.75)))sure.bmi=sure.obezita_pct=true;
  // Doporučené změny mají na listu znaménko, které se čte špatně. Určí se výpočtem: cíl − váha = změna váhy = změna tuku + změna svalů, svaly se nikdy neubírají.
  const a=v.zmena_vaha,z=v.cil_kg!=null&&v.vaha_kg!=null?Math.round((v.cil_kg-v.vaha_kg)*10)/10:null;
  if(a!=null){if(near(Math.abs(z??NaN),a,.15)){v.zmena_vaha=z<0?-a:a;sure.zmena_vaha=sure.cil_kg=true}else{v.zmena_vaha=null;sure.zmena_vaha=sure.cil_kg=false}}
  if(v.zmena_tuk!=null){const q=v.zmena_vaha!=null&&v.zmena_svaly!=null?v.zmena_vaha-v.zmena_svaly:NaN;
    if(near(Math.abs(q),v.zmena_tuk,.15)){if(q<0)v.zmena_tuk=-v.zmena_tuk;sure.zmena_tuk=sure.zmena_svaly=true}else{v.zmena_tuk=null;sure.zmena_tuk=sure.zmena_svaly=false}}
  return{v,sure};
}
// Čtečku a práci s obrazem používá i čtení jídla (jidlo.js)
const recognize=async(c,psm,chars='',o,say=()=>{})=>{prog=say;await worker.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:chars});const r=await worker.recognize(c,{},o);prog=()=>{};return r.data};
return{scan,stop,MB,load,picture,paint,cut,recognize,top};
})();
