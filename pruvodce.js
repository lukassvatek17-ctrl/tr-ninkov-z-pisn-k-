/* Průvodce aplikací v Nastavení. Při každé změně aplikace doplň sem, jak nová věc funguje, a nahoru do NOVE, co přibylo.
   Velké hlášky (hlasky.js) sem nepatří, mají zůstat překvapením. */
const PRUVODCE=h=>{
const{$,esc}=h;
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// [den, co je nového]
const NOVE=[
  ['27. 12. 2026',[
    'Podrž jakoukoliv kartu a pusť: nahoře zůstal popis, co to je, a pod ním jsou úpravy. Kartě změníš barvu, nebo ji skryješ. Skrytou vrátíš tlačítkem Skryté části dole na záložce nebo v Nastavení, Zobrazení.',
    'Kalendář vah podrž a pusť: skryješ průměr týdne nebo odstíny podle váhy, změníš barvu a rovnou zapíšeš dnešní váhu.',
    'Vývoj váhy podrž a pusť: vybereš, jestli graf ukáže ranní váhu, průměry týdnů, nebo obojí, a přidáš si do něj čáru cílové váhy.',
    'Kartu Dnes je na řadě podrž a pusť: vybereš na dnešek jiný trénink, upravíš šablonu nebo plán týdne, změníš barvu nebo kartu skryješ. Trénink se tím nezahájí.',
    'Podržením záložky dole nebo týdne nahoře se dostaneš i k jejich barvám.',
    'Číslo na zvonečku zmizí, jakmile na něj klepneš. Upozornění v seznamu zůstanou, dokud si je nepřečteš.',
    'Štítek Lepší u cviků je zelený.',
    'Podrž cvik a dej Odebrat z mých cviků. Zmizí jen z Moje cviky, zápisy zůstanou a v Knihovně ho zase přidáš.',
    'Domácí cvičení s vybavením: v Knihovně v políčku Doma klepni na Co máš doma? a označ činky, gumu, hrazdu, kolečko, batoh a další. Ukážou se cviky, které s tím jdou, a k činkám si napíšeš jejich váhy.',
    'U cviku s vlastní vahou si přepneš Bez závaží, nebo Se závažím. Každé se porovnává a má rekordy zvlášť.',
    'Cesty k těžšímu: když cvik s vlastní vahou zvládneš, aplikace místo vyšší váhy nabídne těžší variantu, třeba po klikách diamantové kliky. Celou cestu najdeš dole u cviku a v Knihovně v políčku Doma.',
    'Rekordy bez váhy: nejvíc opakování v sérii a za celý trénink, u výdrží nejdelší čas.',
    'Přes 25 nových cviků: s gumou, s batohem, na velkém míči, přes švihadlo a kolečko proti zdi i ze stoje.',
    'Podrž partii (třeba Záda) a pusť: změníš její barvu v celé aplikaci, nebo ji na čas skryješ. V Knihovně jde skrýt každé políčko, nebo nechat jen jedno, třeba Doma.',
    'Knihovna má políčko Vše: všechny cviky najednou, i při výběru do tréninku. Filtr podle části svalu a abeceda platí na celou Knihovnu.',
    'Úvod v PDF: první strana je o tobě. Jméno, profilovka, jak dlouho cvičíš a tvůj cíl z Nastavení, Profil. Věk, výška a váha jdou vypnout.',
    'Přehled do PDF od začátku cvičení: v Souhrnu, Vývoj úplně dole. Síla cviků v čase, rekordy, všechny měsíce, partie a tělo, když ho zapisuješ.',
    'Měsíční přehled do PDF: v Souhrnu, Měsíc úplně dole. Grafy, zlepšení, rekordy, partie, deník tréninků a tvoje tělo, když ho zapisuješ.',
    'V políčku Doma je 23 nových cviků, třeba angličák, medvědí chůze, kliky obloukem, zakopávání s ručníkem nebo přítahy pod stolem. Každý má kresbu, postup a svaly.',
    'Políčka partií nahoře v Moje cviky a v Knihovně přesuneš podržením a tažením do strany. V Knihovně stejně přesuneš i cviky v partii. Pořadí si aplikace pamatuje.',
    'Filtr umí část svalu: vyber partii, dej Filtr a pak třeba Horní záda, Zadní stehna, Horní hrudník nebo Velkou hlavu bicepsu. Cvik je tam, kde zatěžuje nejvíc.',
    'Pod tlačítkem Filtr jde řadit cviky podle abecedy. Tvoje pořadí se tím nesmaže, přepneš se na něj zpátky.',
    'V Rekordech podrž kartu cviku a pusť: upravíš nebo smažeš PR, v Rekordech s kamarády odebereš stupně, i Bench press, Dřep a Mrtvý tah. PR ti zůstane a stupně jdou vrátit.',
    'Stejná nabídka po podržení je i u cílů, výzev, kamarádů, váhy, jídla, spánku, aktivit, denních maker a skenů InBody.',
    'Trénink se zahájí jen tlačítkem Začít nebo Zahájit. Klepnutím jinam na kartu si ho jen prohlédneš.',
    'Když v otevřeném tréninku vybereš nebo vynecháš cvik s otazníkem, platí to jen pro ten den. Šablona zůstane.',
    'Karta Dnes ukazuje jen trénink, který máš na dnešek v plánu. Bez plánu si vždy vybereš ze svých šablon.',
    'V Souhrnu je Slabší než předtím hned pod největším zlepšením.',
    'Děláš cvik jinak, třeba s lepší technikou, a čísla šla dolů? Dej u něj Změnil jsem provedení. Začne se porovnávat znovu a jako zhoršení se nepočítá.',
    'Každý cvik má v levém rohu obrázku malé i. Klepni na něj a uvidíš, jak si nastavit stroj a sedačku, jak cvik dělat, na jaké svaly je a jaká je častá chyba. Vypneš to v Nastavení, Zobrazení, Popis u cviků.',
    'U cviku jsou hlavní i vedlejší svaly a k nim část svalu, třeba u tricepsu dlouhá hlava. Když vedlejší sval není, je to tam napsané.',
    'V Knihovně je přes 70 nových cviků, třeba Pendlayovo veslování, shyby se závažím nebo hip thrust s gumou.',
    'Nová část Doma v Knihovně: cviky bez strojů a činek. Stačí zem, zeď a židle.',
    'U výdrží, třeba plank nebo sed u zdi, zapisuješ vteřiny. U cviků bez závaží už aplikace neradí zvýšit váhu, ale přidat opakování nebo zkusit těžší variantu.',
    'Na dnešek nemáš nic v plánu? Karta Dnes ti nabídne vybrat si trénink ze svých šablon. Trénink, který máš v plánu na jiný den, už se dnes nenabízí.',
    'Rest day v Hotových podrž a pusť: smažeš ho, nebo místo něj zapíšeš trénink.',
    'Nové odznaky za počet otevření aplikace. Počítá se od téhle verze a jsou bez XP.',
  ]],
  ['26. 12. 2026',[
    'Graf Vývoj opakování má čáry s hodnotami a jde posouvat do strany. Stejná váha stojí u sebe, nová začíná o kus dál a zlaté je to, co přibylo proti minule. Klepnutím ho zvětšíš.',
    'Stejný cvik můžeš zapsat ve dvou trénincích za den. Ve druhém začneš s prázdnými sériemi, minule jsou čísla z prvního a první zápis zůstane.',
    'Podrž trénink a pusť: uvidíš popis a pod ním Upravit a Smazat. Funguje to v Moje tréninky i v Kalendáři u všech karet v Naplánovaných a Hotových, také u rest day.',
    'V Záloze jde načíst i soubor s jedním cvikem k vrácení. Přidá se jen ten cvik, ostatní zápisy zůstanou.',
    'Když přidáš z knihovny skrytý cvik a hned dáš Vrátit, zase se jen skryje.',
    'Velká činka za hlavu má novou kresbu vleže na lavici i s popisem. V Knihovně je vedle té ve stoje.',
    'Osa ve Výsledku dne má čísla na obou koncích a u kolečka tvoji hodnotu. Podrž kartu a uvidíš, co znamená málo, ideál a moc.',
    'V Přehledu měsíce je pod názvem měsíce počet hotových tréninků a rest days. Naplánované se nepočítají.',
    'Souhrn, Vývoj i ohlédnutí počítají dva tréninky v jednom dni jako dva. Do série, levelu a XP se dál počítá den.',
    'Když začneš cvičit před půlnocí a první cvik uložíš až po ní, trénink i s délkou patří k novému dni.',
    'Počet tréninků, cviků a průměrný čas od začátku jsou v Kalendáři nahoře velkými čísly. Od začátku se počítá i zlepšení, stejně a slabší.',
    'Naplánované mají u nadpisu oranžové kolečko a počet tréninků, hotové zelenou fajfku.',
    'Moje tréninky jsou šablony. Když ji zahájíš, vezme se kopie na ten den: co v něm přidáš, odebereš, vyměníš nebo přesuneš, platí jen pro ten den. Šablonu změníš jen v Moje tréninky.',
    'Zahájit trénink je na kartě Dnes nahoře. Klepni a vyber šablonu. Když máš na dnešek trénink v plánu, nabídne ti rovnou ten. Kartu můžeš v Nastavení vypnout, tlačítko pak najdeš v Moje tréninky. Chceš jiný? Otevři jeho šablonu a dej Zahájit trénink.',
    'Všude je přesný název tréninku, třeba Pull B místo Pull. Pro jeden den ho přepíšeš v otevřeném tréninku nebo v Kalendáři přes Změnit název. Úprava šablony odjeté dny nepřejmenuje.',
    'V Kalendáři i ve shrnutí je změna přímo u série, ve které nastala: +1 opak. nebo +5 kg. Série beze změny nemá nic.',
    'Naplánované jsou v Kalendáři hned nad Hotovými a mají stejné karty, jen nevýrazné.',
    'Tlačítko Zpět je u cviku i tréninku nahoře v liště a zůstává vidět, i když posouváš nebo běží pauza.',
    'Měřený čas patří vždycky jen jednomu tréninku. Nový začne od nuly, i když jsi ten den už jeden odcvičil.',
    'Dva tréninky v jednom dni mají v Kalendáři každý svoji kartu se svými cviky, názvem a délkou.',
    'Délka tréninku se po Ukončit trénink sama nezmění, ani když pak něco zapíšeš nebo opravíš. Pokračovat jde jen tlačítkem Ještě cvičím.',
    'Když je stejný cvik ve dvou trénincích, hotový je jen v tom, který jsi ten den jel.',
    'Při přidávání do tréninku vidíš i cviky, které už v něm jsou, se štítkem. Skryté cviky jsou v okně na konci a přidáním se vrátí. Je jedno, jestli napíšeš tbar, t-bar nebo t bar.',
    'Hotové tréninky v Kalendáři mají čárku v barvě svého druhu. Nahoře je datum, pod ním název tréninku, třeba Pull B, a pak doba trvání. Název jde změnit po rozbalení.',
    'V otevřeném tréninku cvik přidáš nebo košem odebereš jen pro ten den. Šablona zůstane stejná.',
    'Série, kterou jsi ještě nejel, je vybledlá s opakováním z minula. Klepnutím ztmavne a započítá se, dalším klepnutím to zrušíš. Vybledlé série se neukládají.',
    'Trénink skončí, až zmáčkneš Ukončit trénink. Po posledním cviku už se sám neukončí.',
    'V Kalendáři v části Hotové jde každý trénink sbalit šipkou, název a datum zůstanou vidět. Cvik jde přidat i k dnešku.',
    'Měsíční ohlédnutí: na začátku nového měsíce ti zvoneček dá vědět a v Kalendáři, Souhrn, Měsíc uvidíš, kolikrát jsi cvičil, kde ses zlepšil a jaká padla PR. Upozornění jde vypnout pod zvonečkem.',
    'Legendy pod kalendáři mají stejné značky jako dny nad nimi a je v nich i dnešek. U InBody i vybraný sken.',
    'V tabulkách InBody jsou u čísel jednotky a datum se při posouvání do strany nepřekrývá s čísly.',
    'Barva pro Rest jde změnit v Nastavení, Uživatelské rozhraní, Druhy tréninku a Rest. Platí všude, i u dnů kamaráda, ale jen u tebe.',
    'Aplikace je rychlejší, hlavně když už máš zapsaných hodně tréninků.',
    'V porovnání skenů InBody je u každého čísla změna: zelená je zlepšení, červená zhoršení. Podrž název a první řádek ti řekne, jestli je to dobré, nebo horší.',
    'U údajů InBody je malé i. Klepni na něj, nebo název podrž, a uvidíš, co znamená, jaké rozmezí je dobré pro tvůj věk a pohlaví a kde jsi ty.',
    'Sken InBody jde vybrat z nabídky přímo u čísel i u postavy. Nejnovější je první a je u něj Aktuální.',
    'Ukončit trénink je červené a Pozastavit oranžové.',
    'V InBody mají čísla i postava u nejnovějšího skenu štítek Aktuální. Od staršího se vrátíš tlačítkem Ukázat aktuální.',
    'Kamarádi jsou přehlednější. Nahoře je, co čeká na tvoji odpověď, pod tím kamarádi a co dnes cvičí. Zeď, Výzvy a Žebříček mají jeden přepínač a kamaráda přidáš tlačítkem Přidat.',
    'Když trénink běží, vidíš nahoře na každé záložce jeho název, čas a kruh, který se plní hotovými cviky. Klepnutím ho otevřeš, vedle ho jde pozastavit.',
    'Zeď kamarádů: v Kamarádech si ji zapni a kamarádi uvidí tvoje nová PR a vyhrané výzvy. Pod nimi jde dát reakci nebo napsat komentář.',
    'Napsat tvůrci: v Nastavení, Ostatní pošleš nápad nebo chybu. Přečte si to jen tvůrce aplikace.',
    'Chybí ti u staršího skenu InBody tuk nebo jiná čísla? Pod postavou dej Nahrát tento sken a chybějící čísla se z listu doplní. Co už máš vyplněné, zůstane.',
    'Měří se délka tréninku. Začne tlačítkem Začít trénink a skončí přes Ukončit trénink dole pod cviky. Vidíš ji ve shrnutí, v Kalendáři i v Souhrnu a jde opravit.',
    'Po každé zapsané sérii běží odpočet pauzy. Jeho délku i pípnutí nastavíš v Nastavení, Zobrazení. Odpočet i měření jdou vypnout, každé zvlášť.',
    'InBody: každé číslo opravíš klepnutím, u částí těla je Pod, Normální nebo Nad jako na listu a postava je i pro tuk.',
    'List InBody nahraješ jako obrázek i PDF. Dole v Nahrané skeny ho podle data zase otevřeš. Ke skenu se zapíše i čas měření.',
    'Výběr cviku je všude stejný jako v Cvičení: Moje cviky, Knihovna a Oblíbené. Partie najdeš v Knihovně. Platí to při skládání tréninku, výměně cviku, v PR i ve výzvách.',
    'InBody je přehlednější: nahoře vidíš poslední a další měření, pod tím osu a kalendář. Klepni na měření a ukážou se jeho čísla se změnou proti předchozímu.',
    'Termín dalšího měření si nastavíš sám přes Změnit datum. V Upravit sken opravíš i datum měření, které už je uložené.',
    'Když kamarád odcvičí trénink a sdílí svoje cviky, uvidíš to ve zvonečku. Klepnutím se jeho trénink otevře.',
    'Svůj kód najdeš zase i v Přidat kamaráda.',
    'Části na všech záložkách jdou sbalit klepnutím na nadpis. Kdo s aplikací začíná, má všechno rozbalené. V Nastavení, Zobrazení si vybereš, jestli mají být rozbalené nebo tak, jak jsi je nechal.',
    'Podrž záložku dole nebo část na obrazovce a pusť: ukáže se, k čemu je. V Nastavení, Zobrazení to jde vypnout.',
    'Záložky dole přeházíš přímo v liště: podrž záložku a táhni ji do strany. Přesouvat jdou i části v Nastavení.',
    'U kamaráda v Tréninky po dnech má každý cvik barvu partie a obrázek, série jsou v políčkách a hotové dny poznáš od naplánovaných. Stejná políčka máš i v Kalendáři.',
    'Tlačítko na přidání cviku už není v hlavičce. V Moje cviky je Přidat z knihovny a v Knihovně Vytvořit vlastní cvik.',
    'Pozvi kamaráda do aplikace: v Kamarádech nahoře dej Poslat pozvánku. Až se přidá a zapíše první trénink, dostaneš 100 XP a kamarád 50 XP.',
    'Podrž cvik a pusť: ukáže se nabídka. Upravíš ho, smažeš, skryješ, dáš do oblíbených, do PR nebo do tréninku. Když ho podržíš a táhneš, přesouvá se jako dřív.',
    'V Kalendáři jde Naplánované i Hotové sbalit šipkou.',
    'Kamaráda pozveš na stupně: v Rekordy s kamarády rozbal cvik a dej Pozvat kamaráda na stupně. Kila si zapíše sám.',
    'Karty si přeskládáš na všech záložkách: kartu podrž a přetáhni. Platí to i pro Moje PR. Původní pořadí vrátíš v Nastavení, Uživatelské rozhraní.',
    'Na výzvu klepneš a uvidíš podrobnosti. Dokud ji kamarád nepřijal, můžeš ji upravit.',
    'PR smažeš celé: klepni na jeho kartu a dej Smazat PR. Tréninky zůstanou.',
    'Cviky na nohy mají místo fialové hnědou.',
    'Aplikace umí světlý režim. Zapneš ho v Nastavení, Uživatelské rozhraní, nebo ho necháš podle telefonu.',
    'U každého cviku je tlačítko Přidat do PR. Vezme tvoji nejtěžší váhu ze zápisů a dál se PR přepisuje samo.',
    'Nová výzva má na výběr pět druhů: zlepšení v procentech, nejvíc kg, zadaná váha, nejvíc opakování a nejvíc tréninků.',
    'V Kalendáři pod měsícem je seznam naplánovaných tréninků od nejbližšího. Tlačítkem Změnit den přeplánuješ.',
    'Pod kalendářem je vysvětlené, jak vypadá hotový a jak naplánovaný den.',
    'Pořadí změníš přetažením: podrž cvik, trénink nebo řádek a posuň ho. Funguje v otevřeném tréninku, při skládání, v Trénincích, v Moje cviky i u pořadí záložek.',
    'V otevřeném tréninku je dole tlačítko Přidat cvik.',
    'Kdo aplikaci otevře poprvé, toho provede úvod: účet, jméno, údaje a rozdělení tréninku. Znovu ho spustíš nahoře v Průvodci.',
    'Tlačítka, přepínače, nadpisy a rozbalovací šipky vypadají na všech záložkách stejně.',
    'A přibylo i něco, co tu napsané není. Hledej.',
    'Při tréninku nezhasne displej. Vypneš to v Nastavení, Zobrazení.',
    'Záložky dole mají nové názvy: Tréninky a cviky jsou teď Cvičení, Tréninky jsou Kalendář. Ikonky můžou být čárové, kreslené nebo emoji, vybereš si v Nastavení, Uživatelské rozhraní.',
    'Cvičení je přehlednější: nahoře je jeden přepínač Tréninky, Moje cviky, Knihovna. Oblíbené jsou na konci partií a Push, Pull, Legs pod tlačítkem Filtr.',
    'Karta Dnes je na řadě je malá a má rovnou tlačítko Začít. Šipkou ji rozbalíš.',
    'V Nastavení, Zobrazení jde vypnout jen Kamarádi, nebo jen Úspěchy.',
    'V Uživatelském rozhraní má vlastní barvu každá záložka dole a taky karta Dnes je na řadě.',
    'V Knihovně najdeš přes 400 cviků.',
    'Nahoře v průvodci je krátká animovaná ukázka, co aplikace umí. Nováčkům se ukáže sama při prvním otevření.',
    'V Knihovně cvik odebereš klepnutím na ✓ Máš. Zápisy zůstanou schované.',
    'Když ke kartě v Knihovně patří víc tvých cviků, ukáže štítek jejich počet, třeba ✓ Máš 3, a klepnutím se odeberou všechny naráz. Skryté cviky mají tlačítko Vrátit.',
    'Tvoje vlastní cviky najdeš i v Knihovně, v části Moje vlastní.',
    'Nová záložka v Nastavení: Uživatelské rozhraní. Barvy, hotové vzhledy, emoji, velikost písma, tvar karet, pořadí záložek a první obrazovka.',
    'Když cíl v Moje PR nestihneš, vybereš si nový termín, nebo ho smažeš.',
    'Průvodce aplikací ukazuje všechno na obrázcích krok za krokem.',
    'Plán tréninků jde nastavit jen na vybrané týdny.',
    'Spánek za týden má hranici 7 hodin a čáru s průměrem.',
    'Na kartě v Moje PR je datum a před kolika dny to padlo.',
    'Oblíbené cviky: hvězdička u cviku a vlastní část Oblíbené.',
    'Při výměně cviku na dnešek vybereš i z celé knihovny.',
    'V plánu jsou všechny druhy tréninku, třeba Záda nebo Hrudník.',
    'Po dokončeném tréninku přijde pochvala.',
    'Když v tréninku zvedneš víc, než máš v PR, nové PR se zapíše samo.',
    'Moje PR jsou barevné karty: kolik jsi zvedl, kdy to padlo, před kolika dny a jak ses zlepšoval.',
    'Každé tvoje PR má svoje stupně i v Rekordech s kamarády.',
    'V novém tréninku je hned nabídka všech cviků s obrázky.',
    'Tréninky mají nové barvy.',
    'V Těle, Váha jsou průměr týdne a změna výraznější a změna má barvu.',
    'Kdo vede partu ukazuje i počet odjetých tréninků.',
    'V Nastavení přibyl průvodce.']]];
/* Kreslené obrazovky k pokynům. Data jsou vymyšlená. T() označí místo, kam klepnout. */
const T=x=>`<span class="mk-t">${x}<i>👆</i></span>`,z=(c,...x)=>`<span class="${c}">${x.join('')}</span>`,
  hl=t=>z('mk-h',t),btn=t=>z('mk-b',t),zl=t=>z('mk-b mk-y',t),ob=t=>z('mk-b mk-o',t),tx=t=>z('mk-x',t),pole=(t,v)=>z('mk-i',v?`<b>${v}</b>`:'',t),
  seg=(l,on,tap)=>z('mk-s',...l.map((x,i)=>{const y=`<span class="${i===on?'on':''} ${x[0]==='★'?'obl':''}">${x}</span>`;return i===tap?T(y):y})),
  cv=(k,n,g,r='')=>`<span class="mk-c g${g}">${FIG.svg(k,.8)}<b>${n}</b>${r}</span>`,dva=(...x)=>z('mk-2',...x),rad=(a,b,c='')=>z('mk-r '+c,`<b>${a}</b>`,`<span>${b}</span>`),
  // spodní lišta: která záložka svítí a na kterou se klepe
  mob=(nav,x,tap)=>`<div class="mk-m" aria-hidden="true"><div class="mk-d">${x.join('')}</div><div class="mk-n">${h.poradi().map(n=>{const i=h.nav.indexOf(n),y=`<svg viewBox="0 0 24 24" class="o-${n[3]} ${i===nav?'on':''}">${n[4]}</svg>`;return i===tap?T(y):y}).join('')}</div></div>`;
/* [ikona, název, kam vede tlačítko, kroky [popis, obrazovka], podrobnosti].
   Kroky mají být krátké a každý ukazuje jedno klepnutí. Vypnuté záložky se v průvodci ukazují dál, jen bez tlačítka. */
const L=[
  ['🏁','Začni tady','cviky',[
    ['Otevři <b>Knihovnu</b>. Je v ní přes 400 cviků.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],1,2),dva(cv('pulldown','Kladka',0),cv('row','Veslování',0))])],
    ['Klepni na <b>+</b> u cviků, které cvičíš.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],2),dva(cv('bench','Bench',2,T(z('mk-p','+'))),cv('squat','Dřep',5,z('mk-p','+'))),dva(cv('curl','Biceps',4,z('mk-p ok','✓')),cv('dead','Mrtvý tah',0,z('mk-p','+')))])],
    ['Hotovo. Teď si z nich slož trénink a jdi makat.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],0),z('mk-k','<small>Dnes je na řadě</small>','<b>Push A</b>',btn('Začít trénink'))])]],[
    'Aplikace funguje i bez internetu. Zápisy jsou uložené v tvém telefonu.',
    'Cvik z knihovny se přidá do Moje cviky a v knihovně zůstane s označením ✓ Máš. Klepnutím na ✓ Máš ho zase odebereš. Zápisy se neztratí, po novém přidání se vrátí. Když je u štítku číslo, patří ke kartě víc tvých cviků a klepnutí odebere všechny. Klepnutím na + se všechny zase vrátí.',
    'Partii skryješ, když ji podržíš a dáš Skrýt partii. Zmizí i s cviky, zápisy a tréninky zůstanou. V Knihovně jde skrýt jen tam: Skrýt v Knihovně, nebo Nechat v Knihovně jen tohle. Vrátíš je tlačítkem Skryté partie nebo v Nastavení, Zobrazení. Hledání najde i skryté cviky.',
    'Odebrané a skryté cviky najdeš v Moje cviky úplně dole pod tlačítkem Skryté cviky. U každého je Vrátit. Odebrat jde i podržením cviku a volbou Odebrat z mých cviků.',
    'Když cvik v knihovně není, dej nahoře v ní Vytvořit vlastní cvik. Když ho hledáš a nic se nenajde, nabídne se rovnou i s názvem. Uloží se do Moje cviky a ukáže se i v knihovně, v části Moje vlastní. Vidíš ho jen ty, kamarádi ne.',
    'V hledání můžeš psát česky i anglicky.',
    'Filtr podle části svalu je v Moje cviky i v Knihovně. Počítají se jen hlavní svaly, vedlejší ne. U bicepsu pracují vždycky obě hlavy, cvik je u té, na kterou míří víc. Vlastní cvik bez obrázku najdeš pod Bez části.',
    'Pod tlačítkem Filtr seřadíš cviky podle abecedy, nebo se vrátíš na Moje pořadí. Vlastní pořadí uděláš tak, že cvik nebo partii nahoře podržíš a přetáhneš.',
    'Cvičíš doma? V Knihovně nahoře klepni na Doma. Bez vybavení tam jsou cviky, na které stačí tělo, zem, zeď a židle.',
    'Přes Co máš doma? označ vybavení: malé činky, kettlebell, gumu, batoh s knihami, hrazdu, kolečko, švihadlo, míč, popruhy, bradla, lavičku nebo velkou činku. U činek a batohu napiš, kolik váží. Řádkem pod tím si vybereš, s čím chceš cvičit teď.',
    'U cviku s vlastní vahou zapisuješ jen opakování, u výdrží vteřiny. Když si přidáš činku, vestu nebo batoh, přepni na Se závažím a klepni na jeho váhu. Bez závaží a se závažím se neporovnává dohromady.',
    'Místo vyšší váhy tě aplikace vede k jednomu opakování navíc, u výdrží k pěti vteřinám. Až v první sérii dáš 12 a ve druhé 11, nabídne těžší variantu. Stupeň dolů i nahoru si vybereš v Cestě k těžšímu dole u cviku.']],
  ['📝','Zapiš cvik','cviky',[
    ['Klepni na cvik.',()=>mob(0,[hl('Moje cviky'),dva(T(cv('bench','Bench',2)),cv('fly','Motýlek',2)),dva(cv('press','Tlaky',1),cv('lat','Upažování',1))])],
    ['Nastav <b>váhu</b> a <b>opakování</b>.',()=>mob(0,[hl('Bench'),tx('Váha (kg)'),z('mk-w','<span>−</span>','<b>60</b>',T('<span>+</span>')),tx('1. série'),z('mk-w','<span>−</span>','<b>10</b>','<span>+</span>')])],
    ['Dej <b>Uložit cvik</b>. Příště uvidíš, jestli jsi lepší.',()=>mob(0,[tx('2. série'),z('mk-w','<span>−</span>','<b>10</b>','<span>+</span>'),z('mk-l','▲ Lepší než minule'),T(btn('Uložit cvik'))])]],[
    'Zelená je zlepšení proti minule, červená slabší výkon. Vyšší váha je vždycky zlepšení, při stejné váze rozhodují opakování.',
    'Jakmile zapíšeš opakování, spustí se nahoře odpočet pauzy. Můžeš si přidat 30 sekund, nebo ho přeskočit. Na konci to pípne, když je aplikace otevřená.',
    'Když máš otevřený rozjetý trénink nebo cvik z něj, displej nezhasne. Po 10 minutách bez dotyku zhasne normálně. Vypneš to v Nastavení, Zobrazení.',
    'Každá série může mít jinou váhu. Série jde přidat i ubrat.',
    'Starší zápis opravíš v historii pod cvikem.',
    'Graf Vývoj opakování je u cviku nad historií. Sloupce jsou série, vlevo jsou opakování, dole datum a nad skupinou váha. Zlatý kus s +1 je navíc proti minule, čárkovaný s −1 chybí. Porovnávají se jen série se stejnou váhou.',
    'Klepni na graf nebo na Zvětšit a uvidíš všechny tréninky. Starší najdeš posunutím do strany, klepnutím na trénink ho porovnáš s předchozím.',
    'Když změníš techniku nebo nastavení stroje, dej v cviku Změnil jsem provedení a vyber, od kdy. Od té doby se porovnává znovu a rekord se počítá od začátku. Staré zápisy, dřívější rekord i PR zůstanou. Vrátíš to na stejném místě.',
    'Název, obrázek nebo partii změníš přes Upravit cvik. Tam se dá cvik i smazat. Nejrychleji to jde podržením cviku.']],
  ['ℹ️','Jak cvik správně dělat','cviky',[
    ['Klepni na malé <b>i</b> v rohu obrázku.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],1),dva(cv('pulldown','Kladka',0,T(z('mk-p iv','i'))),cv('bench','Bench',2,z('mk-p iv','i')))])],
    ['Přečti si, jak <b>nastavit stroj</b> a jak na to.',()=>mob(0,[hl('Kladka'),tx('Než začneš'),z('mk-i','Válec na stehna'),tx('Jak na to'),z('mk-i','Lokty dolů k bokům')])],
    ['Dole je i <b>častá chyba</b>.',()=>mob(0,[hl('Kladka'),z('mk-l','Hlavní: široký sval zádový'),rad('Častá chyba',''),btn('Zavřít')])]],[
    'Malé i je v Moje cviky, v Knihovně, při výběru cviků i v otevřeném cviku. Totéž najdeš po podržení cviku pod Jak na cvik.',
    'Popisy jsou obecné. Každý stroj je trochu jiný, sedák a opěrky si vždycky dolaď podle sebe.',
    'Hlavní sval dělá nejvíc práce, vedlejší pomáhá. V závorce je, která část svalu pracuje nejvíc.',
    'U tvého vlastního cviku je popis podle obrázku, který sis k němu vybral. Bez obrázku i chybí, aplikace si nic nevymýšlí.',
    'Malé i vypneš v Nastavení, Zobrazení, Popis u cviků.']],
  ['👆','Uprav nebo přesuň cvik a trénink','cviky',[
    ['<b>Podrž</b> cvik a <b>pusť</b>.',()=>mob(0,[hl('Moje cviky'),dva(T(cv('bench','Bench',2)),cv('fly','Motýlek',2)),tx('podrž chvilku a pusť')])],
    ['Vyber, co s ním chceš udělat.',()=>mob(0,[hl('Bench'),T(rad('Upravit cvik','›')),rad('Přidat do PR','🏆'),rad('Přidat do tréninku','›'),rad('Smazat cvik','✕')])],
    ['Když ho podržíš a <b>táhneš</b>, přesuneš ho jinam.',()=>mob(0,[hl('Push A'),rad('1. Tlaky','✓','ok'),T(rad('2. Bench','↕')),rad('3. Motýlek','')])]],[
    'U tréninku to jde stejně: podrž ho v Moje tréninky nebo v Kalendáři a uvidíš popis, Upravit a Smazat. U smazání je vždy napsané, co zmizí a co zůstane.',
    'Nabídka cviku funguje v Moje cviky, v Oblíbených, v otevřeném tréninku, v Knihovně i v Kalendáři.',
    'V otevřeném tréninku cvik vyměníš nebo odebereš jen pro dnešek, v šabloně natrvalo. Samotný cvik i zápisy zůstanou.',
    'Odebrat z mých cviků nechá zápisy schované, cvik kdykoliv vrátíš. Smazat cvik se vždycky nejdřív zeptá.',
    'V Knihovně podržením přidáš cvik rovnou do tréninku.',
    'Podržením upravíš nebo smažeš i PR, cíl, výzvu, váhu, jídlo, spánek, aktivitu, denní makra a sken InBody. Smazání jde hned vrátit, jen odebrání kamaráda ne, na to se napřed zeptá.']],
  ['🧩','Rozbal a přeskládej části','',[
    ['Klepni na <b>nadpis</b> a část se rozbalí. Druhým klepnutím ji sbalíš.',()=>mob(1,[hl('Kalendář'),T(rad('Přehled měsíce','⌄')),rad('Naplánované','3 dny ⌄'),rad('Hotové','12 tréninků ⌄')])],
    ['Nevíš, co to je? <b>Podrž</b> to a <b>pusť</b>. Pod popisem jsou úpravy.',()=>mob(1,[hl('Přehled měsíce'),tx('Plná barva je hotový trénink, obrys je plán.'),rad('Změnit barvu karty',''),rad('Skrýt kartu','')])],
    ['Podrž a <b>táhni</b>, a část přesuneš jinam.',()=>mob(1,[rad('Přehled měsíce','⌄'),T(rad('Hotové','↑')),rad('Naplánované','⌄')])]],[
    'V Nastavení, Zobrazení vybereš, jestli mají být části po otevření aplikace sbalené, rozbalené, nebo jak jsi je nechal.',
    'Vedle nadpisu sbalené části je to hlavní, třeba 2 z 9 nebo 1 čeká. Žádosti a pozvánky, na které máš odpovědět, zůstávají vidět pořád.',
    'Stejně funguje i lišta dole: podržením zjistíš, k čemu záložka je, a tažením do strany změníš pořadí.',
    'Kartě změníš barvu, nebo ji skryješ. Skryté vrátíš tlačítkem Skryté části dole na záložce nebo v Nastavení, Zobrazení. Nic se nemaže.',
    'Některé karty umí víc: Kalendář vah skryje průměr týdne nebo odstíny, Vývoj váhy ukáže jen váhu, jen průměry nebo i čáru cíle, na kartě Dnes vybereš jiný trénink.',
    'Cviky mají po podržení svoji nabídku úprav. Samotné popisy vypneš v Nastavení, Zobrazení, úpravy zůstanou.',
    'Když si v Moje cviky vybereš partii nebo hledáš, cviky jsou vidět rovnou.',
    'Původní pořadí vrátíš v Nastavení, Uživatelské rozhraní.']],
  ['⭐','Oblíbené cviky','cviky',[
    ['Klepni u cviku na <b>hvězdičku</b>.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],1),dva(cv('pullup','Shyby',0,T(z('mk-p hv','★'))),cv('row','Veslování',0,z('mk-p hv','☆')))])],
    ['Najdeš ho pod <b>Oblíbené</b> na konci partií.',()=>mob(0,[seg(['Záda','Nohy','★ Oblíbené'],2,2),dva(cv('pullup','Shyby',0,z('mk-p hv','★')))])]],[
    'Druhým klepnutím na hvězdičku cvik z oblíbených zmizí. Jeho zápisy zůstanou.',
    'Oblíbené jdou vypnout v Nastavení, Zobrazení.']],
  ['🏋️','Slož si trénink','cviky',[
    ['V části <b>Tréninky</b> dej <b>Přidat trénink</b>.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],0),hl('Moje tréninky'),T(zl('Přidat trénink'))])],
    ['Vyber <b>druh</b>. Podle něj má trénink barvu.',()=>mob(0,[hl('Nový trénink'),z('mk-q',T('<span class="k0">Push</span>'),'<span class="k1">Pull</span>','<span class="k2">Legs</span>','<span class="k3">Upper</span>'),pole('','Push A')])],
    ['Naklikej <b>cviky</b> a ulož.',()=>mob(0,[seg(['Moje cviky','Knihovna','Oblíbené'],0),dva(T(cv('bench','Bench',2)),cv('press','Tlaky',1)),btn('Uložit trénink')])],
    ['Dej <b>Zahájit trénink</b>, vyber ho a jen <b>odškrtávej</b>.',()=>mob(0,[hl('Push A'),rad('Bench','✓','ok'),rad('Tlaky','✓','ok'),T(rad('Motýlek','›')),rad('Triceps','›')])]],[
    'Cviky vybíráš ze svých, z celé knihovny nebo z oblíbených. Partie, které k tréninku patří, jsou v Moje cviky nahoře. Hledání prohledá všechno najednou.',
    'Pořadí cviků změníš tak, že cvik podržíš a přetáhneš, nebo šipkami v úpravě tréninku.',
    'Trénink v Moje tréninky je šablona, nic se v něm neodškrtává. Zahájíš ho tlačítkem Zahájit trénink nebo z karty Dnes je na řadě.',
    'Když máš stejný cvik ve dvou trénincích za den, zapíše se do každého zvlášť. Ve druhém se porovnává s tím prvním.',
    'V rozjetém tréninku dole přidáš cvik jen pro ten den. Natrvalo ho přidáš v šabloně.',
    'Dnešní trénink otevřeš znovu tlačítkem v Moje tréninky nebo v Kalendáři, i když je hotový.',
    'Je stroj obsazený? Tlačítkem se šipkami cvik vyměníš a košem odebereš, obojí jen pro dnešek. Když už byl hotový, smaže se i jeho dnešní zápis. Na výběr máš svoje cviky i celou knihovnu.',
    'Klepni na Začít trénink a nahoře se začne měřit čas. Sám se trénink nezahájí, ani když ho jen otevřeš nebo zapíšeš sérii. Zapomenutou délku dopíšeš v Kalendáři.',
    'Čas běží, i když aplikaci zavřeš. Ukončíš ho tlačítkem Ukončit trénink dole pod cviky, po posledním cviku běží dál. Když zapomeneš, po hodině a půl bez zápisu se uloží čas do posledního zápisu.',
    'Potřebuješ si odskočit? Dej nahoře Pozastavit. Ten čas se do délky nepočítá a poběží dál po Pokračovat, nebo až zapíšeš další sérii.',
    'Čas patří jen tomu tréninku, který jsi zahájil. Další trénink ten samý den začne od nuly. Když jsi ukončil omylem, dej ve shrnutí Ještě cvičím, měří se dál ten stejný.',
    'Délku opravíš nebo dopíšeš ve shrnutí a v Kalendáři u hotového tréninku. Kamarádi ji vidí, jen když jim ukazuješ cviky a tréninky.',
    'Když máš hotové všechny cviky, ukáže se shrnutí a co zkusit příště.']],
  ['📅','Naplánuj si týden','cviky',[
    ['Pod svými tréninky dej <b>Naplánovat tréninky</b>.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],0),z('mk-2','<span class="mk-c k0"><b>Push A</b></span>','<span class="mk-c k1"><b>Pull A</b></span>'),T(ob('Naplánovat tréninky'))])],
    ['Vyber <b>Po týdnech</b> nebo <b>Na datum</b>.',()=>mob(-1,[hl('Plán tréninků'),seg(['Na datum','Po týdnech'],1,1),rad('Pondělí','Push'),rad('Úterý','Pull')])],
    ['Klepni na den a vyber, <b>co budeš cvičit</b>.',()=>mob(-1,[T(rad('Pondělí','Push')),z('mk-q','<span class="k0">Push</span>','<span class="k7">Záda</span>','<span class="k2">Legs</span>','<span>Volno</span>'),rad('Úterý','Pull')])],
    ['Jen na pár týdnů? <b>Vybrat týdny</b> a klepni na první a poslední.',()=>mob(-1,[z('mk-q','<span>Pořád</span>',T('<span>+ Vybrat týdny</span>')),z('mk-t7',...Array.from({length:21},(_,i)=>`<span class="${i>6?'on':''}">${i+4}</span>`))])]],[
    'Žlutá karta Dnes je na řadě ti pak ukáže, co tě dnes čeká. Když na dnešek nic v plánu není, nic ti sama neurčí a vybereš si v ní trénink ze šablon.',
    'Na datum naplánuješ jeden konkrétní den a ten má vždycky přednost. Po týdnech se opakuje, dokud ho nezměníš.',
    'Do dne můžeš dát svůj trénink, nebo jen druh, třeba Záda, když ještě nevíš, co přesně to bude.',
    'Volný den se počítá do série, takže o ni kvůli odpočinku nepřijdeš.',
    'V Kalendáři je hotový den celý barevný a naplánovaný má barevný obrys. Naplánované dny jsou i v seznamu pod měsícem a tlačítkem Změnit je přeplánuješ. Jsou tam i zápisy po měsících a v Souhrnu zlepšení za měsíc a grafy. Měsíční ohlédnutí je tam v části Měsíc u každého minulého měsíce. Úplně dole v části Měsíc je Vytvořit měsíční přehled do PDF: kalendář, cvik měsíce, zlepšení, rekordy, partie a deník tréninků. Osobní údaje (věk, výška, váha, spánek, jídlo, InBody) se přidají, jen když nějaké máš, a jdou vypnout. První strana je o tobě a bere se z Nastavení, Profil, i to, jak dlouho cvičíš (Cvičím od). PDF vzniká jen v telefonu a sám rozhodneš, jestli ho uložíš, nebo někomu pošleš. Stejný přehled za celou dobu od prvního tréninku je dole v části Vývoj.']],
  ['🏆','Zadej svoje PR','rekordy',[
    ['Otevři <b>Rekordy</b>.',()=>mob(0,[hl('Cvičení'),dva(cv('bench','Bench',2),cv('squat','Dřep',5))],2)],
    ['Dej <b>Přidat PR</b>.',()=>mob(2,[hl('Rekordy'),T(zl('Přidat PR')),seg(['S kamarády','Moje PR'],1)])],
    ['Vyber cvik, napiš <b>kila</b> a <b>den</b>.',()=>mob(-1,[hl('🏆 Nový PR'),rad('Bench press','›'),pole('kg','90'),pole('','12. 12.'),T(btn('Uložit'))])],
    ['Dál se hlídá <b>samo</b>. Zvedneš víc a PR se přepíše.',()=>mob(2,[z('mk-c g2 mk-pr',FIG.svg('bench',.8),'<b>Bench press</b>','<strong>92,5 kg</strong>','<small>📅 dnes</small>'),z('mk-l','▲ +2,5 kg')])]],[
    'Stačí, když v tréninku zvedneš víc aspoň v jedné sérii. Platí to pro cviky, u kterých už nějaké PR máš, a pro tréninky od jeho data. PR založíš i přímo u cviku tlačítkem Přidat do PR.',
    'Klepnutím na kartu otevřeš historii. Starý rekord v ní zůstane.',
    'Když se spleteš a zápis opravíš nebo smažeš, PR se srovná samo.',
    'Celé PR smažeš v jeho kartě tlačítkem Smazat PR. Zápisy z tréninků zůstanou.',
    'Pauzový, sumo, úzký nebo jinak odlišný cvik má svoje vlastní PR.',
    'V Cílech napíšeš, kolik chceš zvednout a do kdy. Karta pak ukazuje, kolik chybí. Když to do termínu nepadne, aplikace se jednou zeptá, jestli chceš nový termín, nebo cíl smazat. Sám se nesmaže.']],
  ['👥','Přidej kamaráda','kamaradi',[
    ['Otevři <b>Úspěchy a kamarádi</b> a nahoře <b>Kamarádi</b>.',()=>mob(4,[seg(['Přehled','Odznaky','Kamarádi'],0,2),z('mk-v','5'),tx('Ještě 40 XP do levelu 6')],4)],
    ['Napiš přezdívku a dej <b>Zapnout kamarády</b>.',()=>mob(4,[tx('Přezdívka'),pole('','Honza'),T(zl('Zapnout kamarády'))])],
    ['Dej <b>Přidat</b> a pak <b>Poslat pozvánku</b>, třeba přes Messenger.',()=>mob(4,[hl('🎁 Ještě ji nemá'),tx('+100 XP za nového kamaráda'),T(zl('Poslat pozvánku')),ob('Zkopírovat odkaz')])],
    ['Až to oba potvrdíte, <b>soutěžíte</b>.',()=>mob(4,[hl('Kdo vede partu'),rad('1. Petra','820 XP','ok'),rad('2. Honza','760 XP'),rad('3. Karel','540 XP')])]],[
    'Pozvánku pošleš přes WhatsApp, Messenger, SMS nebo cokoliv jiného v telefonu. Vedle je i tlačítko na zkopírování odkazu.',
    'Za každého nového kamaráda dostaneš 100 XP, až tvůj kód použije a zapíše první trénink. Kamarád dostane 50 XP. Počítá se nejvýš deset lidí a samotné poslání odkazu XP nedá.',
    'Když odkaz kód nepřenese, kamarád ho opíše při zapínání kamarádů.',
    'Co uvidí, vybíráš v Nastavení, Soukromí. Váha, jídlo, InBody, cviky, plán i rekordy jsou na začátku vypnuté.',
    'Podrž kamaráda a pusť: otevřeš profil, podpoříš ho, vyzveš, nebo ho odebereš. Stejně podržením upravíš nebo zrušíš výzvu.',
    'Kdo vede partu řadí podle XP a ukazuje i počet všech odjetých tréninků. Žebříček týdne začíná každé pondělí od nuly.',
    'Kdo už aplikaci má, tomu pošli svůj kód, nebo zadej ten jeho. Obojí je pod tlačítkem Přidat.',
    'V seznamu hned vidíš, kdo dnes odcvičil a kdo to má v plánu, když to ukazuje. Vyzveš ho v jeho profilu.',
    'Klepni na kamaráda a uvidíš jeho tréninky po dnech, když ti je povolil. Plná barva je hotový trénink, obrys je plán. Každý cvik má barvu partie jako u tebe.',
    'Kamaráda jde pozvat na společný trénink. Oba pak máte v kalendáři srdíčko.',
    'U výzvy si vybereš, o co půjde: zlepšení v procentech (fér i pro různě silné), nejvíc kg, nejvíc opakování, nejvíc tréninků, nebo kamarádovi zadáš váhu, kterou má zvednout.','U výzev na kg se ukazuje váha. Vždycky to tam stojí dřív, než výzvu pošleš nebo přijmeš.','Klepnutím na výzvu uvidíš podrobnosti a upravíš ji, dokud ji kamarád nepřijal.']],
  ['💬','Piš si s kamarády na zdi','kamaradi',[
    ['V Kamarádech přepni na <b>Zeď</b> a dej <b>Zapnout moji zeď</b>.',()=>mob(4,[hl('💬 Zeď'),tx('Ukaž nová PR kamarádům'),T(zl('Zapnout moji zeď'))])],
    ['Kamarád zvedne víc? Dej mu <b>reakci</b>.',()=>mob(4,[hl('Petra'),dva(cv('bench','Nové PR',2),z('mk-v','P')),T(dva(ob('💪 2'),ob('🔥')))])],
    ['Klepni na <b>💬</b> a napiš komentář.',()=>mob(4,[hl('Komentáře'),rad('Honza: Super výkon!',''),T(pole('','Příště stovka!')),zl('Poslat')])]],[
    'Na zdi jsou nová PR a vyhrané výzvy za posledních 30 dní. Uvidí je všichni tvoji potvrzení kamarádi, i s kily.',
    'Komentáře a reakce vidí jen kamarádi toho, komu patří příspěvek.',
    'Svůj komentář smažeš kdykoliv. Pod svými příspěvky smažeš i cizí, nebo toho, kdo píše, zablokuješ.',
    'Na nový komentář upozorní zvoneček. Zeď vypneš dole v Nastavení zdi a tvoje příspěvky kamarádům zmizí.']],
  ['🥇','Porovnej se s kamarády','rekordy',[
    ['V Rekordech dej <b>Ukázat kamarádům</b> a zapni svoje rekordy.',()=>mob(2,[seg(['S kamarády','Moje PR'],0),T(ob('Ukázat kamarádům'))])],
    ['Kamarád zapne to samé a jste na <b>stupních</b>.',()=>mob(2,[hl('Bench press'),z('mk-st','<span style="height:50px"><b>2.</b>Honza</span>','<span style="height:68px"><b>1.</b>Petra</span>','<span style="height:44px"><b>3.</b>Karel</span>')])],
    ['Klepni na hráče a můžeš ho <b>vyzvat</b>.',()=>mob(-1,[z('mk-v','P'),hl('Petra'),dva(ob('💪 Podpořit'),T(ob('⚔️ Vyzvat')))])]],[
    'Bench, dřep a mrtvý tah mají stupně vítězů pořád. Pod nimi jsou ostatní cviky, kde máš PR. Klepnutím na cvik stupně rozbalíš.',
    'Kamaráda pozveš u rozbaleného cviku tlačítkem Pozvat kamaráda na stupně. Přijde mu to do upozornění, kila si zapíše sám a potvrdí, že jeho rekordy uvidíte.',
    'Co zadáš v Moje PR, je hned i tady, a naopak.']],
  ['⚖️','Hlídej váhu a spánek','vaha',[
    ['Otevři <b>Tělo</b>.',()=>mob(0,[hl('Cvičení'),dva(cv('bench','Bench',2),cv('squat','Dřep',5))],3)],
    ['Zapiš <b>ranní váhu</b> a dej Uložit.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],0),tx('Ranní váha'),z('mk-w','<span>−</span>','<b>75,0</b>','<span>+</span>'),T(btn('Uložit'))])],
    ['Rozbal <b>Spánek</b> a klepni, kolik jsi spal.',()=>mob(3,[tx('Spánek'),z('mk-q','<span>6</span>','<span>7</span>',T('<span>8</span>'),'<span>9</span>'),z('mk-sp',...[60,78,52,84,72].map(v=>`<i class="${v>=70?'ok':''}" style="height:${v*.6}px"></i>`),'<em></em>')])]],[
    'Spánek od 7 hodin je zelený, kratší červený. Modrá čára je průměr týdne.',
    'Važ se ráno, rozhoduje průměr týdne, ne jeden den.',
    'Ve Váze je nahoře průměr týdne a změna proti minulému. Zelená znamená, že jdeš podle cíle, oranžová a červená, že je to moc nebo málo. Přepínač Měsíc, 3 měsíce a Vše mění jen to, jak daleko zpátky graf ukazuje.']],
  ['🍗','Jídlo a InBody','vaha',[
    ['V Těle otevři <b>Jídlo</b> a nastav si denní makra.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],2,2),rad('Bílkoviny','150 g'),rad('Sacharidy','300 g'),rad('Tuky','70 g')])],
    ['V <b>Dnes</b> nahraj screenshot z Kalorických tabulek.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],0),tx('Jídlo'),T(btn('Nahrát screenshot')),ob('Zapsat ručně')])],
    ['Máš InBody? Dej <b>Přidat nový sken</b> a zkontroluj čísla.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],3),T(zl('Přidat nový sken')),rad('Svaly','35,0 kg'),rad('Tuk','15,0 %')])],
    ['Klepni na <b>měření</b> v ose nebo v kalendáři a uvidíš jeho čísla.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],3),hl('Kdy jsi byl na měření'),z('mk-q','<span>1</span>','<span>2</span>',T('<span>3</span>'),'<span>?</span>'),rad('Svaly','+0,5 kg'),rad('Tuk','−0,8 %')])],
    ['Nevíš, co číslo znamená? Klepni na <b>i</b>, nebo název podrž.',()=>mob(3,[seg(['Dnes','Váha','Jídlo','InBody'],3),T(rad('SMI ⓘ','8,4')),hl('Index svalů'),tx('Svaly rukou a nohou na výšku. Dobré je 7 a víc.')])]],[
    'Osa ve Výsledku dne: na 0 jsi snědl stejně, jako jsi spálil. Vlevo jsi snědl míň, vpravo víc a zelená je ideál pro tvoji fázi. Šipka u čísla znamená, že jsi mimo osu.',
    'Rozmezí u údajů InBody se řídí věkem, pohlavím a výškou z Nastavení. U každého je napsaný zdroj. Kde spolehlivé rozmezí není, ukáže se jen vysvětlení. Je to orientační, ne lékařská rada.',
    'Další měření se počítá samo, 4 týdny po posledním skenu. Přes Změnit datum si dáš vlastní termín. Platí do dalšího skenu, pak se zase počítá samo.',
    'Špatné datum u skenu opravíš tak, že sken vybereš a dáš Upravit sken. Když v ten den už jiný sken je, nic se nepřepíše.',
    'Nahrané listy jsou jen v telefonu, v záloze ani na účtu nejsou. Když měníš telefon, ulož si je jinam přes Sdílet nebo uložit. Když ke staršímu skenu přidáš jeho list, doplní se z něj chybějící čísla a ostatní zůstanou.',
    'Všechna čísla ze skenu uvidíš šipkou u něj nebo tlačítkem Všechna čísla. Níž je graf, postava s čísly pro ruce, nohy a trup a tabulka všech skenů.',
    'Jednou týdně ti aplikace poradí, jestli kalorie přidat nebo ubrat podle toho, jestli nabíráš, udržuješ nebo hubneš. Je to orientační rada, ne lékařská.',
    'InBody umí přečíst obrázek nebo PDF listu InBody 270. Čte se přímo v telefonu a uloží se, až hodnoty zkontroluješ.']],
  ['🎮','XP, levely a odznaky','uspechy',[
    ['Za tréninky, zlepšení a zápisy dostáváš <b>XP</b>.',()=>mob(4,[z('mk-v','5'),hl('Level 5'),z('mk-ba','<i></i>'),tx('Ještě 40 XP do levelu 6')],4)],
    ['Klepni na <b>odznak</b> a uvidíš, co je potřeba.',()=>mob(4,[seg(['Přehled','Odznaky','Kamarádi'],1),z('mk-od',T('<span>🏅</span>'),'<span>🔥</span>','<span>💪</span>','<span class="ne">🏆</span>','<span class="ne">🎯</span>','<span class="ne">⚡</span>')])]],[
    'Plamínek nahoře počítá dny po sobě, kdy něco zapíšeš. Volný den do nich patří taky.',
    'Většina odznaků má víc stupňů. Přesná čísla XP jsou v Přehledu.',
    'Odznaky jsou i za to, kolikrát aplikaci otevřeš. Počítá se spuštění a návrat, když jsi byl aspoň minutu jinde. XP za ně nejsou.']],
  ['🔔','Upozornění','upozorneni',[
    ['Klepni nahoře na <b>zvoneček</b>.',()=>mob(0,[z('mk-up','<b>Level 5</b>','<span>🔥 7</span>',T('<span>🔔</span>')),hl('Tréninkový zápisník')])],
    ['Pozvánku <b>přijmeš</b> rovnou tam.',()=>mob(-1,[hl('Upozornění'),tx('Petra tě zve na Pull, st 16. 12.'),dva(T(btn('Přijmout')),ob('Odmítnout'))])]],[
    'Upozornění se ukážou, když aplikaci otevřeš. Na zamčený telefon nechodí.',
    'Červené číslo zmizí hned po otevření zvonečku. Znovu se objeví, až přijde něco nového. V seznamu zůstává všechno.',
    'Dozvíš se tu i to, že kamarád odcvičil. Klepni a otevře se jeho trénink. Funguje to, když kamarád sdílí svoje cviky.',
    'Které chceš, vybereš dole v Upozorněních nebo v Nastavení, Zobrazení.']],
  ['🎛️','Schovej, co nechceš','',[
    ['Nahoře v Nastavení otevři <b>Zobrazení</b>.',()=>mob(5,[hl('Nastavení'),seg(['Profil','Zobrazení','Ostatní'],0,1)])],
    ['<b>Vypni</b>, co nepoužíváš.',()=>mob(5,[z('mk-r','<b>Rekordy</b>','<u class="on"></u>'),z('mk-r','<b>Tělo</b>',T('<u></u>')),z('mk-r','<b>Přehled měsíce</b>','<u class="on"></u>')])]],[
    'Zápisy zůstanou a po zapnutí se vrátí.',
    'Úspěchy a Kamarády jde vypnout každé zvlášť. Bez kamarádů zmizí i Rekordy s kamarády, pozvánky a jejich upozornění.',
    'Když kamarády vypneš, nic nového se jim neposílá, ale dál vidí, co viděli naposled. Úplně zmizíš v Kamarádech dole přes Vypnout a smazat ze služby.','Když chceš část jen sbalit, klepni na její nadpis.']],
  ['🎨','Změň si vzhled aplikace','',[
    ['V Nastavení otevři <b>Uživatelské rozhraní</b> a vyber si <b>vzhled</b>.',()=>mob(5,[T(ob('Uživatelské rozhraní')),hl('🎨 Barvy'),z('mk-q','<span style="background:#0b1a26">Moře</span>','<span style="background:#2f7d4f">Les</span>','<span style="background:#b5402a">Oheň</span>')])],
    ['Nebo klepni na jednu barvu, třeba <b>Push</b>.',()=>mob(5,[tx('Druhy tréninku'),z('mk-q',T('<span class="k0">Push</span>'),'<span class="k1">Pull</span>','<span class="k2">Legs</span>'),tx('Partie'),z('mk-q','<span class="mk-c g0">Záda</span>','<span class="mk-c g1">Ramena</span>')])],
    ['Vyber <b>odstín</b>. Změní se hned všude.',()=>mob(-1,[hl('🎨 Push'),z('mk-q','<span style="background:#e8758f">&nbsp;</span>','<span style="background:#ffb95e">&nbsp;</span>',T('<span style="background:#4fd0e6">&nbsp;</span>'),'<span style="background:#afd872">&nbsp;</span>'),btn('Hotovo')])],
    ['Níž změníš <b>písmo</b>, <b>tvar</b>, <b>ikony</b> i pořadí záložek.',()=>mob(5,[tx('Velikost písma'),seg(['Malé','Běžné','Větší'],2,2),tx('Tvar karet'),seg(['Hranaté','Kulaté'],1),tx('Ikony záložek'),seg(['Kreslené','Emoji'],0)])]],[
    'Změnit jde každý druh tréninku i partie, pozadí, záhlaví, tlačítka, karta Dnes je na řadě, žlutý pruh s rámečky a každá záložka dole.',
    'Světlý režim zapneš úplně nahoře v části Režim, nebo ho necháš přepínat podle telefonu.',
    'Barvy se mění jen u tebe. Kamarádi mají svoje.',
    'Moc světlý nebo tmavý odstín aplikace trochu upraví, aby se text dobře četl.',
    'Barvu partie změníš i přímo: podrž ji kdekoliv v aplikaci a dej Změnit barvu.',
    'Karty na záložkách přeskládáš tak, že kartu podržíš a přetáhneš. Při tažení se všechny zmenší, ať je vidět, kam ji dát.',
    'K původní barvě se vrátíš u každé zvlášť. Úplně dole jde vrátit celé rozhraní na původní.',
    'Ikonky záložek můžou být čárové, kreslené nebo emoji. U emoji klepni na záložku a vyber jiné.',
    'Vybereš i emoji u nadpisů, co se otevře první a v jakém pořadí jsou záložky dole.']],
  ['💾','Nepřijď o zápisy','',[
    ['V Nastavení, <b>Profil</b>, dej <b>Založit účet</b>.',()=>mob(5,[seg(['Profil','Zobrazení','Ostatní'],0),hl('Účet'),T(btn('Založit účet'))])],
    ['Nebo v <b>Ostatní</b> klepni na <b>Záloha</b> a soubor si ulož.',()=>mob(5,[seg(['Profil','Zobrazení','Ostatní'],2),rad('Plán tréninků','›'),T(rad('Záloha','›'))])]],[
    'S účtem se zápisy ukládají i mimo telefon a najdeš je i v novém.',
    'Aplikaci neodinstaluj, dokud nemáš účet nebo zálohu. O zápisy bys přišel.']]];
let q='',open=new Set(),vic=false;
const vidi=k=>!k||h.jde(k),holy=t=>t.replace(/<[^>]*>/g,'');
const navod=([i,n,go,kr,b],k,on)=>`<details class="fbox prv" data-pv="${k}" ${on?'open':''}><summary><span aria-hidden="true">${i}</span><b>${esc(n)}</b></summary>
  <ol class="gk1" tabindex="0" aria-label="${esc(n)}, kroky">${kr.map(([t,o],j)=>`<li>${o()}<p><b class="gno">${j+1}</b><span>${t}</span></p></li>`).join('')}</ol>${kr.length>1?'<p class="dim gsw" aria-hidden="true">Posouvej prstem do strany ›</p>':''}
  ${go&&vidi(go)?`<button class="tsave go" data-go="${go}">Jdu na to</button>`:''}<details class="gvi" ${on&&q.trim()?'open':''}><summary>Víc podrobností</summary><ul class="tips">${b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details></details>`;
function list(){
  const w=plain(q).split(/\s+/).filter(Boolean),l=L.map((x,i)=>[x,i]).filter(([x])=>w.every(y=>plain(x[1]+' '+x[3].map(k=>holy(k[0])).join(' ')+' '+x[4].join(' ')).includes(y)));
  return l.map(([x,k])=>navod(x,k,w.length>0&&l.length<4||open.has(k))).join('')||'<p class="dim">Nic takového tu není. Zkus jiné slovo.</p>'}
const html=()=>`<h2 class="gti">Průvodce aplikací</h2><p class="dim tsub">Co chceš udělat? Klepni a obrázky ti ukážou kam.</p>
  <button class="uhr" data-ukaz><i aria-hidden="true">▶</i><span class="x"><b>Přehrát krátkou ukázku</b><small>co aplikace umí, půl minuty</small></span></button>
  <button class="tsave" data-uvod style="margin:0 0 12px">Spustit úvodní nastavení znovu</button>
  <input id="pv-q" type="search" placeholder="Hledat, třeba spánek" aria-label="Hledat v průvodci" autocomplete="off" value="${esc(q)}"><div id="pv-l">${list()}</div>
  <details class="fbox prv" id="pv-n" ${vic?'open':''}><summary><span aria-hidden="true">✨</span><b>Co je nového</b></summary>${NOVE.map(([d,l])=>`<h3>${d}</h3><ul class="tips">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</details>`;
document.addEventListener('input',e=>{if(e.target.id==='pv-q'){q=e.target.value;$('#pv-l').innerHTML=list()}});
document.addEventListener('toggle',e=>{if(e.target.id==='pv-n')vic=e.target.open;const k=e.target.dataset?.pv;if(k===undefined||q.trim())return;open[e.target.open?'add':'delete'](+k)},true);
// Otevře jedno téma z informace po podržení
let jdi='';const otevri=t=>{q='';vic=false;open.clear();const i=L.findIndex(x=>x[1]===t);jdi=i<0?'':String(i);if(i>=0)open.add(i)};
const dojed=()=>{const x=jdi&&$(`[data-pv="${jdi}"]`);if(x)scrollTo(0,x.getBoundingClientRect().top+scrollY-70)};
return{otevri,dojed,temata:()=>L.map(x=>x[1]),obr:{T,z,hl,btn,ob,tx,seg,cv,dva,rad,mob},html,reset:()=>{q='';vic=false;open.clear()}};
};
