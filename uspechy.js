/* Úspěchy: denní série zapisování, XP, levely a odznaky.
   Nic se neukládá navíc, všechno se pokaždé spočítá ze zápisů. Úprava ani smazání zápisu tak nic nenásobí a po obnovení ze zálohy vyjde totéž.
   XP nejsou za množství: každý druh zápisu se počítá jednou za den a trénink nejvýš 5× týdně, aby odměny netlačily do cvičení navíc. */
const USPECHY=h=>{
const{$,esc,f,isN,pl,today,asDate,key,shift,store,telo,GROUPS}=h;
const plus=(d,n)=>key(shift(asDate(d),n)),monday=d=>{const x=asDate(d);return key(shift(x,-(x.getDay()+6)%7))},dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'. '+x.getFullYear()};
const dny=n=>pl(n,'den','dny','dní'),XP={train:50,more:10,note:10,up:5,rec:15,scan:20,tier:[25,50,100,200]};
const RANK=['Nováček','Rozjezd','Pravidelný','Zkušený','Vytrvalec','Železný','Silák','Mistr','Šampion','Legenda'];

/* ---------- co se počítá ---------- */
function stats(){
  const M={},add=(k,d,v)=>{const l=M[k]??=[],p=l.length?l[l.length-1][1]:0;v=v===undefined?p+1:v;if(v>p)l.push([d,v])},T=today(),days=new Map(),day=d=>{if(!days.has(d))days.set(d,{});return days.get(d)};
  const body=k=>telo.log(k).filter(x=>x.d>='2000'&&x.d<=T),ss=[...h.sessions()].reverse().filter(x=>x.d<=T);
  for(const x of ss)day(x.d).train=x;
  for(const x of body('vaha'))if(isN(x.v))day(x.d).vaha=1;
  for(const x of body('spanek'))if(isN(x.v))day(x.d).sleep=x.v||1;
  for(const x of body('strava'))if(isN(x.v?.kcal))day(x.d).food=x.v;
  for(const x of body('aktivita'))if(x.v&&typeof x.v==='object'){const v=telo.norm(x.v);if(isN(v.kr)||v.a)day(x.d).act=v}
  for(const x of body('inbody'))day(x.d).scan=1;
  for(const x of Object.values(telo.raw('pr')))if(x&&x.w>0&&typeof x.n==='string'&&x.d>='2000'&&x.d<=T)(day(x.d).pr??=[]).push(x);
  for(const x of Object.values(telo.raw('predbeh')))if(x&&x.d>='2000'&&x.d<=T)(day(x.d).pre??=[]).push(x);
  for(const d of h.rests())day(d).rest=1;
  const D=[...days.keys()].sort(),top=new Map(),prs=new Map(),lidi=new Set(),used=new Set(),sports=new Set(),R=[],TW=monday(T),wT={},wG={},wS={},wW={};const K={},P=new Map(),dej=(k,n,d=ted)=>{xp+=n;K[k]=(K[k]||0)+n;if(!n)return;if(!P.has(d))P.set(d,{});P.get(d)[k]=(P.get(d)[k]||0)+n};let ted='',xp=0,wx=0,run=0,prev='',kg=0,lastT='',wr=0,wp='';
  for(const d of D){const x=days.get(d),w=monday(d),t=asDate(d),x0=xp;ted=d;
    run=prev&&plus(prev,1)===d?run+1:1;prev=d;add('streak',d,run);x.run=run;
    if(x.vaha){dej('váha',XP.note);add('vazeni',d);wW[w]=(wW[w]||0)+1;if(wW[w]===7)add('tydenVah',d)}
    if(x.sleep){dej('spánek',XP.note);add('spanek',d);add('spanmax',d,x.sleep)}
    if(x.scan){dej('InBody',XP.scan);add('sken',d)}
    if(x.food){dej('jídlo',XP.note);add('jidlo',d);const g=telo.goalOn(d)?.v;if(g){if(isN(g.b)&&isN(x.food.b)&&x.food.b>=g.b*.9)add('bilk',d);if(Math.abs(x.food.kcal-g.kcal)<=g.kcal*.05)add('kcal',d)}}
    if(x.act){dej('aktivita',XP.note);add('aktiv',d);if(x.act.kr>=1e4)add('kroky',d);if(isN(x.act.kr))add('krokymax',d,x.act.kr);for(const a of x.act.a||[]){add('sp_'+a.dr,d);if(!sports.has(a.dr)){sports.add(a.dr);add('sporty',d)}}}
    if(x.rest){dej('rest day',XP.note);add('rest',d)}
    if(x.pre)for(const y of x.pre){add('predbeh',d);lidi.add(y.u);add('predlid',d,lidi.size)}
    if(x.pr){let z=0;for(const y of [...x.pr].sort((a,b)=>a.w-b.w)){const k=h.plain(y.n),o=prs.get(k)||0;if(o&&y.w>o)z=1;if(y.w>o)prs.set(k,y.w);const u=h.lift({name:y.n,group:y.g,pic:y.p});if(u)add(u,d,y.w);add('max',d,y.w);add('pr',d)}if(z)dej('rekordy',XP.rec)}
    if(x.train){const it=x.train.items;wT[w]=(wT[w]||0)+1;dej('trénink',wT[w]<=5?XP.train:XP.more);add('trenink',d);
      if(wT[w]===1){wr=wp&&plus(wp,7)===w?wr+1:1;wp=w;add('tydny',d,wr)}
      if(lastT&&(asDate(d)-asDate(lastT))/864e5>=14)add('navrat',d);lastT=d;
      const G=new Set(it.map(y=>y.ex.group));for(const g of G)add('g_'+g,d);
      const wg=wG[w]??=new Set();for(const g of G)wg.add(g);if(GROUPS.every(g=>wg.has(g)))add('vse',d);
      const k=h.kind(it),s=wS[w]??=new Set();for(const y of k)s.add(y);if(h.split().length>1&&h.split().every(y=>s.has(y)))add('rozdel',d);
      const kg0=kg;let up=0,rec=0;for(const{ex,e,c}of it){if(!used.has(ex.id)){used.add(ex.id);add('cviky',d)}if(c?.k==='up'){up++;add('zlep',d)}
        if(!top.has(ex.id))top.set(ex.id,ex.base?h.best({s:ex.base.s||[]}):null);
        const b=h.best(e),o=top.get(ex.id);if(b&&(!o||h.over(b,o))){if(o){rec++;add('rekord',d);R.push({n:ex.name,w:b.w,r:b.r,d})}top.set(ex.id,b)}
        for(const q of e.s)if(q&&isN(q.w)&&q.w>0&&isN(q.r)&&q.r>=1){add('max',d,q.w);const u=h.lift(ex);if(u)add(u,d,q.w);if(e.cas!=='m'&&ex.group!=='Protažení'){add('opak',d,q.r);kg+=q.w*q.r}}}
      add('kg',d,kg/1000);add('kgden',d,(kg-kg0)/1000);if(t.getDay()===1&&G.has('Hrudník'))add('ponhrud',d);if(t.getDay()===0)add('nedele',d);if(t.getMonth()===11&&t.getDate()===31)add('silvestr',d);
dej('zlepšení',Math.min(up,6)*XP.up);dej('rekordy',Math.min(rec,2)*XP.rec);if(rec>2)add('rek3',d);
      const cm=it.filter(y=>y.c);if(cm.length>3&&up===cm.length)add('komplet',d);
      if(t.getMonth()===0&&t.getDate()===1)add('novyrok',d);if(t.getDate()===13&&t.getDay()===5)add('patek13',d);if(t.getMonth()===1&&t.getDate()===29)add('prestup',d)}
    if(t.getMonth()===11&&t.getDate()===24)add('stedry',d);
    if(x.vaha&&x.food&&x.act&&(x.train||x.rest))add('celyden',d);
    if(w===TW)wx+=xp-x0;
  }
  // Odměny za výzvy; den potvrzení se nepočítá jako zápis, sérii neprodlouží
  for(const v of Object.values(telo.raw('vyzvy')).filter(v=>v&&v.r&&v.rd>='2000'&&v.rd<=T).sort((a,b)=>a.rd<b.rd?-1:1)){const g=Math.min(100,Math.max(0,+v.x||0));dej('výzvy',g,v.rd);if(monday(v.rd)===TW)wx+=g;add('vyzva',v.rd);if(v.r==='w')add('vyhra',v.rd)}
  // Odměny za kamarády pozvané do aplikace. Do týdne se nepočítají, žebříček je jen za cvičení a zápisy.
  for(const v of Object.values(telo.raw('prizval')))if(v&&v.d>='2000'&&v.d<=T)dej('pozvaní kamarádi',Math.min(100,Math.max(0,+v.x||0)),v.d);
  // Otevření aplikace nejsou zápis: sérii neprodlouží a XP za ně nejsou
  let ot=0;for(const x of body('otevreni'))if(isN(x.v)&&x.v>0){ot+=x.v;add('otevreni',x.d,ot)}
  const now=days.has(T)?days.get(T).run:days.get(plus(T,-1))?.run||0;
  return{M,K,P,xp,wT,wx,wt:Math.min(5,wT[TW]||0),R,last:D.at(-1)||'',days,now,best:M.streak?.at(-1)[1]||0,on:days.has(T)};
}

