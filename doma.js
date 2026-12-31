/* Domácí cvičení: co má člověk doma (telo/nastaveni d_<věc> = 1, váhy dv_<věc> = [kg]), které cviky s tím jdou a žebříky od lehčího cviku k těžšímu.
   Bez vybraného vybavení zůstává v políčku Doma jen cvičení s vlastní vahou. */
const DOMACI=h=>{
const{$,esc,f,isN,num,telo,FIG,plain}=h,sada=s=>new Set(s.split(' '));
// [klíč, název, kresba, zadávají se u něj váhy]
const VYB=[['cinky','Malé činky','curldb',1],['kb','Kettlebell','goodkb',1],['guma','Odporová guma','glat'],['batoh','Batoh s knihami','bsquat',1],['hrazda','Hrazda','pullup'],['kolecko','Kolečko na břicho','wheel'],['svihadlo','Švihadlo','svih'],['mic','Velký míč','ballcurl'],['valec','Masážní válec','vlcalf'],['popruhy','Popruhy nebo kruhy','trxrow'],['bradla','Bradla','dip'],['lavice','Lavička nebo bedna','boxjump'],['osa','Velká činka','bent',1]],NAZ=Object.fromEntries(VYB.map(([k,n])=>[k,n]));
const VLASTNI=sada('pushup pushupkn pushupin pushupdec pushdia pike hands dipb squatbw lungebw bulgbw stepbw calfbw bridge bridge1 donkey wallsit pistol sissy tib jumpsq lungeside superman birddog plank sidep situp crunchf legraise climb vup deadbug bicycle hollow lsit revcrunch flutter burpee bear bearwalk revplank towelcurl rdlbw sidelegr addlie sphinx divebomb shtap plankup heeltap shrimp pogo snowangel tablerow planche hipflex pigeon childp cobra catcow downdog hamst butterf quadst calfst chestst shcross tricst thorac deepsq legswing armcirc worldst kneech jumpjack');
const KRESBY=[['cinky','lat curldb hammer hammerx pressdb arnold front reardb rowdb bentdb rdldb deaddb goblet squatdb squatfdb squatsumo lunge bulg stepup calfdb floorp kick overdbst overone curlcon sidedb shrugdb uprightdb thrusterdb renegade latsit farmer ohcarry curlsit hammersit'],
  ['cinky lavice','benchdb inclinedb pulldb skulldb flydb curlinc hammerinc rowinc yraise press overdb'],['kb','swing goodkb rdlkb rowkb deadkb lungekb getup kbclean kbpress kbsnatch kbhalo kbwind rackcarry'],['guma','bandpull gcurl grow gsit gpull gface gpress glat gchest gpushup gpush gover gsquat gdead gkick gside'],
  ['batoh','bsquat blunge bpushup brow'],['hrazda','pullup chinup hangleg hangknee toesbar deadhang rowinv muscleup flever blever'],['kolecko','wheel wheelst'],['svihadlo','svih'],['mic','ballcurl ballpush'],['valec','vlcalf vlham vlglute vlquad vlhip vlside vladd vltib vlback vllat vlpec vltri vlfa vlneck vlfoot vlcalfv vlhamv vlglutev vlquadv vlhipv vlsidev vladdv vltibv vlbackv vllatv vlpecv vltriv vlfav vlneckv vlfootv vlext vlopen vlangel vlchild vlhipst vlrot vlcurl vlbridge vlsqz vlplank vltuck vlpush vldead vlsquat vlwall vlswim'],['popruhy','trxpush trxrow'],['bradla','dip dipchest'],['lavice','boxjump tuck'],
  ['osa','bent dead rdl sumo morning curl curlrev pressb upright shrug squatf lungebar pushpress clean snatch jerk zercher hipull yoke'],['osa lavice','bench closeb skull skullbh overbarsit thrust bulgbar']].flatMap(([v,l])=>l.split(' ').map(p=>[p,v.split(' ')]));
const PODLE=new Map([...[...VLASTNI].map(p=>[p,[]]),...KRESBY]),pam=new Map();
// Co cvik {p kresba, n název} potřebuje: [] = jen tělo, null = doma nejde nebo to neznáme
function potreba(x){const k=x.p+'|'+x.n;if(pam.has(k))return pam.get(k);let l=PODLE.get(x.p)||null;
  if(l){const n=plain(x.n);l=[...l];if(/gumou/.test(n)&&!l.includes('guma'))l.push('guma');if(/kotouc|\bosou\b/.test(n)&&!l.some(q=>q==='osa'))l.push('osa')}
  pam.set(k,l);return l}
const nast=()=>telo.raw('nastaveni'),mam=k=>nast()['d_'+k]===1,moje=()=>VYB.filter(([k])=>mam(k)).map(x=>x[0]);
const jde=x=>{const l=potreba(x);return!!l&&l.every(mam)};
const vahy=k=>{const l=nast()['dv_'+k];return mam(k)&&Array.isArray(l)?l.filter(w=>isN(w)&&w>0&&w<=500):[]};
// Cviky, kde je odporem vlastní tělo nebo guma, takže se bez závaží obejdou
const GUMA=sada(KRESBY.filter(x=>x[1][0]==='guma').map(x=>x[0]).join(' ')),NAVIC=sada('pullup chinup dip dipchest hangleg hangknee toesbar rowinv nordic dragon wheel wheelst svih ballcurl ballpush trxpush trxrow deadhang boxjump tuck kneeup muscleup flever blever hflag ropes vlcurl vlbridge vlsqz vlplank vltuck vlpush vldead vlsquat vlwall vlswim'),
  guma=x=>GUMA.has(x.p)||x.p==='bridge'&&/gumou/.test(plain(x.n)),bez=x=>(VLASTNI.has(x.p)||NAVIC.has(x.p)||GUMA.has(x.p))&&!/kotou|závaž/.test(x.n);
/* Žebříky: od nejlehčího k nejtěžšímu. Krok je klíč kresby, nebo přesný název varianty z Knihovny. */
const ZEB=[['Kliky',['pushupkn','pushupin','pushup','pushdia','pushupdec','Lučištnické kliky','Kliky na jedné ruce']],['Ramena',['pike','hands','Volné kliky ve stojce']],['Kliky vzad',['dipb','dip','Kliky na bradlech se závažím']],
  ['Shyby',['tablerow','rowinv','Negativní shyby podhmatem','chinup','pullup','Shyby širokým úchopem','Shyby se závažím na opasku','Lučištnické shyby','Shyb na jedné ruce']],['Vzepření na hrazdě',['Výbušné shyby','Vzepření na hrazdě s gumou','muscleup']],['Přední váha',['Přední váha s pokrčenýma nohama','flever']],['Planche',['Kliky s rukama u boků','Planche s pokrčenýma nohama','planche']],['Stojka',['Stojka u zdi','Volná stojka']],
  ['Dřepy',['squatbw','Dřep bez zátěže s výdrží dole','bulgbw','shrimp','pistol']],['Výpady',['Statický výpad bez zátěže','lungebw','Výpady v chůzi bez zátěže','Výpady s výskokem']],
  ['Zadek',['bridge','Zvedání boků s výdrží nahoře','bridge1']],['Zadní stehna',['towelcurl','rdlbw','nordic']],['Lýtka',['calfbw','Lýtka na jedné noze bez zátěže']],
  ['Přednožování',['revcrunch','legraise','Přednožování vleže se zvednutím boků','hangknee','hangleg','toesbar']],['Zkracovačky',['crunchf','bicycle','situp','vup']],
  ['Výdrže',['plank','sidep','hollow','lsit']],['Kolečko',['Kolečko na břicho proti zdi','wheel','wheelst']]];
let zb=null;const zebriky=()=>zb??=ZEB.map(([n,l])=>({n,l:l.map(s=>h.KAT().has(s)?s:[...h.KAT()].find(([,x])=>x.n===s)?.[0]).filter(Boolean)}));
const kat=k=>h.KAT().get(k),nk=n=>plain(n.trim());
// Kde cvik v žebříku stojí. Varianta, která v žádném není, se řadí k základnímu cviku se stejnou kresbou.
function misto(ex){const p=FIG.of(ex),n=nk(ex.name),z=zebriky(),najdi=t=>{for(const q of z){const i=q.l.findIndex(t);if(i>=0)return{z:q,i}}return null};
  return najdi(k=>{const x=kat(k);return nk(x.n)===n||nk(x.e)===n})||p&&bez({p,n:ex.name})&&najdi(k=>k===p)||null}
const mujK=k=>{const x=kat(k),l=h.exs().filter(e=>[nk(x.n),nk(x.e)].includes(nk(e.name)));return l.find(e=>!e.hidden)||l[0]||null};
const zvladl=ex=>!!ex&&h.entries(ex).some(e=>h.raise(ex,e));
const dalsi=ex=>{const m=misto(ex),k=m?.z.l[m.i+1];return k?{k,n:kat(k).n}:null};
const chybi=k=>(potreba(kat(k))||[]).filter(q=>!mam(q)).map(q=>NAZ[q].toLowerCase());
const krok=(k,ted,i)=>{const x=kat(k),ex=mujK(k),ok=zvladl(ex),c=chybi(k);
  return`<li><button data-dst="${k}" class="${h.barva(x.g)} ${ted?'ted':''} ${ok?'ok':''}" ${ted?'aria-current="step"':''} aria-label="${i+1}. stupeň: ${esc(x.n)}${ok?', zvládnuto':''}${ted?', tenhle cvik':''}">${FIG.svg(x.p,.8)}<span>${esc(x.n)}</span><small>${ted?'Teď jsi tady':ok?'✓ Zvládnuto':ex&&h.entries(ex).length?'Cvičíš':c.length?'Chce: '+esc(c.join(', ')):'Zkusit'}</small></button></li>`};
const rada=(z,i=-1)=>`<ol class="cst">${z.l.map((k,j)=>krok(k,j===i,j)).join('')}</ol>`;
const PRAVIDLO='Stupeň je zvládnutý, když dáš v první sérii 12 a ve druhé 11 opakování, nebo svůj cíl. U výdrží jsou to vteřiny a začíná se na 60, u přední váhy a planche na 12.';
// Karta u cviku: žebřík, ve kterém je
function uCviku(ex){const m=misto(ex);return m?`<section class="fbox zkar"><h2>Cesta k těžšímu: ${esc(m.z.n)}</h2><p class="dim note">Stupeň ${m.i+1} z ${m.z.l.length}. Klepni na jiný a otevře se.</p>${rada(m.z,m.i)}</section>`:''}
const posun=el=>{for(const o of el.querySelectorAll('.cst')){const t=o.querySelector('.ted')?.parentElement;if(t)o.scrollLeft=t.offsetLeft-o.offsetLeft-(o.clientWidth-t.clientWidth)/2}};
function zebDlg(){const g=$('#ydlg');
  g.innerHTML=`<div class="row"><h2 id="y-t" class="x" tabindex="-1" style="margin:0">Cesty k těžšímu</h2><button data-dc>Zavřít</button></div><p class="dim note">Když nejde přidat váhu, přidej těžší cvik. ${PRAVIDLO}</p>${zebriky().map(z=>{const n=z.l.filter(k=>zvladl(mujK(k))).length;return`<h3 class="zeh">${esc(z.n)} <small>${n} z ${z.l.length}</small></h3>${rada(z)}`}).join('')}`;
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('dc'in b.dataset)g.close();else if(b.dataset.dst){g.close();h.otevri(b.dataset.dst)}};g.showModal();g.scrollTop=0;$('#y-t').focus({preventScroll:true})}
// Výběr vybavení
const vypis=l=>l.map(f).join(l.some(w=>w%1)?'; ':', '),cislo=t=>[...new Set(String(t).split(/\s*(?:;|\ba\b|\s|,(?!\d))\s*/i).map(num).filter(w=>isN(w)&&w>0&&w<=500))].sort((a,b)=>a-b).slice(0,12);
function vybDlg(){const g=$('#ydlg'),pocet=()=>[...h.KAT().values()].filter(jde).length;
  const kresli=()=>{const y=g.scrollTop;g.innerHTML=`<div class="row"><h2 id="y-t" class="x" tabindex="-1" style="margin:0">Co máš doma?</h2><button data-dc>Zavřít</button></div><p class="dim note">Označ všechno, co máš. V políčku Doma pak uvidíš cviky, které s tím jdou.</p>
  <div class="vybg">${VYB.map(([k,n,p])=>`<button data-dkg="${k}" aria-pressed="${mam(k)}">${FIG.svg(p,p==='svih'?.4:.8,h.barva(FIG.part(p)))}<span>${n}</span></button>`).join('')}</div>
  ${VYB.filter(([k,,,w])=>w&&mam(k)).map(([k,n])=>`<label class="f">${n}: kolik kg?<input data-dvk="${k}" inputmode="text" autocomplete="off" maxlength="60" placeholder="Třeba 2 a 5" value="${esc(vypis(vahy(k)))}"></label>`).join('')}
  ${moje().some(k=>VYB.find(x=>x[0]===k)[3])?'<p class="dim note">Víc vah odděl mezerou. U cviku pak váhu jen vybereš klepnutím.</p>':''}
  <div class="save dsv"><button class="go" data-dc>Hotovo, ${h.cviku(pocet())}</button></div>`;g.scrollTop=y};
  kresli();g.onchange=e=>{const k=e.target.dataset?.dvk;if(!k)return;const l=cislo(e.target.value);h.put('telo-nastaveni','dv_'+k,l.length?l:null);e.target.value=vypis(l)};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('dc'in b.dataset){g.close();return h.kresli()}const k=b.dataset.dkg;if(k){h.put('telo-nastaveni','d_'+k,mam(k)?null:1);if(filtr===k)filtr='';kresli();g.querySelector(`[data-dkg="${k}"]`).focus({preventScroll:true})}};
  g.oncancel=()=>h.kresli();g.showModal();g.scrollTop=0;$('#y-t').focus({preventScroll:true})}
