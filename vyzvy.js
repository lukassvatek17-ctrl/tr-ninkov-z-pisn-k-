/* Výzvy mezi dvěma kamarády. Druh je v t: '' zlepšení v procentech, v nejtěžší váha, c zvednout zadanou váhu w na o opakování
   (plní ji jen vyzvaný), o opakování celkem, d počet dnů s tréninkem (bez cviku).
   Moje strana je v telo/vyzvy, log podle id: {u kamarád, n přezdívka, e můj cvik, nm název, g partie, p obrázek, od, do, st, my, k, r, x, rd, s}.
   st: z čeká na odpověď, a běží, n odmítnutá, x ukončená mnou; my = zval jsem já; k = konec už byl oznámený,
   r = výsledek (w výhra, d remíza, l prohra, o = u druhu c ten, kdo vyzval), a, b = můj a jeho výsledek, x = XP za něj, rd = kdy se potvrdil, s = po skončení schovaná.
   Přes sdilene/ jde název cviku, dny, stav a můj výsledek, a to až po přijetí. Váha jen u druhů v a c, v okně to musí být napsané.
   Dokument sdilene/ můžou číst všichni potvrzení kamarádi. Přijetí je, když stejné id ukáže i druhý.
   Novější druhy mají stav velkým písmenem, starší verze aplikace takový řádek přeskočí a nespletou si ho s procenty. */