/* ---------- odznaky ---------- */
// Skupina: [název, ikona, řady]; řada: [veličina, popis podle čísla, [[číslo, jméno], ...]]
const n=(a,b,c)=>v=>pl(v,a,b,c);
const cat=(name,ico,rows,hid)=>({name,ico,rows,hid});
const CATS=[
cat('Série','flame',[
  ['streak',v=>`Zapisuj ${dny(v)} v řadě`,[[3,'Jiskra'],[7,'Celý týden'],[14,'Dva týdny'],[30,'Měsíc v kuse'],[50,'Padesátka'],[100,'Stovka'],[200,'Dvoustovka'],[365,'Celý rok']]],
  ['tydny',v=>`Trénuj aspoň jednou týdně, ${pl(v,'týden','týdny','týdnů')} v řadě`,[[2,'Rozjeto'],[4,'Zvyk'],[8,'Rutina'],[12,'Čtvrt roku'],[26,'Půl roku'],[52,'Rok bez výmluv']]]]),
cat('Tréninky','bar',[
  ['trenink',v=>`Zapiš ${pl(v,'trénink','tréninky','tréninků')}`,[[1,'První krok'],[5,'Zahřátý'],[10,'Desítka'],[25,'Štamgast'],[50,'Půlstovka'],[100,'Stý trénink'],[200,'Inventář'],[350,'Srdcař'],[500,'Pětistovka']]],
  ['rozdel',()=>'Odcvič celé svoje rozdělení v jednom týdnu',[[1,'Celé kolečko'],[10,'Kolečko 10×'],[30,'Kolečko 30×']]],
  ['rest',v=>`Označ ${pl(v,'rest day','rest daye','rest dayů')}`,[[1,'Odpočinek se počítá'],[10,'Umí vypnout'],[50,'Mistr regenerace']]]]),
cat('Zlepšení a rekordy','star',[
  ['zlep',v=>`Zlepši se ${f(v)}×`,[[1,'Lepší než minule'],[10,'Jde to nahoru'],[50,'Stoupající'],[100,'Sto zlepšení'],[250,'Raketa'],[500,'Neúnavný']]],
  ['rekord',v=>`Překonej ${pl(v,'osobní rekord','osobní rekordy','osobních rekordů')}`,[[1,'První rekord'],[5,'Pět rekordů'],[10,'Lovec rekordů'],[25,'Sběratel'],[50,'Přepisovač'],[100,'Sto rekordů']]],
  ['pr',v=>`Zapiš ${pl(v,'PR','PR','PR')} do Rekordů`,[[1,'V síni slávy'],[10,'Stálá expozice'],[30,'Vlastní křídlo muzea']]],
  ['rek3',()=>'Tři rekordy v jednom tréninku',[[1,'Hattrick']]],
  ['komplet',()=>'Zlepši se u všech cviků tréninku, aspoň u čtyř',[[1,'Bez chybičky'],[10,'Desetkrát čistě']]]]),
cat('Zvednuté kilogramy','plate',[
  ['max',v=>`Dej sérii s ${f(v)} kg na libovolném cviku`,[[20,'20 kg'],[40,'40 kg'],[60,'60 kg'],[80,'80 kg'],[100,'100 kg'],[120,'120 kg'],[140,'140 kg'],[160,'160 kg'],[180,'180 kg'],[200,'200 kg']]],
  ['bench',v=>`Dej ${f(v)} kg na benchi s velkou činkou`,[[100,'Stovka na benchi']]],
  ['kg',v=>`Zvedni dohromady ${pl(v,'tunu','tuny','tun')}`,[[10,'Dodávka'],[50,'Kamion'],[100,'Velryba'],[250,'Lokomotivy'],[500,'Letadlo'],[1000,'Tisíc tun']]]]),
cat('Partie','body',[
  ...[...GROUPS,'Protažení'].map(g=>['g_'+g,v=>`${g}: ${pl(v,'trénink','tréninky','tréninků')}`,[[10,g],[50,g+' 50×']]]),
  ['vse',()=>'Procvič všechny partie v jednom týdnu',[[1,'Od hlavy k patě']]],
  ['cviky',v=>`Zapiš ${pl(v,'různý cvik','různé cviky','různých cviků')}`,[[10,'Zvědavý'],[25,'Pestrý jídelníček'],[50,'Encyklopedie']]]]),
cat('Váha a InBody','scale',[
  ['vazeni',v=>`Zapiš ranní váhu ${f(v)}×`,[[1,'Na váze'],[7,'Sedm rán'],[30,'Ranní rituál'],[100,'Stovka vážení'],[365,'Rok na váze']]],
  ['spanek',v=>`Zapiš spánek ${f(v)}×`,[[1,'Dobrou noc'],[7,'Týden v posteli'],[30,'Dobře vyspaný'],[100,'Sto nocí']]],
  ['tydenVah',v=>`Važ se 7 dní v týdnu, ${f(v)}×`,[[1,'Úplný týden'],[4,'Úplný měsíc'],[12,'Přesný jako hodinky']]],
  ['sken',v=>`Ulož ${pl(v,'sken','skeny','skenů')} InBody`,[[1,'Pod lupou'],[5,'Pět skenů'],[12,'Archiv']]]]),
cat('Jídlo','fork',[
  ['jidlo',v=>`Zapiš jídlo ${pl(v,'den','dny','dní')}`,[[1,'První talíř'],[7,'Týden jídla'],[30,'Měsíc jídla'],[100,'Sto dní jídla'],[365,'Rok jídla']]],
  ['kcal',v=>`Tref se do kalorií na 5 %, ${f(v)}×`,[[1,'Trefa'],[10,'Dobrá muška'],[50,'Ostrostřelec']]],
  ['bilk',v=>`Splň bílkoviny ${f(v)}×`,[[5,'Stavební materiál'],[25,'Bílkovinář'],[100,'Pevný základ']]]]),
cat('Kroky a aktivity','shoe',[
  ['aktiv',v=>`Zapiš kroky nebo aktivitu ${pl(v,'den','dny','dní')}`,[[1,'V pohybu'],[7,'Aktivní týden'],[30,'Aktivní měsíc'],[100,'Sto aktivních dní']]],
  ['kroky',v=>`10 000 kroků za den, ${f(v)}×`,[[1,'Desetitisícovka'],[10,'Chodec'],[50,'Poutník'],[150,'Tulák']]],
  ['sp_plav',()=>'Zapiš plavání',[[1,'Ve vodě']]],['sp_beh',()=>'Zapiš běh',[[1,'Běžec']]],['sp_kolo',()=>'Zapiš kolo',[[1,'V sedle']]],
  ['sporty',()=>'Zapiš tři různé druhy aktivity',[[3,'Všestranný']]]]),
cat('Výzvy','cup',[
  ['vyzva',v=>`Dokonči ${pl(v,'výzvu','výzvy','výzev')} s kamarádem`,[[1,'Přijal výzvu'],[5,'Soupeř'],[15,'Rival']]],
  ['vyhra',v=>`Vyhraj ${pl(v,'výzvu','výzvy','výzev')} s kamarádem`,[[1,'První výhra'],[3,'Hattrick výher'],[10,'Neporazitelný']]]]),
cat('Otevření aplikace','dvere',[
  ['otevreni',v=>`Otevři aplikaci ${f(v)}×`,[[10,'Na návštěvě'],[50,'Častý host'],[100,'Jako doma'],[250,'Vlastní klíče'],[500,'Skoro bydlíš tady'],[1000,'Správce budovy'],[2500,'Vlastní křeslo']]]]),
cat('Tajné','quest',[
  ['celyden',()=>'Váha, jídlo, aktivita a trénink nebo rest day v jednom dni',[[1,'Všechno zapsáno']]],
  ['navrat',()=>'Vrať se po dvou týdnech pauzy',[[1,'Návrat']]],
  ['stedry',()=>'Zapiš něco na Štědrý den',[[1,'Vánoční']]],
  ['novyrok',()=>'Trénuj na Nový rok',[[1,'Předsevzetí']]],
  ['patek13',()=>'Trénuj v pátek třináctého',[[1,'Nebojácný']]],
  ['prestup',()=>'Trénuj 29. února',[[1,'Jednou za čtyři roky']]],
  ...HLASKY.L.filter(x=>x.id!=='hl_bench-100').map(x=>[x.k,()=>x.b,[[x.v,x.t]],1])],1)];
