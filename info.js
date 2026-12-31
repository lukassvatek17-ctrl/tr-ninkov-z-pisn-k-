/* Krátké vysvětlení po podržení: co ta část nebo záložka je a co se s ní dá dělat. Cviky mají místo toho nabídku úprav (nabidka.js).
   Podržet a pustit ho otevře, podržet a táhnout část přesune. Vypíná se v Nastavení > Zobrazení (x_inf).
   Texty krátké a jednoduché, podrobnosti patří do Průvodce. Každý text: [nadpis nebo '' podle karty, co to je, téma v Průvodci]. */
const INFO=h=>{
const{$,esc}=h;
const ZAL={
  list:['Cvičení','Tady cvičíš. Otevřeš si trénink, zapíšeš váhu a opakování a najdeš knihovnu cviků.','Zapiš cvik'],
  log:['Kalendář','Vidíš, kdy jsi cvičil a co máš v plánu. Naplánuješ si tu celý týden dopředu.','Naplánuj si týden'],
  rek:['Rekordy','Tvoje největší váhy na jedno zvednutí, cíle a srovnání s kamarády.','Zadej svoje PR'],
  telo:['Tělo','Ranní váha, spánek, jídlo, kroky a InBody.','Hlídej váhu a spánek'],
  ach:['Úspěchy a kamarádi','Level, XP a odznaky. Vedle jsou kamarádi, žebříček a výzvy.','XP, levely a odznaky'],
  set:['Nastavení','Profil, co chceš vidět, barvy, soukromí a průvodce aplikací.','Schovej, co nechceš']};
// Přepínače nahoře na záložkách, klíč je atribut:hodnota
const PRE={
  'lt:m':['Tréninky','Šablony tréninků, třeba Push A. Klepni na šablonu, uprav ji nebo podle ní zahaj trénink. Co změníš při cvičení, platí jen pro ten den.','Slož si trénink'],
  'cvv:m':['Moje cviky','Cviky, které cvičíš. Klepni na cvik a zapiš, kolik jsi zvedl. Malé i v rohu ti řekne, jak na něj.','Zapiš cvik'],
  'cvv:k':['Knihovna','Všechny cviky s obrázky. Klepnutím na + si cvik přidáš, klepnutím na kartu ho otevřeš se sériemi. Malé i ti řekne, jak se dělá.','Začni tady'],
  'go:treninky':['Zápisy','Kalendář a seznam hotových i naplánovaných tréninků.','Naplánuj si týden'],
  'go:souhrn':['Souhrn','Jak ti to jde: zlepšení, rekordy a grafy za trénink, týden nebo měsíc.','Zapiš cvik'],
  'go:uspechy':['Úspěchy','Level, XP, série dní a odznaky za to, co zapíšeš.','XP, levely a odznaky'],
  'go:kamaradi':['Kamarádi','Přidej si kamarády, porovnávejte se a vyzývejte.','Přidej kamaráda'],
  'rt:k':['Rekordy s kamarády','Stupně vítězů u každého cviku. Kdo zvedne víc, je nahoře.','Porovnej se s kamarády'],
  'rt:m':['Moje PR','Tvoje největší váhy, cíle a kalendář rekordů.','Zadej svoje PR'],
  'tt:d':['Dnes','Všechno, co si zapíšeš za jeden den: váha, spánek, jídlo a pohyb.','Hlídej váhu a spánek'],
  'tt:v':['Váha','Graf váhy, průměr každého týdne a cílová váha.','Hlídej váhu a spánek'],
  'tt:t':['Jídlo','Rada, kolik jíst, a kolik jsi spálil a snědl.','Jídlo a InBody'],
  'tt:i':['InBody','Výsledky z přístroje InBody: svaly, tuk a jak se mění.','Jídlo a InBody'],
  'nt:p':['Profil','Jméno, fotka, výška, cíl a účet.',''],
  'nt:z':['Zobrazení','Zapneš a vypneš, co chceš v aplikaci vidět.','Schovej, co nechceš'],
  'nt:s':['Soukromí','Vybereš, co o tobě uvidí kamarádi.','Přidej kamaráda'],
  'nt:d':['Ostatní','Rozdělení tréninku, plán a záloha.','Nepřijď o zápisy'],
  'nt:r':['Uživatelské rozhraní','Barvy, světlý režim, písmo, ikony a pořadí záložek.','Změň si vzhled aplikace'],
  'nt:n':['Průvodce aplikací','Návody s obrázky, jak co funguje.','']};
// Karty podle jejich jména (KARTA), celé jméno má přednost před začátkem do dvojtečky
const K={
  cv:['','Tvoje cviky na tuhle partii. Klepnutím cvik otevřeš a zapíšeš.','Zapiš cvik'],
  'log:mesic':['','Měsíc na jeden pohled. Pod názvem měsíce je, kolik máš tréninků a rest days. Plná barva je hotový trénink, obrys je plán. Klepni na den a trénink si naplánuj nebo dopiš.','Naplánuj si týden'],
  'log:plan':['','Co tě čeká, od nejbližšího dne. Tlačítkem Změnit trénink přeplánuješ.','Naplánuj si týden'],
  'log:hotove':['','Všechny odcvičené tréninky a volné dny. Dva tréninky v jednom dni mají každý svoji kartu a svoji délku. U série vidíš změnu proti minule, u cviku jetého dvakrát za den proti prvnímu tréninku. Klepnutím na cvik uvidíš jeho historii.','Zapiš cvik'],
  'log:cisla':['Zlepšení od začátku','Kolikrát ses od prvního tréninku u cviku zlepšil, zůstal stejný nebo zvedl míň než minule.','Zapiš cvik'],
  su:['','Shrnutí za vybrané období. Nahoře si přepneš trénink, týden nebo měsíc.','Zapiš cvik'],
  'su:ohled':['','Minulý měsíc v kostce: kolikrát jsi cvičil, kde ses nejvíc posunul a jaká padla PR. Klepnutím na řádek přejdeš na cvik nebo rekordy.','Zapiš cvik'],
  'su:slabsi nez predtim':['','Cviky, kde poslední výkon klesl. Když jsi jen změnil techniku nebo nastavení, dej Změnil jsem provedení a nebude se to brát jako zhoršení.','Zapiš cvik'],
  'su:stoji':['','Cviky, které se třikrát po sobě nezlepšily. Zkus lehčí trénink nebo na čas jiný cvik.','Zapiš cvik'],
  'su:deleni':['','Kolikrát jsi měl který den tréninku a kolikrát volno.','Naplánuj si týden'],
  'su:partie':['','Kolik sérií jsi udělal na kterou partii.','Zapiš cvik'],
  vy:['','Dlouhodobý pohled na tvoje tréninky. Klepnutím do grafu uvidíš přesné číslo.','Zapiš cvik'],
  'vy:cas':['','Kolik času jsi každý týden cvičil. Počítají se jen tréninky, u kterých je délka.','Slož si trénink'],
  'vy:max':['','Kolik bys asi zvedl jednou. Je to jen odhad ze zapsaných sérií, nezkoušej to kvůli němu.','Zadej svoje PR'],
  'us:hero':['Tvůj level','Level roste za XP. Klepni na level a uvidíš, za co jsi XP dostal a co jde získat dnes.','XP, levely a odznaky'],
  'us:cisla':['Série, odznaky a tréninky','Kolik dní po sobě něco zapisuješ, kolik máš odznaků a tréninků celkem.','XP, levely a odznaky'],
  'us:tyden':['','Dny, kdy sis něco zapsal. I volno se počítá, takže sérii nepřerušíš.','XP, levely a odznaky'],
  'us:serie':['','Jak dlouho v kuse zapisuješ trénink, váhu, spánek, jídlo a pohyb. Číslo v plameni je délka série, čtverečky jsou posledních 7 dní. U tréninku se počítá i rest day.','XP, levely a odznaky'],
  'us:blizko':['','Odznaky, ke kterým ti chybí nejmíň. Klepni a uvidíš, co ještě udělat.','XP, levely a odznaky'],
  'us:posledni':['','Odznaky, které jsi dostal nedávno.','XP, levely a odznaky'],
  'us:xp':['Za co jsou XP','Přehled, kolik XP je za co. Klepnutím ho rozbalíš.','XP, levely a odznaky'],
  'km:zed':['Zeď','Nová PR a vyhrané výzvy tvoje i kamarádů. Dáš reakci nebo napíšeš komentář. Svoji zeď si zapínáš sám.','Přidej kamaráda'],
  'km:parta':['','Kdo má z vaší party nejvíc XP. Klepni na hráče a uvidíš jeho profil.','Porovnej se s kamarády'],
  'km:kam':['Kamarádi','Zelený pruh vlevo znamená, že kamarád dnes odcvičil, pruh v barvě rest day, že má volno. Je to vidět, jen když to ukazuje. Klepnutím otevřeš profil a tam ho můžeš i vyzvat, 💪 ho podpoříš.','Přidej kamaráda'],
  'km:zeb':['','Kdo má nejvíc XP tenhle týden. V pondělí se začíná znovu.','Porovnej se s kamarády'],
  'km:spol':['','Společný cíl celé party: kolik tréninků dáte dohromady za týden.','Porovnej se s kamarády'],
  'km:vyzvy':['Výzvy','Vyzvi kamaráda, kdo se víc zlepší, zvedne víc nebo bude víckrát cvičit. Za výhru je 100 XP.','Porovnej se s kamarády'],
  'km:profil':['Můj profil a soukromí','Tvoje přezdívka a co o tobě kamarádi uvidí.','Přidej kamaráda'],
  rk:['','Stupně vítězů pro jeden cvik. Klepnutím je rozbalíš a přidáš svůj PR, podržením je odebereš.','Porovnej se s kamarády'],
  'rm:max':['','Tvoje největší váha na jedno zvednutí u každého cviku. Klepni na kartu a uvidíš historii.','Zadej svoje PR'],
  'rm:cile':['','Napiš si, kolik chceš zvednout a do kdy. Uvidíš, kolik ještě chybí.','Zadej svoje PR'],
  'rm:kal':['','Dny, kdy padl rekord. Klepni na den a uvidíš který.','Zadej svoje PR'],
  pr:['','Tvůj rekord u tohohle cviku. Klepnutím uvidíš historii a můžeš ho upravit nebo smazat.','Zadej svoje PR'],
  'td:w':['','Tvoje váha po ránu. Važ se každý den stejně, důležitý je průměr týdne.','Hlídej váhu a spánek'],
  'td:s':['','Zapiš, kolik hodin jsi spal. Doporučuje se aspoň 7.','Hlídej váhu a spánek'],
  'td:f':['','Co jsi dnes snědl. Stačí nahrát screenshot z Kalorických tabulek.','Jídlo a InBody'],
  'td:a':['','Kroky a sport. Podle nich se odhadne, kolik jsi spálil. Přes 30 sportů je pod Další sporty.','Jídlo a InBody'],
  'td:den':['',()=>h.osa(),'Jídlo a InBody'],
  'td:rada':['Rada na tento týden','Jestli jíst víc, míň nebo stejně. Počítá se z tvojí váhy.','Jídlo a InBody'],
  'td:spt':['','Spánek po dnech. Zelená je 7 hodin a víc, čára je průměr.','Hlídej váhu a spánek'],
  tv:['','Jak se tvoje váha mění. Rozhoduje průměr týdne, ne jeden den.','Hlídej váhu a spánek'],
  'tv:vyvoj':['','Čára s body je ranní váha, silná čára průměr týdne. Rozhoduje průměr, jeden den moc neznamená. Klepnutím do grafu uvidíš přesné číslo.','Hlídej váhu a spánek'],
  'tv:cisla':['Váha v číslech','Průměr týdne, změna proti minulému a poslední vážení.','Hlídej váhu a spánek'],
  'tv:cil':['','Napiš, kolik chceš vážit, a aplikace odhadne, kdy tam budeš.','Hlídej váhu a spánek'],
  'tv:kal':['','Váha den po dni. Klepnutím na den ho otevřeš a opravíš.','Hlídej váhu a spánek'],
  tj:['','Jídlo, kalorie a rada podle tvojí váhy. Čísla jsou odhad.','Jídlo a InBody'],
  'tj:rada':['Rada na tento týden','Jestli jíst víc, míň nebo stejně. Počítá se z tvojí váhy.','Jídlo a InBody'],
  'tj:stav':['','Vyber, jestli chceš nabírat, držet váhu, nebo hubnout. Uvidíš, jestli to tvoje jídlo a váha splňují.','Jídlo a InBody'],
  'tj:akt':['','Kolik jsi každý den snědl a spálil. Klepni na den a uvidíš rozpis.','Jídlo a InBody'],
  ti:['','Výsledky z přístroje InBody. Nový sken přidáš z fotky listu.','Jídlo a InBody'],
  'ti:kdy':['','Kdy jsi byl na měření a kdy jít znovu. Klepni na měření v ose nebo v kalendáři a uvidíš jeho čísla. Termín dalšího si můžeš změnit.','Jídlo a InBody'],
  'ti:posl':['','Čísla z vybraného skenu a změna proti předchozímu. Sken vybereš z nabídky nahoře. Klepni na číslo a opravíš ho, klepni na i a uvidíš, co znamená.','Jídlo a InBody'],
  'ti:graf':['','Jak se mění svaly, tuk a váha od prvního skenu.','Jídlo a InBody'],
  'ti:casti':['','Kolik svalů a tuku máš v rukou, nohách a trupu a jestli je to pod, v normě, nebo nad. Štítek Aktuální má nejnovější sken. Klepnutím číslo opravíš, podržením zjistíš, co znamená.','Jídlo a InBody'],
  'ti:skeny':['','Všechna čísla ze všech skenů vedle sebe. Klepni na datum a sken se otevře, klepni na název nahoře a uvidíš, co znamená.','Jídlo a InBody'],
  'ti:soubory':['','Listy, které jsi nahrál, obrázky i PDF. Jsou v telefonu, a když si zapneš Ukládat i na účet, tak i tam. Klepni na Otevřít a uvidíš původní list.','Jídlo a InBody'],
  'ti:rady':['Aby šlo skeny porovnat','Co dodržet před měřením, ať jsou čísla poctivá.','Jídlo a InBody'],
  'ti:bazal':['','Kolik energie tělo spálí za den samo, i když jen ležíš.','Jídlo a InBody'],
  ns:['','Část Nastavení. Klepnutím na nadpis ji rozbalíš a uvidíš, co jde změnit.','Rozbal a přeskládej části'],
  'ns-z:Části na záložkách':['','Vybereš, jestli mají být části po otevření aplikace sbalené, rozbalené, nebo jak jsi je nechal.','Rozbal a přeskládej části'],
  'ns-r':['','Vzhled aplikace. Změní se hned a jde vrátit na původní.','Změň si vzhled aplikace'],
  'ns-z':['','Tady zapneš a vypneš, co chceš vidět. Zápisy se nemažou.','Schovej, co nechceš'],
  'ns-s':['','Vybereš, co o tobě uvidí kamarádi.','Přidej kamaráda']};
const text=k=>K[k]||K[k.split(':')[0]]||K[k.split(/[-:]/)[0]];
function najdi(t){
  if(!t.closest)return null;const x=hledej(t);
  // Vypnutá vysvětlení: úpravy zůstanou, jen bez popisu
  if(x&&h.hid('inf'))return x.ud||!x.zal&&!x.karta&&!x.el.matches('.dnes,.week,.wnav')?null:{...x,nf:[x.nf[0],'','']};
  return x}
function hledej(t){
  const n=t.closest('nav.main button');if(n){const x=ZAL[h.nav(n.dataset.go)];return x&&{nf:x,el:n,zal:1}}
  const u=t.closest('#app [data-ibh],#app [data-ibe]');if(u)return{nf:[],ud:u.dataset.ibh||u.dataset.ibe,el:u};
  if(!t.closest('#app')||t.closest('.plot,.wbars,.tw,.vos,[contenteditable]'))return null;
  const b=t.closest('.seg button');if(b){const d=b.dataset,k=['lt','cvv','rt','tt','nt','go'].find(x=>d[x]!==undefined),x=k&&PRE[k+':'+d[k]];return x?{nf:x,el:b}:null}
  const v=(s,x)=>{const el=t.closest(s);return el&&{nf:x,el}};
  const m=v('.dnes',['Dnes je na řadě','Trénink, který máš na dnešek naplánovaný. Zahájíš ho jen tlačítkem, klepnutím vedle si ho prohlédneš. Když na dnešek nic v plánu není, vybereš si ze šablon.','Naplánuj si týden'])||v('.plans button',['Trénink','Sestava cviků. Klepnutím ji otevřeš a cvičíš podle ní. Podržením a tažením změníš pořadí.','Slož si trénink'])||v('header.top .week,header.top .wnav',['Týden nahoře','Co jsi který den cvičil a co máš v plánu. Šipkami listuješ po týdnech.','Naplánuj si týden']);if(m)return m;
  const c=t.closest('[data-karta]'),x=c&&text(c.dataset.karta);if(!x)return null;
  const nad=x[0]||c.querySelector('h2,summary b,summary,.pru b,b')?.textContent.trim()||'';
  return{nf:[nad,typeof x[1]==='function'?x[1]():x[1],x[2]],el:c,karta:1,sb:!!c.querySelector('.sr,.pru')}}
function otevri(c){
  if(c.ud)return h.udaj(c.ud);
  const[n,t,p]=c.nf,g=$('#idlg'),tip=c.karta?(c.sb?'Klepnutím na nadpis část rozbalíš nebo sbalíš. ':'')+'Když ji podržíš a táhneš, přesuneš ji jinam.':c.zal?'Když záložku podržíš a táhneš do strany, změníš pořadí.':'';
  g.innerHTML=`<h2 id="i-t" tabindex="-1">${esc(n)}</h2><p style="white-space:pre-line">${esc(t)}</p>${tip?`<p class="drt">${tip}</p>`:''}<div class="row" style="margin-top:16px">${p?'<button class="x" data-i="p">Víc v průvodci</button>':''}<button class="x go" data-i="ok">Rozumím</button></div>`;
  g.onclick=e=>{if(e.target===g)return g.close();const b=e.target.closest('button');if(!b)return;g.close();if(b.dataset.i==='p')h.pruvodce(p)};
  g.showModal();$('#i-t').focus({preventScroll:true})}
const nadpis=el=>{const x=text(el.dataset.karta);return x?.[0]||el.querySelector('h2')?.textContent.trim()||''};
return{najdi,otevri,nadpis,temata:()=>[...new Set([...Object.values(ZAL),...Object.values(PRE),...Object.values(K)].map(x=>x[2]).filter(Boolean))]};
};
