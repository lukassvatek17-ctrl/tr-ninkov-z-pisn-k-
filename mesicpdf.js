/* Přehled do PDF: měsíční na konci Souhrn, Měsíc a od začátku cvičení na konci Souhrn, Vývoj (D.cele). Stránky se kreslí na plátno a PDF se skládá přímo v telefonu, nic se nikam neposílá.
   Údaje z Tělo se přidají, jen když v měsíci nějaké jsou, a jdou před vytvořením vypnout. Nic se neukládá. */
const MESICPDF=h=>{
const{$,esc,f,isN,pl,asDate,key,FIG,GROUPS}=h,S=620,V=877,M=2.4,P=40,W=S-2*P;
const INK='#14161c',SED='#5c6270',LIN='#dfe2e8',KAR='#f3f4f7',ZL='#ffd02b',OK='#1f7a4a',DOL='#b3372f',MOD='#2a7fa8',MONO="'Barlow'",NAD="'Barlow Semi Condensed'";
const dm=d=>{const x=asDate(d);return`${x.getDate()}. ${x.getMonth()+1}.`},dmr=d=>`${dm(d)} ${asDate(d).getFullYear()}`,dmk=d=>`${dm(d)} ${String(asDate(d).getFullYear()).slice(2)}`,TR=n=>pl(n,'trénink','tréninky','tréninků'),zn=(x,j='')=>(x>0?'+':'−')+f(Math.abs(x))+j;
/* ---- barvy aplikace převedené na obyčejné rgb ---- */
const kapka=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),mem=new Map();
function rgb(c){kapka.canvas.width=kapka.canvas.height=1;kapka.fillStyle='#4a566b';kapka.fillStyle=c;kapka.fillRect(0,0,1,1);const[r,g,b]=kapka.getImageData(0,0,1,1).data;return`rgb(${r},${g},${b})`}
function barva(tr,v){const k=tr+v;if(mem.has(k))return mem.get(k);const o=document.createElement('div'),e=document.createElement('i');o.className=tr;o.style.display='none';e.style.color=`var(${v})`;o.append(e);document.body.append(o);const c=rgb(getComputedStyle(e).color);o.remove();mem.set(k,c);return c}
const part=g=>barva(h.gc(g),'--tile'),druh=c=>c?barva(c,'--kc'):'rgb(74,86,107)';
/* ---- kreslení ---- */
function strana(){const c=document.createElement('canvas');c.width=S*M;c.height=V*M;const x=c.getContext('2d');x.scale(M,M);x.fillStyle='#fff';x.fillRect(0,0,S,V);x.textBaseline='alphabetic';return x}
const pismo=(x,v,t,p=MONO)=>{x.font=`${t} ${v}px ${p}, sans-serif`};
function text(x,t,a,b,{v=13,t:w=400,c=INK,p,z='left',max}={}){pismo(x,v,w,p);x.fillStyle=c;x.textAlign=z;t=String(t);
  if(max&&x.measureText(t).width>max){while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);t=t.trimEnd()+'…'}
  x.fillText(t,a,b);return x.measureText(t).width}
const box=(x,a,b,w,v,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,Math.max(0,w),Math.max(0,v),r);x.fill()};
const cara=(x,a,b,c,d,s=LIN,w=1)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
const nadpis=(x,t,y,s='')=>{box(x,P,y-15,4,18,2,ZL);const w=text(x,t,P+12,y,{v:20,t:700,p:NAD});if(s)text(x,s,P+22+w,y,{v:12,c:SED,max:W-w-22})};
const maC=(c,a='#14161c')=>{const[r,g,b]=c.match(/\d+/g).map(Number);return(r*299+g*587+b*114)/1000>140?a:'#fff'};
// Kresba cviku z aplikace jako obrázek v kulatém rámečku partie
async function kresba(x,ex,a,b,w,v){
  const g=h.gc(ex.group),k=FIG.of(ex);box(x,a,b,w,v,10,barva(g,'--tile'));if(!k)return text(x,ex.name[0].toUpperCase(),a+w/2,b+v/2+v*.17,{v:v*.48,t:700,p:NAD,c:'#fff',z:'center'});
  const t=FIG.svg(k,.8).replace(/var\((--\w+)\)/g,(_,n)=>barva(g,n)).replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${v*3}" `),u=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));
  try{const i=new Image();i.src=u;await i.decode();x.drawImage(i,a+4,b+4,w-8,v-8)}catch{}finally{URL.revokeObjectURL(u)}}
const pata=(x,n,z)=>{cara(x,P,V-34,S-P,V-34);text(x,'Tréninkový zápisník',P,V-18,{v:10.5,c:SED});text(x,`${n} / ${z}`,S-P,V-18,{v:10.5,c:SED,z:'right'})};
const zahlavi=(x,t,m)=>{box(x,0,0,S,64,0,INK);box(x,0,64,S,4,0,ZL);text(x,t,P,42,{v:26,t:700,p:NAD,c:'#fff'});text(x,m,S-P,42,{v:14,c:'#c9cdd6',z:'right'})};
// Vodorovné pruhy: [{n název, v hodnota, t popisek, c barva, m minulý měsíc}]
function pruhy(x,l,y,{r=27,lev=130}={}){const mx=Math.max(1,...l.flatMap(q=>[q.v,q.m||0])),s=W-lev-66;
  l.forEach((q,i)=>{const b=y+i*r;text(x,q.n,P,b+13,{v:12.5,max:lev-10});if(isN(q.m)&&q.m>0){box(x,P+lev,b+15,q.m/mx*s,5,2,'#c3c8d1')}box(x,P+lev,b+1,Math.max(2,q.v/mx*s),13,3,q.c);text(x,q.t,P+lev+Math.max(q.v/mx,(q.m||0)/mx)*s+8,b+12,{v:12,t:600})});return y+l.length*r}