const ICO={med:'<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500L7 21l5-2.500 5 2.500-1.500-7.500"/>',dvere:'<path d="M6 20.500V4h12v16.500M3.500 20.500h17"/><path d="M14.500 12v1.500"/>',cup:'<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 4.500 3.700 5M16 6h3.500c0 3-1.500 4.500-3.700 5M12 14v4M8.500 20h7"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.500 0 1 0 10.5 10.500z"/>',flame:'<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1.500 1 2 2 2 .5-3-.500-5 1-8z"/>',bar:'<path d="M3 12h18M6 8v8M18 8v8M9 6v12M15 6v12"/>',star:'<path d="M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z"/>',plate:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.500"/><path d="M12 4v3M12 17v3"/>',body:'<circle cx="12" cy="5" r="2"/><path d="M5 9c3 1.500 11 1.500 14 0M9 10v5l-1 6M15 10v5l1 6M9 15h6"/>',scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10a5.500 5.500 0 0 1 8 0M12 12l1.500-3"/>',fork:'<path d="M8 3v18M5 3v5a3 3 0 0 0 6 0V3M17 21v-8M17 13c-3 0-2-10 0-10z"/>',shoe:'<path d="M3 17h18v-2c0-2-4-2-6-4l-3-4-3 2-6-1zM3 14h9"/>',quest:'<path d="M9 9a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.200-1.500 2.400M12 18v.500"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const LIST=CATS.flatMap((c,ci)=>c.rows.flatMap(([k,d,l,hl])=>l.map(([v,name],i)=>({id:(hl?'hl_':'')+k+'-'+v,hl,c:ci,k,v,name,d:d(v),t:c.hid?2:l.length===1?1:Math.min(3,Math.floor(i/(l.length-1)*3.99))}))));

/* ---------- level ---------- */
const need=l=>100+50*(l-1);
const rank=l=>RANK[Math.min(RANK.length-1,Math.floor(l/5))];
function level(xp){let l=1;while(xp>=need(l)){xp-=need(l);l++}return{l,in:xp,of:need(l),rank:rank(l)}}
// Odznaky za váhu na čince a za otevření aplikace jsou jen na ozdobu. Jeden těžký leg press by jinak dal naráz skoro 1000 XP.
const gain=x=>x.k==='max'||x.k==='bench'||x.k==='otevreni'||x.hl?0:XP.tier[x.t];
// Odznaky ke skrytým částem se nenabízejí jako nejbližší cíl
const HID={s:['spanek'],j:['jidlo','bilk','kcal','celyden'],a:['aktiv','kroky','sporty','celyden'],i:['sken'],ka:['vyzva','vyhra']};
let memo=null;
function all(){
  if(memo&&memo.day===today())return memo;
  const s=stats(),got=[],rest=[];for(const a of LIST){const m=s.M[a.k]||[],v=m.length?m[m.length-1][1]:0,at=v>=a.v?m.find(x=>x[1]>=a.v)[0]:null,x={...a,now:v,at};(at?got:rest).push(x)}
  const oz=got.reduce((q,x)=>q+gain(x),0),xp=s.xp+oz;s.K.odznaky=oz;for(const x of got)if(gain(x)){if(!s.P.has(x.at))s.P.set(x.at,{});const o=s.P.get(x.at);o.odznaky=(o.odznaky||0)+gain(x)}
  return memo={day:today(),...s,xp,got,left:rest,lv:level(xp)};
}

/* ---------- XP do detailu ---------- */
const DRUH={trénink:['bar','Trénink'],zlepšení:['star','Zlepšení u cviku'],rekordy:['cup','Rekordy'],váha:['scale','Váha'],spánek:['moon','Spánek'],jídlo:['fork','Jídlo'],aktivita:['shoe','Kroky a aktivita'],'rest day':['moon','Rest day'],InBody:['body','Sken InBody'],výzvy:['cup','Výzvy'],'pozvaní kamarádi':['body','Pozvaní kamarádi'],odznaky:['med','Odznaky']};
const secti=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);let xpDni=7;
// Co jde získat dnes: [druh, kolik, poznámka, mám?, kolik už mám z nejvyššího počtu, je to nejvyšší počet]. Skryté části se nenabízejí.
function dnesXp(a){
  const T=today(),x=a.days.get(T)||{},P=a.P.get(T)||{},t=a.wT[monday(T)]||0,m=k=>!telo.hid(k);return[
    ...(x.rest&&!x.train?[]:[['trénink',x.train?P.trénink||0:t<5?XP.train:XP.more,'',!!x.train],['zlepšení',6*XP.up,`${XP.up} za cvik`,(P.zlepšení||0)>=6*XP.up,P.zlepšení||0,1],['rekordy',2*XP.rec,`${XP.rec} za rekord`,(P.rekordy||0)>=2*XP.rec,P.rekordy||0,1]]),
    ...(x.train?[]:[['rest day',XP.note,'',!!x.rest]]),['váha',XP.note,'',!!x.vaha],...(m('s')?[['spánek',XP.note,'',!!x.sleep]]:[]),...(m('j')?[['jídlo',XP.note,'',!!x.food]]:[]),...(m('a')?[['aktivita',XP.note,'',!!x.act]]:[]),...(m('i')?[['InBody',XP.scan,'',!!x.scan]]:[])]}
