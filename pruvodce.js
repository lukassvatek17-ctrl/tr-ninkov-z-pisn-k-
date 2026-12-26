/* Průvodce aplikací v Nastavení. Při každé změně aplikace doplň sem, jak nová věc funguje, a nahoru do NOVE, co přibylo.
   Velké hlášky (hlasky.js) sem nepatří, mají zůstat překvapením. */
const PRUVODCE=h=>{
const{$,esc}=h;
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// [den, co je nového]
const NOVE=[
  ['26. 12. 2026',[
    'Plán tréninků jde nastavit jen na vybrané týdny.',
    'Spánek za týden má hranici 7 hodin a čáru s průměrem.',
    'Na kartě v Moje PR je datum a před kolika dny to padlo.',
    'Oblíbené cviky: hvězdička u cviku a vlastní část v Cvicích.',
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
    'Přibyl tenhle průvodce.']]];
/* [ikona, název, kam vede tlačítko, body]. Vypnuté záložky se v průvodci ukazují dál, jen bez tlačítka. */
const L=[
  ['🏁','První kroky','cviky',[
    'V záložce Tréninky a cviky klepni na Přidat nový cvik a vyber si cviky z knihovny. Jde jich označit víc najednou.',
    'Pak si z nich slož trénink tlačítkem Přidat trénink.',
    'Po každém cviku zapiš váhu a opakování. Příště uvidíš, jestli ses zlepšil.',
    'Aplikace funguje i bez internetu. Zápisy jsou uložené v tvém telefonu.']],
  ['📝','Zápis cviku','cviky',[
    'Klepni na cvik, napiš kila a opakování v každé sérii a dej Uložit cvik.',
    'Když máš v každé sérii jinou váhu, jde ji zapsat u každé zvlášť. Série můžeš přidat i ubrat.',
    'Zelená znamená zlepšení proti minule, červená slabší výkon. Vyšší váha je vždycky zlepšení, při stejné váze rozhodují opakování.',
    'Starší zápis opravíš v historii pod cvikem.',
    'Hvězdičkou označíš oblíbený cvik. Najdeš ho pak v Cvicích v části Oblíbené. Vypnout ji jde v Nastavení, Zobrazení.',
    'Název, obrázek nebo partii změníš přes Upravit cvik. Tam se dá cvik i smazat.']],
  ['🏋️','Moje tréninky','cviky',[
    'Trénink je sestava cviků, které jezdíš spolu. Při cvičení je pak jen odškrtáváš.',
    'Nahoře vyber druh, třeba Push nebo Záda. Podle něj má trénink barvu na kartě, v kalendáři i v plánu.',
    'V nabídce klepni na cvik a je v tréninku, druhým klepnutím ho odebereš. Šipkami změníš pořadí.',
    'Tlačítkem se šipkami u cviku ho jde vyměnit nebo vynechat jen pro dnešek. Na výběr máš svoje cviky i celou knihovnu.',
    'Když máš hotové všechny cviky, ukáže se shrnutí a co zkusit příště.']],
  ['📅','Plán a kalendář','treninky',[
    'Žlutá karta Dnes je na řadě ukazuje, co tě dnes čeká.',
    'V Plánu tréninků, Na datum, naplánuješ jeden konkrétní den. Ten má vždycky přednost.',
    'V části Po týdnech nastavíš plán, který se opakuje. Pořád platí, dokud ho nezměníš. Přes Vybrat týdny si v kalendáři klepneš na první a poslední týden a uděláš plán jen pro ně.',
    'Do dne můžeš dát svůj trénink, nebo jen druh, třeba Záda, když ještě nevíš, co přesně to bude.',
    'Volný den se počítá do série, takže o ni kvůli odpočinku nepřijdeš.',
    'V Souhrnu najdeš zlepšení za měsíc a grafy.']],
  ['🏆','Rekordy (PR)','rekordy',[
    'V Moje PR má každý cvik kartu s tvým maximem. Klepnutím otevřeš historii.',
    'PR přidáš ručně tlačítkem Přidat PR. Pak už se hlídá samo: když v tréninku zvedneš aspoň v jedné sérii víc, zapíše se nové PR s datem toho tréninku.',
    'Platí to pro cviky, u kterých už nějaké PR máš, a pro tréninky od jeho data. Starý rekord zůstane v historii.',
    'Když se v tréninku spleteš ve váze a zápis opravíš nebo smažeš, PR se srovná samo.',
    'Pauzový, sumo, úzký nebo jinak odlišný cvik má svoje vlastní PR.',
    'V Cílech napíšeš, kolik chceš zvednout a do kdy. Karta pak ukazuje, kolik chybí.']],
  ['🥇','Rekordy s kamarády','rekordy',[
    'Bench, dřep a mrtvý tah tu mají stupně vítězů pořád. Ostatní cviky, kde máš PR, jsou pod nimi sbalené.',
    'Co zadáš v Moje PR, je hned i tady, a naopak.',
    'Kamarádi tvoje rekordy uvidí, jen když zapneš Ukázat kamarádům. Oni musí zapnout to samé u sebe.',
    'Klepni na hráče a otevře se jeho karta. Můžeš ho vyzvat, podpořit nebo si otevřít profil.']],
  ['⚖️','Tělo','vaha',[
    'V Dnes zapíšeš ranní váhu, spánek a aktivitu.',
    'Spánek od 7 hodin je zelený, kratší červený. Modrá čára je průměr týdne.',
    'Važ se ráno, rozhoduje průměr týdne, ne jeden den.',
    'Ve Váze je nahoře průměr týdne a změna proti minulému. Zelená znamená, že jdeš podle cíle, oranžová a červená, že je to moc nebo málo. Přepínač Měsíc, 3 měsíce a Vše mění jen to, jak daleko zpátky graf ukazuje.',
    'V Jídle nastavíš denní makra. Snědené jídlo umí aplikace přečíst ze screenshotu Kalorických tabulek.',
    'Jednou týdně ti poradí, jestli kalorie přidat nebo ubrat podle toho, jestli nabíráš, udržuješ nebo hubneš. Je to orientační rada, ne lékařská.',
    'Do InBody nahraješ obrázek listu InBody 270. Čte se přímo v telefonu a uloží se, až hodnoty zkontroluješ.']],
  ['⭐','XP, levely a odznaky','uspechy',[
    'XP dostáváš za tréninky, zlepšení a zápisy. Přesná čísla jsou v Úspěších.',
    'Série s plamínkem počítá dny po sobě, kdy něco zapíšeš. Volný den do ní patří taky.',
    'Většina odznaků má víc stupňů. Klepnutím uvidíš, co je potřeba.']],
  ['👥','Kamarádi','kamaradi',[
    'Pošli kamarádovi svůj odkaz nebo kód. Propojíte se, až to oba potvrdíte.',
    'Kdo vede partu řadí podle XP a ukazuje level i počet všech odjetých tréninků. Žebříček týdne začíná každé pondělí od nuly.',
    'Co uvidí, vybíráš v Nastavení, Soukromí. Váha, jídlo, InBody, cviky, plán i rekordy jsou na začátku vypnuté.',
    'Kamaráda jde pozvat na společný trénink. Oba pak máte v kalendáři srdíčko.',
    'Ve výzvě vyhrává ten, kdo se víc zlepší v procentech, takže je fér i pro různě silné.']],
  ['🔔','Upozornění','upozorneni',[
    'Pod zvonečkem nahoře je dnešní plán, pozvánky, odznaky a novinky od kamarádů.',
    'Pozvánku jde přijmout nebo odmítnout přímo tam.',
    'Ukážou se, když aplikaci otevřeš. Na zamčený telefon nechodí.',
    'Které chceš, vybereš dole v Upozorněních nebo v Nastavení, Zobrazení.']],
  ['🎛️','Schovat, co nepotřebuješ','',[
    'V Nastavení, Zobrazení vypneš celé záložky i jejich části. Zápisy zůstanou a po zapnutí se vrátí.',
    'Šipkou u nadpisu část jen sbalíš.']],
  ['💾','Účet a záloha','',[
    'S účtem se zápisy ukládají i mimo telefon a najdeš je i v novém. Zapneš ho v Nastavení, Profil.',
    'Bez účtu si uděláš zálohu sám v Nastavení, Ostatní, Záloha.',
    'Aplikaci neodinstaluj, dokud nemáš účet nebo zálohu. O zápisy bys přišel.']]];
let q='',open=new Set();
const vidi=k=>!k||h.jde(k);
function list(){
  const w=plain(q).split(/\s+/).filter(Boolean),l=L.map((x,i)=>[x,i]).filter(([x])=>w.every(y=>plain(x[1]+' '+x[3].join(' ')).includes(y)));
  return l.map(([[i,n,go,b],k])=>`<details class="fbox prv" data-pv="${k}" ${w.length||open.has(k)?'open':''}><summary><span aria-hidden="true">${i}</span><b>${esc(n)}</b></summary><ul class="tips">${b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${go&&vidi(go)?`<button class="tsave" data-go="${go}">Otevřít</button>`:''}</details>`).join('')||'<p class="dim">Nic takového tu není. Zkus jiné slovo.</p>'}
const html=()=>`<p class="dim tsub">Jak co funguje. S každou novinkou se průvodce doplní.</p>
  <section class="fbox"><h2>✨ Co je nového</h2>${NOVE.map(([d,l])=>`<h3>${d}</h3><ul class="tips">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</section>
  <input id="pv-q" type="search" placeholder="Hledat v průvodci" aria-label="Hledat v průvodci" autocomplete="off" value="${esc(q)}"><div id="pv-l">${list()}</div>`;
document.addEventListener('input',e=>{if(e.target.id==='pv-q'){q=e.target.value;$('#pv-l').innerHTML=list()}});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.pv;if(k===undefined||q.trim())return;open[e.target.open?'add':'delete'](+k)},true);
return{html,reset:()=>{q='';open.clear()}};
};