// Čára s body a popsaným začátkem a koncem. os: měsíc má osu po dnech, jinak od prvního bodu k poslednímu.
const osaM=dni=>({x:d=>(asDate(d).getDate()-1)/Math.max(1,dni-1),a:'1.',z:dni+'.'}),osaD=b=>{const a=+asDate(b[0].d),z=+asDate(b.at(-1).d);return{x:d=>z>a?(asDate(d)-a)/(z-a):0,a:dmr(b[0].d),z:z>a?dmr(b.at(-1).d):''}};
function krivka(x,b,a0,y0,w,v,c,j,os){
  const ys=b.map(q=>q.y),lo=Math.min(...ys),hi=Math.max(...ys),r=hi-lo||1,mi=lo-r*.15,ma=hi+r*.15,X=d=>a0+os.x(d)*w,Y=y=>y0+v-(y-mi)/(ma-mi)*v;
  for(let i=0;i<4;i++)cara(x,a0,y0+v*i/3,a0+w,y0+v*i/3,LIN,.8);
  x.strokeStyle=c;x.lineWidth=2;x.lineJoin='round';x.beginPath();b.forEach((q,i)=>x[i?'lineTo':'moveTo'](X(q.d),Y(q.y)));x.stroke();
  if(b.length<60)for(const q of b){x.fillStyle=c;x.beginPath();x.arc(X(q.d),Y(q.y),b.length>16?1.8:3,0,7);x.fill()}
  const A=b[0],Z=b.at(-1),n=q=>q.t||f(Math.round(q.y*10)/10)+j;const nad=(q,o,d)=>Math.min(...b.filter(z=>X(z.d)>=o&&X(z.d)<=d).map(z=>Y(z.y)),Y(q.y))-7;text(x,n(A),Math.max(a0,X(A.d)),nad(A,X(A.d),X(A.d)+46),{v:11,t:600});if(b.length>1)text(x,n(Z),Math.min(a0+w,X(Z.d)+4),nad(Z,X(Z.d)-46,X(Z.d)),{v:11,t:700,z:'right'});
  text(x,os.a,a0,y0+v+14,{v:10,c:SED});text(x,os.z,a0+w,y0+v+14,{v:10,c:SED,z:'right'})}
// Vývoj cviku měsíce: sloupec za každý zápis, zápisy z tohoto měsíce zlatě
function vyvoj(x,l,a,y,w,v){text(x,l.some(q=>!q.on)||!l[0].k?'Nejlepší série po zápisech, zlatě tento měsíc':'Nejlepší série od prvního zápisu po poslední',a,y+9,{v:11,c:'#6b5200'});const mx=Math.max(...l.map(q=>q.y)),mi=Math.min(...l.map(q=>q.y))*.7,s=w/l.length,d=y+v-14,H=v-44;cara(x,a,d,a+w,d,'#d9cfa8');
  l.forEach((q,i)=>{const e=Math.max(3,(q.y-mi)/(mx-mi||1)*H),b=Math.min(44,s-8),o=a+i*s+(s-b)/2;box(x,o,d-e,b,e,[4,4,0,0],q.on?'#e0ad00':'#cfc6a6');text(x,q.t,a+i*s+s/2,d-e-5,{v:10,t:600,z:'center',max:s-2});text(x,(q.k?dmk:dm)(q.d),a+i*s+s/2,d+13,{v:10,c:'#6b5200',z:'center'})})}