function xpKarta(a){
  const T=today(),L=a.lv,mo=monday(T),D=[...a.P.keys()].filter(d=>secti(a.P.get(d))>0).sort(),dnes=secti(a.P.get(T)),tyden=D.filter(d=>d>=mo).reduce((q,d)=>q+secti(a.P.get(d)),0);
  // Den, kdy se přešlo na nový level
  const up=new Map();let c=0,l=1;for(const d of D){c+=secti(a.P.get(d));const n=level(c).l;if(n>l)up.set(d,n);l=n}
  const K=Object.entries(a.K).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]),max=K[0]?.[1]||1,dny_=[...D].reverse(),nazev=d=>d===T?'Dnes':d===plus(T,-1)?'Včera':asDate(d).toLocaleDateString('cs-CZ',{weekday:'short',day:'numeric',month:'numeric',...(d.slice(0,4)===T.slice(0,4)?{}:{year:'numeric'})});
  const oz=d=>a.got.filter(x=>x.at===d&&gain(x)).map(x=>x.name);
  return`<div class="xpk"><h2>Level ${L.l}, ${L.rank}</h2>
  <p class="xpc"><b class="num">${f(a.xp)}</b> XP celkem</p><span class="xpb"><i style="width:${(L.in/L.of*100).toFixed(1)}%"></i></span><p class="dim note">Level ${L.l}: ${f(L.in)} z ${f(L.of)} XP. Do levelu ${L.l+1} chybí ${f(L.of-L.in)}.</p>
  <div class="xpd2"><div><b class="num">+${f(dnes)}</b><small>dnes</small></div><div><b class="num">+${f(tyden)}</b><small>tento týden</small></div></div>
  <h3>Co jde získat dnes</h3><ul class="xpl">${dnesXp(a).map(([k,n,p,ma,uz,az])=>`<li class="${ma?'ma':''}">${svg(DRUH[k][0])}<span class="x">${DRUH[k][1]}${p?`<small>${p}</small>`:''}</span><b class="num">${ma?'✓ ':uz?f(uz)+' z ':az?'až ':'+'}${f(n)}</b></li>`).join('')}</ul>
  ${K.length?`<h3>Za co je máš</h3><ul class="xpl xpz">${K.map(([k,n])=>`<li>${svg(DRUH[k]?.[0]||'star')}<span class="x">${esc(DRUH[k]?.[1]||k)}<span class="pr"><i style="width:${Math.max(2,n/max*100).toFixed(0)}%"></i></span></span><b class="num">${f(n)}</b></li>`).join('')}</ul>
  <h3>Den po dni</h3><ul class="xpp">${dny_.slice(0,xpDni).map(d=>`<li><div class="row"><b class="x">${nazev(d)}</b>${up.has(d)?`<span class="lup">Level ${up.get(d)}</span>`:''}<b class="num">+${f(secti(a.P.get(d)))}</b></div><p class="dim">${Object.entries(a.P.get(d)).sort((x,y)=>y[1]-x[1]).map(([k,n])=>`${esc(k)} ${f(n)}`).join(', ')}</p>${oz(d).length?`<p class="dim">🏅 ${esc(oz(d).slice(0,4).join(', '))}${oz(d).length>4?` a ${pl(oz(d).length-4,'další','další','dalších')}`:''}</p>`:''}</li>`).join('')}</ul>${dny_.length>xpDni?`<button class="tsave" data-uxd>Ukázat starší dny</button>`:''}`:''}
  <p class="dim note">Žebříček týdne s kamarády počítá jen zápisy a výzvy, bez odznaků a pozvaných kamarádů.</p><button class="go tsave" data-ux>Zavřít</button></div>`}
