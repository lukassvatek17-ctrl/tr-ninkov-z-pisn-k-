/* Uživatelské rozhraní: tmavý nebo světlý režim, velikost písma, tvar karet, ikony nebo emoji, pořadí záložek dole a první obrazovka.
   Ukládá se do telo/rozhrani, kopie v localStorage platí hned po otevření. Barvy řeší barvy.js, tady se jen ukazují. */
const ROZHRANI=(()=>{
let D={};try{D=JSON.parse(localStorage.getItem('zapisnik-rozhrani'))||{}}catch{}
const PISMO=[['m','Malé',.92],['','Běžné',1],['v','Větší',1.1],['x','Velké',1.2]],TVAR=[['h','Hranaté',.25],['','Zaoblené',1],['k','Kulaté',1.6]];
// Kreslené ikony záložek, jen na výběr (výchozí jsou čárové z NAV): kf postava a světlé plochy, ka barva záložky, kg zlatá, ks nářadí, kd tmavé detaily.
// Velké písmeno na konci třídy je čára místo plochy. Čárové ikony zůstávají v NAV.
const KRES={
list:'<path class="ksL" stroke-width="1.500" d="M3 4.500h18"/><rect class="ka" x="1" y=".8" width="3" height="7.400" rx="1.100"/><rect class="ka" x="20" y=".8" width="3" height="7.400" rx="1.100"/><rect class="ka" x="4.500" y="2" width="1.900" height="5" rx=".8"/><rect class="ka" x="17.600" y="2" width="1.900" height="5" rx=".8"/><path class="kfL" stroke-width="2.300" d="M9.300 11.700L7.400 8.600l.9-3.900M14.700 11.700l1.900-3.100-.9-3.900"/><circle class="kf" cx="12" cy="7.900" r="2.200"/><path class="kf" d="M8.200 11.400q0-.8.9-.8h5.800q.9 0 .9.800l-1.300 5.800h-5z"/><path class="kfL" stroke-width="2.700" d="M10.900 16.800L9.400 22M13.100 16.800l1.500 5.200"/><ellipse class="kg" cx="9.300" cy="11.900" rx="1.500" ry="1.300"/><ellipse class="kg" cx="14.700" cy="11.900" rx="1.500" ry="1.300"/>',
log:'<rect class="kf" x="2" y="3.500" width="20" height="18.500" rx="3.200"/><path class="ka" d="M2 9.200V6.700a3.200 3.200 0 0 1 3.200-3.200h13.600A3.200 3.200 0 0 1 22 6.700v2.500z"/><rect class="ks" x="6" y="1.300" width="2.400" height="4.800" rx="1.200"/><rect class="ks" x="15.600" y="1.300" width="2.400" height="4.800" rx="1.200"/><rect class="ka" x="4.600" y="11.200" width="4" height="3.700" rx="1"/><rect class="ks" x="10" y="11.200" width="4" height="3.700" rx="1" opacity=".45"/><rect class="ka" x="15.400" y="11.200" width="4" height="3.700" rx="1"/><rect class="ks" x="4.600" y="16.200" width="4" height="3.700" rx="1" opacity=".45"/><rect class="kg" x="10" y="16.200" width="4" height="3.700" rx="1"/><rect class="ks" x="15.400" y="16.200" width="4" height="3.700" rx="1" opacity=".45"/>',
rek:'<path class="kaL" stroke-width="2" d="M7 5H3.300c0 3.700 1.600 5.700 4.700 6.200M17 5h3.700c0 3.700-1.600 5.700-4.700 6.200"/><path class="ks" d="M10.500 13.500h3v5h-3z"/><rect class="kf" x="6.500" y="18" width="11" height="4" rx="1.300"/><path class="ka" d="M6 2h12v6.800a6 6 0 0 1-12 0z"/><path class="kg" d="M12 4l1.250 2.550 2.800.4-2.020 1.980.47 2.800L12 10.400l-2.500 1.330.47-2.800-2.020-1.980 2.800-.4z"/>',
telo:'<rect class="ka" x="2" y="2" width="20" height="20" rx="4.500"/><path class="kf" d="M6.200 10.300a5.800 5.800 0 0 1 11.600 0q0 .9-.9.900H7.100q-.9 0-.9-.9z"/><path class="kdL" stroke-width="1.500" d="M12 10l2.200-3"/><circle class="kg" cx="12" cy="10" r="1.300"/><ellipse class="kf" cx="8.700" cy="16.500" rx="1.900" ry="3.100"/><ellipse class="kf" cx="15.300" cy="16.500" rx="1.900" ry="3.100"/>',
ach:'<circle class="kf" cx="6.600" cy="11.600" r="2.800"/><circle class="kf" cx="17.400" cy="11.600" r="2.800"/><path class="ka" d="M1.200 22c0-4.300 2-6.600 5.400-6.600S12 17.700 12 22z"/><path class="ks" d="M12 22c0-4.300 2-6.600 5.400-6.600s5.400 2.300 5.400 6.600z"/><path class="kg" d="M12 .8l1.500 3 3.300.5-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.5z"/>',
set:'<path class="ks" d="'+[0,45,90,135].map(a=>{const p=(x,y)=>{const u=a*Math.PI/180;return(12+x*Math.cos(u)-y*Math.sin(u)).toFixed(2)+' '+(12+x*Math.sin(u)+y*Math.cos(u)).toFixed(2)};return`M${p(-2.4,-10.8)}L${p(2.4,-10.8)}L${p(2.4,10.8)}L${p(-2.4,10.8)}z`}).join('')+'"/><circle class="kf" cx="12" cy="12" r="7.800"/><circle class="kd" cx="12" cy="12" r="4.200"/><circle class="kg" cx="12" cy="12" r="2.300"/>'};
const kres=(k,cara)=>D.ikony!=='k'||!KRES[k]?cara:`<g class="kr">${KRES[k]}</g>`;
// Emoji záložek (jen když jsou zapnuté místo kreslených ikon) a emoji u nadpisů
const ZAL={list:'🏋️',log:'📅',rek:'🏆',telo:'⚖️',ach:'👥',set:'⚙️'};
const NADP={cile:['🎯','Cíle'],kal:['📅','Kalendář rekordů'],max:['💪','Moje maxima'],kam:['👥','Kamarádi'],zeb:['📊','Žebříček týdne'],vyz:['🤝','Společná výzva'],parta:['👑','Kdo vede partu'],barvy:['🎨','Barvy']};
const EMOJI='🏋️ 💪 🦾 🏆 🥇 🏅 🎯 🔥 ⚡ 💥 🚀 ⭐ 🌟 👑 💎 📅 🗓️ 📈 📊 📝 ✅ ⏱️ ⚖️ 🍗 🥩 🥦 🍌 💧 😴 🌙 👥 🤝 🙌 👊 😎 🤩 😤 🤖 👽 👻 🐻 🦁 🐺 🦍 🐉 🦖 ⚙️ 🎛️ 🔧 🧰 🎮 🎲 ⚽ 🏀 🥊 🥋 🚴 🏃 🎸 🍀 ❤️ 🖤 💚 💙'.split(' ');
const JE=/^(\p{Extended_Pictographic}|\p{Regional_Indicator})/u;
// Jen jedno skutečné emoji, cokoli jiného se nepoužije
const emo=x=>{if(typeof x!=='string'||!JE.test(x=x.trim()))return'';const s=typeof Intl==='object'&&Intl.Segmenter?[...new Intl.Segmenter('cs',{granularity:'grapheme'}).segment(x)][0].segment:[...x].slice(0,2).join('');return s.length<=16&&!/[<>&"']/.test(s)?s:''};
const hod=(l,k)=>(l.find(x=>x[0]===(D[k]||''))||l.find(x=>!x[0]))[2];
function nastav(){const s=document.documentElement.style;s.setProperty('--zm',hod(PISMO,'pismo'));s.setProperty('--rd',hod(TVAR,'tvar'));BARVY.rezim(D.rezim)}
nastav();
const zal=k=>D.ikony==='e'?emo(D['t_'+k])||ZAL[k]:'';
// Emoji před nadpisem, vypnuté nevrátí nic
const EM=k=>D.em==='n'?'':`<span class="em" aria-hidden="true">${emo(D['h_'+k])||NADP[k][0]}</span> `;
const poradi=l=>{const o=String(D.lista||'').split(','),i=x=>{const n=o.indexOf(x[0]);return n<0?99:n};return l.map((x,j)=>[x,j]).sort((a,b)=>i(a[0])-i(b[0])||a[1]-b[1]).map(x=>x[0])};

const make=h=>{
const{$,esc,store,toast,raw,putAll,NAV}=h;
function apply(){D=Object.fromEntries(Object.entries(raw('rozhrani')).filter(([,v])=>typeof v==='string'&&v));store.set('rozhrani',D);nastav()}
const get=k=>D[k],klice=()=>Object.keys(D),uloz=(k,v)=>{putAll([['telo-rozhrani',k,v||null]]);apply()};
function zmen(o,text){const stare=Object.fromEntries(Object.keys(o).map(k=>[k,D[k]||null])),dej=x=>{putAll(Object.entries(x).map(([k,v])=>['telo-rozhrani',k,v||null]));apply();h.redraw()};dej(o);if(text)toast(text,()=>dej(stare))}
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,n])=>`<button data-rzk="${k}" data-v="${v}" aria-pressed="${(D[k]||'')===v}">${n}</button>`).join('')}</div>`;
const emoRad=(typ,l)=>`<div class="bvl">${l.map(([k,e,n])=>`<button data-rze="${typ}_${k}"><i class="rze">${e}</i><span>${esc(n)}</span></button>`).join('')}</div>`;
function html(){
  const nav=poradi(NAV),st=[['','Cvičení'],...nav.filter(x=>x[0]!=='list'&&x[0]!=='set'&&h.vidi(x)).map(x=>[x[1],x[2]])];
  return`<p class="dim tsub">Nastav si aplikaci podle sebe. Všechno se změní hned.</p><section class="fbox"><h2>Režim</h2>${seg('rezim',[['','Tmavý'],['s','Světlý'],['a','Podle telefonu']])}${D.rezim==='a'?'<p class="dim note">Přepne se sám, když si v telefonu zapneš tmavý nebo světlý režim.</p>':''}</section>${h.barvy.html()}
  <section class="fbox"><h2>Velikost písma</h2>${seg('pismo',PISMO)}</section><section class="fbox"><h2>Tvar karet a tlačítek</h2>${seg('tvar',TVAR)}</section>
  <section class="fbox"><h2>Ikony záložek</h2>${seg('ikony',[['','Čárové'],['k','Kreslené'],['e','Emoji']])}${D.ikony==='e'?`<p class="dim note">Klepni na záložku a vyber jí jiné emoji.</p>${emoRad('t',nav.map(x=>[x[0],zal(x[0]),x[2]]))}`:''}</section>
  <section class="fbox"><h2>Emoji u nadpisů</h2>${seg('em',[['','Zapnuté'],['n','Vypnuté']])}${D.em==='n'?'':`<p class="dim note">Klepni na nadpis a vyber mu jiné emoji.</p>${emoRad('h',Object.entries(NADP).map(([k,[e,n]])=>[k,emo(D['h_'+k])||e,n]))}`}</section>
  <section class="fbox"><h2>Pořadí záložek dole</h2><ul class="rows rzp">${nav.map((x,i)=>`<li class="row"><b class="x">${esc(x[2])}${h.vidi(x)?'':' <small class="dim">vypnutá</small>'}</b><button data-rzm="${x[0]}" data-o="-1" ${i?'':'disabled'} aria-label="${esc(x[2])} doleva">↑</button><button data-rzm="${x[0]}" data-o="1" ${i<nav.length-1?'':'disabled'} aria-label="${esc(x[2])} doprava">↓</button></li>`).join('')}</ul><p class="dim note">Nahoře je záložka, která bude dole úplně vlevo. Řádek můžeš i podržet a přetáhnout. Jde to i přímo v dolní liště.</p></section>
  <section class="fbox"><h2>Co se otevře první</h2><div class="chips rzs" role="group" aria-label="První obrazovka">${st.map(([v,n])=>`<button data-rzk="start" data-v="${v}" aria-pressed="${(D.start||'')===v}">${esc(n)}</button>`).join('')}</div></section>
  <section class="fbox"><h2>Pořadí karet</h2><p>Kartu na kterékoliv záložce podrž a přetáhni, kam chceš.</p><button class="tsave" data-rzk0 ${klice().some(k=>k.startsWith('kp_'))?'':'disabled'}>Vrátit karty na původní místa</button></section>
  <button class="tsave" data-rzr>Vrátit celé rozhraní na původní</button>`}
function okno(k){
  const typ=k[0],id=k.slice(2),vy=typ==='t'?ZAL[id]:NADP[id]?.[0],jm=typ==='t'?NAV.find(x=>x[0]===id)?.[2]:NADP[id]?.[1];if(!vy||!jm)return;const g=$('#ydlg'),akt=emo(D[k])||vy;
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">${esc(jm)}</h2><div class="rzg" role="group" aria-label="Emoji">${[...new Set([vy,...EMOJI])].map(e=>`<button data-e="${e}" aria-pressed="${e===akt}" aria-label="${e}${e===vy?', původní':''}">${e}</button>`).join('')}</div><label class="f">Nebo napiš vlastní<input id="rz-e" maxlength="20" autocomplete="off" placeholder="Jedno emoji z klávesnice"></label><p id="rz-r" role="alert" style="color:var(--down)"></p><div class="row" style="margin-top:14px"><button class="x" data-dc>Zavřít</button><button class="x go" data-ok>Použít vlastní</button></div>`;
  const dej=e=>{g.close();zmen({[k]:e===vy?null:e})};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('dc'in b.dataset)return g.close();if(b.dataset.e)return dej(b.dataset.e);if('ok'in b.dataset){const v=emo($('#rz-e').value);if(!v)return void($('#rz-r').textContent='Vlož jedno emoji, třeba 🔥.');dej(v)}};
  g.showModal();g.scrollTop=0}
