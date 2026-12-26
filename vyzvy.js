/* Výzvy mezi dvěma kamarády: kdo se za dobu výzvy víc zlepší na jednom cviku, v procentech.
   Moje strana je v telo/vyzvy, log podle id: {u kamarád, n přezdívka, e můj cvik, nm název, g partie, p obrázek, od, do, st, my, k, r, x, rd, s}.
   st: z čeká na odpověď, a běží, n odmítnutá, x ukončená mnou; my = zval jsem já; k = konec už byl oznámený,
   r = výsledek (w výhra, d remíza, l prohra), a, b = moje a jeho procenta, x = XP za něj, rd = kdy se potvrdil, s = po skončení schovaná.
   Kamarád vidí přes sdilene/ jen název cviku, dny, stav a moje procenta, žádné váhy. Přijetí je, když stejné id ukáže i druhý. */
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
// Odměna: výsledek se potvrdí den po dni následujícím po konci, ať oba stihnou dopsat a poslat poslední trénink. Musí zapisovat oba. Za měsíc se odmění nejvýš 4 výzvy.
const XPV={w:100,d:50,l:25},CAP=4,hotova=v=>v.do<plus(today(),-1);
function vysledek(v,q){const a=pct(v),b=q?.pc??null;if(a===null||b===null)return null;const r=a>b?'w':a<b?'l':'d';
  return{r,a,b,x:mine().filter(y=>y.x>0&&y.do.slice(0,7)===v.do.slice(0,7)).length<CAP?XPV[r]:0,rd:today()}}
const out=()=>mine().filter(v=>v.st!=='x'&&v.do>=plus(today(),-14)).map(v=>[v.id,v.u,v.nm,v.g||'',v.p||'',v.od,v.do,v.st,v.st==='a'?pct(v):null]);
// Co o výzvách se mnou ukazují kamarádi: {u:{id:{…}}}
const his=()=>{const o=store.get('kam-vyz',null);return o&&o.me===h.me()?o.u:{}};
const row=x=>Array.isArray(x)&&/^v[a-z0-9]{6,30}$/.test(x[0])&&x[1]===h.me()&&typeof x[2]==='string'&&x[2].trim()&&D.test(x[5])&&D.test(x[6])&&'zan'.includes(x[7])&&x[7]?{nm:x[2].trim().slice(0,60),g:String(x[3]||'').slice(0,20),p:String(x[4]||'').slice(0,30),od:x[5],do:x[6],st:x[7],pc:Number.isFinite(x[8])?x[8]:null}:null;
// l: [{u, n, v řádky, nebo null když se nepodařilo načíst}]. Vrátí upozornění na to, co je nového.
function take(l){
  const old=his(),u={},ev=[],m=new Map(mine().map(v=>[v.id,v]));
  for(const x of l){if(x.v===null){if(old[x.u])u[x.u]=old[x.u];continue}
    const o=u[x.u]={};for(const r of(Array.isArray(x.v)?x.v:[]).slice(0,30)){const q=row(r);if(!q)continue;o[r[0]]=q;const v=m.get(r[0]);
      if(!v||v.u!==x.u||v.st!=='z')continue;
      if(q.st==='a'){put(v.id,{...own(v),st:'a'});ev.push({n:`${x.n} jde do výzvy`,s:v.nm})}else if(q.st==='n'){put(v.id,{...own(v),st:'n'});ev.push({n:`Výzva odmítnutá: ${x.n}`,s:v.nm})}}}
  store.set('kam-vyz',{me:h.me(),u});
  for(const v of mine())if(v.st==='a'&&!v.r&&hotova(v)&&v.do>=plus(today(),-14)){const z=vysledek(v,u[v.u]?.[v.id]);if(!z&&v.k)continue;put(v.id,{...own(v),k:1,...z});
    ev.push({n:z?.r==='w'?`Vyhráváš výzvu: ${v.nm}`:`Výzva skončila: ${v.nm}`,s:!z?'Bez výsledku, zapisovat musí oba.':(z.r==='w'?`Porážíš kamaráda ${v.n}`:z.r==='d'?`Remíza s kamarádem ${v.n}`:`Výhra pro: ${v.n}`)+(z.x?`, máš +${z.x} XP`:'')})}
  return ev.map(x=>({i:'pohar',g:'kamaradi',...x}))}