// Okno s podrobnostmi, otevírá ho level nahoře na každé záložce, level v Přehledu a XP ve zvonečku
function xpOkno(){
  const d=$('#udlg');xpDni=7;const kresli=()=>{const y=d.scrollTop;d.innerHTML=xpKarta(all());d.scrollTop=y};
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-ux]'))return d.close();if(e.target.closest('[data-uxd]')){xpDni+=14;kresli()}};kresli();if(!d.open)d.showModal();d.scrollTop=0}

/* ---------- obrazovka ---------- */
const TN=['bronz','stříbro','zlato','diamant'];
// Medaile: bronz kolo, stříbro štít, zlato pečeť, diamant kámen. Číslo na ní je hranice, za kterou je.
const SEAL=Array.from({length:24},(_,i)=>{const r=i%2?26:30,q=i*Math.PI/12;return(32+r*Math.sin(q)).toFixed(1)+' '+(32-r*Math.cos(q)).toFixed(1)}).join('L');
const SHAPE=['M32 3a29 29 0 1 1 0 58a29 29 0 1 1 0-58z','M32 3L57 11V32C57 46 47 55 32 61C17 55 7 46 7 32V11z',`M${SEAL}z`,'M32 2L58 17V47L32 62L6 47V17z'];
const medal=x=>{const c=CATS[x.c],hid=c.hid&&!x.at,n=x.v>1&&!hid,s=SHAPE[x.t],m=hid?'quest':c.ico;
  return`<svg class="medal ${x.at?'m'+x.t:'m-'}" viewBox="0 0 64 64" aria-hidden="true"><path class="mo" d="${s}"/><path class="mi" d="${s}" transform="translate(6.4 6.4) scale(.8)"/><g class="mg" transform="translate(${n?'21 11) scale(.92)':'16 16) scale(1.333)'}">${ICO[m]}</g>${n?`<text x="32" y="49" text-anchor="middle" class="num" font-size="${x.v>999?14:17}">${f(x.v)}</text>`:''}</svg>`};
