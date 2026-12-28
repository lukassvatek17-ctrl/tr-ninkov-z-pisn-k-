/* Nastavení: profil, základní údaje, co je v aplikaci vidět, záloha. Ukládá se do telo/profil a telo/nastaveni, účet je v ucet.js.
   Skrytí nic nemaže: v telo/nastaveni je jen značka x_<část> = 1 a po zapnutí se zápisy zase ukážou. */
const NASTAVENI=h=>{
const{$,esc,f,isN,toast,put,putAll,telo,store}=h;
const TABS=[['tl','Cvičení'],['tg','Kalendář'],['tp','Rekordy'],['tv','Tělo'],['tu','Úspěchy a kamarádi']];
const CO=[['s','Spánek','hodiny spánku a týdenní průměr'],['j','Jídlo a kalorie','snědené jídlo, makra a týdenní rada'],['a','Aktivita','kroky a sporty'],['i','InBody','skeny, svaly a tuk']];
let tab='p';
// Stejné ikony a barvy jako na dolní liště a na kartách v Těle
const UI=['data-nx',undefined,['o-us','<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4"/>']];
const IC={a:['o-us','<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4M9 15l2 2 4-4"/>'],dt:['o-us','<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5"/>'],pz:['o-us','<path d="M7 3.500h10M7 20.500h10M8 3.500c0 5 8 5 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 5-8 8.500s8 3.500 8 8.500"/>'],pi:['o-us','<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'],in:['o-us','<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500h.01"/>'],di:['o-us','<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M12 8v4M9.500 9.500l5 3M14.500 9.500l-5 3M11 18.500h2"/>'],z:['o-us','<circle cx="8" cy="9" r="3"/><circle cx="16.500" cy="9" r="3"/><path d="M2.500 19c.5-3.500 2.500-5 5.500-5s5 1.500 5.500 5M15 14c3.500-.3 6 1.300 6.500 5"/>'],o:['o-pr','<path d="M8 4h8v5.500a4 4 0 0 1-8 0zM12 13.500V17M8.500 20.500h7M10 17h4v3.500h-4z"/>'],ts:['o-tr','<path d="M3.5 20.5h17M7 17v-4M12 17V5M17 17V9"/>'],m:['o-tr','<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'],s:['z-s',telo.ZI.s],j:['z-f',telo.ZI.f],a:['z-a',telo.ZI.a],i:['o-st','<circle cx="12" cy="5" r="2.5"/><path d="M5 10h14M12 10v5M12 15l-3.5 6M12 15l3.5 6"/>'],
  f:['o-us','<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1-4 4-6 8-6s7 2 8 6"/>'],r:['o-us','<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9-4.3-4.1 5.9-.8z"/>'],w:['z-w',telo.ZI.w]};
const icon=(x,c='')=>x?x[1][0]!=='<'?`<span class="hie" aria-hidden="true">${x[1]}</span>`:`<svg class="${c}${x[0]}" viewBox="0 0 24 24" aria-hidden="true">${x[1]}</svg>`:'',ofTab=k=>{const x=h.nav1(k);return x&&[x.c,x.i]};
const sw=(k,l,s='',a='data-nx',on=!telo.hid(k),i=ofTab(k)||IC[k])=>`<label class="sw">${icon(i)}<span class="x"><b>${l}</b>${s?`<small>${s}</small>`:''}</span><input type="checkbox" role="switch" ${a}="${k}" ${on?'checked':''}></label>`;
const CIL={n:'Nabrat svaly',s:'Zesílit',z:'Zhubnout',u:'Udržet se',k:'Zlepšit kondici'},pl=h.pl;
// Jak dlouho cvičí, z měsíce a roku začátku
function since(od){
  if(!/^\d{4}-\d{2}$/.test(od||''))return'';const[y,m]=od.split('-').map(Number),[Y,M]=h.today().split('-').map(Number),n=(Y-y)*12+M-m,r=Math.floor(n/12),z=n%12;
  return n<0?'':n<1?'čerstvě od tohoto měsíce':[r?pl(r,'rok','roky','let'):'',z?pl(z,'měsíc','měsíce','měsíců'):''].filter(Boolean).join(' a ');
}
function profile(){
  const o=telo.raw('profil'),m=h.jmeno(),b=telo.bmr(),v=x=>isN(x)?f(x):'',me=h.me(),w=telo.log('vaha').filter(x=>isN(x.v)).at(-1)?.v,age=isN(o.rok)?+h.today().slice(0,4)-o.rok:null,s=since(o.od),top=h.top(),n=isN(o.tydne)?o.tydne:0,diff=isN(o.cilv)&&isN(w)?Math.round((o.cilv-w)*10)/10:null;
  const t=[[f(me.t),pl(me.t,'trénink','tréninky','tréninků').replace(/^\S+ /,'')],age&&['~'+f(age),pl(age,'rok','roky','let').replace(/^\S+ /,'')],isN(o.vyska)&&[f(o.vyska)+' cm','výška'],isN(w)&&[f(w)+' kg','váha']].filter(Boolean),li=(a,c)=>`<li><span>${a}</span><b>${c}</b></li>`;
  const sel=(id,l,x,list)=>`<label class="f">${l}<select id="${id}"><option value="">Nevybráno</option>${list.map(([k,t])=>`<option value="${k}" ${String(x)===String(k)?'selected':''}>${t}</option>`).join('')}</select></label>`;
  const facts=[s&&li('Cvičím',s),CIL[o.cil]&&li('Můj cíl',CIL[o.cil]),diff!==null&&li('Cílová váha',`${f(o.cilv)} kg, ${diff?`${diff>0?'přibrat':'zhubnout'} ${f(Math.abs(diff))} kg`:'splněno'}`),o.kde&&li('Kde cvičím',esc(String(o.kde))),top&&li('Nejtěžší série',`${esc(top.n)}, ${f(top.w)} kg × ${f(top.r)}`)].filter(Boolean).join('');
  return`<section class="fbox mp"><div class="row"><button class="pav" data-prof aria-label="Upravit jméno a profilovku">${h.av()}</button><div class="x"><h2>${m?esc(m):'Můj profil'}</h2>${telo.hid('us')?'':`<p class="dim">Level ${f(me.l)}, ${h.rank(me.l)}</p>`}${h.kamaradu()===null?'':`<p><button class="bare kpo" data-go="kamaradi">👥 ${h.kamaradu()?pl(h.kamaradu(),'kamarád','kamarádi','kamarádů'):'Zatím žádný kamarád'} ›</button></p>`}</div></div>
  <div class="six st${t.length===4?' ctyri':''}">${t.map(([a,c])=>`<div><b class="num">${a}</b><small>${c}</small></div>`).join('')}</div>${facts?`<ul class="fakta">${facts}</ul>`:''}
  ${n?`<div class="tyd"><div class="row"><span class="x">Tréninky tento týden</span><b class="num">${f(me.wt)} z ${n}</b></div><span class="xpb"><i style="width:${Math.min(100,me.wt/n*100).toFixed(0)}%"></i></span></div>`:''}<button class="tsave" data-prof>Upravit jméno a fotku</button></section>
  <section class="fbox"><h2>Údaje o mně</h2><p class="dim note">Vyplň, co chceš. Kamarádi to neuvidí.</p>
  <div class="four"><label class="f">Cvičím od<input id="n-od" type="month" max="${h.today().slice(0,7)}" placeholder="2023-05" value="${esc(o.od||'')}"></label>${sel('n-t','Tréninků týdně',o.tydne,[1,2,3,4,5,6,7].map(x=>[x,x]))}</div>
  ${sel('n-c','Můj cíl',o.cil,Object.entries(CIL))}<div class="four"><label class="f">Cílová váha (kg)<input id="n-cv" inputmode="decimal" autocomplete="off" value="${v(o.cilv)}"></label><label class="f">Kde cvičím<input id="n-m" maxlength="30" autocomplete="off" placeholder="Posilovna, doma…" value="${esc(o.kde||'')}"></label></div>
  <div class="four"><label class="f">Výška (cm)<input id="n-v" inputmode="numeric" autocomplete="off" value="${v(o.vyska)}"></label><label class="f">Rok narození<input id="n-r" inputmode="numeric" autocomplete="off" value="${isN(o.rok)?o.rok:''}"></label></div>
  ${sel('n-p','Pohlaví pro výpočet',o.pohlavi,[['m','Muž'],['z','Žena']])}
  <p id="n-e" class="er" role="alert"></p><button class="go tsave" data-nu>Uložit údaje</button>
  <p class="dim note">${b?`Bazál teď: <b class="num">${f(b.v)} kcal</b>, ${b.est?'odhad z výšky, věku, pohlaví a váhy':b.own?'zadaný ručně':'z InBody'}.`:'Z výšky, roku, pohlaví a ranní váhy se odhadne bazál, když nemáš InBody.'}</p></section>${h.ucet().card()}`;
}
function privacy(){
  const p=h.kam().priv();if(!p)return`<section class="fbox"><h2>Kamarádi jsou vypnutí</h2><p class="dim note">Nic se nikam neposílá. Když si je zapneš, vybereš si tady, co uvidí.</p><button class="go tsave" data-go="kamaradi">Zapnout kamarády</button></section>`;
  const s=(k,l)=>sw(k,l,'','data-np',p[k],k==='c'?ofTab('tl'):k==='p'?ofTab('tg'):IC[k]);
  return`<p class="dim tsub">Vidí to jen kamarádi, které máš potvrzené. Co vypneš, to se ze služby smaže.</p>
  <section class="fbox"><h2>Co uvidí kamarádi</h2>${s('f','Profilovka')}${s('r','Poslední osobní rekordy')}${h.kam().SD.map(([k,l])=>s(k,l)).join('')}${p.denied?'<p class="er">Podrobnosti služba zatím nepovoluje, ostatní funguje dál.</p>':''}<p class="dim note">Vždy vidí přezdívku, level, XP, sérii, počet tréninků a počet přátel. Přátelé se ukážou jménem, jen když to máte zapnuté oba, a jejich kamarádi ti pak můžou poslat žádost. Když to vypneš, zmizíš jim, až si tvoji kamarádi otevřou aplikaci.</p></section>
  <section class="fbox"><h2>Přezdívka</h2><div class="krs nk"><input id="n-k" maxlength="20" autocomplete="off" aria-label="Přezdívka" value="${esc(p.n)}"><button class="go" data-nk>Uložit</button></div><p id="n-ke" class="er" role="alert"></p></section>
  <section class="fbox"><ul class="rows"><li><button class="ex" data-go="kamaradi"><span class="x"><b>Kamarádi</b><small>přidat, nový kód, vypnout a smazat ze služby</small></span><span class="dim">›</span></button></li></ul></section>`;
}
// Stejné přepínače jsou i dole v Upozornění
const upo=()=>`<section class="fbox"><h2>Co ti má chodit</h2>${sw('upo','Všechna upozornění','zvoneček nahoře',...UI)}${telo.hid('upo')?'':sw('up','Trénink podle plánu','co tě dnes čeká',...UI)+(telo.hid('us')?'':sw('uo','Odznaky a levely','i okénko při získání',...UI)+sw('ux','Přidané XP','kolik a za co, jeden řádek za den',...UI))+(telo.hid('ts')||telo.hid('tg')?'':sw('um','Měsíční ohlédnutí','na začátku nového měsíce',...UI))+(h.kam().on()?sw('uk','Kamarádi a pozvánky','pozvánky najdeš dál v Kamarádech',...UI):'')}</section>${h.oznameni().nast((k,l,s,a,on)=>sw(k,l,s,a,on,{t:IC.dt,p:IC.pz,z:UI[2],d:ofTab('tg')}[k]))}`;
const looks=()=>`<p class="dim tsub">Co chceš vidět. Vypnuté se jen schová, zápisy zůstanou a po zapnutí se vrátí.</p>
  ${h.rozhrani.sbalVolba()}
  <section class="fbox"><h2>Nápověda</h2>${sw('inf','Info po podržení','podrž záložku nebo část a uvidíš, k čemu je','data-nx',undefined,IC.in)}${sw('nv','Popis u cviků','malé i v rohu obrázku: nastavení, postup a svaly','data-nx',undefined,IC.in)}</section>
  <section class="fbox"><h2>Záložky dole</h2>${TABS.map(([k,l])=>sw(k,l)).join('')}</section>
  ${telo.hid('tl')?'':`<section class="fbox"><h2 class="ih">${icon(ofTab('tl'),'hi ')}Ve Cvičení</h2>${sw('dnes','Dnes je na řadě','karta s dnešním tréninkem','data-nx',undefined,ofTab('tg'))}${sw('m','Moje tréninky','uložené sestavy cviků')}${sw('cv','Cviky','seznam všech cviků','data-nx',undefined,ofTab('tl'))}${sw('ob','Oblíbené cviky','hvězdičky a část na konci partií','data-nx',undefined,IC.r)}</section>`}
  <section class="fbox"><h2>Partie</h2>${h.GROUPS.map((g,i)=>sw('g'+i,g,'','data-nx',undefined,['',`<circle cx="12" cy="12" r="9" style="fill:var(--g${i});stroke:none"/>`])).join('')}<p class="dim note">Vypnutá partie zmizí i s cviky z Cvičení, z výběru cviků a z grafů sérií. Zápisy a tréninky zůstanou a hledání její cviky najde.</p></section>
  ${telo.hid('cv')?'':`<section class="fbox"><h2>Políčka v Knihovně</h2>${h.partie().vsechny().map(g=>sw(h.partie().klic(g),g,'','data-nx',undefined,ofTab('tl'))).join('')}<p class="dim note">Chceš jen domácí cviky? Podrž v Knihovně Doma a dej Nechat v Knihovně jen tohle.</p></section>`}
  ${h.upravy().nast()}
  <section class="fbox"><h2>Při tréninku</h2>${sw('dt','Délka tréninku','časovač nahoře v aplikaci a délka u tréninků','data-nx',undefined,IC.dt)}${sw('pz','Odpočet pauzy','spustí se po každé zapsané sérii','data-nx',undefined,IC.pz)}${telo.hid('pz')?'':h.mereni().nast()+sw('pzz','Pípnout na konci pauzy','i v jiné aplikaci, hlasitost podle médií','data-pip',h.mereni().pipa(),IC.pi)}${navigator.wakeLock?sw('dis','Displej nezhasne','svítí, dokud cvičíš, po 10 minutách bez dotyku zhasne','data-nx',undefined,IC.di):''}</section>
  ${telo.hid('tp')?'':`<section class="fbox"><h2 class="ih">${icon(ofTab('tp'),'hi ')}V Rekordech</h2>${telo.hid('ka')?'':sw('rk','Rekordy s kamarády','stupně vítězů, kdo zvedne víc','data-nx',undefined,ofTab('tu'))}${sw('rm','Moje PR','karty s mými maximy, cíle a kalendář','data-nx',undefined,ofTab('tp'))}</section>`}
  ${telo.hid('tg')?'':`<section class="fbox"><h2 class="ih">${icon(ofTab('tg'),'hi ')}V Kalendáři</h2>${sw('ts','Souhrn','zlepšení, rekordy a grafy')}${sw('kal','Přehled měsíce','kalendář se zápisy a plán tréninků','data-nx',undefined,ofTab('tg'))}</section>`}
  ${telo.hid('tv')?'':`<section class="fbox"><h2 class="ih">${icon(ofTab('tv'),'hi ')}V Těle</h2>${CO.map(x=>sw(...x)).join('')}</section>`}
  ${telo.hid('tu')?'':`<section class="fbox"><h2 class="ih">${icon(ofTab('tu'),'hi ')}V Úspěších a kamarádech</h2>${sw('us','Úspěchy','level, XP, série a odznaky','data-nx',undefined,IC.o)}${SLUZBA.on()?sw('ka','Kamarádi','žebříčky, pozvánky, výzvy a společné rekordy','data-nx',undefined,IC.z)+`<p class="dim note">${telo.hid('ka')?'Kamarádi jsou schovaní a nic nového se jim neposílá. Pořád ale vidí, co viděli naposled. Chceš zmizet úplně? Zapni je a v Kamarádech dole dej Vypnout a smazat ze služby.':'Když kamarády vypneš, jen se schovají a přestanou dostávat nové výsledky. O nikoho nepřijdeš, po zapnutí je všechno zpátky.'}</p>`:''}</section>`}
  ${upo().replace('Co ti má chodit','Upozornění')}`;
function other(){
  const go=(a,t,s)=>`<li><button class="ex" ${a}><span class="x"><b>${t}</b><small>${s}</small></span><span class="dim">›</span></button></li>`;
  return`<section class="fbox"><ul class="rows">${SLUZBA.on()?go('data-go="podnet"','💡 Napsat tvůrci','nápad nebo chyba, přečte si to jen tvůrce'):''}${h.podnety().tvurce()?go('data-go="podnety"','📬 Podněty od uživatelů','vidíš je jen ty')+go('data-go="novi"','👋 Noví lidé','kolik lidí aplikaci poprvé otevřelo, vidíš to jen ty'):''}${h.kam().on()?go('data-go="kamaradi"','Pozvat kamaráda do aplikace','100 XP, až zapíše první trénink'):''}${go('data-sdlg','Rozdělení tréninku','Push, Pull, Legs nebo jiné')}${go('data-rzp','Plán tréninků','co který den cvičíš a kdy máš volno')}${go('data-zaloha','Záloha','uložit nebo obnovit zápisy')}</ul></section>`;
}
function screen(){
  $('#app').innerHTML=`${h.nav('set')}<main class="in vaha nast"><h1 class="ih">${icon(ofTab('ns'),'hi ')}Nastavení</h1><div class="seg nsg" role="group" aria-label="Nastavení">${[['p','Profil'],['z','Zobrazení'],...(h.kam().on()?[['s','Soukromí']]:[]),['d','Ostatní'],['r','Uživatelské rozhraní'],['n','Průvodce aplikací']].map(([k,l])=>`<button data-nt="${k}" aria-pressed="${k===tab}">${l}</button>`).join('')}</div>${tab==='p'?profile():tab==='z'?looks():tab==='s'?privacy():tab==='r'?h.rozhrani.html():tab==='n'?h.pruvodce.html():other()}</main>`;
  // Části s nadpisem jdou sbalit a přesunout jako karty na ostatních záložkách
  if(tab!=='n')for(const x of document.querySelectorAll('.nast>section.fbox')){const n=x.querySelector(':scope>h2');if(n)x.dataset.karta=`ns-${tab}:${n.textContent.trim()}`}
}
function saveInfo(){
  const o=telo.raw('profil'),y=+h.today().slice(0,4),g=id=>$(id).value.trim(),v=g('#n-v'),r=g('#n-r'),p=g('#n-p'),bad=(id,t)=>{$('#n-e').textContent=t;$(id).focus()};
  if(v&&!(/^\d+$/.test(v)&&+v>=100&&+v<=250))return bad('#n-v','Výška: napiš celé centimetry, třeba 180.');
  if(r&&!(/^\d{4}$/.test(r)&&+r>=y-100&&+r<=y-10))return bad('#n-r','Rok narození: zkontroluj číslo.');
  const od=g('#n-od'),cv=g('#n-cv').replace(',','.'),t=g('#n-t');
  if($('#n-od').validity.badInput||od&&!(/^\d{4}-(0[1-9]|1[0-2])$/.test(od)&&od>='1950-01'&&od<=h.today().slice(0,7)))return bad('#n-od','Cvičím od: vyber měsíc a rok, který už byl.');
  if(cv&&!(/^\d+(\.\d+)?$/.test(cv)&&+cv>=30&&+cv<=300))return bad('#n-cv','Cílová váha: napiš kila, třeba 85.');
  const now={vyska:v?+v:null,rok:r?+r:null,pohlavi:p||null,od:od||null,cil:g('#n-c')||null,cilv:cv?Math.round(cv*10)/10:null,tydne:t?+t:null,kde:g('#n-m').replace(/\s+/g,' ')||null},put=x=>putAll(Object.keys(now).map(k=>['telo-profil',k,x[k]??null])),old={...o};document.activeElement?.blur();
  put(now);redraw();scrollTo(0,0);toast('Údaje uložené',()=>{put(old);redraw()});
}
const redraw=()=>{if(!$(".nast"))return;const y=scrollY;screen();scrollTo(0,y)};
function click(b){const s=b.dataset;if(h.rozhrani.click(b)||h.upravy().click(b))return true;if(s.nt){if(tab!==s.nt)h.pruvodce.reset();tab=s.nt;screen()}else if('nu'in s)saveInfo();else if('nk'in s){const t=$('#n-k').value;document.activeElement?.blur();if(h.kam().setNick(t)){redraw();toast('Přezdívka uložená')}else $('#n-ke').textContent='Napiš si přezdívku.'}else if('prof'in s)h.profil();else if(s.mn){h.mereni().posun(+s.mn);redraw()}else return false;return true}
function change(t){if('pip'in(t.dataset||{})){put('telo-nastaveni','pzz',t.checked?null:0);return}if(t.dataset?.oz)return void h.oznameni().prepni(t.dataset.oz,t.checked);const q=t.dataset?.np;if(q){h.kam().setPriv(q,t.checked);return redraw()}const k=t.dataset?.nx;if(!k)return;
  // Zapnutí celé záložky, kterou schovaly vypnuté obě půlky, zapne i je
  const n=telo.raw('nastaveni'),l=k==='tu'&&t.checked&&n.x_us===1&&n.x_ka===1?['tu','us','ka']:[k];putAll(l.map(x=>['telo-nastaveni','x_'+x,t.checked?null:1]));h.changed();if(t.checked&&(k==='tu'||k==='ka'))h.kam().sync()}
return{since,cil:k=>CIL[k]||'',upo,prof:()=>{tab='p'},ukaz:k=>{tab=k},ik:k=>icon(ofTab(k)||IC[k],'hi '),screen,redraw,click,change,busy:()=>!!document.activeElement?.id?.startsWith('n-')};
};