// Horní část políčka Doma v Knihovně. Filtr: '' vše, '-' jen tělo, jinak jedna věc.
let filtr='';const projde=x=>{const l=potreba(x);return!filtr||!l||(filtr==='-'?!l.length:l.includes(filtr))};
const zmenFiltr=k=>{filtr=k},moznosti=()=>{const m=moje();return m.length?[['-','Jen tělo'],...m.map(k=>[k,NAZ[k]])]:[]};
// jen: bez cest k těžšímu, ve výběru cviků do tréninku
function karta(jen,bezF){const m=moje();if(filtr&&filtr!=='-'&&!m.includes(filtr)||!m.length)filtr='';
  return`<div class="dkar ${jen?'jen':''}"><button class="${m.length?'':'nove'}" data-dvy><b>${m.length?'Mám doma':'Co máš doma?'}</b><small>${m.length?esc(m.map(k=>NAZ[k]+(vahy(k).length?` ${vypis(vahy(k))} kg`:'')).join(', ')):'Činky, gumu, hrazdu, kolečko… Ukážu cviky, které s tím jdou.'}</small></button>${jen?'':'<button data-dze><b>Cesty k těžšímu</b><small>Od lehkých cviků k těžkým, krok za krokem</small></button>'}</div>
  ${m.length&&!bezF?`<div class="chips dfi" role="group" aria-label="S čím cvičit">${[['','Všechno'],['-','Jen tělo'],...m.map(k=>[k,NAZ[k]])].map(([k,n])=>`<button data-dfil="${k}" aria-pressed="${filtr===k}">${n}</button>`).join('')}</div>`:''}`}