const bdg=x=>{const hid=CATS[x.c].hid&&!x.at,p=Math.min(100,x.now/x.v*100);return`<li><button class="bdg" data-ub="${x.id}">${medal(x)}<b>${hid?'Tajný':esc(x.name)}</b>${!x.at&&!hid&&x.v>1&&x.now>0?`<span class="pr"><i style="width:${p.toFixed(0)}%"></i></span>`:''}</button></li>`};
const near1=x=>`<li><button class="nr" data-ub="${x.id}">${medal(x)}<span class="x"><b>${esc(x.name)}</b><small>${esc(x.d)}</small><span class="pr"><i style="width:${(x.now/x.v*100).toFixed(0)}%"></i></span></span><b class="num">${f(Math.floor(x.now))}<small> z ${f(x.v)}</small></b></button></li>`;
function detail(id){
  const a=all(),x=[...a.got,...a.left].find(y=>y.id===id);if(!x)return;const hid=CATS[x.c].hid&&!x.at,d=$('#udlg');
  d.innerHTML=`<div class="det">${medal(x)}<h2>${hid?'Tajný odznak':esc(x.name)}</h2><p>${hid?'Za co je, se dozvíš, až ho získáš.':esc(x.d)+'.'}</p>${x.at?`<p class="ok">✓ Získáno ${dm(x.at)}</p>`:!hid&&x.v>1?`<span class="pr"><i style="width:${Math.min(100,x.now/x.v*100).toFixed(0)}%"></i></span><p class="num">${f(Math.floor(x.now))} z ${f(x.v)}</p>`:hid?'':'<p class="dim">Zatím nezískáno</p>'}<p class="dim">${TN[x.t][0].toUpperCase()+TN[x.t].slice(1)}, ${gain(x)?gain(x)+' XP':'bez XP'}</p><button class="go" data-ux>Zavřít</button></div>`;
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-ux]'))d.close()};d.showModal();
}
// Profilovka v kruhu, který ukazuje cestu k dalšímu levelu
const ring=(av,l,p)=>`<span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="rg" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="${p.toFixed(1)} 100"/></svg>${av}<b class="num" aria-label="Level ${l}">${l}</b></span>`;
// Série zvlášť podle druhu zápisu. Tréninky se počítají po týdnech, aby nikoho netlačily cvičit každý den.
function runs(a){
  const T=today(),run=(has,cur,step)=>{let n=0,d=has(cur)?cur:plus(cur,-step);while(has(d)){n++;d=plus(d,-step)}return n},top=(l,step)=>{let b=0,n=0,p='';for(const d of l){n=p&&plus(p,step)===d?n+1:1;p=d;b=Math.max(b,n)}return b};
  // Posledních 7 dní nebo týdnů, vpravo ten dnešní
  const pole=(has,cur,step)=>Array.from({length:7},(_,i)=>has(plus(cur,(i-6)*step)));
  const w=Object.keys(a.wT).sort(),o=[['bar','Trénink',run(d=>!!a.wT[d],monday(T),7),top(w,7),x=>pl(x,'týden','týdny','týdnů'),!!a.wT[monday(T)],pole(d=>!!a.wT[d],monday(T),7)]];
  for(const[i,l,k]of[['scale','Váha','vaha'],['moon','Spánek','sleep','s'],['fork','Jídlo','food','j'],['shoe','Aktivita','act','a']].filter(x=>!telo.hid(x[3]))){const has=d=>!!a.days.get(d)?.[k];o.push([i,l,run(has,T,1),top([...a.days.keys()].filter(has).sort(),1),dny,has(T),pole(has,T,1)])}
  return o;
}
// Plamen s počtem uvnitř; šedý, dokud teď nic zapsaného není
const plamen=(n,on)=>{const t=f(n);return`<svg class="plm z${t.length} ${on?'on':''}" viewBox="0 0 48 56" aria-hidden="true"><path class="v" d="M25 1c1.500 9 7.500 13.500 12.500 19.500C42 26 45 30 45 36.500 45 47.500 36 55 24 55S3 47.500 3 36.500c0-7 3.500-12.500 8.500-17 .3 4 1.700 6.500 4.500 7.500C16 17 18.500 8 25 1z"/><path class="u" d="M24.500 25c1 5 11.500 8 11.500 16 0 6.500-5 10.500-12 10.500S12 47.500 12 41c0-4 2-6.500 4.500-8.500.8 1.800 2 2.500 3.500 2.500.5-4 1.500-7 4.500-10z"/><text x="24" y="${t.length>2?46:47}" text-anchor="middle" class="num" font-size="${t.length>3?15:t.length>2?18:23}">${t}</text></svg>`};
const radekS=([i,l,n,b,w,on,p],k)=>{const u=w(n).replace(/^[\d\s\u00a0]+/,''),ch=k?'dnes chybí':'tento týden chybí';return`<li class="${on?'on':''}" role="img" aria-label="${l}: ${w(n)} v řadě, nejvíc ${f(b)}. ${on?'':ch+'. '}Posledních 7 ${k?'dní':'týdnů'}: zapsáno ${p.filter(Boolean).length} ze 7.">${svg(i)}<div class="x"><div class="sn"><b>${l}</b><small>nejvíc ${f(b)}</small></div><div class="sq">${p.map((z,j)=>`<i class="${z?'on':j===6?'ted':''}"></i>`).join('')}</div>${on?'':`<small class="chy">${ch}</small>`}</div><span class="sp">${plamen(n,on)}<small>${u}</small></span></li>`};
let tab='p';
function click(b){const s=b.dataset;
  if(s.ub)detail(s.ub);
  else if('jm'in s)h.profil();
  else if(s.uk){store.set('uspechy-kat',+s.uk);const y=scrollY;screen();scrollTo(0,y)}
  else if(s.ut){tab=s.ut;if(h.friends())h.go('uspechy');else screen()}
  else return false;
  return true;
}
// Souhrn pro kamarády: žádná váha, jídlo ani jednotlivé zápisy
const me=()=>{const a=all();return{l:a.lv.l,x:a.xp,s:a.now,sd:a.last,t:a.M.trenink?.at(-1)[1]||0,wx:a.wx,wt:a.wt,r:a.R.slice(-3).reverse()}};
function screen(){
  const kam=h.kam(),fr=kam.on()&&h.friends(),nic=telo.hid('us'),ti=kam.on()?nic?'Kamarádi':'Úspěchy a kamarádi':'Úspěchy',seg=h.hd('tu',ti,'pt')+(nic?'':`<div class="seg" role="group" aria-label="${ti}">${[['p','Přehled'],['o','Odznaky']].map(([k,l])=>`<button data-ut="${k}" aria-pressed="${!fr&&k===tab}">${l}</button>`).join('')}${kam.on()?`<button data-go="kamaradi" aria-pressed="${fr}">Kamarádi${kam.wait()?` <i class="dot">${kam.wait()}</i>`:''}</button>`:''}</div>`);
  if(fr){$('#app').innerHTML=`${h.head('ach')}<main class="in ach">${kam.pri()?'':seg}${kam.screen()}</main>`;return}
  const a=all(),L=a.lv,T=today(),mo=monday(T),n=h.jmeno();
  const near=a.left.filter(x=>!Object.entries(HID).some(([k,l])=>l.includes(x.k)&&telo.hid(k))&&!CATS[x.c].hid&&x.now>0&&x.v>1).sort((x,y)=>y.now/y.v-x.now/x.v).filter((x,i,l)=>l.findIndex(y=>y.k===x.k)===i).slice(0,3),last=[...a.got].sort((x,y)=>x.at<y.at?1:x.at>y.at?-1:y.t-x.t).slice(0,3);
  const over=()=>`${KARTA('us:hero',`<section class="hero"><span class="hrg"><button data-jm aria-label="Upravit profil">${ring(h.av(),L.l,L.in/L.of*100)}</button><button class="hlv" data-lvl aria-label="Level ${L.l}, podrobnosti o XP"></button></span><div class="x"><h2>${n?esc(n):`<button class="bare" data-jm>Přidej jméno</button>`}</h2><b>${L.rank}</b><p class="num">Ještě ${f(L.of-L.in)} XP do levelu ${L.l+1}</p><button class="bare num" data-lvl>Celkem ${f(a.xp)} XP ›</button></div></section>`)}
  ${KARTA('us:cisla',`<div class="trio">${[[a.now,pl(a.now,'den v řadě','dny v řadě','dní v řadě')],[a.got.length,`z ${LIST.length} odznaků`],[a.M.trenink?.at(-1)[1]||0,pl(a.M.trenink?.at(-1)[1]||0,'trénink','tréninky','tréninků')]].map(([v,l],i)=>`<div class="${i?'':a.on?'fire':''}"><b class="num">${i?'':svg('flame')}${f(v)}</b><small>${l.replace(/^[\d\s\u00a0]+/,'')}</small></div>`).join('')}</div>`)}
  ${KARTA('us:tyden',`<section class="fbox"><h2>Zápisy tento týden</h2><div class="wk7">${['Po','Út','St','Čt','Pá','So','Ne'].map((l,i)=>{const d=plus(mo,i),on=a.days.has(d);return`<span class="${on?'on':''} ${d===T?'now':''}"><i>${on?'✓':''}</i>${l}</span>`}).join('')}</div><p>${a.on?'Dnešek máš zapsaný.':a.now?'Dnes ještě nic. Stačí váha, trénink nebo rest day.':'Zapiš cokoliv a série začne.'} Nejdelší série: ${dny(a.best).replace(' ','\u00a0')}.</p></section>`,`${Array.from({length:7},(_,i)=>plus(mo,i)).filter(d=>a.days.has(d)).length} ze 7`)}
  ${KARTA('us:serie',`<section class="fbox"><h2>Série podle zápisů</h2><ul class="srs">${runs(a).map(radekS).join('')}</ul><p class="dim note">Čtverečky jsou posledních 7 dní, u tréninku 7 týdnů. Poslední je dnešek. Dokud zápis chybí, je plamen šedý.</p></section>`)}
  ${KARTA('us:blizko',near.length?`<h2>Nejblíž máš</h2><ul class="nrs">${near.map(near1).join('')}</ul>`:'',near[0]?.name||'')}
  ${KARTA('us:posledni',last.length?`<h2>Naposledy získané</h2><ul class="bgs">${last.map(bdg).join('')}</ul>`:'',last[0]?.name||'')}
  ${KARTA('us:xp',`<details class="xpd"><summary>Za co jsou XP</summary><ul class="tips"><li>Trénink ${XP.train} XP, nejvýš 5× týdně, každý další ${XP.more} XP.</li><li>Zlepšení u cviku ${XP.up} XP, nejvýš 6 za den. Osobní rekord ${XP.rec} XP, nejvýš 2 za den.</li><li>Překonaný PR v Rekordech ${XP.rec} XP, nejvýš jednou za den.</li><li>Váha, spánek, jídlo, kroky a rest day po ${XP.note} XP za den. Sken InBody ${XP.scan} XP.</li><li>Odznak ${XP.tier.map((x,i)=>`${TN[i]} ${x}`).join(', ')} XP. Odznaky za kila v sérii a za otevření aplikace jsou bez XP, aby to bylo fér.</li>${telo.hid('ka')?'':'<li>Dokončená výzva s kamarádem: výhra 100 XP, remíza 50, prohra 25, nejvýš 4 výzvy za měsíc.</li><li>Kamarád pozvaný do aplikace 100 XP, až zapíše první trénink, nejvýš za 10 kamarádů. Kdo se přidá na pozvání, dostane 50 XP. V žebříčku týdne se to nepočítá.</li>'}<li>Série se počítá po dnech, kdy cokoliv zapíšeš. Rest day do ní patří taky.</li></ul></details>`)}`;
  const cats=()=>{const bez=i=>CATS[i].name==='Výzvy'&&telo.hid('ka'),k0=Math.min(CATS.length-1,Math.max(0,+store.get('uspechy-kat',0)||0)),k=bez(k0)?0:k0,by=new Map([...a.got,...a.left].map(x=>[x.id,x])),of=i=>LIST.filter(x=>x.c===i).map(x=>by.get(x.id)),cnt=i=>of(i).filter(x=>x.at).length;
    return`<p class="dim tsub">Máš ${f(a.got.length)} z ${f(LIST.length)} odznaků. Vyber skupinu.</p><div class="cats" role="group" aria-label="Skupiny odznaků">${CATS.map((c,i)=>bez(i)?'':`<button data-uk="${i}" aria-pressed="${i===k}">${svg(c.ico)}<b>${c.name}</b><small class="num">${cnt(i)} z ${of(i).length}</small></button>`).join('')}</div>
    <h2>${CATS[k].name}</h2><ul class="bgs">${of(k).map(bdg).join('')}</ul><p class="dim note mlg">Klepni na odznak a uvidíš, za co je.</p>`};
  $('#app').innerHTML=`${h.head('ach')}<main class="in vaha ach">${seg}${tab==='p'?over():cats()}</main>`;
}