const nove=()=>{const m=new Set(Object.keys(h.raw('vyzvy')).filter(k=>h.raw('vyzvy')[k])),fr=new Map(h.friends().map(x=>[x.uid,x]));return Object.entries(his()).flatMap(([u,o])=>fr.has(u)?Object.entries(o).filter(([id,q])=>q.st==='z'&&q.do>=today()&&!m.has(id)).map(([id,q])=>({id,u,n:fr.get(u).n,...q})):[])};
const dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'},p1=x=>x===null?'zatím nic':(x>0?'+':x<0?'−':'')+f(Math.abs(x))+' %';
const pic=v=>h.mini({name:v.nm,group:v.g,pic:v.p});
const zvou=()=>nove().map(v=>`<section class="fbox zve"><h2>${esc(v.n)} tě vyzývá</h2><div class="cvh">${pic(v)}<p class="x"><b>${esc(v.nm)}</b><br>do ${dm(v.do)}</p></div><p class="dim">Kdo se víc zlepší v procentech. Za výhru je ${XPV.w} XP. Váhy si navzájem neukážete.</p><div class="two"><button class="go" data-vy="ano" data-id="${v.id}">Přijmout</button><button data-vy="ne" data-id="${v.id}">Odmítnout</button></div></section>`).join('');
function card(v){
  const T=today(),q=his()[v.u]?.[v.id],a=v.r?v.a:pct(v),b=v.r?v.b:q?.pc??null,end=v.do<T,zb=Math.round((asDate(v.do)-asDate(T))/864e5),top=Math.max(1,Math.abs(a||0),Math.abs(b||0));
  const st=v.st==='z'?'Čeká na odpověď':v.st==='n'?'✕ Odmítnuto':a===null&&b===null?end?'Nikdo z vás nic nezapsal.':'Zatím bez zápisu od začátku výzvy.':a===b?'Je to nerozhodně.':(a??-1e3)>(b??-1e3)?end?'🏆 Výhra je tvoje.':'Vedeš ty.':end?`Výhra pro: ${v.n}`:`Vede ${v.n}.`;
  const xp=v.st!=='a'?'':v.r?v.x?`Máš +${v.x} XP.`:'XP jsou nejvýš za 4 výzvy v měsíci.':end?hotova(v)?'':'Výsledek a XP se potvrdí zítra, ať oba stihnete dopsat.':`Za výhru je ${XPV.w} XP.`;
  const bar=(n,x,me)=>`<li class="${me?'ja':''}"><span class="x"><b>${esc(n)}</b><span class="xpb"><i style="width:${x>0?(x/top*100).toFixed(0):0}%"></i></span></span><b class="num">${p1(x)}</b></li>`;
  return`<section class="fbox vyz"><div class="cvh">${pic(v)}<h2 class="x">${esc(v.nm)}</h2><small class="dim">${v.st!=='a'?`s kamarádem ${esc(v.n)}`:end?'skončilo '+dm(v.do):zb?`ještě ${pl(zb,'den','dny','dní')}`:'končí dnes'}</small></div>${v.st==='a'?`<ul class="vyl">${bar('Ty',a,1)}${bar(v.n,b)}</ul>`:''}<p class="${v.st==='n'?'dim':''}">${esc(st)}${v.st==='a'&&!q?' <span class="dim">Druhá strana výzvu teď neukazuje.</span>':''}${xp?` <b>${xp}</b>`:''}</p><button class="bare" data-vy="konec" data-id="${v.id}">${v.st==='z'?'Zrušit':v.st==='n'||end?'Skrýt':'Ukončit výzvu'}</button></section>`}
