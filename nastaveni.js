/* Nastavení: profil, základní údaje, co je v aplikaci vidět, záloha. Všechno je jen v telefonu (telo/profil, telo/nastaveni) a v záloze.
   Skrytí nic nemaže: v telo/nastaveni je jen značka x_<část> = 1 a po zapnutí se zápisy zase ukážou. */
const NASTAVENI=h=>{
const{$,esc,f,isN,toast,put,putAll,telo,store}=h;
const CO=[['s','Spánek','hodiny spánku a týdenní průměr'],['j','Jídlo a kalorie','snědené jídlo, makra a týdenní rada'],['a','Aktivita','kroky a sporty'],['i','InBody','skeny, svaly a tuk']];
function screen(){
  const o=telo.raw('profil'),m=h.jmeno(),b=telo.bmr(),v=x=>isN(x)?x:'';
  const go=(a,t,s)=>`<li><button class="ex" ${a}><span class="x"><b>${t}</b><small>${s}</small></span><span class="dim">›</span></button></li>`;
  $('#app').innerHTML=`${h.nav('set')}<main class="in vaha nast"><div class="row"><button data-back>‹ Zpět</button></div><h1>Nastavení</h1>
  <section class="fbox"><h2>Můj profil</h2><div class="row sp">${h.av()}<b class="x">${m?esc(m):'Zatím bez jména'}</b><button data-prof>Upravit profil</button></div></section>
  <section class="fbox"><h2>Základní údaje</h2><p class="dim note">Zůstanou jen v telefonu a v záloze. Slouží k odhadu bazálu, když nemáš InBody.</p>
  <div class="four"><label class="f">Výška (cm)<input id="n-v" inputmode="numeric" autocomplete="off" value="${v(o.vyska)}"></label><label class="f">Rok narození<input id="n-r" inputmode="numeric" autocomplete="off" value="${v(o.rok)}"></label></div>
  <label class="f">Pohlaví pro výpočet<select id="n-p"><option value="">Nevybráno</option><option value="m" ${o.pohlavi==='m'?'selected':''}>Muž</option><option value="z" ${o.pohlavi==='z'?'selected':''}>Žena</option></select></label>
  <p id="n-e" class="er" role="alert"></p><button class="go tsave" data-nu>Uložit údaje</button>
  <p class="dim note">${b?`Bazál teď: <b class="num">${f(b.v)} kcal</b>, ${b.est?'odhad z těchto údajů a váhy':b.own?'zadaný ručně':'z InBody'}.`:'Bazál zatím chybí. K odhadu je potřeba výška, rok, pohlaví a aspoň jedna ranní váha.'}</p></section>
  <section class="fbox"><h2>Co chci vidět</h2><p class="dim note">Vypnuté se jen schová. Zápisy zůstanou a po zapnutí se vrátí.</p>${CO.map(([k,l,s])=>`<label class="check"><input type="checkbox" data-nx="${k}" ${telo.hid(k)?'':'checked'}><span><b>${l}</b><br><small class="dim">${s}</small></span></label>`).join('')}</section>
  <section class="fbox"><h2>Další</h2><ul class="rows">${go('data-sdlg','Rozdělení tréninku','Push, Pull, Legs nebo jiné')}${h.kam()?go('data-go="kamaradi"','Kamarádi a soukromí','co o tobě kamarádi uvidí'):''}${go('data-zaloha','Záloha','uložit nebo obnovit zápisy')}</ul></section></main>`;
}
function saveInfo(){
  const o=telo.raw('profil'),y=+h.today().slice(0,4),g=id=>$(id).value.trim(),v=g('#n-v'),r=g('#n-r'),p=g('#n-p'),bad=(id,t)=>{$('#n-e').textContent=t;$(id).focus()};
  if(v&&!(/^\d+$/.test(v)&&+v>=100&&+v<=250))return bad('#n-v','Výška: napiš celé centimetry, třeba 180.');
  if(r&&!(/^\d{4}$/.test(r)&&+r>=y-100&&+r<=y-10))return bad('#n-r','Rok narození: zkontroluj číslo.');
  const old=['vyska','rok','pohlavi'].map(k=>['telo-profil',k,o[k]??null]);document.activeElement?.blur();
  putAll([['telo-profil','vyska',v?+v:null],['telo-profil','rok',r?+r:null],['telo-profil','pohlavi',p||null]]);redraw();toast('Údaje uložené',()=>{putAll(old);redraw()});
}
const redraw=()=>{if(!$(".nast"))return;const y=scrollY;screen();scrollTo(0,y)};
function click(b){const s=b.dataset;if('nu'in s)saveInfo();else if('prof'in s)h.profil();else return false;return true}
function change(t){const k=t.dataset?.nx;if(!k)return;put('telo-nastaveni','x_'+k,t.checked?null:1);h.changed()}
return{screen,redraw,click,change,busy:()=>!!document.activeElement?.id?.startsWith('n-')};
};