function sloupce(x,l,a,y,w,v,c,fmt){const mx=Math.max(1,...l.map(q=>q.v)),s=w/l.length;cara(x,a,y+v,a+w,y+v);l.forEach((q,i)=>{const H=q.v/mx*(v-18),b=Math.min(46,s-(l.length>14?5:10));if(q.v){box(x,a+i*s+(s-b)/2,y+v-H,b,H,[4,4,0,0],c);text(x,fmt(q.v),a+i*s+s/2,y+v-H-5,{v:l.length>14?8.5:10.5,t:600,z:'center'})}text(x,q.n,a+i*s+s/2,y+v+14,{v:l.length>14?8.5:10,c:SED,z:'center'})})}
// Dny po týdnech, každý rok jeden pás, nejvýš tři poslední
function mapa(x,D,y){
  nadpis(x,'Všechny dny',y,'jeden čtvereček je jeden den');y+=26;
  const po=d=>{const q=asDate(d);return new Date(q.getFullYear(),q.getMonth(),q.getDate()-(q.getDay()+6)%7)},a=po(D.g.a),t=Math.round((po(D.g.b)-a)/6048e5)+1,Dn=new Map(D.T.days.map(q=>[q.d,h.dily(q)])),leg=new Map(),pas=Math.min(3,Math.ceil(t/53)),s=Math.min(pas>1?10.1:20,(W-22)/Math.min(53,Math.max(t,1)));
  for(let p=0;p<pas;p++){const od=t>53?t-(pas-p)*53:0;let m=-1,px=-99;
    for(let i=Math.max(0,od);i<od+53&&i<t;i++){const X=P+22+(i-od)*s;for(let j=0;j<7;j++){const d=new Date(a.getFullYear(),a.getMonth(),a.getDate()+i*7+j),k=key(d);if(j===0&&d.getMonth()!==m){m=d.getMonth();if(X-px>30){text(x,`${m+1}/${String(d.getFullYear()).slice(2)}`,X,y+4,{v:9,c:SED});px=X}}
      if(k<D.g.a||k>D.g.b)continue;const l=Dn.get(k);if(l){const w=(s-1.6)/l.length;l.forEach((q,n)=>{const c=druh(q.c),z=leg.get(c)||new Set();z.add(q.n||'Trénink');leg.set(c,z);box(x,X+n*w,y+9+j*s,w,s-1.6,l.length>1?0:Math.min(3,s/4),c)})}else box(x,X,y+9+j*s,s-1.6,s-1.6,Math.min(3,s/4),D.rest.has(k)?'#e3d6cd':'#eceef2')}}
    ['Po','','St','','Pá','','Ne'].forEach((n,j)=>n&&text(x,n,P,y+9+j*s+s*.75,{v:9,c:SED}));y+=7*s+24}
  // Stejná barva patří jednomu druhu: Pull A a Pull B se v legendě píšou jako Pull
  const jm=z=>{const l=[...z];let n=l[0];for(const q of l)while(!q.startsWith(n))n=n.slice(0,-1);return(n=n.trim()).length>2?n:l[0]};let A=P;
  for(const[c,z]of[...leg].map(([c,z])=>[c,jm(z)]).concat(D.rest.size?[['#e3d6cd','Volno']]:[])){pismo(x,11,400);if(A+x.measureText(z).width+18>S-P)break;box(x,A,y-9,11,11,3,c);A+=30+text(x,z,A+16,y,{v:11})}
  return y+22}
/* ---- stránky ---- */
// Profilovka stejná jako v aplikaci: fotka, ikona na barvě, nebo písmeno
async function avatar(x,a,y,v){
  const t=document.createElement('template');t.innerHTML=h.av();const e=t.content.firstElementChild,s=a+v/2,o=y+v/2;x.save();x.beginPath();x.arc(s,o,v/2,0,7);x.fillStyle=e.style.background?rgb(e.style.background):ZL;x.fill();x.clip();
  if(e.tagName==='IMG'){try{const i=new Image();i.src=e.src;await i.decode();x.drawImage(i,a,y,v,v)}catch{}}
  else{const z=e.textContent==='+'?'💪':e.textContent;x.textBaseline='middle';text(x,z,s,o+v*.04,{v:v*.52,t:700,p:NAD,z:'center'});x.textBaseline='alphabetic'}x.restore()}
// Úvodní strana: kdo to je, jak dlouho cvičí a co je uvnitř
async function kdo(D,obsah){
  const x=strana(),K=D.kdo;box(x,0,0,S,250,0,INK);box(x,0,250,S,5,0,ZL);
  text(x,D.cele?'PŘEHLED OD ZAČÁTKU CVIČENÍ':'MĚSÍČNÍ PŘEHLED',P,52,{v:12,t:600,c:ZL});text(x,D.nazev,S-P,52,{v:13,c:'#c9cdd6',z:'right'});
  await avatar(x,P,92,112);const o=P+136;text(x,D.jmeno||'Můj profil',o,D.jmeno&&K.level?142:158,{v:42,t:700,p:NAD,c:'#fff',max:S-P-o});if(K.level)text(x,K.level,o,D.jmeno?170:186,{v:15,c:'#dfe2e8',max:S-P-o});
  let y=282;box(x,P,y,W,92,14,ZL);text(x,K.jak?'JAK DLOUHO CVIČÍM':'V ZÁPISNÍKU OD',P+20,y+30,{v:11.5,t:600,c:'#5b4600'});text(x,K.jak||dmr(K.prvni),P+20,y+66,{v:32,t:700,p:NAD,max:W-40});
  text(x,K.jak?`Od ${K.od}, v zápisníku od ${dmr(K.prvni)}`:'',S-P-20,y+30,{v:11.5,c:'#5b4600',z:'right'});y+=128;
  nadpis(x,'O mně',y);y+=16;const w=(W-12)/2;K.l.forEach(([n,v],i)=>{const a=P+i%2*(w+12),b=y+Math.floor(i/2)*54;box(x,a,b,w,47,10,KAR);text(x,n,a+14,b+18,{v:11,c:SED});text(x,v,a+14,b+37,{v:17,t:700,p:NAD,max:w-28})});y+=Math.ceil(K.l.length/2)*54+26;
  nadpis(x,'Co je uvnitř',y);y+=26;const pul=Math.ceil(obsah.length/2);obsah.forEach(([n,c],i)=>{const a=P+Math.floor(i/pul)*(w+12),b=y+i%pul*20;text(x,n,a+12,b,{v:12.5});text(x,c,a+w,b,{v:12.5,t:600,z:'right'});cara(x,a+12,b+6,a+w,b+6,LIN,.6)});
  return x}