function click(b){const s=b.dataset;
  if(s.rzk){zmen({[s.rzk]:s.v});if(s.rzk==='sbal'){h.sbal();h.redraw()}document.querySelector(`[data-rzk="${s.rzk}"][data-v="${s.v}"]`)?.focus({preventScroll:true});return true}
  if(s.rze){okno(s.rze);return true}
  if(s.rzm){const l=poradi(NAV).map(x=>x[0]),i=l.indexOf(s.rzm),j=i+ +s.o;if(j<0||j>=l.length)return true;[l[i],l[j]]=[l[j],l[i]];const v=l.join();zmen({lista:v===NAV.map(x=>x[0]).join()?null:v});
    const q=o=>document.querySelector(`[data-rzm="${s.rzm}"][data-o="${o}"]:not(:disabled)`);(q(s.o)||q(-s.o))?.focus({preventScroll:true});return true}
  if('rzk0'in s){zmen(Object.fromEntries(klice().filter(k=>k.startsWith('kp_')).map(k=>[k,null])),'Karty jsou na původních místech');return true}
  if('rzr'in s){const o=D,vr=h.barvy.vse();zmen(Object.fromEntries(Object.keys(o).map(k=>[k,null])));toast('Rozhraní je zase původní',()=>{vr();zmen(o)});return true}
  return h.barvy.click(b)}
