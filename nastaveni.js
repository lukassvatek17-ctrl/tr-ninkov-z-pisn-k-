/* Nastavení: profil, základní údaje, co je v aplikaci vidět, záloha. Všechno je jen v telefonu (telo/profil, telo/nastaveni) a v záloze.
   Skrytí nic nemaže: v telo/nastaveni je jen značka x_<část> = 1 a po zapnutí se zápisy zase ukážou. */
const NASTAVENI=h=>{
const{$,esc,f,isN,toast,put,putAll,telo,store}=h;
const TABS=[['tl','Cviky'],['tg','Tréninky'],['ts','Souhrn tréninku'],['tv','Váha a strava'],['tu','Úspěchy']];
const CO=[['s','Spánek','hodiny spánku a týdenní průměr'],['j','Jídlo a kalorie','snědené jídlo, makra a týdenní rada'],['a','Aktivita','kroky a sporty'],['i','InBody','skeny, svaly a tuk']];
let tab='p';
const sw=(k,l,s='',a='data-nx',on=!telo.hid(k))=>`<label class="sw"><span class="x"><b>${l}</b>${s?`<small>${s}</small>`:''}</span><input type="checkbox" role="switch" ${a}="${k}" ${on?'checked':''}></label>`;
function profile(){
  const o=telo.raw('profil'),m=h.jmeno(),b=telo.bmr(),v=x=>isN(x)?x:'';
  return`<section class="fbox"><h2>Můj profil</h2><div class="row sp">${h.av()}<b class="x">${m?esc(m):'Zatím bez jména'}</b><button data-prof>Upravit profil</button></div></section>
  <section class="fbox"><h2>Základní údaje</h2><p class="dim note">Zůstanou jen v telefonu a v záloze. Slouží k odhadu bazálu, když nemáš InBody.</p>
  <div class="four"><label class="f">Výška (cm)<input id="n-v" inputmode="numeric" autocomplete="off" value="${v(o.vyska)}"></label><label class="f">Rok narození<input id="n-r" inputmode="numeric" autocomplete="off" value="${v(o.rok)}"></label></div>
  <label class="f">Pohlaví pro výpočet<select id="n-p"><option value="">Nevybráno</option><option value="m" ${o.pohlavi==='m'?'selected':''}>Muž</option><option value="z" ${o.pohlavi==='z'?'selected':''}>Žena</option></select></label>
  <p id="n-e" class="er" role="alert"></p><button class="go tsave" data-nu>Uložit údaje</button>
  <p class="dim note">${b?`Bazál teď: <b class="num">${f(b.v)} kcal</b>, ${b.est?'odhad z těchto údajů a váhy':b.own?'zadaný ručně':'z InBody'}.`:'Bazál zatím chybí. K odhadu je potřeba výška, rok, pohlaví a aspoň jedna ranní váha.'}</p></section>`;
}
function privacy(){
  const p=h.kam().priv();if(!p)return`<section class="fbox"><h2>Kamarádi jsou vypnutí</h2><p class="dim note">Nic se nikam neposílá. Když si je zapneš, vybereš si tady, co uvidí.</p><button class="go tsave" data-go="kamaradi">Zapnout kamarády</button></section>`;
  const s=(k,l)=>sw(k,l,'','data-np',p[k]);
  return`<p class="dim tsub">Vidí to jen kamarádi, které máš potvrzené. Co vypneš, to se ze služby smaže.</p>
  <section class="fbox"><h2>Co uvidí kamarádi</h2>${s('f','Profilovka')}${s('r','Poslední osobní rekordy')}${h.kam().SD.map(([k,l])=>s(k,l)).join('')}${p.denied?'<p class="er">Podrobnosti služba zatím nepovoluje, ostatní funguje dál.</p>':''}<p class="dim note">Vždy vidí přezdívku, level, XP, sérii a počet tréninků.</p></section>
  <section class="fbox"><h2>Přezdívka</h2><div class="krs nk"><input id="n-k" maxlength="20" autocomplete="off" aria-label="Přezdívka" value="${esc(p.n)}"><button class="go" data-nk>Uložit</button></div><p id="n-ke" class="er" role="alert"></p></section>
  <section class="fbox"><ul class="rows"><li><button class="ex" data-go="kamaradi"><span class="x"><b>Kamarádi</b><small>přidat, nový kód, vypnout a smazat ze služby</small></span><span class="dim">›</span></button></li></ul></section>`;
}
const looks=()=>`<p class="dim tsub">Vypnuté se jen schová. Zápisy zůstanou a po zapnutí se vrátí.</p>
  <section class="fbox"><h2>Záložky dole</h2>${TABS.map(([k,l])=>sw(k,l)).join('')}</section>
  ${telo.hid('tl')?'':`<section class="fbox"><h2>V Cvicích</h2>${sw('m','Moje tréninky','uložené sestavy cviků')}</section>`}
  ${telo.hid('tv')?'':`<section class="fbox"><h2>Ve Váze a stravě</h2>${CO.map(x=>sw(...x)).join('')}</section>`}`;
function other(){
  const go=(a,t,s)=>`<li><button class="ex" ${a}><span class="x"><b>${t}</b><small>${s}</small></span><span class="dim">›</span></button></li>`;
  return`<section class="fbox"><ul class="rows">${go('data-sdlg','Rozdělení tréninku','Push, Pull, Legs nebo jiné')}${go('data-zaloha','Záloha','uložit nebo obnovit zápisy')}</ul></section>`;
}
function screen(){
  $('#app').innerHTML=`${h.nav('set')}<main class="in vaha nast"><h1>Nastavení</h1><div class="seg" role="group" aria-label="Nastavení">${[['p','Profil'],['z','Zobrazení'],...(h.kam().on()?[['s','Soukromí']]:[]),['d','Ostatní']].map(([k,l])=>`<button data-nt="${k}" aria-pressed="${k===tab}">${l}</button>`).join('')}</div>${tab==='p'?profile():tab==='z'?looks():tab==='s'?privacy():other()}</main>`;
}
function saveInfo(){
  const o=telo.raw('profil'),y=+h.today().slice(0,4),g=id=>$(id).value.trim(),v=g('#n-v'),r=g('#n-r'),p=g('#n-p'),bad=(id,t)=>{$('#n-e').textContent=t;$(id).focus()};
  if(v&&!(/^\d+$/.test(v)&&+v>=100&&+v<=250))return bad('#n-v','Výška: napiš celé centimetry, třeba 180.');
  if(r&&!(/^\d{4}$/.test(r)&&+r>=y-100&&+r<=y-10))return bad('#n-r','Rok narození: zkontroluj číslo.');
  const old=['vyska','rok','pohlavi'].map(k=>['telo-profil',k,o[k]??null]);document.activeElement?.blur();
  putAll([['telo-profil','vyska',v?+v:null],['telo-profil','rok',r?+r:null],['telo-profil','pohlavi',p||null]]);redraw();toast('Údaje uložené',()=>{putAll(old);redraw()});
}
const redraw=()=>{if(!$(".nast"))return;const y=scrollY;screen();scrollTo(0,y)};
function click(b){const s=b.dataset;if(s.nt){tab=s.nt;screen()}else if('nu'in s)saveInfo();else if('nk'in s){const t=$('#n-k').value;document.activeElement?.blur();if(h.kam().setNick(t)){redraw();toast('Přezdívka uložená')}else $('#n-ke').textContent='Napiš si přezdívku.'}else if('prof'in s)h.profil();else return false;return true}
function change(t){const q=t.dataset?.np;if(q){h.kam().setPriv(q,t.checked);return redraw()}const k=t.dataset?.nx;if(!k)return;put('telo-nastaveni','x_'+k,t.checked?null:1);h.changed()}
return{screen,redraw,click,change,busy:()=>!!document.activeElement?.id?.startsWith('n-')};
};
