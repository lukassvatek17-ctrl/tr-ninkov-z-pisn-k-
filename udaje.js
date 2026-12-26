/* Okénko u údaje z InBody: co to je, jaké rozmezí je dobré podle věku, pohlaví a výšky a kde v něm člověk je.
   Rozmezí jsou z listu InBody 270 a z prací uvedených u každého údaje. Kde spolehlivé rozmezí není, napíše se to a pruh se neukáže.
   List si běžnou váhu počítá z výšky (BMI 22 u mužů, 21,5 u žen) a z ní běžný tuk (15 a 23 %), hmotu bez tuku a vodu. Stejně se to počítá i tady. */
const UDAJE=h=>{
const{$,esc,f,isN,today}=h;
const LIST=['list InBody 270','https://www.inbody.cz/katalog_inbody270.pdf'],BODY=['InBody, výpočet bodů','https://lbwebfaq.inbodyusa.com/support/solutions/articles/69000810923-how-is-inbody-score-calculated'],VYKLAD=['InBody, výklad listu','https://infrabooking.jyu.fi/kokvar/tilakuvat/jyuinfra/250214093431_resultsheetinterpretation.pdf'],
  TUK=['tabulka podle Gallaghera (NIH, WHO)','https://pmc.ncbi.nlm.nih.gov/articles/PMC5349253/table/table001'],SVAL=['evropská pracovní skupina EWGSOP2','https://pmc.ncbi.nlm.nih.gov/articles/PMC9219260/table/tbl2'],UHEL=['Campa 2023, 4 367 zdravých dospělých','https://iris.unito.it/retrieve/handle/2318/1948551/1220674/Campa+2023+CN.pdf'];
const PRUM=['průměry 468 lidí podle věku (Janssen 2000, Healthline)','https://www.healthline.com/health/muscle-mass-percentage'],SEGM=['InBody, průvodce listem','https://cdn.shopify.com/s/files/1/0611/7153/1933/files/The_Professional_Guide_to_the_InBody_Result_Sheet.pdf'];
// Kolik procent váhy tvoří svaly v průměru: [od, do věku, muži, ženy]
const SV=[[18,35,[40,44],[31,33]],[36,55,[36,40],[29,31]],[56,75,[32,35],[27,30]]];
// Zdravé procento tuku podle věku: [od, do věku, muži, ženy]
const VEK=[[20,39,[8,20],[21,33]],[40,59,[11,22],[23,34]],[60,79,[13,25],[24,36]]];
const SEG={ruka_l:'levé ruce',ruka_p:'pravé ruce',trup:'trupu',noha_l:'levé noze',noha_p:'pravé noze'};
/* co: vysvětlení, r: [od, do], g: 1 víc je líp, -1 míň je líp, pro: pro koho rozmezí platí, p: poznámka, z: zdroje, chce: co chybí v profilu (s pohlaví, r rok, v výška) */
function udaj(k,v,o){
  const m=o.pohlavi==='m',s=m||o.pohlavi==='z',kdo=m?'pro muže':'pro ženy',age=isN(o.rok)?+today().slice(0,4)-o.rok:null,vys=isN(o.vyska)&&o.vyska>0?o.vyska/100:null,
    norm=s&&vys?(m?22:21.5)*vys*vys:null,ffm=norm&&norm*(m?.85:.77),pas=(a,x)=>a&&[a*(1-x),a*(1+x)],vyska=norm?`${kdo} s výškou ${f(o.vyska)} cm`:'',vek=T=>age===null||!s?null:T.find(q=>age>=q[0]&&age<=q[1])||null,tukN=isN(v.tuk_pct)&&s&&v.tuk_pct<=(vek(VEK)?.[m?2:3][1]??(m?20:28)),kg1=q=>f(Math.round(q*10)/10);
  const seg=/^(tuk_)?(ruka_l|ruka_p|trup|noha_l|noha_p)(_kg|_pct)?$/.exec(k);
  if(seg){const T=!!seg[1],ruka=seg[2].startsWith('ruka'),pk=(seg[1]||'')+seg[2],w=h.hodn(v,seg[1]||'',seg[2]),kg=v[pk+'_kg'],pc=v[pk+'_pct'],bez=isN(kg)&&isN(pc)&&pc>0?kg/pc*100:null,q=x=>(x<2?x.toFixed(2):x.toFixed(1)).replace('.',','),
    bezne=bez?`Běžné pro tvoji výšku a pohlaví je <b class="num">${q(bez)} kg</b>, ty máš <b class="num">${f(kg)} kg</b>.${T||!ruka?` V normě je ${q(bez*(T?.8:.9))} až ${q(bez*(T?1.6:1.1))} kg.`:''} Věk InBody u částí těla nebere v úvahu.`:'';
    return{n:`${T?'Tuk':'Svaly'} v ${SEG[seg[2]]}`,k:pk+'_pct',u:'%',vedle:isN(v[pk+'_kg'])?f(v[pk+'_kg'])+' kg':'',g:T?-1:1,bezne,z:[LIST,SEGM],
      co:T?'Kolik tuku je v téhle části těla. 100 % je běžné množství pro tvoji výšku a pohlaví. Přístroj tuk po částech jen odhaduje.':'Kolik svalů a další hmoty bez tuku je v téhle části těla. 100 % je běžné množství pro tvoji výšku a pohlaví.',
      ...(T?{r:[80,160]}:ruka?{w,p:'Přesnou hranici pro ruce výrobce neuvádí, proto se ukazuje jen hodnocení z listu.'}:{r:[90,110]}),...(T||seg[2]==='trup'?{}:{p:(ruka?'Přesnou hranici pro ruce výrobce neuvádí, proto se ukazuje jen hodnocení. ':'')+'Hlídej hlavně, aby levá a pravá strana byly podobné.'})}}
  return{
  vaha_kg:{n:'Váha',u:'kg',sv:tukN,co:'Celá tvoje váha v den měření. Sama neřekne, kolik z ní jsou svaly a kolik tuk.',r:pas(norm,.15),pro:vyska,p:'Kdo má hodně svalů, bývá nad rozmezím, i když tuku moc nemá.',z:[LIST],chce:'sv'},
  svaly_kg:(()=>{const x=vek(SV),pr=x?.[m?2:3],w=v.vaha_kg,r=pr&&isN(w)?[w*pr[0]/100,w*pr[1]/100]:null;
    return{n:'Kosterní svaly',u:'kg',g:1,co:'Svaly, které zatěžuješ tréninkem. Nejsou v tom vnitřní orgány ani srdce.',r,prum:1,pro:r?`${kdo}, ${x[0]} až ${x[1]} let, s tvojí váhou`:'',
      bezne:r&&isN(v.svaly_kg)?`Svaly dělají <b class="num">${kg1(v.svaly_kg/w*100)} %</b> tvojí váhy, průměr je ${pr[0]} až ${pr[1]} %.`:'',
      p:r?'Je to průměr, ne doporučení. Měřili ho jiným přístrojem, proto ber rozdíl přibližně. Podle výšky to má list v pruhu, kde 100 % je běžné množství.':'Na listu to ukazuje pruh, kde 100 % je běžné množství pro tvoji výšku. Důležité je, jestli číslo mezi skeny roste.',z:r?[PRUM]:[LIST],chce:'sr'}})(),
  tuk_kg:{n:'Tělesný tuk v kilech',u:'kg',malo:1,g:-1,co:'Kolik kilogramů z tvojí váhy je tuk. Trochu ho tělo potřebuje pro hormony a orgány.',r:norm&&[norm*(m?.15:.23)*.8,norm*(m?.15:.23)*1.6],pro:vyska,bezne:(x=>x&&isN(v.vaha_kg)?`Podle věku je pro tebe zdravých ${x[m?2:3].join(' až ')} % tuku, to je při tvojí váze ${kg1(v.vaha_kg*x[m?2:3][0]/100)} až ${kg1(v.vaha_kg*x[m?2:3][1]/100)} kg.`:'')(vek(VEK)),z:[LIST,TUK],chce:'svr'},
  tuk_pct:(()=>{const x=age===null?null:VEK.find(q=>age>=q[0]&&age<=q[1]),r=s&&x?x[m?2:3]:s&&(age===null||age>=18)?(m?[10,20]:[18,28]):null;
    return{n:'Procento tuku',u:'%',malo:1,g:-1,co:'Kolik procent tvojí váhy je tuk. Pro postavu a zdraví řekne víc než samotná váha.',r,pro:s?x?`${kdo}, ${x[0]} až ${x[1]} let`:kdo:'',p:s&&x?`List InBody věk nerozlišuje a má pro všechny ${m?'muže 10 až 20':'ženy 18 až 28'} %.`:age!==null&&age<18?'Pro mladší 18 let platí jiné tabulky, proto tu rozmezí není.':'',z:x&&s?[TUK,LIST]:[LIST],chce:'sr'}})(),
  bez_tuku_kg:{n:'Hmota bez tuku',u:'kg',g:1,co:'Všechno kromě tuku: svaly, voda, kosti a orgány.',r:pas(ffm,.1),pro:vyska,p:'Nad rozmezím bývají lidé, kteří posilují.',z:[LIST],chce:'sv'},
  voda_l:{n:'Voda v těle',u:'l',co:'Kolik vody je v celém těle. Nejvíc je jí ve svalech, proto s nimi roste.',r:ffm&&pas(ffm*.7345,.1),pro:vyska,p:'Nad rozmezím bývají lidé s víc svaly. Číslo se mění i podle toho, kolik tekutin máš zrovna v sobě.',z:[LIST],chce:'sv'},
  bilkoviny_kg:{n:'Bílkoviny',u:'kg',g:1,co:'Stavební materiál svalů a buněk, který máš v těle. Není to bílkovina, kterou jíš.',p:'Rozmezí podle tvojí výšky má list v závorce vedle čísla. Kdo má víc svalů, má ho vyšší.',z:[LIST]},
  mineraly_kg:{n:'Minerály',u:'kg',co:'Hlavně minerály v kostech, zbytek je v tělesných tekutinách.',p:'Rozmezí podle tvojí výšky má list v závorce vedle čísla. Hustotu kostí to neměří.',z:[LIST]},
  skore:{n:'Skóre InBody',u:'bodů',g:1,co:'Známka za poměr svalů a tuku. Základ je 80, za víc svalů se body přičítají, za tuk navíc nebo málo svalů odečítají.',r:[70,90],p:'Kdo má hodně svalů, může mít i přes 100. Skóre nerozlišuje věk.',z:[BODY,VYKLAD]},
  bmi:{n:'BMI',u:'',sv:tukN,co:'Váha vydělená druhou mocninou výšky. Nepozná, jestli vážíš víc kvůli svalům, nebo kvůli tuku.',r:age!==null&&age<18?null:[18.5,25],pro:'pro dospělé, muže i ženy',p:age!==null&&age<18?'Pro mladší 18 let platí jiné tabulky, proto tu rozmezí není.':isN(v.bmi)&&v.bmi>25&&tukN?'Tuku nemáš moc, takže vyšší BMI dělají nejspíš hlavně svaly. Řiď se radši procentem tuku.':'U svalnatého člověka vychází vyšší, než odpovídá jeho tuku. Řiď se radši procentem tuku.',z:[LIST]},
  smi:{n:'Index svalů (SMI)',u:'kg/m²',g:1,co:'Svaly rukou a nohou přepočítané na výšku. Ukáže, jestli máš svalů dost.',r:s?[m?7:5.7,null]:null,pro:kdo,p:'Pod hranicí je svalů málo, hlídá se to hlavně u starších lidí. Horní hranice není. Podle věku se hranice nemění.',z:[SVAL],chce:'s'},
  utrobni_tuk:{n:'Útrobní tuk',u:'úroveň',g:-1,co:'Tuk uvnitř břicha kolem orgánů. Není vidět, ale pro zdraví je horší než ten pod kůží.',r:[1,9],pro:'pro muže i ženy',p:'Od úrovně 10 už je vysoký.',z:[LIST]},
  pas_boky:{n:'Poměr pasu a boků',u:'',g:-1,co:'Obvod pasu dělený obvodem boků. Ukazuje, jestli se tuk ukládá na břiše. Přístroj ho odhaduje, neměří metrem.',r:s?m?[.8,.9]:[.75,.85]:null,pro:kdo,z:[LIST],chce:'s'},
  obezita_pct:{n:'Stupeň obezity',u:'%',sv:tukN,co:'Není to procento tuku. Je to tvoje váha proti běžné váze pro tvoji výšku, 100 % je přesně běžná váha.',r:[90,110],pro:'pro muže i ženy',p:isN(v.obezita_pct)&&v.obezita_pct>110&&tukN?'Tuku nemáš moc, takže vyšší číslo dělají nejspíš hlavně svaly. Stejně jako BMI svaly od tuku nepozná.':'Stejně jako BMI nepozná svaly od tuku, takže svalnatému člověku vychází vysoké.',z:[LIST]},
  faze:(()=>{const st=s?age!==null&&age>=20&&age<=30?[m?7.3:6.2,'zdraví '+(m?'muži':'ženy')+' ve věku 20 až 30 let']:age!==null&&age>60?[m?6.2:5.8,'zdraví '+(m?'muži':'ženy')+' nad 60 let']:[m?6.9:6.1,'zdraví '+(m?'muži':'ženy')+' od 18 do 65 let']:null;
    return{n:'Fázový úhel',u:'°',g:1,co:'Jak tělem prochází slabý proud. Vyšší číslo obvykle znamená zdravější buňky a víc svalů, s věkem klesá.',st,p:'Pevná hranice dobrého a špatného není, tohle je jen porovnání s ostatními. Měřili je jiným přístrojem, proto ber rozdíl přibližně.',z:[UHEL],chce:'sr'}})(),
  bmr_kcal:{n:'Bazál',u:'kcal',co:'Kolik energie tělo spálí za den samo, i když jen ležíš. Počítá se z hmoty bez tuku, takže se svaly roste.',p:'Není to číslo, které by mělo být co nejvyšší. Rozmezí pro tebe má list v závorce vedle čísla. K jídlu se přičítá ještě pohyb.',z:[LIST]},
  prijem_kcal:{n:'Doporučený příjem',u:'kcal',co:'Kolik kalorií za den ti navrhuje přístroj. Neví, kolik cvičíš.',p:'Rozmezí se tu neporovnává. Přesnější je sledovat, co s tvojí váhou dělá skutečné jídlo.',z:[LIST]},
  cil_kg:{n:'Cílová váha',u:'kg',co:'Váha, kterou přístroj navrhuje podle tvých svalů a běžného množství tuku.',p:'Je to návrh přístroje, tvůj cíl může být jiný.',z:[LIST]},
  zmena_vaha:{n:'Doporučená změna váhy',u:'kg',zn:1,co:'Kolik kil podle přístroje chybí nebo přebývá do cílové váhy.',p:'Minus znamená shodit, plus přibrat. Je to jen návrh přístroje.',z:[LIST]},
  zmena_tuk:{n:'Doporučená změna tuku',u:'kg',zn:1,co:'Kolik tuku navrhuje přístroj shodit nebo přibrat, aby byl na běžném množství.',p:'Minus znamená shodit. Je to jen návrh přístroje.',z:[LIST]},
  zmena_svaly:{n:'Doporučená změna svalů',u:'kg',zn:1,co:'Kolik svalů navrhuje přístroj přidat. Nula znamená, že jich máš podle něj dost.',p:'Nabírat můžeš dál, je to jen návrh přístroje.',z:[LIST]}}[k]||null}
// Pruh pod, v rozmezí, nad. Bez horní hranice má jen dvě části.
function pruh(x,v){
  const[a,b]=x.r,c=b===null?a*1.6:b,d=c-a,lo=b===null?a*.7:Math.max(0,a-d*.8),hi=b===null?c:c+d*.8,pc=q=>((Math.min(hi,Math.max(lo,q))-lo)/(hi-lo)*100).toFixed(1),z=q=>f(q<2?Math.round(q*100)/100:Math.round(q*10)/10);
  return`<div class="upr2" role="img" aria-label="Rozmezí ${b===null?'od '+z(a):z(a)+' až '+z(b)}"><div class="ub"><i class="${x.g===-1&&!x.malo?'d':''}" style="width:${pc(a)}%"></i><i class="n" style="width:${(pc(c)-pc(a)).toFixed(1)}%"></i><i class="${x.g===1?'d':'g'in x||'sv'in x&&!x.sv?'':'k'}"></i>${isN(v)?`<b style="left:${pc(v)}%"></b>`:''}</div><div class="uc num"><span style="left:${pc(a)}%">${z(a)}</span>${b===null?'':`<span style="left:${pc(b)}%">${z(b)}</span>`}</div></div>`}
// Hodnocení: [slovo, barva]. ok = dobré, po = horší, ne = samo o sobě ani dobré, ani špatné
function verdikt(x,v){
  if(x.w){const d=x.w==='norm'||(x.w==='nad')===(x.g===1);return[`${{pod:'Pod normou',norm:'V normě',nad:'Nad normou'}[x.w]}`,d?'ok':'po']}
  if(x.st){const d=Math.round((v-x.st[0])*10)/10;return d?[`${f(Math.abs(d))}° ${d>0?'nad':'pod'} průměrem`,d>0?'ok':'ne']:['Přesně průměr','ok']}
  if(!x.r)return null;const[a,b]=x.r,e=1e-9;
  if(v<a-e)return x.prum?['Pod průměrem','po']:x.malo?['Pod zdravým rozmezím','po']:x.g===-1?['Pod rozmezím, to nevadí','ok']:['Pod rozmezím','po'];
  if(b!==null&&v>b+e)return x.prum?['Nad průměrem','ok']:x.g===1?['Nad rozmezím, to je v pořádku','ok']:x.g===-1?['Nad rozmezím','po']:x.sv?['Nad rozmezím, ale tuk máš v pořádku','ne']:'sv'in x?['Nad rozmezím','po']:['Nad rozmezím, to nevadí','ne'];
  return[b===null?'Svalů máš dost':x.prum?'V průměru':'V dobrém rozmezí','ok']}
function otevri(k){
  const g=$('#idlg'),l=h.sken(k),o=h.profil(),x=udaj(k,l?.v||{},o);if(!x)return;const kk=x.k||k,v=l?.v[kk],ma=isN(v),V=ma?verdikt(x,v):null,c=[...x.chce||''].filter(q=>({s:!['m','z'].includes(o.pohlavi),r:!isN(o.rok),v:!isN(o.vyska)})[q]),z=q=>f(Math.round(q*10)/10),z2=q=>q<2?f(Math.round(q*100)/100):z(q);
  g.innerHTML=`<h2 id="i-t" tabindex="-1">${esc(x.n)}</h2>${V?`<p class="uv ${V[1]}">${V[1]==='ok'?'<b>✓ Dobré</b> ':V[1]==='po'?'<b>✗ Horší</b> ':''}<span>${V[0]}</span></p>`:''}<p>${x.co}</p>
  <div class="uh"><small>${ma?`Tvoje hodnota, sken ${h.dmy(l.d)}`:'Tvoje hodnota'}</small><b class="num">${ma?(x.zn&&v>0?'+':x.u==='úroveň'?'Úroveň ':'')+f(v)+(x.u&&x.u!=='úroveň'?`<i>${x.u==='°'?'°':' '+x.u}</i>`:''):'zatím chybí'}</b>${x.vedle?`<small class="num">${x.vedle}</small>`:''}</div>
  ${x.r?pruh(x,v)+`<p class="um">${x.prum?'Průměr':'Dobré rozmezí'}${x.pro?' '+x.pro:''}: <b class="num">${x.r[1]===null?`${z2(x.r[0])} a víc`:`${z2(x.r[0])} až ${z2(x.r[1])}`}${x.u&&x.u!=='úroveň'?' '+x.u:''}</b></p>`:x.st?`<p class="um">Průměr, ${x.st[1]}: <b class="num">${f(x.st[0])}°</b></p>`:''}
  ${x.bezne?`<p>${x.bezne}</p>`:''}${x.p?`<p>${x.p}</p>`:''}
  ${c.length?`<form class="uf" novalidate><b>Doplň ${c.map(q=>({s:'pohlaví',r:'rok narození',v:'výšku'})[q]).join(c.length>2?', ':' a ')}, ať ti ukážu rozmezí pro tebe</b>${c.includes('s')?'<label class="f">Pohlaví<select id="u-s"><option value="">Vyber</option><option value="m">Muž</option><option value="z">Žena</option></select></label>':''}${c.includes('r')?'<label class="f">Rok narození<input id="u-r" inputmode="numeric" autocomplete="off" placeholder="2000"></label>':''}${c.includes('v')?'<label class="f">Výška (cm)<input id="u-v" inputmode="numeric" autocomplete="off" placeholder="180"></label>':''}<p id="u-e" class="er" role="alert"></p><button class="tsave">Uložit</button></form>`:''}
  <p class="dim note">Zdroj: ${x.z.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(', ')}. Je to orientační a nenahrazuje to lékaře.</p>
  <div class="row" style="margin-top:14px"><button class="x" data-i="e">${ma?'Opravit číslo':'Zapsat číslo'}</button><button class="x go" data-i="ok">Rozumím</button></div>`;
  g.onclick=e=>{if(e.target===g)return g.close();const b=e.target.closest('[data-i]');if(!b)return;g.close();if(b.dataset.i==='e')h.oprav(k.replace(/^((?:tuk_)?(?:ruka|noha|trup).*)_(kg|pct)$/,'$1'))};
  g.onsubmit=e=>{e.preventDefault();const val=i=>$(i)?.value.trim()??null,s=val('#u-s'),r=val('#u-r'),w=val('#u-v'),Y=+today().slice(0,4),er=t=>void($('#u-e').textContent=t);
    if(s==='')return er('Vyber pohlaví.');if(r!==null&&!(/^\d{4}$/.test(r)&&+r>=Y-100&&+r<=Y-10))return er('Rok narození: zkontroluj číslo.');if(w!==null&&!(/^\d+$/.test(w)&&+w>=100&&+w<=250))return er('Výška: napiš celé centimetry, třeba 180.');
    h.uloz([...(s?[['pohlavi',s]]:[]),...(r?[['rok',+r]]:[]),...(w?[['vyska',+w]]:[])]);otevri(k)};
  if(!g.open)g.showModal();g.scrollTop=0;$('#i-t').focus({preventScroll:true})}
return{otevri,udaj,ma:k=>!!udaj(k,{},{})};
};