async function uvod(D){
  const x=strana(),{T,P:B,up,cmp}=D,n=h.treninku(T.days),C=D.bezi?null:B,bn=C?h.treninku(C.days):0;
  box(x,0,0,S,252,0,INK);box(x,0,252,S,5,0,ZL);
  text(x,D.cele?'PŘEHLED OD ZAČÁTKU CVIČENÍ':'MĚSÍČNÍ PŘEHLED',P,52,{v:12,t:600,c:ZL});text(x,D.jmeno,S-P,52,{v:13,c:'#c9cdd6',z:'right',max:260});
  text(x,D.cele?'Celý můj vývoj':D.nazev[0].toUpperCase()+D.nazev.slice(1),P,104,{v:46,t:700,p:NAD,c:'#fff'});
  const b=D.best;text(x,D.cele?`Od ${dmr(D.g.a)} do ${dmr(D.g.b)}, ${pl(D.dni,'den','dny','dní')}.${up?` Zlepšení u ${up} z ${cmp} porovnaných cviků.`:''}`:D.bezi?'Měsíc ještě běží, čísla jsou zatím.':up?`Zlepšení u ${up} z ${cmp} porovnaných cviků.`:`Odcvičeno: ${TR(n)}.`,P,130,{v:14.5,c:'#dfe2e8'});
  const K=[[f(n),h.word(n,'trénink','tréninky','tréninků'),C&&n-bn,''],[f(T.sets),h.word(T.sets,'série','série','sérií'),C&&T.sets-C.sets,''],[T.kg>=10000?f(Math.round(T.kg/100)/10)+' t':f(T.kg)+' kg','zvednuto celkem',C&&T.kg-C.kg,' kg'],D.cas?[h.cas(D.cas.s),'cvičení celkem',null,'']:[f(T.reps),'opakování',C&&T.reps-C.reps,'']],w=(W-30)/4;
  K.forEach(([v,l,z,j],i)=>{const a=P+i*(w+10);box(x,a,152,w,78,12,'#262a33');text(x,v,a+12,184,{v:v.length>8?18:25,t:700,p:NAD,c:'#fff',max:w-20});text(x,l,a+12,202,{v:11.5,c:'#c9cdd6',max:w-20});if(isN(z)&&z)text(x,zn(z,j)+' proti minule',a+12,219,{v:10,t:600,c:z>0?'#6fdc9f':'#ffb1a8',max:w-18})});
  // Kalendář
  let y=292;if(D.cele)y=mapa(x,D,y);else{nadpis(x,'Kdy jsi cvičil',y);y+=14;
  const od=asDate(D.g.a),dni=new Date(od.getFullYear(),od.getMonth()+1,0).getDate(),lead=(od.getDay()+6)%7,cw=(W-6*6)/7,R=Math.ceil((lead+dni)/7),ch=R>5?40:46,Dn=new Map(T.days.map(q=>[q.d,h.dily(q)]));
  ['Po','Út','St','Čt','Pá','So','Ne'].forEach((t,i)=>text(x,t,P+i*(cw+6)+cw/2,y+10,{v:11,c:SED,z:'center'}));y+=17;
  for(let i=1;i<=dni;i++){const k=key(new Date(od.getFullYear(),od.getMonth(),i)),q=lead+i-1,a=P+q%7*(cw+6),t=y+Math.floor(q/7)*(ch+6),l=Dn.get(k),r=D.rest.has(k)&&k<=D.dnes;
    if(l){const s=cw/l.length;x.save();x.beginPath();x.roundRect(a,t,cw,ch,8);x.clip();l.forEach((p,j)=>{const c=druh(p.c);x.fillStyle=c;x.fillRect(a+j*s,t,s+.5,ch)});x.restore();const c=maC(druh(l[0].c));text(x,i,a+8,t+16,{v:13,t:700,c});text(x,l.map(p=>p.n).join(' + '),a+8,t+ch-8,{v:10,t:600,c,max:cw-12})}
    else{box(x,a,t,cw,ch,8,r?'#e3d6cd':KAR);text(x,i,a+8,t+16,{v:13,c:r?'#4f3d31':'#7a808c'});if(r){text(x,'volno',a+8,t+ch-8,{v:10,c:'#4f3d31'})}}}
  y+=R*(ch+6)+16}
  // Cvik měsíce
  if(b){const gr=b.vyvoj.length>1,vb=Math.min(V-50-y,gr?999:156);box(x,P,y,W,vb,14,'#fff6d6');const vk=Math.min(gr?112:132,vb-24);await kresba(x,b.ex,P+12,y+12,vk*1.05,vk);const s=P+vk*1.05+28,o=P+W-s-14;
    text(x,D.cele?'NEJVĚTŠÍ POSUN OD ZAČÁTKU':'CVIK MĚSÍCE',s,y+30,{v:11,t:600,c:'#6b5200'});text(x,b.ex.name,s,y+56,{v:23,t:700,p:NAD,max:o});text(x,`${h.setT(b.od)}  →  ${h.setT(b.k)}`,s,y+80,{v:15,t:600,max:o});text(x,b.c.text+(b.rec&&!D.cele?', nový osobní rekord':''),s,y+100,{v:13,c:'#5b4a10',max:o});if(gr)vyvoj(x,b.vyvoj,P+16,y+vk+26,W-32,vb-vk-40)}
  else{box(x,P,y,W,64,14,KAR);text(x,'Na srovnání je ještě brzo',P+16,y+28,{v:16,t:700,p:NAD});text(x,D.cele?'Zapisuj dál a tady uvidíš svůj největší posun.':'Zapisuj dál a příští měsíc tu bude cvik měsíce.',P+16,y+48,{v:12.5,c:SED})}
  return x}