const VYZVY=h=>{
const{$,esc,f,pl,today,asDate,key,shift,store}=h,plus=(d,n)=>key(shift(asDate(d),n)),D=/^\d{4}-\d\d-\d\d$/,DOBY=[[14,'2 týdny'],[30,'měsíc'],[60,'2 měsíce']];
const mine=()=>Object.entries(h.raw('vyzvy')).filter(([,v])=>v&&typeof v==='object'&&v.u&&D.test(v.od)&&D.test(v.do)).map(([id,v])=>({id,...v}));
const put=(id,v)=>h.put('telo-vyzvy',id,v),own=({id,...v})=>v;
// Odhad maxima z nejlepší série. Nad 12 opakování už odhad neplatí, víc se nezapočítá.
const orm=e=>Math.max(0,...e.s.filter(s=>s&&s.w>0&&s.r>=1).map(s=>s.r===1?s.w:s.w*(1+Math.min(s.r,12)/30)));
const rep=e=>Math.max(0,...e.s.map(s=>s?.r||0));
// Zlepšení proti nejlepšímu ze tří posledních zápisů před začátkem; kdo žádný nemá, měří se od prvního zápisu ve výzvě. Cvik bez závaží se měří opakováním.
function pct(v){const ex=h.ex(v.e);if(!ex)return null;const all=h.entries(ex).filter(e=>e.d),m=all.some(e=>e.d<=v.do&&orm(e))?orm:rep,a=all.filter(m),b=a.filter(e=>e.d<v.od).slice(-3),l=a.filter(e=>e.d>=v.od&&e.d<=v.do);if(!l.length)return null;
  return Math.round((Math.max(...l.map(m))/(b.length?Math.max(...b.map(m)):m(l[0]))-1)*1000)/10}
const DR=[['','Zlepšení v %','Kdo se víc zlepší v procentech, takže je jedno, kdo zvedá víc.'],['v','Nejvíc kg','Kdo zvedne víc. Rozhoduje nejtěžší série.'],['c','Dej tuhle váhu','Zadáš váhu a kamarád ji má do konce zvednout.'],['o','Nejvíc opakování','Kdo na cviku udělá víc opakování dohromady.'],['d','Nejvíc tréninků','Kdo bude mít víc dnů s tréninkem. Cvik je jedno.']],druh=v=>DR.find(x=>x[0]===(v.t||''))||DR[0];
const cil=v=>`${f(v.w)} kg${v.o>1?` na ${v.o} opakování`:''}`,plnim=v=>v.t==='c'&&!v.my;
// Můj výsledek podle druhu, null = zatím nic
function skore(v){
  if(!v.t)return pct(v);if(v.t==='d')return new Set(h.dny().filter(d=>d>=v.od&&d<=v.do)).size||null;if(v.t==='c'&&v.my)return null;
  const ex=h.ex(v.e);if(!ex)return null;const s=h.entries(ex).filter(e=>e.d>=v.od&&e.d<=v.do).flatMap(e=>e.s).filter(x=>x&&x.r>=1);
  return(v.t==='o'?s.reduce((n,x)=>n+x.r,0):Math.max(0,...s.filter(x=>x.w>0&&(v.t!=='c'||x.r>=v.o)).map(x=>x.w)))||null}
const jeho=v=>{const q=his()[v.u]?.[v.id];return q&&(q.t||'')===(v.t||'')?q:null},dal=(v,q)=>v.t==='c'&&((v.my?q?.pc:skore(v))??0)>=v.w;
// Odměna: výsledek se potvrdí den po dni následujícím po konci, ať oba stihnou dopsat a poslat poslední trénink. Musí zapisovat oba. Za měsíc se odmění nejvýš 4 výzvy.
const XPV={w:100,d:50,l:25,o:25},CAP=4,hotova=v=>v.do<plus(today(),-1);
function vysledek(v,q){const a=skore(v),b=q?.pc??null;if(v.t==='c'?(v.my?b:a)===null:a===null||b===null)return null;const r=v.t==='c'?v.my?'o':a>=v.w?'w':'l':a>b?'w':a<b?'l':'d';
  return{r,a,b,x:mine().filter(y=>y.x>0&&y.do.slice(0,7)===v.do.slice(0,7)).length<CAP?XPV[r]:0,rd:today()}}
const out=()=>mine().filter(v=>v.st!=='x'&&v.do>=plus(today(),-14)).map(v=>[v.id,v.u,v.nm,v.g||'',v.p||'',v.od,v.do,v.t?v.st.toUpperCase():v.st,v.st==='a'?skore(v):null,...(v.t?[v.t,v.w||0,v.o||0]:[])]);
// Co o výzvách se mnou ukazují kamarádi: {u:{id:{…}}}
const his=()=>{const o=store.get('kam-vyz',null);return o&&o.me===h.me()?o.u:{}};
const row=x=>{const t=Array.isArray(x)&&x[7]&&'ZAN'.includes(x[7])?x[9]:'';if(t&&!DR.some(y=>y[0]===t)||t==='c'&&!(x[10]>0&&x[10]<=2000&&Number.isInteger(x[11])&&x[11]>0&&x[11]<=100))return null;return Array.isArray(x)&&/^v[a-z0-9]{6,30}$/.test(x[0])&&x[1]===h.me()&&typeof x[2]==='string'&&x[2].trim()&&D.test(x[5])&&D.test(x[6])&&typeof x[7]==='string'&&x[7].length===1&&(t?'ZAN':'zan').includes(x[7])?{nm:x[2].trim().slice(0,60),g:String(x[3]||'').slice(0,20),p:String(x[4]||'').slice(0,30),od:x[5],do:x[6],st:x[7].toLowerCase(),pc:Number.isFinite(x[8])?x[8]:null,...(t?{t}:{}),...(t==='c'?{w:x[10],o:x[11]}:{})}:null};
// l: [{u, n, v řádky, nebo null když se nepodařilo načíst}]. Vrátí upozornění na to, co je nového.
function take(l){
  const old=his(),u={},ev=[],zas=[],m=new Map(mine().map(v=>[v.id,v]));
  for(const x of l){if(x.v===null){if(old[x.u])u[x.u]=old[x.u];continue}
    const o=u[x.u]={};for(const r of(Array.isArray(x.v)?x.v:[]).slice(0,30)){const q=row(r);if(!q)continue;o[r[0]]=q;if(q.st==='z'&&q.do>=today())zas.push([x,r[0],q]);const v=m.get(r[0]);
      if(!v||v.u!==x.u||v.st!=='z'||(v.t||'')!==(q.t||''))continue;
      if(q.st==='a'){put(v.id,{...own(v),st:'a'});ev.push({v:v.id,n:`${x.n} jde do výzvy`,s:v.nm})}else if(q.st==='n'){put(v.id,{...own(v),st:'n'});ev.push({v:v.id,n:`Výzva odmítnutá: ${x.n}`,s:v.nm})}}}
  // Výzva poslaná znovu má nové id, proto se pozná podle toho, že stejná předchozí zmizela
  for(const[x,id,q]of zas){const o=old[x.u];if(o&&!o[id]&&Object.entries(o).some(([k,y])=>!u[x.u][k]&&y.nm===q.nm&&(y.t||'')===(q.t||'')))ev.push({c:'cek',ck:'v'+id,n:`${x.n} tě znovu vyzývá`,s:q.t==='d'?co(q):q.nm})}
  store.set('kam-vyz',{me:h.me(),u});
  for(const v of mine())if(v.st==='a'&&!v.r&&(hotova(v)||dal(v,jeho(v)))&&v.do>=plus(today(),-14)){const z=vysledek(v,jeho(v));if(!z&&v.k)continue;put(v.id,{...own(v),k:1,...z});
    if(v.t==='c'){const ok=dal(v,jeho(v));ev.push({v:v.id,n:ok?v.my?`${v.n} dal ${cil(v)}`:`Výzva splněná: ${cil(v)}`:`Výzva skončila: ${v.nm}`,s:(ok?v.nm:z?`${cil(v)} nepadlo`:'Bez výsledku, nic není zapsané.')+(z?.x?`, máš +${z.x} XP`:'')});continue}
    ev.push({v:v.id,n:z?.r==='w'?`Vyhráváš výzvu: ${v.nm}`:`Výzva skončila: ${v.nm}`,s:!z?'Bez výsledku, zapisovat musí oba.':(z.r==='w'?`Porážíš kamaráda ${v.n}`:z.r==='d'?`Remíza s kamarádem ${v.n}`:`Výhra pro: ${v.n}`)+(z.x?`, máš +${z.x} XP`:'')})}
  return ev.map(x=>({i:'pohar',g:'kamaradi',c:'vyzva',...x}))}
const nove=()=>{const m=new Set(Object.keys(h.raw('vyzvy')).filter(k=>h.raw('vyzvy')[k])),fr=new Map(h.friends().map(x=>[x.uid,x]));return Object.entries(his()).flatMap(([u,o])=>fr.has(u)?Object.entries(o).filter(([id,q])=>q.st==='z'&&q.do>=today()&&!m.has(id)).map(([id,q])=>({id,u,n:fr.get(u).n,...q})):[])};
const dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'},p1=x=>x===null?'zatím nic':(x>0?'+':x<0?'−':'')+f(Math.abs(x))+' %';
const pic=v=>v.t==='d'?'':h.mini({name:v.nm,group:v.g,pic:v.p}),fmt=(v,x)=>!v.t?p1(x):x===null?'zatím nic':v.t==='o'?pl(x,'opakování','opakování','opakování'):v.t==='d'?pl(x,'trénink','tréninky','tréninků'):f(x)+' kg';
const co=v=>v.t==='c'?`Zvednout ${cil(v)}`:v.t==='v'?'Kdo zvedne víc':v.t==='o'?'Kdo udělá víc opakování':v.t==='d'?'Kdo bude víckrát cvičit':'Kdo se víc zlepší v procentech';
// Co odejde z telefonu. U vah musí být jasně napsané, že jdou ven a kdo se k nim dostane.
const JDE='Dostanou se k ní i tvoji ostatní kamarádi.',ven=(t,my)=>t==='v'?`⚠️ Tady se ukazuje váha. ${my?'Až kamarád výzvu přijme, odejde':'Když přijmeš, odejde'} do služby tvoje nejtěžší váha na tomhle cviku za dobu výzvy. ${JDE}`:t==='c'?my?'Do služby odejde název cviku a zadaná váha, tvoje vlastní váhy ne. Zadanou váhu můžou vidět i tvoji ostatní kamarádi.':`⚠️ Tady se ukazuje váha. Když přijmeš, odejde do služby tvoje nejtěžší váha na tomhle cviku za dobu výzvy. ${JDE}`:t==='o'?'Do služby odejde název cviku, dny a tvůj počet opakování, bez vah.':t==='d'?'Do služby odejdou jen dny výzvy a tvůj počet tréninků.':my?'U cviku bez závaží se počítají opakování. Do služby odejde název cviku, dny a tvoje zlepšení v procentech, bez vah.':'Odejde jen název cviku a tvoje zlepšení v procentech, bez vah.';
const zv=v=>`<section class="fbox zve"><h2>${esc(v.n)} tě vyzývá</h2><div class="cvh">${pic(v)}<p class="x"><b>${esc(v.t==='d'?co(v):v.nm)}</b><br>do ${dm(v.do)}</p></div>${v.t==='d'?'':`<p><b>${esc(co(v))}</b></p>`}<p class="dim">Za ${v.t==='c'?'splnění':'výhru'} je ${XPV.w} XP.${v.t?'':' Váhy si navzájem neukážete.'}</p>${v.t?`<p class="dim">${ven(v.t)}</p>`:''}<div class="two"><button class="go" data-vy="ano" data-id="${v.id}">Přijmout</button><button data-vy="ne" data-id="${v.id}">Odmítnout</button></div></section>`,zvou=()=>nove().map(zv).join('');
// Totéž po jedné pro přehled Čeká na tebe v Kamarádech
const ceka_=()=>nove().map(v=>({k:'v'+v.id,u:v.u,n:v.n,s:'tě vyzývá: '+(v.t==='d'?co(v):v.nm),h:zv(v)}));
function card(v){
  const T=today(),q=jeho(v),a=v.r?v.a:skore(v),b=v.r?v.b:q?.pc??null,end=v.do<T||v.t==='c'&&!!v.r,C=v.t==='c',cx=v.my?b:a,zb=Math.round((asDate(v.do)-asDate(T))/864e5),top=Math.max(1,Math.abs(a||0),Math.abs(b||0));
  const st=v.st==='z'?'Čeká na odpověď':v.st==='n'?'✕ Odmítnuto':C?(cx??0)>=v.w?v.my?`🏆 ${v.n} to dal.`:'🏆 Splněno!':end?'Nepadlo to.':v.my?`${v.n} to má zvednout do ${dm(v.do)}`:`Zvedni to do ${dm(v.do)}`:a===null&&b===null?end?'Nikdo z vás nic nezapsal.':'Zatím bez zápisu od začátku výzvy.':a===b?'Je to nerozhodně.':(a??-1e3)>(b??-1e3)?end?'🏆 Výhra je tvoje.':'Vedeš ty.':end?`Výhra pro: ${v.n}`:`Vede ${v.n}.`;
  const xp=v.st!=='a'?'':v.r?v.x?`Máš +${v.x} XP.`:'XP jsou nejvýš za 4 výzvy v měsíci.':end?hotova(v)?'':'Výsledek a XP se potvrdí zítra, ať oba stihnete dopsat.':C&&v.my?`Za výzvu máš ${XPV.o} XP.`:`Za ${C?'splnění':'výhru'} je ${XPV.w} XP.`;
  const bar=(n,x,me)=>`<li class="${me?'ja':''}"><span class="x"><b>${esc(n)}</b><span class="xpb"><i style="width:${x>0?Math.min(100,x/(C?v.w:top)*100).toFixed(0):0}%"></i></span></span><b class="num">${fmt(v,x)}</b></li>`;
  return`<section class="fbox vyz"><button class="vyo" data-vy="info" data-id="${v.id}" aria-label="Podrobnosti výzvy: ${esc(v.nm)}, ${esc(v.n)}"><div class="cvh">${pic(v)}<h2 class="x">${esc(v.nm)}</h2><small class="dim">${v.st!=='a'?`s kamarádem ${esc(v.n)}`:end?v.do<T?'skončilo '+dm(v.do):'hotovo':zb?`ještě ${pl(zb,'den','dny','dní')}`:'končí dnes'}</small></div><p><b>${esc(v.t==='d'?`do ${dm(v.do)}`:co(v))}</b></p>${v.st==='a'?`<ul class="vyl">${C&&v.my?'':bar('Ty',a,1)}${C&&!v.my?'':bar(v.n,b)}</ul>`:''}<p class="${v.st==='n'?'dim':''}">${esc(st)}${v.st==='a'&&!q?' <span class="dim">Druhá strana výzvu teď neukazuje.</span>':''}${xp?` <b>${xp}</b>`:''}</p><span class="vyi">Podrobnosti${v.st==='z'&&v.my?' a úprava':''} ›</span></button>${jdeZnovu(v)?`<button class="tsave" data-vy="znovu" data-id="${v.id}">Poslat znovu</button>`:''}<button class="bare" data-vy="konec" data-id="${v.id}">${v.st==='z'?'Zrušit':v.st==='n'||end?'Skrýt':'Ukončit výzvu'}</button></section>`}
// Podrobnosti po klepnutí na kartu. Upravit jde jen výzva, kterou druhý ještě nepřijal.
function detail(v){
  const g=$('#ydlg'),q=jeho(v),a=v.r?v.a:skore(v),b=v.r?v.b:q?.pc??null,C=v.t==='c',ceka=v.st==='z',T=today(),zb=Math.round((asDate(v.do)-asDate(T))/864e5),end=v.do<T||C&&!!v.r,uprav=ceka&&v.my&&v.do>=T;
  const vid=C?v.my?`Uvidíš nejtěžší váhu, kterou ${v.n} na tomhle cviku za dobu výzvy dá. Svoji neukazuješ.`:`${v.n} vidí tvoji nejtěžší váhu na tomhle cviku za dobu výzvy. Dostanou se k ní i tvoji ostatní kamarádi.`:v.t==='v'?'Vidíte navzájem svoji nejtěžší váhu na tomhle cviku za dobu výzvy. Tvoji váhu můžou vidět i tvoji ostatní kamarádi.':v.t==='o'?'Vidíte navzájem počet opakování. Váhy ne.':v.t==='d'?'Vidíte navzájem počet tréninků. Nic dalšího.':'Vidíte navzájem jen zlepšení v procentech. Váhy ne.';
  const xp=v.r?v.x?`Máš +${v.x} XP.`:'Bez XP, odmění se nejvýš 4 výzvy v měsíci.':C?v.my?`${v.n} má za splnění ${XPV.w} XP, ty za výzvu ${XPV.o} XP.`:`Za splnění ${XPV.w} XP, když to nepadne ${XPV.l} XP.`:`Výhra ${XPV.w} XP, remíza ${XPV.d}, prohra ${XPV.l}.`;
  const li=(k,t)=>`<li><small>${k}</small><b>${t}</b></li>`;
  g.innerHTML=`<div class="cvh">${pic(v)}<h2 id="y-t" class="x" style="margin:0">${esc(v.nm)}</h2></div><ul class="vyd">${li('O co jde',esc(co(v)))}${li('S kým',esc(v.n))}${li('Kdy',`${dm(v.od)} až ${dm(v.do)}${end?', skončila':zb?`, ještě ${pl(zb,'den','dny','dní')}`:', končí dnes'}`)}${li('Stav',ceka?v.my?`Čeká, až ${esc(v.n)} odpoví`:'Čeká na odpověď':v.st==='n'?'Odmítnutá':end?'Skončila':'Běží')}${v.st==='a'?(C&&v.my?'':li('Ty',fmt(v,a)))+(C&&!v.my?'':li(esc(v.n),fmt(v,b))):''}${li('Odměna',esc(xp))}</ul><p class="dim note">${ceka?'Až to druhá strana přijme: ':''}${esc(vid)}</p>${v.st==='a'&&!end?'<p class="dim note">Přijatá výzva už se nemění, aby to bylo fér. Můžeš ji jen ukončit.</p>':''}
  ${uprav?'<button class="go tsave" data-vd="uprav">Upravit výzvu</button>':''}<div class="row" style="margin-top:14px"><button class="x" data-vd="ne">Zavřít</button><button class="x" data-vd="konec">${ceka?'Zrušit výzvu':v.st==='n'||end?'Skrýt':'Ukončit výzvu'}</button></div>`;
  g.onclick=e=>{const d=e.target.closest('button')?.dataset.vd;if(!d)return;g.close();if(d==='uprav')nova(v.u,v.id);else if(d==='konec')click({vy:'konec',id:v.id})};g.showModal()}
const shown=()=>{const u=new Set(h.friends().map(x=>x.uid));return mine().filter(v=>u.has(v.u)&&v.st!=='x'&&!v.s&&!(v.st==='n'&&!v.my)&&v.do>=plus(today(),-14)).sort((a,b)=>a.do<b.do?-1:1)};
// Souhrn u sbalených výzev
const sou=()=>{const l=shown(),c=l.filter(v=>v.st==='z').length,b=l.filter(v=>v.st==='a'&&!v.r).length;return[b&&pl(b,'běží','běží','běží'),c&&pl(c,'čeká','čekají','čeká')].filter(Boolean).join(', ')};
const html=()=>`${shown().map(card).join('')}<section class="fbox"><p>Vyzvi kamaráda. Vybereš si, jestli rozhodne zlepšení, nejtěžší váha, opakování nebo počet tréninků, nebo mu zadáš váhu, kterou má zvednout.</p><p class="dim">Výhra ${XPV.w} XP, remíza ${XPV.d}, prohra ${XPV.l}. Za zadanou váhu má ${XPV.w} XP ten, kdo ji zvedne. Zapisovat musí oba a odmění se nejvýš ${CAP} výzvy za měsíc.</p><button class="go tsave" data-vy="nova">Nová výzva</button></section>`;
// Čekající nebo odmítnutou výzvu jde po třech dnech poslat znovu, stejně dlouhou a od dneška
const ZNOVU=3,jdeZnovu=v=>v.my&&(v.st==='z'||v.st==='n')&&!v.r&&v.od<=plus(today(),-ZNOVU);
function znovu(v){const id='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),{k,s,...z}=own(v);put(v.id,{...own(v),st:'x'});put(id,{...z,st:'z',od:today(),do:plus(today(),Math.round((asDate(v.do)-asDate(v.od))/864e5))});h.send(`Výzva poslaná znovu: ${v.n}`)}
/* ---------- okna a odpovědi ---------- */
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const list=()=>h.exs().map(ex=>({ex,d:h.entries(ex).filter(rep).at(-1)?.d})).sort((a,b)=>(a.d===undefined)-(b.d===undefined)||((a.d||'')<(b.d||'')?1:-1)).map(x=>x.ex);
const sel=(id,l,on)=>`<select id="${id}">${l.map(([k,n])=>`<option value="${esc(k)}" ${k===on?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
function dlg(html,save){const g=$('#ydlg');g.innerHTML=html;g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('vc'in b.dataset)return g.close();if('vs'in b.dataset)save(g)};g.showModal()}
const btn=t=>`<div class="row" style="margin-top:14px"><button class="x" data-vc>Zavřít</button><button class="x go" data-vs>${t}</button></div>`;
// Tlačítko s kresbou vybraného cviku; otevře výběr z mých cviků i celého katalogu. o: {id} můj cvik, {k} cvik z katalogu
const info=o=>o?.id?h.ex(o.id):o?.k?h.kat(o.k):null;
function pole(g,l,o,done){const b=g.querySelector('#v-e'),draw=()=>{const x=info(o);b.innerHTML=x?`${h.mini(x)}<b>${esc(x.name)}</b><small>Změnit</small>`:'<b>Vybrat cvik</b>'};draw();b.onclick=()=>h.pick(l,o?.id,x=>{o=x;draw();done(o)})}
const POLE='<button class="cvb" id="v-e" type="button"></button>';
const idOf=async o=>o.id||await h.add(o.k);
// Úprava (id): stará výzva se zruší a pošle se nová, takže druhý nikdy nepřijme jinou podobu, než jakou viděl
const ceka=id=>mine().find(v=>v.id===id&&v.st==='z'&&v.my&&his()[v.u]?.[id]?.st!=='a');
function nova(on,id0){const fr=h.friends(),l=list(),S=id0?ceka(id0):null;if(id0&&!S)return h.toast('Tuhle výzvu už upravit nejde');if(!fr.length)return h.toast('Nejdřív si přidej kamaráda');let o=S?.e&&h.ex(S.e)?{id:S.e}:l[0]?{id:l[0].id}:null,busy=0,t=S?.t||'';const dl=S?Math.round((asDate(S.do)-asDate(S.od))/864e5):30;
  dlg(`<h2 id="y-t" style="margin-top:0">${S?'Upravit výzvu':'Nová výzva'}</h2><label class="f">Kamarád${sel('v-u',fr.map(x=>[x.uid,x.n]),on)}</label><div class="f" id="v-tl">O co půjde</div><div class="typs vyt" role="group" aria-labelledby="v-tl">${DR.map(x=>`<button type="button" data-vt="${x[0]}" aria-pressed="${!x[0]}">${x[1]}</button>`).join('')}</div><p class="dim note" id="v-p" aria-live="polite"></p><div class="f" id="v-cv">Cvik${POLE}</div><div class="row" id="v-ci" hidden><label class="f x">Kolik kg<input id="v-w" inputmode="decimal" maxlength="6" autocomplete="off" value="${S?.w?f(S.w):''}"></label><label class="f x">Opakování<input id="v-r" inputmode="numeric" maxlength="3" value="${S?.o||1}" autocomplete="off"></label></div><label class="f">Jak dlouho${sel('v-d',DOBY.map(([k,n])=>[String(k),n]),String(dl))}</label><p class="dim note" id="v-i"></p>${btn(S?'Uložit a poslat':'Vyzvat')}`,async g=>{
    const u=fr.find(x=>x.uid===$('#v-u').value),d=+$('#v-d').value;if(!u||busy)return;if(S&&!ceka(S.id)){g.close();h.send('Výzvu už mezitím někdo změnil');return}const D=t==='d',w=t==='c'?Math.round(parseFloat($('#v-w').value.replace(',','.'))*100)/100:0,n=t==='c'?+$('#v-r').value:0;if(!D&&!o)return h.toast('Vyber cvik');
    if(t==='c'&&!(w>0&&w<=2000)){$('#v-w').focus();return h.toast('Napiš, kolik kg má zvednout')}if(t==='c'&&!(Number.isInteger(n)&&n>0&&n<=100)){$('#v-r').focus();return h.toast('Opakování napiš od 1 do 100')}
    if((D||o.id)&&mine().some(v=>v.id!==S?.id&&v.u===u.uid&&(v.t||'')===t&&(D||v.e===o.id)&&!v.r&&(v.st==='a'||v.st==='z')&&v.do>=today()))return h.toast('Tuhle výzvu už spolu máte');
    busy=1;const ex=D?{id:'',name:'Počet tréninků',group:'',pic:''}:h.ex(await idOf(o));if(!ex)return busy=0;
    const id='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);g.close();if(S){const{id:_,...z}=S;put(S.id,{...z,st:'x'})}
    put(id,{u:u.uid,n:u.n,e:ex.id,nm:ex.name.slice(0,60),g:ex.group,p:ex.pic||'',od:today(),do:plus(today(),d),st:'z',my:1,...(t?{t}:{}),...(t==='c'?{w,o:n}:{})});h.upo({i:'pohar',n:`Výzva ${S?'upravená':'odeslaná'}: ${u.n}`,s:ex.name,g:'kamaradi',c:'vyzva',v:id,r:1});h.send(S?'Výzva upravená':'Výzva odeslaná')});
  const G=$('#ydlg'),typ=()=>{for(const b of G.querySelectorAll('[data-vt]'))b.setAttribute('aria-pressed',b.dataset.vt===t);$('#v-p').textContent=DR.find(x=>x[0]===t)[2];$('#v-cv').hidden=t==='d';$('#v-ci').hidden=t!=='c';$('#v-i').textContent=`${S?`${S.n} uvidí novou podobu a odpoví na ni. `:''}Začíná dnes. ${t==='d'?'':'Cvik, který ještě nemáš, se ti přidá. '}${ven(t,1)}`};
  G.querySelector('.vyt').onclick=e=>{const b=e.target.closest('[data-vt]');if(b){t=b.dataset.vt;typ()}};pole(G,l,o,x=>o=x);typ()}
function prijmout(v){const D=v.t==='d',l=list(),m=l.find(x=>plain(x.name)===plain(v.nm))||v.p&&l.find(x=>x.pic===v.p&&x.group===v.g),k=m?'':h.find(v);let o=m?{id:m.id}:k?{k}:null,busy=0;
  dlg(`<h2 id="y-t" style="margin-top:0">Přijmout výzvu</h2><p><b>${esc(D?co(v):v.nm)}</b> do ${dm(v.do)}${v.t&&!D?`<br>${esc(co(v))}`:''}</p>${D?'':`<div class="f">Který tvůj cvik to je${POLE}</div>`}<p class="dim note">${D?'':'Cvik, který ještě nemáš, se ti přidá. '}${ven(v.t||'')}</p>${btn('Jdu do toho')}`,async g=>{
    if(busy)return;if(!D&&!o)return h.toast('Vyber cvik');busy=1;const ex=D?{id:''}:h.ex(await idOf(o));if(!ex)return busy=0;g.close();put(v.id,{u:v.u,n:v.n,e:ex.id,nm:v.nm,g:v.g,p:v.p,od:v.od,do:v.do,st:'a',...druhy(v)});h.upo({i:'pohar',n:`Jdeš do výzvy s: ${v.n}`,s:v.nm,g:'kamaradi',c:'vyzva',v:v.id,r:1});h.send('Výzva přijatá')});
  if(!D)pole($('#ydlg'),l,o,x=>o=x)}
const druhy=v=>({...(v.t?{t:v.t}:{}),...(v.t==='c'?{w:v.w,o:v.o}:{})});
function click(s){
  if(s.vy==='nova')return nova(s.id);
  const n=nove().find(x=>x.id===s.id);
  if(s.vy==='ano')return n&&prijmout(n);
  if(s.vy==='ne'){if(!n)return;put(n.id,{u:n.u,n:n.n,nm:n.nm,g:n.g,p:n.p,od:n.od,do:n.do,st:'n',...druhy(n)});return h.send('Výzva odmítnutá')}
  const v=mine().find(x=>x.id===s.id);if(!v)return;if(s.vy==='info')return detail(v);if(s.vy==='znovu')return jdeZnovu(v)?znovu(v):undefined;const kon=v.st==='a'&&(v.do<today()||v.r);put(v.id,kon?{...own(v),s:1}:{...own(v),st:'x'});h.send(v.st==='a'&&!kon?'Výzva ukončená':'Hotovo',()=>{put(v.id,own(v));h.send('Výzva vrácená')})}
// Podržení karty výzvy (nabidka.js)
function menu(t){
  const id=t.closest('.vyz')?.querySelector('[data-vy="info"]')?.dataset.id,v=id&&mine().find(x=>x.id===id);if(!v)return null;
  const c=v.st==='z',kon=v.st==='n'||v.do<today()||v.r;
  return{el:t.closest('.vyz'),me:()=>({obr:pic(v),n:v.nm,t:`Výzva s: ${v.n}`,l:[{i:'na',t:'Podrobnosti',f:()=>detail(v)},...(c&&v.my&&v.do>=today()?[{i:'up',t:'Upravit výzvu',f:()=>nova(v.u,v.id)}]:[]),...(jdeZnovu(v)?[{i:'vr',t:'Poslat znovu',s:'Začne běžet od dneška',f:()=>znovu(v)}]:[]),{i:'sm',t:c?'Zrušit výzvu':kon?'Skrýt výzvu':'Ukončit výzvu',s:v.st==='a'&&!kon?'Přijatá výzva už se neupravuje. Ukončení jde hned vrátit':'Hned to jde vrátit',z:1,f:()=>click({vy:'konec',id:v.id})}]})}}
// Z upozornění rovnou podrobnosti výzvy. Starší upozornění id nemají, tam pomůže název cviku, když je taková výzva jen jedna.
function ukaz(id,nm){const l=shown(),m=l.filter(v=>v.nm===nm),v=id?l.find(v=>v.id===id):m.length===1?m[0]:null;if(v)detail(v);else if(id)h.toast('Tahle výzva už v seznamu není')}
return{ukaz,menu,out,take,zvou,cekaji:ceka_,html,sou,click,count:()=>nove().length};
};
