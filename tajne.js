/* Drobná překvapení. Nic neukládají, nemění ani neposílají a při rozjetém tréninku se neukážou.
   Texty nikoho nehodnotí podle váhy, jídla ani těla. V průvodci ani v popisech změn nejsou schválně. */
const TAJNE=h=>{
const{$,esc,plain}=h,klid=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Slova do hledání: [nadpis, text, kresba z hlasky.js]
const S={
gauc:['Gauč nenalezen','Je pod dekou a dělá, že tě nezná.','gauc'],ahoj:['Nazdar!','Činky tě taky zdraví. Jen jsou stydlivé.','kral'],
vymluva:['Výmluvy došly','Poslední si před chvílí vzal někdo u šatny.','skrinka'],'nechce se mi':['To se činkám taky nechce','Leží tam od rána. Někdo je musí zvednout.','podlaha'],
kardio:['Kardio?','Chůze ke stojanu s kotouči se počítá. Skoro.','bota'],vytah:['Výtah je mimo provoz','Schody posílají pozdrav stehnům.','schody'],
gravitace:['Gravitace','V databázi je. Bohužel ji nejde skrýt.','planeta'],slon:['Dva sloni','Přišli se zeptat, kde je mrtvý tah.','slon'],
velryba:['Modrá velryba','Nejtěžší spotter na světě. Moc nemluví.','velryba'],spanek:['Pššt','Nejlepší cvik na regeneraci. Provedení: vleže.','postel'],
pondeli:['Pondělí','Lavička je obsazená. Zkus to ve středu, nebo v roce 2031.','lavicka'],raketa:['Tři, dva, jedna','Start povolen. Kotouče prosíme připoutat.','letadlo'],
cinka:['Hledáš činku?','Naposledy ji viděli na zemi. Prý tam čeká na tebe.','cinka'],zrcadlo:['Zrcadlo','Říká, že to máš pod kontrolou.','zrcadlo'],
sef:['Šéf je tady','Koruna je u recepce, stačí podepsat převzetí.','pohar'],nohy:['Dneska nohy?','Schody už o tom vědí a těší se.','nohy']};
const hledej=q=>{const k=plain(q.trim()),x=!h.trenuje()&&Object.hasOwn(S,k)&&S[k];return x?`<section class="tjn">${HLASKY.art(x[2])}<b>${esc(x[0])}</b><p>${esc(x[1])}</p></section>`:''};

/* ---------- co přejede přes obrazovku ---------- */
const KOT='<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#14161c"/><circle cx="30" cy="30" r="24" fill="#e02a1f"/><circle cx="30" cy="30" r="11" fill="#dfe4ec"/><circle cx="30" cy="30" r="4.500" fill="#14161c"/><circle cx="25" cy="27.500" r="2" fill="#14161c"/><circle cx="35" cy="27.500" r="2" fill="#14161c"/><path d="M30 9v5M30 46v5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
function scena(html,ms){if(document.querySelector('#tajne'))return;const e=document.createElement('div');e.id='tajne';e.setAttribute('aria-hidden','true');e.innerHTML=html;document.body.append(e);setTimeout(()=>e.remove(),ms)}
const SC=[
()=>scena(`<i class="t-kot">${KOT}</i>`,3600),
()=>scena(`<i class="t-jede">${HLASKY.art('gauc')}</i><i class="t-honi">${HLASKY.art('cinka')}</i>`,6200),
()=>scena(Array.from({length:22},(_,i)=>`<i class="t-pad" style="left:${(i*41+7)%96}%;--t:${1.900+i%5*.35}s;--w:${i%8*.16}s;width:${26+i%4*9}px">${KOT}</i>`).join(''),4800),
()=>scena(`<i class="t-let">${HLASKY.art('letadlo')}</i>`,5200)];
const KL=['Kotouč se ztratil. Vrací se sám.','Gauč tě hledal. Řekni mu, že tu nejsi.','Dneska prší kotouče.','Letadlo sváží zapomenuté osobní rekordy.'];
let n=0,t0=0,kde='',por=0;
// Pět rychlých klepnutí na stejné místo
document.addEventListener('click',e=>{
  const c=e.target.closest?.('#app header h1')?'h':e.target.closest?.('nav.main [aria-current=page]')?'n':e.target.closest?.('.nast h1.ih')?'s':'',t=performance.now();
  if(!c||c!==kde||t-t0>600)n=0;kde=c;t0=t;if(!c||++n<5)return;n=0;if(h.trenuje()||!/^#?(cviky|treninky|souhrn|rekordy|vaha|vaha-tyden|uspechy|kamaradi|nastaveni|)$/.test(location.hash.slice(1)))return;
  if(c==='h'){const i=por++%SC.length;h.toast(KL[i]);if(!klid())SC[i]()}
  else if(c==='n'){const s=$('nav.main [aria-current=page] svg,nav.main [aria-current=page] .nem');if(s&&!klid()){s.classList.remove('t-hop');void s.getBoundingClientRect();s.classList.add('t-hop')}}
  else{const s=$('.nast h1.ih .hi');h.toast('Šroubek navíc. To je u nastavení normální.');if(s&&!klid()){s.classList.remove('t-toc');void s.getBoundingClientRect();s.classList.add('t-toc')}}});
return{hledej};
};