async function zlepseni(D){
  const x=strana();zahlavi(x,'Zlepšení a rekordy',D.nazev);let y=104;const l=D.zlep.slice(0,8);
  nadpis(x,'Největší zlepšení',y,l.length?D.cele?'všechny série, první zápis proti poslednímu':'odhad síly z váhy a opakování':'');y+=16;
  if(l.length)y=pruhy(x,l.map(q=>({n:q.ex.name,v:Math.max(.1,q.p),t:zn(Math.round(q.p*10)/10,' %'),c:part(q.ex.group)})),y,{lev:190})+4;else{text(x,D.cele?'Zatím žádné zlepšení proti začátku.':'V tomhle měsíci zatím žádné zlepšení proti minule.',P,y+14,{v:13,c:SED});y+=30}
  const sl=[[D.up,'lepší',OK],[D.same,'stejně','#8a90a0'],[D.down,'slabší',DOL]].filter(q=>q[0]);if(sl.length){y+=8;const s=sl.reduce((q,z)=>q+z[0],0);let a=P;for(const[n,t,c]of sl){const w=(W-(sl.length-1)*3)*n/s;box(x,a,y,w,24,5,c);text(x,w>66?`${n} ${t}`:n,a+w/2,y+16.5,{v:12,t:600,c:'#fff',z:'center'});a+=w+3}y+=58}else y+=26;
  nadpis(x,'Osobní rekordy',y,D.rek.length?pl(D.rek.length,'cvik','cviky','cviků'):'');y+=14;
  const vej=Math.max(0,Math.floor((V-60-y)/92)*2),R=D.rek.slice(0,Math.min(8,vej)),kw=(W-12)/2;
  for(const[i,q]of R.entries()){const a=P+i%2*(kw+12),b=y+Math.floor(i/2)*88;box(x,a,b,kw,78,12,KAR);await kresba(x,q.ex,a+8,b+8,66,62);text(x,q.ex.name,a+84,b+24,{v:13,t:600,max:kw-94});text(x,h.setT(q.rec),a+84,b+46,{v:18,t:700,p:NAD,max:kw-94});text(x,q.was?(D.cele?'na začátku ':'předtím ')+h.setT(q.was):'',a+84,b+64,{v:11,c:SED,max:kw-94})}
  if(!R.length)text(x,'Tentokrát žádný nový rekord. Příště to padne.',P,y+14,{v:13,c:SED});else{y+=Math.ceil(R.length/2)*88+6;if(D.rek.length>R.length)text(x,`a ${pl(D.rek.length-R.length,'další','další','dalších')} v aplikaci`,P,y+6,{v:12,c:SED})}
  y+=28;if(D.pr.length&&y<V-110){nadpis(x,'Padlo v Moje PR',y);y+=20;for(const q of D.pr){if(y>V-52)break;text(x,q.n,P,y+4,{v:13,max:360});text(x,f(q.w)+' kg',S-P,y+4,{v:14,t:700,z:'right'});y+=22}}
  return x}
function objem(D){
  const x=strana(),{T,P:B}=D;zahlavi(x,'Partie a objem',D.nazev);let y=104;nadpis(x,'Série podle partií',y,B?'šedě minulý měsíc':'');y+=16;
  y=pruhy(x,GROUPS.filter(g=>T.by[g]||B?.by[g]).sort((a,b)=>(T.by[b]||0)-(T.by[a]||0)).map(g=>({n:g,v:T.by[g]||0,m:B?.by[g]||0,t:f(T.by[g]||0),c:part(g)})),y,{lev:96,r:29})+28;
  if(D.tyd.some(q=>q.kg)){nadpis(x,'Zvednuté kilogramy po týdnech',y);y+=14;sloupce(x,D.tyd.map(q=>({n:q.n,v:q.kg})),P,y,W,130,MOD,v=>f(v));y+=176}
  nadpis(x,'Druhy tréninků',y);y+=18;const m=Math.max(1,...D.druhy.map(q=>q.v));
  D.druhy.slice(0,7).forEach((q,i)=>{const b=y+i*25;text(x,q.n,P,b+13,{v:12.5,max:86});if(m>24){const s=q.v/m*(W-150);box(x,P+96,b+2,s,13,3,druh(q.c));text(x,q.v+'×',P+102+s,b+13,{v:12,t:600});return}for(let j=0;j<q.v;j++){const s=Math.min(18,(W-150)/m);box(x,P+96+j*s,b+2,s-3,13,3,druh(q.c))}text(x,q.v+'×',P+96+q.v*Math.min(18,(W-150)/m)+6,b+13,{v:12,t:600})});y+=Math.min(7,D.druhy.length)*25+30;
  if(D.cas&&y<V-120){const w=(W-20)/3,k=[[h.cas(D.cas.m),'průměrný trénink'],[h.cas(D.cas.max),'nejdelší trénink'],[f(D.rest.size),h.word(D.rest.size,'den volna','dny volna','dní volna')]];k.forEach(([v,l],i)=>{const a=P+i*(w+10);box(x,a,y,w,62,12,KAR);text(x,v,a+14,y+29,{v:21,t:700,p:NAD});text(x,l,a+14,y+48,{v:12,c:SED})})}
  return x}