const stitek=x=>{const l=potreba(x);return l?.length?`<em class="dst">${esc(l.map(k=>NAZ[k]).join(', '))}</em>`:''};
/* Závaží u cviku: rychlý výběr vah, které má doma. U cviku s vlastní vahou se nabídne všechno, jinak jen to, s čím se cvičí. */
function rychle(x,sVahou){const l=bez(x)&&sVahou?moje():(potreba(x)||[]).filter(mam);return l.flatMap(k=>vahy(k).map(w=>[k,w]))}
const vahyHtml=(x,sVahou)=>{const l=rychle(x,sVahou),vic=new Set(l.map(q=>q[0])).size>1;return l.length?`<div class="opts dvh" role="group" aria-label="Váhy, které máš doma">${l.map(([k,w])=>`<button data-dkv="${w}">${vic?NAZ[k]+' ':''}${f(w)} kg</button>`).join('')}</div>`:''};
/* Rekordy bez váhy: nejvíc v jedné sérii a nejvíc za trénink, u výdrží nejdelší čas */
const soucet=e=>e.s.reduce((a,s)=>a+(isN(s?.r)?s.r:0),0);
const nej=(l,fn)=>l.reduce((m,e)=>{const v=fn(e);return v>0&&(!m||v>m.v)?{v,d:e.d}:m},null);
const maxS=e=>Math.max(0,...e.s.map(s=>isN(s?.r)?s.r:0));
function rekordy(l){const b=l.filter(e=>!e.z);return{serie:nej(b,maxS),celkem:nej(b,soucet)}}
return{VYB,mamNeco:()=>!!moje().length,potreba,mam,jde,bez,guma,misto,dalsi,uCviku,posun,zebDlg,vybDlg,karta,projde,zmenFiltr,moznosti,filtr:()=>filtr,stitek,vahyHtml,rekordy,soucet,mujK,zvladl};
};
