/* Tajné hlášky přes celou obrazovku. Každá vyskočí jednou, hned po zápisu, kterým se milník splní; co bylo splněné dřív, zůstane jen mezi odznaky.
   Řádek: [veličina z uspechy.js, kolik, nadpis, text, kresba, popis odznaku]. Texty nikoho nehodnotí podle váhy, jídla ani těla. */
const HLASKY=(()=>{
const L=[
['predbeh',1,'Kamarád ve zpětném zrcátku','Byl to pěkný rekord. Dokud ho držel někdo jiný.','pohar','Překonej rekord kamaráda'],
['predbeh',3,'Blinkr a levý pruh','Třetí předjetý rekord. Děkujeme, že nejezdíš pomalu vpravo.','bota','Překonej 3 rekordy kamarádů'],
['predbeh',5,'Kamarádi tě znají zezadu','Pět rekordů předjeto. Zamávej jim aspoň.','letadlo','Překonej 5 rekordů kamarádů'],
['predbeh',10,'Parta schovává kotouče','Deset rekordů. Začínají hledat, čím tě zdržet.','skrinka','Překonej 10 rekordů kamarádů'],
['predbeh',25,'Pětadvacet předjetých','První řádek žebříčku ti rovnou přepíšeme na trvalý pobyt.','kral','Překonej 25 rekordů kamarádů'],
['predlid',3,'Tři na jednoho','A stejně to nestačilo.','stroj','Překonej rekord 3 různých kamarádů'],
['bench',100,'Gratuluji, už jsi chlap!','Sto kilo na benchi je tam. Činka to nese statečně.','cinka','Dej 100 kg na benchi'],
['bench',60,'Šedesátka na benchi','Velký kotouč z každé strany. Konečně to při položení pořádně zařinčí.','kral','Dej 60 kg na benchi'],
['bench',140,'140 na benchi','Lavička podala stížnost. Bez úspěchu.','lavicka','Dej 140 kg na benchi'],
['drep',100,'Stovka na dřepu','Zítra si sedej opatrně. A vstávej s plánem.','schody','Dej 100 kg na dřepu'],
['drep',140,'140 na dřepu','Schody zítra vynech.','schody','Dej 140 kg na dřepu'],
['drep',180,'180 na dřepu','Podlaha prosí o krátkou přestávku.','podlaha','Dej 180 kg na dřepu'],
['tah',100,'Stovka od země','Podlaha ji držela, jak mohla.','podlaha','Dej 100 kg na mrtvém tahu'],
['tah',140,'140 od země','Nákup odteď nosíš na jednu cestu.','tasky','Dej 140 kg na mrtvém tahu'],
['tah',180,'180 od země','Stěhováci ti už volají.','stehovak','Dej 180 kg na mrtvém tahu'],
['tah',220,'220 od země','Gravitace si jde stěžovat.','planeta','Dej 220 kg na mrtvém tahu'],
['g_Nohy',1,'Nohy existují!','Potvrzeno vědou i tímhle zápisem.','nohy','Zapiš první trénink nohou'],
['g_Nohy',25,'Pětadvacet dnů nohou','Ani jedna výmluva. Výmluvy se cítí nevyužité.','nohy','Zapiš 25 tréninků nohou'],
['g_Biceps',20,'Dvacet dnů bicepsu','Zrcadlo tě zdraví první.','zrcadlo','Zapiš 20 tréninků bicepsu'],
['g_Břicho',15,'Patnáct dnů břicha','Cihličky objednány, doručení se blíží.','cihly','Zapiš 15 tréninků břicha'],
['ponhrud',5,'Pondělí je den benche','Mezinárodní svátek dodržen už popáté.','kalendar','Trénuj hrudník v pondělí, 5×'],
['nedele',10,'Desátá neděle v posilovně','Gauč uvažuje, že si najde někoho jiného.','gauc','Trénuj v neděli, 10×'],
['silvestr',1,'Silvestrovský trénink','Předsevzetí splněné dřív, než začalo platit.','ohnostroj','Trénuj na Silvestra'],
['trenink',25,'Pětadvacet tréninků','Na recepci už se neptají, jen kývnou.','skrinka','Zapiš 25 tréninků'],
['trenink',75,'Pětasedmdesát tréninků','Tvoje skříňka si začala říkat tvoje.','skrinka','Zapiš 75 tréninků'],
['trenink',100,'Sto tréninků','Posilovna ti začne účtovat nájem.','dum','Zapiš 100 tréninků'],
['trenink',250,'250 tréninků','Na mapě posilovny máš vlastní puntík.','dum','Zapiš 250 tréninků'],
['streak',10,'Deset dní v řadě','Gauč se ptá, jestli se něco stalo.','gauc','Zapisuj 10 dní v řadě'],
['streak',30,'Třicet dní v řadě','Tohle už není náhoda.','plamen','Zapisuj 30 dní v řadě'],
['streak',100,'Sto dní v řadě','Kalendář chce autogram.','kalendar','Zapisuj 100 dní v řadě'],
['streak',365,'Rok v kuse','Zapisuješ i ve snu? Radši neodpovídej.','plamen','Zapisuj 365 dní v řadě'],
['kgden',10,'Deset tun za jeden trénink','To jsou zhruba dva sloni. Ani jeden si nestěžoval.','slon','Zvedni za den 10 tun'],
['kg',150,'Sto padesát tun celkem','Modrá velryba. Po kouskách, ale platí se to.','velryba','Zvedni dohromady 150 tun'],
['kg',400,'Čtyři sta tun celkem','Naložený jumbo jet. Letuška děkuje za spolupráci.','letadlo','Zvedni dohromady 400 tun'],
['opak',30,'Třicet opakování v sérii','Oficiálně to už není série, ale výlet.','bota','Dej sérii s 30 opakováními'],
['rek3',2,'Zase tři rekordy naráz','Kniha rekordů se ptá na tvoje číslo.','pohar','Podruhé dej tři rekordy v jednom tréninku'],
['zlep',75,'Pětasedmdesát zlepšení','Tvoje včerejší já podalo protest.','pohar','Zlepši se 75×'],
['cviky',40,'Čtyřicet různých cviků','Zbývá jen ten stroj, u kterého nikdo neví, jak se na něj sedá.','stroj','Zapiš 40 různých cviků'],
['rest',25,'Pětadvacet rest dayů','Odpočinek na profesionální úrovni.','postel','Označ 25 rest dayů'],
['krokymax',20000,'Dvacet tisíc kroků','Tramvaj prý jela taky.','bota','Ujdi za den 20 000 kroků'],
['krokymax',30000,'Třicet tisíc kroků','Boty žádají příplatek za přesčas.','bota','Ujdi za den 30 000 kroků'],
['spanmax',9,'Devět hodin spánku','Postel děkuje za projevenou důvěru.','postel','Spi 9 hodin'],
['vazeni',50,'Padesátkrát na váze','S váhou už si můžete tykat.','vaha','Zapiš ranní váhu 50×'],
['sken',4,'Čtvrtý InBody','Ten přístroj už tě pozná po chodidlech.','vaha','Ulož 4 skeny InBody'],
['g_Záda',25,'Pětadvacet dnů zad','Dveře začínají chodit bokem.','dum','Zapiš 25 tréninků zad'],
['g_Ramena',20,'Dvacet dnů ramen','Batoh si konečně sedl.','tasky','Zapiš 20 tréninků ramen'],
['g_Triceps',20,'Dvacet dnů tricepsu','Biceps se ptá, proč nemá taky oslavu. Měl.','zrcadlo','Zapiš 20 tréninků tricepsu'],
['nedele',25,'Pětadvacátá neděle','Gauč to vzdal a pořídil si rybičky.','gauc','Trénuj v neděli, 25×'],
['trenink',150,'Sto padesát tréninků','Podlaha u stojanu má vyšlapanou cestičku.','bota','Zapiš 150 tréninků'],
['streak',200,'Dvě stě dní v řadě','Kalendář si vzal dovolenou. Ty ne.','kalendar','Zapisuj 200 dní v řadě'],
['zlep',200,'Dvě stě zlepšení','Tvoje minulé já žádá o soupeře ve své kategorii.','kral','Zlepši se 200×'],
['kgden',15,'Patnáct tun za den','Kamion zatroubil na pozdrav.','stehovak','Zvedni za den 15 tun'],
['kg',800,'Osm set tun celkem','To už je menší nádraží i s výpravčím.','slon','Zvedni dohromady 800 tun'],
['opak',50,'Padesát opakování v sérii','Pan u vedlejšího stroje mezitím stihl celý trénink.','kalendar','Dej sérii s 50 opakováními'],
['vyhra',3,'Třetí vyhraná výzva','Kamarádi začínají mít na příště jiné plány.','pohar','Vyhraj 3 výzvy']
].map(([k,v,t,d,o,b])=>({id:'hl_'+k+'-'+v,k,v,t,d,o,b}));

/* ---------- kresby: plocha 220 × 150, tmavá postava jako na kartách tréninků ---------- */
const K='#23262f',T='#4b5162',W='#fff',R='#e02a1f',B='#2f86c9',G='#2f9e73',P='#e8699f';
const c=(x,y,r,f=K)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,q=(x,y,w,h,f=K,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,
  l=(d,s=K,w=10)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,z=(d,f=K)=>`<path d="${d}" fill="${f}"/>`,
  // oči: normální, vyděšené nebo spokojené; pusa: + úsměv, - smutek, o údiv
  eyes=(x,y,g=8,m='o',s=1)=>m==='-'?l(`M${x-g-3*s} ${y}q${3*s} ${-5*s} ${6*s} 0M${x+g-3*s} ${y}q${3*s} ${-5*s} ${6*s} 0`,K,2.4*s):c(x-g,y,4.6*s,W)+c(x+g,y,4.6*s,W)+c(x-g+s,y+s,2.3*s)+c(x+g+s,y+s,2.3*s),
  mouth=(x,y,m='+',w=7,s=K)=>m==='o'?`<ellipse cx="${x}" cy="${y}" rx="${w*.5}" ry="${w*.7}" fill="${s}"/>`:l(`M${x-w} ${y}q${w} ${m==='+'?w:-w} ${2*w} 0`,s,2.6),
  drop=(x,y)=>z(`M${x} ${y}q6 9 0 12q-6-3 0-12z`,B),
  bar=(x,y,w,r=20)=>l(`M${x-w} ${y}H${x+w}`,K,5)+q(x-w+4,y-r,9,2*r,R)+q(x+w-13,y-r,9,2*r,R)+q(x-w-6,y-r*.7,8,1.4*r,K)+q(x+w-2,y-r*.7,8,1.4*r,K);
// postava: hlava, trup a končetiny zadané čarami
const man=(x,y,limbs)=>l(limbs,K,11)+c(x,y,12)+eyes(x,y,4.5,'o',.62);
const O={
cinka:()=>bar(110,46,86,30)+man(110,78,'M110 94V118M110 98L78 76L70 50M110 98L142 76L150 50M110 118L92 144M110 118L128 144')+c(80,78,7,R)+c(140,78,7,R)+z('M97 66l3-15 7 7 3-9 3 9 7-7 3 15z','#ffd02b')+l('M97 66h26','#a87800',3)+drop(168,88)+drop(46,94)+eyes(33,46,5,'o',.6)+eyes(187,46,5,'o',.6),
kral:()=>q(62,66,96,16,T,8)+q(34,34,30,80,R,10)+q(156,34,30,80,R,10)+q(20,52,14,44,K,6)+q(186,52,14,44,K,6)+eyes(49,64,7,'o',.9)+mouth(49,82)+eyes(171,64,7,'o',.9)+mouth(171,82)+z('M34 34l4-20 10 10 6-12 6 12 4 10z','#fff3b8'),
lavicka:()=>q(30,70,160,22,R,10)+l('M58 92V136M162 92V136M44 138H72M148 138H176',K,8)+eyes(110,79,14,'o')+mouth(110,90,'-',6,W)+drop(136,82)+q(142,18,58,38,W,6)+l('M150 28h40M150 37h32M150 46h22',T,3)+l('M136 60l10-8',K,4),
schody:()=>l('M20 138H58V112H94V86H130V60H166V34H206',T,9)+man(46,86,'M46 100L52 120M50 106L72 98M50 106L30 116M52 120L34 126L28 134M52 120L68 128L62 136')+drop(26,76)+drop(66,70)+l('M178 20l6-10M190 22l10-6M168 22l-4-10',R,4),
podlaha:()=>bar(110,54,80,34)+q(10,100,200,40,T,8)+l('M110 100l-10 12 12 8-8 20M112 120l22 10',K,4)+eyes(60,116,8)+mouth(60,130,'o',8,W)+drop(84,108),
tasky:()=>man(110,30,'M110 44V84M110 52L70 82M110 52L150 82M110 84L94 138M110 84L126 138')+[[38,82],[60,90],[136,90],[158,82]].map(([x,y],i)=>z(`M${x} ${y+8}h26l4 44h-34z`,[G,R,B,P][i])+l(`M${x+6} ${y+8}q7-16 14 0`,K,3)).join('')+l('M52 88q-4-14 4-18M170 80q6-12-2-18',G,5),
stehovak:()=>q(58,12,104,46,'#9a6232',8)+l('M110 14V56',K,3)+c(102,36,3)+c(118,36,3)+man(110,80,'M110 94V116M110 98L76 88L70 62M110 98L144 88L150 62M110 116L92 144M110 116L128 144')+eyes(80,30,6,'o',.8)+mouth(80,44,'o',6)+q(176,92,26,44,K,5)+q(180,98,18,28,B,2)+l('M206 98q8 6 0 14M170 98q-8 6 0 14',R,3),
planeta:()=>c(110,90,52,B)+z('M76 62q18-18 36-8q8 14-10 20q-6 16-22 10q-12-8-4-22zM122 98q22-8 30 6q-4 22-22 24q-14-10-8-30z',G)+eyes(110,84,13)+mouth(110,108,'-',9)+l('M34 24q20-14 34 4M40 40l-8 8',K,4)+bar(160,26,40,14),
nohy:()=>l('M84 14V66L72 126M136 14V66L148 126',K,26)+q(52,120,42,18,R,9)+q(132,120,42,18,R,9)+q(66,0,88,30,B,8)+eyes(84,66,6,'o',.8)+eyes(136,66,6,'o',.8)+mouth(84,82)+mouth(136,82)+l('M20 34l12 6M14 58h14M200 34l-12 6M206 58h-14',R,4),
zrcadlo:()=>q(118,8,84,132,'#9a6232',10)+q(126,16,68,116,'#d7ecfb',6)+man(62,46,'M62 60V100M62 66L32 60L38 34M62 66L88 70L92 46M62 100L48 142M62 100L76 142')+c(38,56,9,R)+`<g opacity=".75">${man(160,50,'M160 62V98M160 68L138 62L142 42M160 68L182 62L178 42M160 98L150 130M160 98L170 130')}</g>`+l('M186 24l-10 12M190 36l-6 7',W,3)+z('M108 40q-8-10-13-1q-1 7 13 14q14-7 13-14q-5-9-13 1z',P),
cihly:()=>[0,1,2].map(r=>q(66,30+r*36,42,30,R,5)+q(112,30+r*36,42,30,R,5)).join('')+eyes(87,42,8)+mouth(87,52)+eyes(133,42,8)+mouth(133,52)+l('M66 70h88M66 106h88',W,3)+q(20,92,38,46,'#c89b5e',4)+l('M39 92V112M28 124h22',K,3)+l('M170 40l12-8M172 60h16',K,4),
kalendar:()=>q(50,22,120,114,W,12)+q(50,22,120,32,R,12)+l('M80 12V32M140 12V32',K,7)+eyes(110,82,14,'o',1.3)+mouth(110,104,'+',14)+l('M50 96L26 78M170 96L196 70',K,7)+z('M96 22l14-22 14 22z',B)+c(110,0,5,P),
gauc:()=>q(36,46,148,52,B,18)+q(22,72,36,56,'#256da3',14)+q(162,72,36,56,'#256da3',14)+q(48,86,124,36,'#4aa0e0',10)+l('M44 128V140M176 128V140',K,7)+eyes(110,66,14,'o',1.2)+mouth(110,84,'-',8)+drop(136,70)+l('M96 40q-6-10 2-16M124 40q6-10-2-16',K,3),
ohnostroj:()=>[[54,44,R],[164,36,B],[112,24,G]].map(([x,y,s])=>Array.from({length:8},(_,i)=>l(`M${(x+10*Math.cos(i*.785)).toFixed(1)} ${(y+10*Math.sin(i*.785)).toFixed(1)}L${(x+24*Math.cos(i*.785)).toFixed(1)} ${(y+24*Math.sin(i*.785)).toFixed(1)}`,s,4)).join('')).join('')+bar(110,118,70,22)+eyes(110,106,9)+z('M88 104l22-34 22 34z',P)+c(110,70,6,W),
skrinka:()=>q(68,8,84,128,G,8)+l('M84 26h52M84 34h52',K,3)+eyes(110,60,14,'o',1.3)+mouth(110,82,'+',13)+c(140,100,5)+l('M68 90L40 70M152 90L182 66',K,7)+l('M78 136V144M142 136V144',K,7)+z('M182 60q-7-9-12-1q0 6 12 13q12-7 12-13q-5-8-12 1z',P),
dum:()=>q(54,60,112,78,'#f4e3bd',4)+z('M40 64L110 12L180 64z',R)+q(96,96,28,42,'#9a6232',4)+c(117,118,2.5)+eyes(110,78,16)+q(66,74,20,18,B,2)+q(134,74,20,18,B,2)+bar(110,48,30,9)+q(172,96,34,24,W,3)+l('M189 120V138',K,5)+l('M178 104h22M178 111h14',T,3),
plamen:()=>z('M110 6q10 30 34 48q24 26 6 60q-14 28-42 28t-42-28q-14-30 12-52q4 14 14 18q-6-40 18-74z',R)+z('M110 66q22 22 20 44q-4 22-22 22t-22-22q0-12 10-20q4 8 8 8q-2-18 6-32z','#fff0b0')+q(72,84,32,18,K,6)+q(116,84,32,18,K,6)+l('M100 88h20',K,5)+l('M80 90l8-3M124 90l8-3',W,3)+mouth(110,116,'+',9),
slon:()=>[[0,1],[104,.86]].map(([x,s])=>`<g transform="translate(${x} ${(1-s)*140}) scale(${s})">${q(24,50,78,58,T,28)+q(34,92,16,44,T,6)+q(78,92,16,44,T,6)+c(30,56,24,T)+z('M34 38q28-4 26 24q-8 18-26 8z','#6b7285')+l('M14 62q-8 26 4 44',T,11)+c(22,50,4,W)+c(22,51,2)}</g>`).join('')+l('M70 36l6-14M84 40l12-12',R,4),
velryba:()=>z('M20 86q6-46 78-46q62 0 78 40q14-4 18-24q14 12 8 34q-10 14-26 12q-20 34-78 34q-72 0-78-50z',B)+z('M24 98q40 30 116 16q-24 22-54 22q-50 0-62-38z','#cfe7f8')+eyes(56,78,10,'o',1.1)+mouth(56,98,'+',12)+l('M92 38q-2-20-18-24M96 38q2-20 18-24',W,5),
letadlo:()=>z('M14 82q14-22 50-22h104l24-34h14l-10 50q-6 16-26 16H50q-30 0-36-10z',W)+z('M88 82h44l-30 48h-18z',R)+z('M96 60h30l-20-30h-12z',R)+[70,88,106,124,142].map(x=>q(x,66,9,10,B,3)).join('')+eyes(38,74,7,'o',.9)+mouth(40,86,'+',7)+l('M6 118h50M20 132h30M150 116h52',W,4),
bota:()=>z('M40 40h40q10 34 60 40q46 6 46 34v10H40z',R)+q(34,118,158,16,W,8)+l('M84 62l16-8M96 74l16-10M110 82l14-12',W,5)+eyes(66,70,9,'o',1.1)+mouth(66,90,'o',10)+z('M62 94h9v14q-4 6-9 0z',P)+drop(30,40)+drop(98,28)+l('M4 96h20M10 112h16',K,4),
nula:()=>q(24,96,52,44,'#b8c2d2')+q(80,72,56,68,'#ffcf2e')+q(140,108,52,32,'#c98b52')+man(108,34,'M108 48V66M108 52L88 38M108 52L128 38M108 66L98 72M108 66L118 72')+z('M166 66c16 0 22 12 22 24s-6 22-22 22-22-10-22-22 6-24 22-24z',R)+eyes(166,84,8,'x',1)+mouth(166,100,'-',7)+l('M196 62l10-10M200 78h12M140 60l-6-10',K,4),
pohar:()=>z('M70 18h80v32q-4 40-40 42q-36-2-40-42z','#fff3b8')+l('M70 30H48q0 34 28 38M150 30h22q0 34-28 38','#fff3b8',8)+q(102,90,16,24,'#fff3b8',2)+q(78,112,64,22,K,6)+eyes(110,42,13,'-',1.5)+mouth(110,58,'+',14)+l('M24 24l10 8M18 50h14M196 24l-10 8M202 50h-14',R,4),
stroj:()=>q(58,20,14,116,T)+q(148,20,14,116,T)+q(58,14,104,14,T)+q(82,60,56,16,R,8)+l('M110 76V116M84 40L136 50M136 40L84 50',K,6)+q(74,112,72,12,R,6)+l('M182 74q0-14 13-14t13 12q0 10-13 14v9',W,6)+c(195,112,4.5,W)+l('M14 74q0-14 13-14t13 12q0 10-13 14v9',W,6)+c(27,112,4.5,W)+eyes(110,68,10,'o',.8),
postel:()=>q(20,52,12,86,'#9a6232')+q(188,82,12,56,'#9a6232')+q(26,98,168,26,'#9a6232',6)+q(36,74,46,26,W,12)+q(66,80,124,32,B,14)+c(64,78,15)+l('M54 78q4 4 7 0M67 78q4 4 7 0',W,2.4)+[[100,50,9],[124,34,12],[152,18,15]].map(([x,y,s])=>l(`M${x} ${y}h${s}l${-s} ${s}h${s}`,K,4)).join(''),
vaha:()=>q(42,62,136,72,W,16)+q(78,72,64,26,'#d7ecfb',8)+l('M110 96L122 80',R,4)+c(84,110,5)+c(136,110,5)+mouth(110,114,'+',11)+l('M42 98L16 76M178 98L204 72',K,7)+q(66,34,34,16,R,8)+q(120,34,34,16,R,8)+l('M82 34V10M136 34V10',K,12)
};
const art=o=>`<svg class="hla" viewBox="0 -8 220 158" aria-hidden="true">${O[o]()}</svg>`;
// Pro toho, koho kamarád předběhl: [nadpis, dovětek, kresba]. Kamarádské popichování, chodí jen mezi lidmi, kteří si rekordy ukazují.
const DOLE=[['Jsi zase dole, nulo!','Zvedni se. A hlavně zvedni tu činku.','nula'],['Trůn je obsazený','Na stupínku níž je prý taky hezky.','nula'],['Slyšíš ten smích?','To se směje parta. A jedna činka.','podlaha'],['Sesazení z prvního řádku','Gauč se nabízí, ale neber to.','gauc']];
// Pro toho, kdo kamaráda předběhl. Když tím splní i odznak, ukáže se místo nich hláška odznaku.
const NAHORE=[['Zase nahoře, siláku!','Pohled shora ti sluší.','kral'],['Uhněte, jde první řádek','Korunu si nasaď opatrně, ať nespadne do kotoučů.','pohar'],['Kdo je tady šéf?','Řečnická otázka. Činka už přikývla.','cinka'],['Výtah nahoru','Další stanice: vrchol. Kamarádi vystupují.','letadlo']];
// Pochvala po dokončeném tréninku, chodí dokola: [nadpis, text, kresba]
const CHVALA=[['Hotovo, paráda!','Tohle ti dneska nikdo nevezme.','pohar'],['Skvělá práce!','Odcvičeno. Teď si užij ten nejlepší pocit dne.','kral'],['Takhle se to dělá!','Výmluvy dneska zůstaly doma.','cinka'],['Klobouk dolů!','Další cihla do pořádné stavby je na místě.','cihly'],['To byla jízda!','Boty potřebují oddych. Ty si ho zasloužíš taky.','bota'],['Máš to v kapse!','Činky jdou spát a ty můžeš jít s klidem domů.','postel'],['Přesně takhle!','Další den, kdy vyhrál trénink nad gaučem.','gauc'],['Bomba!','Takový trénink si zaslouží ohňostroj.','ohnostroj'],['Výborně!','Podlaha drží, činky drží a ty taky.','podlaha'],['Hoří to!','Pěkně rozpálený trénink. Nezapomeň se napít.','plamen'],['Další čárka v kalendáři!','Pravidelnost dělá divy a ty na nich pracuješ.','kalendar'],['Respekt!','Skříňka tě plácá po rameni, kdyby mohla.','skrinka']];
// Cíl v Moje PR nepadl do termínu, chodí dokola: [nadpis, text, kresba]
const CIL=[['Činka vyhrála o prsa','Chce odvetu a ty taky.','podlaha'],['Termín utekl dveřmi','Ty ses aspoň nepohnul od činky. Zkusíme nový?','bota'],['Kalendář byl rychlejší','Běhá každý den, tak má náskok. Příště ho doženeš.','kalendar'],['Kotouče se smějí','Kdo se směje naposled, ten zvedá víc.','kral'],['Tak tohle ještě ne','Gravitace měla lepší den. Každému se to stane.','planeta']];
return{L,art,O,DOLE,NAHORE,CHVALA,CIL};
})();