function telo(D){
  const x=strana(),{vaha:v,spanek:s,kroky:k,jidlo:j,inbody:i}=D.telo;zahlavi(x,'Tělo',D.nazev);let y=104;
  if(v.length){const z=Math.round((v.at(-1).y-v[0].y)*10)/10;nadpis(x,'Váha',y,v.length>1?`${z?zn(z,' kg'):'stejně'} ${D.cele?'od prvního vážení':'za měsíc'}`:'jedno vážení');krivka(x,v,P,y+26,W,150,MOD,' kg',D.cele?osaD(v):osaM(D.dni));y+=226}
  const prum=l=>l.reduce((a,q)=>a+q.y,0)/l.length,T=[s.length&&[f(Math.round(prum(s)*10)/10)+' h','průměrný spánek',`z ${pl(s.length,'noci','nocí','nocí')}`],k.length&&[f(Math.round(prum(k)/100)*100),'kroků denně',`z ${pl(k.length,'dne','dní','dní')}`],j.length&&[f(Math.round(prum(j)/10)*10)+' kcal','průměrně za den',`z ${pl(j.length,'dne','dní','dní')}`]].filter(Boolean);
  if(T.length){const w=(W-(T.length-1)*10)/T.length;T.forEach(([a,b,c],n)=>{const o=P+n*(w+10);box(x,o,y,w,78,12,KAR);text(x,a,o+14,y+32,{v:23,t:700,p:NAD});text(x,b,o+14,y+50,{v:12});text(x,c,o+14,y+66,{v:11,c:SED})});y+=112}
  if(D.cele&&s.length>2){const m=mesPrum(s);nadpis(x,'Spánek po měsících',y,'průměr v hodinách');y+=14;sloupce(x,m,P,y,W,110,'#3a9a6b',q=>f(q));y+=160}
  else if(s.length>2){nadpis(x,'Spánek po dnech',y,'čárkovaně 7 hodin');y+=14;const mx=Math.max(8,...s.map(q=>q.y)),w=W/D.dni;for(const q of s)box(x,P+(asDate(q.d).getDate()-1)*w+1.5,y+110-q.y/mx*110,w-3,q.y/mx*110,[2,2,0,0],q.y>=7?'#3a9a6b':'#d0685f');x.setLineDash([4,4]);cara(x,P,y+110-7/mx*110,S-P,y+110-7/mx*110,INK,1);x.setLineDash([]);cara(x,P,y+110,S-P,y+110);text(x,'1.',P,y+124,{v:10,c:SED});text(x,D.dni+'.',S-P,y+124,{v:10,c:SED,z:'right'});y+=160}
  if(i&&!i.g){nadpis(x,'InBody',y,`měření ${dm(i.d)}${i.od?', změna proti '+dm(i.od):''}`);y+=16;for(const[n,a,z,j,d]of i.l){if(y>V-60)break;text(x,n,P,y+14,{v:13});text(x,f(a)+j,P+330,y+14,{v:14,t:700,z:'right'});if(isN(z))text(x,z?zn(z,j===' %'?' %':j):'stejně',S-P,y+14,{v:13,t:600,z:'right',c:!z||!d?SED:z*d>0?OK:DOL});cara(x,P,y+23,S-P,y+23);y+=28}}
  return x}
// Průměr po měsících, nejvýš dva poslední roky
const mesPrum=l=>{const m=new Map();for(const q of l){const k=q.d.slice(0,7),z=m.get(k)||[];z.push(q.y);m.set(k,z)}return[...m].slice(-24).map(([k,z])=>({n:mk(k),v:Math.round(z.reduce((a,b)=>a+b,0)/z.length*10)/10}))},mk=k=>`${+k.slice(5)}/${k.slice(2,4)}`;
// Od začátku: síla nejčastějších cviků, každý má svou osu
function sila(D){
  const x=strana(),w=(W-28)/2;zahlavi(x,'Síla v čase',D.nazev);nadpis(x,'Cviky, které zapisuješ nejčastěji',104,'odhad síly z nejlepší série');
  D.sila.forEach((q,i)=>{const a=P+i%2*(w+28),y=128+Math.floor(i/2)*174,z=(q.b.at(-1).y/q.b[0].y-1)*100,p=Math.round(z);const t=p?zn(p,' %'):'stejně';pismo(x,13,700);const tw=x.measureText(t).width;
    text(x,q.ex.name,a,y+12,{v:13,t:600,max:w-tw-12});text(x,t,a+w,y+12,{v:13,t:700,z:'right',c:p>0?OK:p<0?DOL:SED});krivka(x,q.b,a,y+36,w,92,part(q.ex.group),'',osaD(q.b))});
  return x}