// Přetažení v seznamu pořadí
function presunZ(a,b){const v=presun(poradi(NAV).map(x=>x[0]),a,b).join();zmen({lista:v===NAV.map(x=>x[0]).join()?null:v})}
// Přetažení přímo v dolní liště: v jsou viditelné záložky, vypnuté si místo nechají
function presunN(v,a,b){const l=poradi(NAV).map(x=>x[0]),n=presun(v,a,b),old=D.lista||null;let i=0;const s=l.map(k=>v.includes(k)?n[i++]:k).join(),dej=x=>{uloz('lista',x);h.bar();h.redraw()};
  dej(s===NAV.map(x=>x[0]).join()?null:s);toast('Pořadí záložek uložené',()=>dej(old))}
const sbalVolba=()=>`<section class="fbox"><h2>Části na záložkách</h2><p>Jak mají vypadat, když aplikaci otevřeš?</p>${seg('sbal',[['','Sbalené'],['n','Jak jsem nechal'],['r','Rozbalené']])}<p class="dim note">Část rozbalíš nebo sbalíš klepnutím na nadpis.</p></section>`;
return{apply,html,click,get,klice,uloz,presun:presunZ,presunN,sbalVolba};
};
return{make,EM,zal,kres,poradi,sbal:()=>D.sbal==='r'||D.sbal==='n'?D.sbal:'',start:()=>typeof D.start==='string'&&/^[a-z]+$/.test(D.start)?D.start:''};
})(),EM=ROZHRANI.EM;
