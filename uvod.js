/* Úvod pro nového uživatele: účet, jméno a profilovka, co uvidí kamarádi, údaje, jak cvičí, a co dál. Každý krok jde přeskočit, bez účtu funguje všechno.
   Sám se ukáže jednou v nové prázdné aplikaci, po videu (ukazka.js), potom je v Nastavení > Průvodce aplikací. Údaje se ukládají stejně jako v Nastavení, kamarádům se samy neposílají.
   Rozdělaný krok je v localStorage zapisnik-uvod, aby se po zavření nebo načtení účtu pokračovalo dál. */
const UVOD=h=>{
const{$,esc,f,isN,store,putAll,raw}=h,CIL={n:'Nabrat svaly',s:'Zesílit',z:'Zhubnout',u:'Udržet se',k:'Zlepšit kondici'};
let i=0,K=[],znovu=false;
const d=()=>$('#uvdlg'),v=id=>$(id)?.value.trim()??'',cti=x=>x.replace(',','.');
const vyb=(id,l,x,list)=>`<label class="f">${l}<select id="${id}"><option value="">Nevybráno</option>${list.map(([k,t])=>`<option value="${k}" ${String(x)===String(k)?'selected':''}>${t}</option>`).join('')}</select></label>`;
const chyba=(id,t)=>{$('#v-e').textContent=t;$(id).focus();return false};
const mam=()=>{const p=raw('profil');return['jmeno','vyska','rok','pohlavi','cil'].some(k=>p[k])};
// Krok: nadpis, text, obsah a co se uloží při Pokračovat (false = něco nesedí)
const KROKY={
ucet:{n:'Vítej!',t:'Nastavíme to spolu, zabere to minutu. Všechno jde přeskočit a změnit později.',
  o:()=>h.ucet().me()?`<section class="fbox uvc"><b>✓ Jsi přihlášený</b><p>Zápisy se samy ukládají na tvůj účet.</p></section>`
    :`<section class="fbox uvc"><b>Chceš účet?</b><p>Zápisy se budou ukládat i mimo telefon a v novém telefonu se jen přihlásíš. Bez účtu zůstanou jen v tomhle telefonu.</p><button class="go tsave" data-uc="novy">Založit účet</button><button class="tsave" data-uc="mam">Už účet mám</button><p class="dim note">Účet je dobrovolný. Správce aplikace by zápisy uložené na účtu mohl vidět, heslo ne.</p></section>${h.novi().text()}`,
  dal:()=>h.ucet().me()?'Pokračovat':'Pokračovat bez účtu'},
kdo:{n:'Kdo jsi?',t:'Jméno a profilovka budou nahoře v aplikaci.',
  o:()=>`<button class="uvf" data-vf aria-label="Vybrat profilovku">${h.av()}<span>Vybrat fotku nebo ikonku</span></button><label class="f">Jméno<input id="v-n" maxlength="20" autocomplete="off" value="${esc(h.jmeno()||h.novi().jmeno())}"></label>`,
  uloz:()=>{const n=v('#v-n').replace(/\s+/g,' ');if(n!==h.jmeno())putAll([['telo-profil','jmeno',n||null]])}},
sdilet:{n:'Co uvidí kamarádi?',t:'Vyber si, co jim chceš ukázat. Dokud si nezapneš Kamarády, nic z toho nikam neodejde.',
  o:()=>`${h.kam().volby()}<p class="dim note">Nemusíš vybrat nic. Kdykoliv to změníš v Úspěchy a kamarádi, Kamarádi.</p>`,
  uloz:()=>{h.kam().ulozVolby(d())}},
cisla:{n:'Něco o tobě',t:'Aplikace z toho odhadne, kolik toho denně spálíš. Kamarádi to neuvidí.',
  o:()=>{const o=raw('profil'),w=raw('vaha')[h.today()];return`<div class="four"><label class="f">Výška (cm)<input id="v-v" inputmode="numeric" autocomplete="off" placeholder="180" value="${isN(o.vyska)?f(o.vyska):''}"></label><label class="f">Váha dnes (kg)<input id="v-w" inputmode="decimal" autocomplete="off" placeholder="80" value="${isN(w)?f(w):''}"></label></div><div class="four"><label class="f">Rok narození<input id="v-r" inputmode="numeric" autocomplete="off" placeholder="2000" value="${isN(o.rok)?o.rok:''}"></label>${vyb('v-p','Pohlaví pro výpočet',o.pohlavi,[['m','Muž'],['z','Žena']])}</div>`},
  uloz:()=>{const y=+h.today().slice(0,4),a=v('#v-v'),r=v('#v-r'),w=cti(v('#v-w')),old=raw('vaha')[h.today()];
    if(a&&!(/^\d+$/.test(a)&&+a>=100&&+a<=250))return chyba('#v-v','Výška: napiš celé centimetry, třeba 180.');
    if(w&&!(/^\d+(\.\d+)?$/.test(w)&&+w>=30&&+w<=300))return chyba('#v-w','Váha: napiš kila, třeba 80,5.');
    if(r&&!(/^\d{4}$/.test(r)&&+r>=y-100&&+r<=y-10))return chyba('#v-r','Rok narození: zkontroluj číslo.');
    const x=w?Math.round(w*10)/10:null;putAll([['telo-profil','vyska',a?+a:null],['telo-profil','rok',r?+r:null],['telo-profil','pohlavi',v('#v-p')||null],...(x!==null&&x!==old?[['telo-vaha',h.today(),x]]:[])])}},
cil:{n:'Jak cvičíš?',t:'Podle rozdělení se pojmenují tréninky v kalendáři i v souhrnu.',
  o:()=>{const o=raw('profil');return`<div class="four">${vyb('v-c','Můj cíl',o.cil,Object.entries(CIL))}${vyb('v-t','Tréninků týdně',o.tydne,[1,2,3,4,5,6,7].map(x=>[x,x]))}</div><p class="uvl" id="v-rl">Rozdělení tréninku</p><div class="uvr" role="group" aria-labelledby="v-rl">${h.deleni().map(([k,n,p,on])=>`<button data-vr="${k}" aria-pressed="${on}"><b>${esc(n)}</b><small>${esc(p)}</small></button>`).join('')}</div>`},
  uloz:()=>{putAll([['telo-profil','cil',v('#v-c')||null],['telo-profil','tydne',+v('#v-t')||null]]);const b=d().querySelector('[data-vr][aria-pressed=true]');if(b)h.rozdel(b.dataset.vr)}},
konec:{n:()=>h.jmeno()?`Hotovo, ${esc(h.jmeno())}!`:'Hotovo!',t:'Teď si vyber první cviky.',
  o:()=>`<div class="ufi g0">${FIG.svg('bench',.5)}</div>${!h.kam().on()?'':h.kam().pozvan()?`<section class="fbox uvc"><b>Pozval tě kamarád</b><p>Spojte se a po prvním tréninku dostanete oba XP.</p><button class="tsave" data-vi>Přidat kamaráda</button></section>`:'<button class="bare" data-vi>Mám kód od kamaráda</button>'}`}};
function kresli(){
  const k=K[i],x=KROKY[k],posl=k==='konec';if(!znovu)store.set('uvod',i+1);
  d().innerHTML=`<form class="uin" novalidate><div class="upr" role="img" aria-label="Krok ${i+1} z ${K.length}">${K.map((_,j)=>`<i class="${j<=i?'on':''}"><b></b></i>`).join('')}</div>
    <div class="row uho">${i?'<button type="button" class="bare" data-vz>‹ Zpět</button>':''}<span class="x"></span>${posl?'':'<button type="button" class="bare" data-vx>Přeskočit vše</button>'}</div>
    <div class="uvt"><h2 id="uv-t" tabindex="-1">${typeof x.n==='function'?x.n():x.n}</h2><p>${x.t}</p></div><div class="uvo">${x.o()}<p id="v-e" class="er" role="alert"></p></div>
    <div class="uvd">${posl?`<button type="button" class="go tsave" data-vk>${h.prazdno()?'Vybrat první cviky':'Jít do aplikace'}</button><button type="button" class="tsave" data-vu>▶ Pustit video, jak to funguje</button>`:`<button class="${x.dal&&!h.ucet().me()?'':'go '}tsave">${x.dal?.()||'Pokračovat'}</button>${x.uloz?'<button type="button" class="bare" data-vp>Přeskočit</button>':''}`}</div></form>`;
  for(const b of d().querySelectorAll('.uvo button'))b.type='button';d().scrollTop=0;$('#uv-t').focus({preventScroll:true})}
const dalsi=()=>{i=Math.min(K.length-1,i+1);kresli()};
// Po přihlášení k účtu, kde už údaje jsou, se na ně znovu neptá
const poUctu=()=>{i=mam()?K.length-1:i+1;kresli()};
// Nový uživatel má všechny části rozbalené. Kdo přišel se zápisy z účtu, tomu zůstane, co měl.
function zavri(){store.set('uvod',0);const g=d();if(g.open)g.close();g.replaceChildren();document.body.classList.remove('uvo-on');if(!znovu&&h.prazdno())h.rozbal();h.hotovo()}
const cviky=()=>{if(h.prazdno())h.katalog()};
function spust(od=0,rucne=false){
  znovu=rucne;K=Object.keys(KROKY).filter(k=>k==='ucet'?h.ucet().on():k!=='sdilet'||h.kam().on());i=Math.min(od,K.length-1);store.set('ukazka',1);document.body.classList.add('uvo-on');
  if(!rucne&&K[i]==='ucet'&&h.ucet().me())i=mam()?K.length-1:i+1;
  kresli();if(!d().open)d().showModal();$('#uv-t').focus({preventScroll:true})}
d().addEventListener('input',()=>{const x=$('#v-e');if(x)x.textContent=''});
d().addEventListener('submit',e=>{e.preventDefault();if(KROKY[K[i]].uloz?.()!==false)dalsi()});
d().addEventListener('cancel',e=>{if(e.target!==d())return;e.preventDefault();if(i){i--;kresli()}else zavri()});
d().addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if('vz'in s){i--;kresli()}else if('vp'in s)dalsi();else if('vx'in s){zavri();h.toast('Úvod najdeš v Nastavení, Průvodce aplikací')}
  else if(s.uc)h.ucet().start(s.uc);else if(s.vr){for(const x of d().querySelectorAll('[data-vr]'))x.setAttribute('aria-pressed',x===b)}
  else if('vf'in s){KROKY.kdo.uloz();h.profil()}
  else if('vi'in s){zavri();h.kamaradi()}
  else if('vu'in s){zavri();h.ukazka(cviky)}else if('vk'in s){zavri();cviky()}});
$('#acdlg').addEventListener('close',()=>{if(d().open&&K[i]==='ucet'&&h.ucet().me())poUctu()});
$('#jdlg').addEventListener('close',()=>{if(d().open&&K[i]==='kdo')kresli()});
// Kdo už v aplikaci něco má, tomu se nevnucuje. Rozdělaný úvod pokračuje tam, kde skončil.
function poprve(){
  if(d().open||document.querySelector('dialog[open]'))return;const od=store.get('uvod',0),s=h.stav();if(s==='cekej')return;
  if(od&&h.prazdno())return spust(od-1);if(od)store.set('uvod',0);
  if(store.get('ukazka',0))return;if(s==='ne')return void store.set('ukazka',1);
  // Nejdřív jednou video, potom nastavení. Značka hned, ať se po zavření aplikace uprostřed videa nepustí znovu a pokračuje se úvodem.
  store.set('ukazka',1);store.set('uvod',1);h.ukazka(()=>spust(),true)}
return{poprve,spust:()=>spust(0,true)};
};