// Od začátku: grafy a tabulka po měsících
function mesice(D,l,od){
  const x=strana();zahlavi(x,od?'Měsíc po měsíci, pokračování':'Měsíc po měsíci',D.nazev);let y=104;
  if(!od){const g=D.mes.slice(-24);nadpis(x,'Tréninky za měsíc',y,D.mes.length>24?'poslední dva roky':'');sloupce(x,g.map(q=>({n:mk(q.k),v:q.n})),P,y+14,W,100,'#1f7a4a',f);y+=166;
    nadpis(x,'Zvednuté tuny za měsíc',y,D.mes.length>24?'poslední dva roky':'');sloupce(x,g.map(q=>({n:mk(q.k),v:Math.round(q.kg/100)/10})),P,y+14,W,100,MOD,f);y+=166}
  const S0=[[P,'Měsíc','left'],[P+200,'Tréninky','right'],[P+290,'Série','right'],[P+410,'Zvednuto','right'],[S-P,D.cas?'Čas cvičení':'','right']];
  S0.forEach(([a,t,z])=>t&&text(x,t,a,y,{v:11.5,c:SED,z}));cara(x,P,y+8,S-P,y+8);y+=27;
  for(const q of l){[q.nazev,f(q.n),f(q.sets),f(Math.round(q.kg))+' kg',D.cas&&q.cas?h.cas(q.cas):''].forEach((t,i)=>t&&text(x,t,S0[i][0],y,{v:12.5,t:i?400:600,z:S0[i][2]}));cara(x,P,y+7,S-P,y+7,LIN,.7);y+=22}
  return x}
// Od začátku: vývoj z InBody
function inbody(D){
  const x=strana(),{l,d,od,g}=D.telo.inbody;zahlavi(x,'InBody',D.nazev);let y=104;nadpis(x,'První a poslední měření',y,`${dmr(od)} a ${dmr(d)}`);y+=30;
  [[P+250,'Na začátku'],[P+390,'Teď'],[S-P,'Změna']].forEach(([a,t])=>text(x,t,a,y,{v:11.5,c:SED,z:'right'}));cara(x,P,y+8,S-P,y+8);y+=27;
  for(const[n,a,z,j,k]of l){text(x,n,P,y,{v:13});if(isN(z))text(x,f(Math.round((a-z)*10)/10)+j,P+250,y,{v:13,z:'right'});text(x,f(a)+j,P+390,y,{v:14,t:700,z:'right'});if(isN(z))text(x,z?zn(z,j):'stejně',S-P,y,{v:13,t:600,z:'right',c:!z||!k?SED:z*k>0?OK:DOL});cara(x,P,y+9,S-P,y+9);y+=28}
  y+=22;for(const[n,b,j,c]of g){if(b.length<2)continue;nadpis(x,n,y);krivka(x,b,P,y+30,W,100,c,j,osaD(b));y+=184}
  return x}
function denik(D,l,dal){
  const x=strana();zahlavi(x,dal?'Deník tréninků, pokračování':'Deník tréninků',D.nazev);let y=88;
  for(const q of l){box(x,P,y,5,q.v-10,2,druh(q.c));text(x,q.den,P+16,y+14,{v:12,c:SED});text(x,q.n,P+100,y+14,{v:14.5,t:700,p:NAD,max:260});text(x,q.s,S-P,y+14,{v:12,c:SED,z:'right'});q.r.forEach((t,i)=>text(x,t,P+100,y+31+i*15,{v:11.5,c:'#3b404b'}));y+=q.v;cara(x,P+16,y-6,S-P,y-6,LIN,.8)}
  return x}
// Zalomení výčtu cviků na řádky
function radky(x,c,w){pismo(x,11.5,400);const o=[];let r='';for(const n of c){const t=r?r+', '+n:n;if(x.measureText(t).width>w&&r){o.push(r+',');r=n}else r=t}if(r)o.push(r);return o.map(t=>{while(x.measureText(t).width>w)t=t.slice(0,-2)+'…';return t})}
async function stranky(D){
  await Promise.all([`400 14px ${MONO}`,`600 14px ${MONO}`,`600 20px ${NAD}`,`700 20px ${NAD}`].map(q=>document.fonts.load(q,'Příliš žluťoučký kůň').catch(()=>{})));
  const l=[],obsah=[],pr=(n,x)=>{l.push(x);if(!obsah.some(q=>q[0]===n))obsah.push([n,l.length+1])};
  pr(D.cele?'Souhrn a všechny dny':'Souhrn a kalendář',await uvod(D));if(D.zlep.length||D.rek.length||D.pr.length||D.up+D.same+D.down)pr('Zlepšení a rekordy',await zlepseni(D));
  if(D.cele){if(D.sila.length)pr('Síla v čase',sila(D));const M=[...D.mes].reverse();pr('Měsíc po měsíci',mesice(D,M.slice(0,17),0));for(let i=17;i<M.length;i+=32)pr('Měsíc po měsíci',mesice(D,M.slice(i,i+32),i))}
  pr('Partie a objem',objem(D));const te=D.telo;if(te&&(te.vaha.length||te.spanek.length||te.kroky.length||te.jidlo.length||!te.inbody.g))pr('Tělo',telo(D));if(te?.inbody?.g)pr('InBody',inbody(D));
  const mer=l[0],Z=D.denik.map(q=>{const r=radky(mer,q.x,W-100);return{...q,r,v:34+r.length*15+8}});let s=[],v=88;const po=()=>{if(s.length)pr('Deník tréninků',denik(D,s,s[0]!==Z[0]))};for(const q of Z){if(v+q.v>V-44){po();s=[];v=88}s.push(q);v+=q.v}po();
  l.unshift(await kdo(D,obsah));
  l.forEach((x,i)=>pata(x,i+1,l.length));return l.map(x=>x.canvas)}