/* ---------- úvodní obrazovka a oslava ---------- */
const chip=()=>{const a=all();return`<span class="lvb"><button class="lx" data-lvl aria-label="Level ${a.lv.l}, podrobnosti o XP"><b class="num">Level ${a.lv.l}</b><span class="xpb"><i style="width:${(a.lv.in/a.lv.of*100).toFixed(1)}%"></i></span></button><button data-go="uspechy" class="pls" aria-label="Série ${dny(a.now)}${a.on?'':', dnešek ještě chybí'}">${plamen(a.now,a.on)}</button></span>`};
let ct,hide;
/* XP přidané za dnešek pro zvoneček: jeden řádek za den, který se během dne doplňuje. Smazaný zápis z něj zase ubere.
   localStorage xp-den {d den, z součty podle druhu na začátku dne, p naposled}. Velký skok najednou je načtená záloha nebo účet, ten se nehlásí. */
const soucet=o=>Object.values(o).reduce((a,b)=>a+b,0);
function xpDnes(K){
  const T=today(),s=store.get('xp-den',null),v=x=>x&&typeof x==='object'?x:{};if(!s)return store.set('xp-den',{d:T,z:K,p:K});
  const p=v(s.p);let z=s.d===T?v(s.z):p;if(s.d===T&&JSON.stringify(p)===JSON.stringify(K))return;
  const skok=soucet(K)-soucet(p);if(Math.abs(skok)>1000)z=K;store.set('xp-den',{d:T,z,p:K});if(telo.hid('us'))return;
  const l=[...new Set([...Object.keys(z),...Object.keys(K)])].map(k=>[k,(K[k]||0)-(z[k]||0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),n=l.reduce((a,x)=>a+x[1],0);
  h.upoXp(T,n,l.filter(x=>x[1]>0).map(([k,x])=>`${k} ${f(x)}`).join(', '),skok>0)}
// Oslava jen toho, co přibylo od minula. Poprvé se dosavadní výsledky jen zapamatují.
function cheer(){
  clearTimeout(ct);ct=setTimeout(()=>{
    if(document.querySelector('dialog[open]')||document.hidden)return cheer();
    const a=all();xpDnes(a.K);const old=store.get('oslava',null),ids=a.got.map(x=>x.id);store.set('oslava',{l:Math.max(a.lv.l,old?.l||0),a:[...new Set([...(old?.a||[]),...ids])]});if(!old||telo.hid('us'))return;
    const nw=a.got.filter(x=>!x.hl&&!old.a.includes(x.id)).sort((x,y)=>y.t-x.t),up=a.lv.l>old.l;if(!nw.length&&!up)return;
    if(h.upoOff())return;
    h.upo(...(up?[{i:'level',n:`Nový level ${a.lv.l}: ${a.lv.rank}`,g:'uspechy'}]:[]),...nw.slice(0,8).map(x=>({i:'odznak',n:'Nový odznak: '+x.name,s:x.d,b:x.id})),...(nw.length>8?[{i:'odznak',n:`A ${pl(nw.length-8,'další odznak','další odznaky','dalších odznaků')}`,g:'uspechy'}]:[]));
    const el=$('#cheer');el.innerHTML=`<button data-go="uspechy">${up?`<span class="lvn num"><small>Level</small>${a.lv.l}</span>`:medal(nw[0])}<span class="x"><b>${up?`Nový level: ${a.lv.rank}`:nw.length>1?`${pl(nw.length,'nový úspěch','nové úspěchy','nových úspěchů')}`:'Nový úspěch'}</b><small>${nw.length?esc(nw.slice(0,2).map(x=>x.name).join(', '))+(nw.length>2?' a další':''):'Jen tak dál'}</small></span></button>`;
    el.hidden=false;clearTimeout(hide);hide=setTimeout(()=>el.hidden=true,5000);
  },900)}
return{xpOkno,detail,me,ring,rank,screen,click,chip,cheer,all,fresh:()=>{memo=null},LIST};
};
