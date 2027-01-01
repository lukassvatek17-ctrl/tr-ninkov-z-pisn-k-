/* Náročnost cviku 1 až 5 do popisu cviku. Hodnotí se, jak těžké je naučit se pohyb a udělat ho správně (technika, rovnováha, síla),
   ne váha na čince. Je to orientační rozdělení. DLE: stupeň -> kresby z figury.js, VAR: varianty z knihovny, které se od své kresby liší.
   Každá nová kresba musí být v DLE, jinak se u ní náročnost neukáže. */
const NAROCNOST=(()=>{
const DLE={
1:`highrow rowm lowrow revfly latm latms pressm benchm chest chestup chestdn fly flym pushsit dipm preacherm legpress legpress1 legext legext1 legcurl legcurls legcurlsit calf calfsit calfpress calfdb calfsm calfbw add abd crunch side crunchpl crunchplo pullover highrow1 lowrowh chesth tricm legpressh
 shrug shrugdb shrugsm shrugc pushupkn pushupin bridge donkey superman tib heeltap sidelegr addlie bandpull wristc snowangel gsit gpush gkick gside wallsit pushrope push kneeup stepbw
 hipflex childp cobra catcow hamst butterf quadst calfst chestst shcross tricst thorac legswing armcirc kneech jumpjack
 vlcalf vlham vlglute vlquad vlhip vlside vladd vltib vlback vllat vlpec vltri vlfa vlneck vlfoot vlcalfv vlhamv vlglutev vlquadv vlhipv vlsidev vladdv vltibv vlbackv vllatv vlpecv vltriv vlfav vlneckv vlfootv vlext vlopen vlangel vlchild vlhipst vlrot vlsqz`,
2:`pulldown row backext facepull lat latc latsit latone uprightc uprights smith smithinc declinesm closesm presssm smithsh crosshi crossmid crosslo crossone over overdb overone kick kickcable curl curldb curlsit curlc curlcs curlback curlhigh preacher preacherdb preacherc spider curlrev curlinc curlcon hammer hammerx hammersit hammerinc
 smithsq hack bulgm pullst pullupas tbar rowst rowinc push1 pushcross front frontpl frontc reardb rearc extrot landp rowinv tablerow goblet squatbw squatsumo squatdb goodkb minesq bsquat boxsq gsquat beltsq stepup lungebw kickc abdc addc pullthru revhyp ballcurl deadkb deadsm gdead bridge1 thrust
 plank situp crunchf crunchc legraise climb sidedb sidep twist birddog deadbug bicycle declsit tuck revcrunch flutter bear chop plankup shtap svend floorp cablepress yraise
 gcurl grow gpull gface gpress glat gchest gover brow pogo svih rdlbw farmer bagcarry sledpush sledpull ropes pigeon downdog deepsq worldst dipb revplank deadhang rowkb vlbridge vlsquat vlwall vlswim`,
3:`bent bents bentdb rowdb rowmine upright uprightdb press pressb pressbs pressdb arnold bench benchdb incline inclinedb decline declinedb flydb pulldb benchdbn overbar overbarsit overdbst skull skulldb skullinc skullbh closeb pushup pushupdec pushdia sphinx divebomb gpushup bpushup ballpush trxpush trxrow pike
 rdl rdldb rdlsm rdlkb rdlone sumo trapbar deaddb deadblk morning squatfdb lunge lungebar lungesm lungekb lungeside blunge bulg bulgs bulgbw jumpsq boxjump hangknee hollow vup bearwalk towelcurl burpee swing thrusterdb kbhalo kbpress renegade rackcarry yoke wheel vlcurl vlplank vltuck vlpush vldead`,
4:`dead squat squatf bulgbar thruster pushpress pullup chinup dip dipchest hangleg toesbar sissy nordic ghr zercher hipull kbclean kbwind ohcarry getup lsit shrimp`,
5:`clean snatch jerk ohsquat pistol dragon wheelst hands kbsnatch muscleup flever blever planche hflag`};
const VAR={
2:['Úzké kliky na kolenou','Negativní kliky na kolenou','Držení těžkých činek na místě','Stahování lopatek ve visu','Leg press s nohama úzko','Lýtka na jedné noze bez zátěže','Kolečko na břicho proti zdi','Statický výpad'],
3:['Dřep na Smith machine s nohama vpředu','Upažování na kladce za zády','Hip thrust s pauzou nahoře','Pomalé kolo s výdrží','Stěrače vleže','Plank s kotoučem na zádech','Výpady s výskokem','Výpad křížem vzad','Dřep s dvěma kettlebelly u ramen','Dřep s gumou a tlakem nad hlavu','Střídavé přítahy dvou kettlebellů','Přítahy na gymnastických kruzích','Negativní shyby','Negativní shyby podhmatem','Shyby s gumou jako dopomocí','Negativní kliky na bradlech','Předklon s osou na zádech v sedě','Kliky s pauzou dole','Zottmanův zdvih','Biceps 21'],
4:['Mrtvý tah s nataženýma nohama','Planche s pokrčenýma nohama','Přední váha s pokrčenýma nohama','Vzepření na hrazdě s gumou','Vojenský tlak','Pendlayovo veslování','Tlak za hlavou v sedě','Tlak nad hlavu v sedě na zemi','Bench press s nohama ve vzduchu','Kliky na gymnastických kruzích','Kliky s tlesknutím','Kliky se zvednutím rukou ze země','Přítahy v popruzích jednou rukou','Švih s kettlebellem jednou rukou','Švih s kettlebellem nad hlavu','Kozácký dřep','Stojka u zdi','Tlaky vleže na zemi jednou rukou'],
5:['Shyby s přednosem','Lučištnické shyby','Výbušné shyby','Shyb na jedné ruce','Shyby se závažím na opasku','Shyby podhmatem se závažím','Lučištnické kliky','Kliky na jedné ruce','Kliky na bradlech na kruzích','Kliky na bradlech se závažím','Kliky na bradlech na prsa se závažím','Stěrače ve visu','Mrtvý tah širokým úchopem','Dřep s činkou za zády ze země']};
const mapa=o=>new Map(Object.entries(o).flatMap(([s,l])=>(Array.isArray(l)?l:l.split(/\s+/)).map(k=>[k,+s]))),K=mapa(DLE),N=mapa(VAR);
const SLOVA=[,['Velmi lehký','Pohyb vede stroj, nebo je úplně jednoduchý. Zvládneš ho hned.'],['Lehký','Stačí pár pokusů a máš ho naučený.'],['Střední','Chce správnou techniku. Začni s menší váhou.'],['Těžký','Chce zkušenosti, sílu a dobrou techniku.'],['Nejnáročnější','Na tohle se trénuje dlouho. Nejlíp začni s trenérem.']];
const stupen=(p,n)=>N.get(n)||K.get(p)||0;
// Pět činek, každá další má větší kotouče. Barva jde od zelené po červenou.
const cinka=i=>{const v=7+i*4,m=v-5,o=(x,h,w)=>`<rect x="${x}" y="${20-h/2}" width="${w}" height="${h}" rx="2.2"/>`;return`<svg viewBox="0 0 48 40" aria-hidden="true">${o(16.5,5,15)}${o(9,v+3,6)}${o(33,v+3,6)}${o(3,m+2,5)}${o(40,m+2,5)}</svg>`};
function karta(p,n){const s=stupen(p,n);if(!s)return'';
  return`<div class="nar n${s}"><div class="nah"><span>Náročnost</span><b>${SLOVA[s][0]}</b></div><div class="nac" role="img" aria-label="Náročnost ${s} z 5">${[1,2,3,4,5].map(i=>`<i class="nc${i}${i<=s?' on':''}">${cinka(i)}<small>${i}</small></i>`).join('')}</div><p>${SLOVA[s][1]}</p><p class="nal">1 je nejlehčí, 5 nejnáročnější. Hodnotí se pohyb, ne váha na čince.</p></div>`}
return{stupen,karta,K,N};
})();