/* ---- PDF: každá strana je jeden obrázek ---- */
const jpg=c=>new Promise((ok,ne)=>c.toBlob(b=>b?b.arrayBuffer().then(x=>ok(new Uint8Array(x)),ne):ne(new Error('obrázek')),'image/jpeg',.9));
async function pdf(cs,nazev){
  const en=new TextEncoder(),k=[],poz=[];let n=0;const pis=t=>{const b=typeof t==='string'?en.encode(t):t;k.push(b);n+=b.length},obj=(i,t)=>{poz[i]=n;pis(`${i} 0 obj\n`);for(const q of t)pis(q);pis('\nendobj\n')};
  const hex='FEFF'+[...nazev].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('').toUpperCase();
  pis('%PDF-1.4\n');pis(new Uint8Array([37,226,227,207,211,10]));
  obj(1,['<</Type/Catalog/Pages 2 0 R/Lang(cs)/ViewerPreferences<</DisplayDocTitle true>>>>']);obj(2,[`<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_,i)=>`${4+i*3} 0 R`).join(' ')}]>>`]);obj(3,[`<</Title<${hex}>>>`]);
  for(const[i,c]of cs.entries()){const b=await jpg(c),q=4+i*3,o='q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(q,[`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${q+1} 0 R>>>>/Contents ${q+2} 0 R>>`]);
    obj(q+1,[`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`,b,'\nendstream']);obj(q+2,[`<</Length ${o.length}>>stream\n${o}\nendstream`])}
  const x=n,m=poz.length;pis(`xref\n0 ${m}\n0000000000 65535 f \n${poz.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${m}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(k,{type:'application/pdf'})}
/* ---- okno ---- */
let kolo=0,adresy=[];
const uklid=()=>{for(const u of adresy)URL.revokeObjectURL(u);adresy=[]};
function otevri(o){
  const g=$('#mpdlg'),moje=++kolo,Z=h.data(o,true);if(!Z)return;let soub=null,mT=!!Z.telo||Z.kdo.telo,sT=mT;
  g.innerHTML=`<div class="row"><h2 id="mp-t" tabindex="-1" class="x">${Z.cele?'Přehled od začátku':'Přehled za '+esc(Z.nazev)}</h2><button data-mz>Zavřít</button></div>${mT?'<label class="check"><input type="checkbox" id="mp-te" checked>Přidat i osobní údaje (věk, výška, váha, spánek, jídlo, InBody)</label>':''}${Z.kdo.jak?'':'<p class="dim note">Chceš tam mít i to, jak dlouho cvičíš? Vyplň v Nastavení Cvičím od.</p><button data-mn>Otevřít Nastavení</button>'}<div id="mp-n" role="status"></div><div class="mpt"><button class="go tsave" data-mu disabled>Uložit do telefonu</button><button class="tsave" data-ms disabled>Sdílet</button></div><p class="dim note">PDF vzniklo jen v tvém telefonu. Nikam se samo neposílá.</p>`;
  const vyrob=async()=>{const k=++kolo;soub=null;for(const b of g.querySelectorAll('[data-mu],[data-ms]'))b.disabled=true;$('#mp-n').innerHTML='<p class="dim">Kreslím stránky…</p>';
    try{await new Promise(r=>setTimeout(r,30));const D=h.data(o,sT),cs=await stranky(D);if(k!==kolo||!g.open)return;const b=await pdf(cs,(D.cele?'Přehled od začátku, ':'Měsíční přehled, ')+D.nazev);if(k!==kolo||!g.open)return;
      soub=new File([b],`prehled-${D.cele?'od-zacatku':D.g.a.slice(0,7)}.pdf`,{type:'application/pdf'});uklid();const n=[];for(const[i,c]of cs.entries()){const m=document.createElement('canvas');m.width=372;m.height=526;const q=m.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,372,526);c.width=0;const u=URL.createObjectURL(await new Promise(r=>m.toBlob(r,'image/jpeg',.88)));adresy.push(u);n.push(`<img src="${u}" alt="Strana ${i+1}" width="186" height="263">`)}
      if(k!==kolo)return;$('#mp-n').innerHTML=`<p class="dim">${pl(n.length,'strana','strany','stran')}, ${f(Math.round(b.size/104857.6)/10)} MB</p><div class="mpn">${n.join('')}</div>`;g.querySelector('[data-mu]').disabled=false;const s=g.querySelector('[data-ms]');s.disabled=false;s.hidden=!navigator.canShare?.({files:[soub]})}
    catch(e){if(k===kolo)$('#mp-n').innerHTML='<p style="color:var(--down)">Přehled se nepovedlo vytvořit. Zavři ho a zkus to znovu.</p>'}};
  g.onchange=e=>{if(e.target.id==='mp-te'){sT=e.target.checked;vyrob()}};g.onclose=()=>{kolo++;uklid();soub=null};
  g.onclick=e=>{if(e.target===g||e.target.closest('[data-mz]'))return g.close();if(e.target.closest('[data-mn]')){g.close();return h.nastaveni()}if(!soub)return;
    if(e.target.closest('[data-mu]')){const a=document.createElement('a');a.href=URL.createObjectURL(soub);a.download=soub.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);h.toast('PDF je ve Stažených souborech')}
    else if(e.target.closest('[data-ms]'))navigator.share({files:[soub]}).catch(x=>{if(x?.name!=='AbortError')h.toast('Sdílení nejde spustit. Použij Uložit do telefonu.')})};
  g.showModal();g.scrollTop=0;$('#mp-t').focus({preventScroll:true});vyrob()}
return{otevri};
};