const shown=()=>{const u=new Set(h.friends().map(x=>x.uid));return mine().filter(v=>u.has(v.u)&&v.st!=='x'&&!v.s&&!(v.st==='n'&&!v.my)&&v.do>=plus(today(),-14)).sort((a,b)=>a.do<b.do?-1:1)};
const html=()=>`<h2>⚔️ Kdo se víc zlepší</h2>${shown().map(card).join('')}<section class="fbox"><p>Vyzvi kamaráda na jeden cvik. Vyhraje, kdo se víc zlepší v procentech, takže je jedno, kdo zvedá víc.</p><p class="dim">Výhra ${XPV.w} XP, remíza ${XPV.d}, prohra ${XPV.l}. Zapisovat musí oba a odmění se nejvýš ${CAP} výzvy za měsíc.</p><button class="go tsave" data-vy="nova">Nová výzva</button></section>`;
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
function nova(on){const fr=h.friends(),l=list();if(!fr.length)return h.toast('Nejdřív si přidej kamaráda');let o=l[0]?{id:l[0].id}:null,busy=0;
  dlg(`<h2 id="y-t" style="margin-top:0">Nová výzva</h2><label class="f">Kamarád${sel('v-u',fr.map(x=>[x.uid,x.n]),on)}</label><div class="f">Cvik${POLE}</div><label class="f">Jak dlouho${sel('v-d',DOBY.map(([k,n])=>[String(k),n]),'30')}</label><p class="dim note">Začíná dnes. Cvik, který ještě nemáš, se ti přidá. U cviku bez závaží se počítají opakování. Do služby odejde název cviku, dny a tvoje zlepšení v procentech, bez vah.</p>${btn('Vyzvat')}`,async g=>{
    const u=fr.find(x=>x.uid===$('#v-u').value),d=+$('#v-d').value;if(!u||busy)return;if(!o)return h.toast('Vyber cvik');
    if(o.id&&mine().some(v=>v.u===u.uid&&v.e===o.id&&(v.st==='a'||v.st==='z')&&v.do>=today()))return h.toast('Tuhle výzvu už spolu máte');
    busy=1;const ex=h.ex(await idOf(o));if(!ex)return busy=0;
    const id='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);g.close();
    put(id,{u:u.uid,n:u.n,e:ex.id,nm:ex.name.slice(0,60),g:ex.group,p:ex.pic||'',od:today(),do:plus(today(),d),st:'z',my:1});h.upo({i:'pohar',n:`Výzva odeslaná: ${u.n}`,s:ex.name,g:'kamaradi',r:1});h.send('Výzva odeslaná')});
  pole($('#ydlg'),l,o,x=>o=x)}
function prijmout(v){const l=list(),m=l.find(x=>plain(x.name)===plain(v.nm))||v.p&&l.find(x=>x.pic===v.p&&x.group===v.g),k=m?'':h.find(v);let o=m?{id:m.id}:k?{k}:null,busy=0;
  dlg(`<h2 id="y-t" style="margin-top:0">Přijmout výzvu</h2><p><b>${esc(v.nm)}</b> do ${dm(v.do)}</p><div class="f">Který tvůj cvik to je${POLE}</div><p class="dim note">Cvik, který ještě nemáš, se ti přidá. Odejde jen název cviku a tvoje zlepšení v procentech, bez vah.</p>${btn('Jdu do toho')}`,async g=>{
    if(busy)return;if(!o)return h.toast('Vyber cvik');busy=1;const ex=h.ex(await idOf(o));if(!ex)return busy=0;g.close();put(v.id,{u:v.u,n:v.n,e:ex.id,nm:v.nm,g:v.g,p:v.p,od:v.od,do:v.do,st:'a'});h.upo({i:'pohar',n:`Jdeš do výzvy s: ${v.n}`,s:v.nm,g:'kamaradi',r:1});h.send('Výzva přijatá')});
  pole($('#ydlg'),l,o,x=>o=x)}
function click(s){
  if(s.vy==='nova')return nova(s.id);
  const n=nove().find(x=>x.id===s.id);
  if(s.vy==='ano')return n&&prijmout(n);
  if(s.vy==='ne'){if(!n)return;put(n.id,{u:n.u,n:n.n,nm:n.nm,g:n.g,p:n.p,od:n.od,do:n.do,st:'n'});return h.send('Výzva odmítnutá')}
  const v=mine().find(x=>x.id===s.id);if(!v)return;put(v.id,v.st==='a'&&v.do<today()?{...own(v),s:1}:{...own(v),st:'x'});h.send(v.st==='a'&&v.do>=today()?'Výzva ukončená':'Hotovo',()=>{put(v.id,own(v));h.send('Výzva vrácená')})}
return{out,take,zvou,html,click,count:()=>nove().length};
};
