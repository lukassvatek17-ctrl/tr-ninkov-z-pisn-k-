/* Uživatelské rozhraní: velikost písma, tvar karet, ikony nebo emoji, pořadí záložek dole a první obrazovka.
   Ukládá se do telo/rozhrani, kopie v localStorage platí hned po otevření. Barvy řeší barvy.js, tady se jen ukazují. */
const ROZHRANI=(()=>{
let D={};try{D=JSON.parse(localStorage.getItem('zapisnik-rozhrani'))||{}}catch{}
const PISMO=[['m','Malé',.92],['','Běžné',1],['v','Větší',1.1],['x','Velké',1.2]],TVAR=[['h','Hranaté',.25],['','Zaoblené',1],['k','Kulaté',1.6]];
// Emoji záložek (jen když jsou zapnuté místo kreslených ikon) a emoji u nadpisů
const ZAL={list:'🏋️',log:'📅',rek:'🏆',telo:'⚖️',ach:'👥',set:'⚙️'};
const NADP={cile:['🎯','Cíle'],kal:['📅','Kalendář rekordů'],max:['💪','Moje maxima'],kam:['👥','Kamarádi'],zeb:['📊','Žebříček týdne'],vyz:['🤝','Společná výzva'],parta:['👑','Kdo vede partu'],barvy:['🎨','Barvy']};
const EMOJI='🏋️ 💪 🦾 🏆 🥇 🏅 🎯 🔥 ⚡ 💥 🚀 ⭐ 🌟 👑 💎 📅 🗓️ 📈 📊 📝 ✅ ⏱️ ⚖️ 🍗 🥩 🥦 🍌 💧 😴 🌙 👥 🤝 🙌 👊 😎 🤩 😤 🤖 👽 👻 🐻 🦁 🐺 🦍 🐉 🦖 ⚙️ 🎛️ 🔧 🧰 🎮 🎲 ⚽ 🏀 🥊 🥋 🚴 🏃 🎸 🍀 ❤️ 🖤 💚 💙'.split(' ');
const JE=/^(\p{Extended_Pictographic}|\p{Regional_Indicator})/u;
// Jen jedno skutečné emoji, cokoli jiného se nepoužije
const emo=x=>{if(typeof x!=='string'||!JE.test(x=x.trim()))return'';const s=typeof Intl==='object'&&Intl.Segmenter?[...new Intl.Segmenter('cs',{granularity:'grapheme'}).segment(x)][0].segment:[...x].slice(0,2).join('');return s.length<=16&&!/[<>&"']/.test(s)?s:''};
const hod=(l,k)=>(l.find(x=>x[0]===(D[k]||''))||l.find(x=>!x[0]))[2];
function nastav(){const s=document.documentElement.style;s.setProperty('--zm',hod(PISMO,'pismo'));s.setProperty('--rd',hod(TVAR,'tvar'))}
nastav();
const zal=k=>D.ikony==='e'?emo(D['t_'+k])||ZAL[k]:'';
// Emoji před nadpisem, vypnuté nevrátí nic
const EM=k=>D.em==='n'?'':`<span class="em" aria-hidden="true">${emo(D['h_'+k])||NADP[k][0]}</span> `;
const poradi=l=>{const o=String(D.lista||'').split(','),i=x=>{const n=o.indexOf(x[0]);return n<0?99:n};return l.map((x,j)=>[x,j]).sort((a,b)=>i(a[0])-i(b[0])||a[1]-b[1]).map(x=>x[0])};

const make=h=>{
const{$,esc,store,toast,raw,putAll,NAV}=h;
function apply(){D=Object.fromEntries(Object.entries(raw('rozhrani')).filter(([,v])=>typeof v==='string'&&v));store.set('rozhrani',D);nastav()}
function zmen(o,text){const stare=Object.fromEntries(Object.keys(o).map(k=>[k,D[k]||null])),dej=x=>{putAll(Object.entries(x).map(([k,v])=>['telo-rozhrani',k,v||null]));apply();h.redraw()};dej(o);if(text)toast(text,()=>dej(stare))}
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,n])=>`<button data-rzk="${k}" data-v="${v}" aria-pressed="${(D[k]||'')===v}">${n}</button>`).join('')}</div>`;
const emoRad=(typ,l)=>`<div class="bvl">${l.map(([k,e,n])=>`<button data-rze="${typ}_${k}"><i class="rze">${e}</i><span>${esc(n)}</span></button>`).join('')}</div>`;
function html(){
  const nav=poradi(NAV),st=[['','Tréninky a cviky'],...nav.filter(x=>x[0]!=='list'&&x[0]!=='set'&&h.vidi(x)).map(x=>[x[1],x[2]])];
  return`<p class="dim tsub">Nastav si aplikaci podle sebe. Všechno se změní hned.</p>${h.barvy.html()}
  <section class="fbox"><h2>Velikost písma</h2>${seg('pismo',PISMO)}<h2 style="margin-top:20px">Tvar karet a tlačítek</h2>${seg('tvar',TVAR)}</section>
  <section class="fbox"><h2>Ikony záložek</h2>${seg('ikony',[['','Kreslené'],['e','Emoji']])}${D.ikony==='e'?`<p class="dim note">Klepni na záložku a vyber jí jiné emoji.</p>${emoRad('t',nav.map(x=>[x[0],zal(x[0]),x[2]]))}`:''}</section>
  <section class="fbox"><h2>Emoji u nadpisů</h2>${seg('em',[['','Zapnuté'],['n','Vypnuté']])}${D.em==='n'?'':`<p class="dim note">Klepni na nadpis a vyber mu jiné emoji.</p>${emoRad('h',Object.entries(NADP).map(([k,[e,n]])=>[k,emo(D['h_'+k])||e,n]))}`}</section>
  <section class="fbox"><h2>Pořadí záložek dole</h2><ul class="rows rzp">${nav.map((x,i)=>`<li class="row"><b class="x">${esc(x[2])}${h.vidi(x)?'':' <small class="dim">vypnutá</small>'}</b><button data-rzm="${x[0]}" data-o="-1" ${i?'':'disabled'} aria-label="${esc(x[2])} doleva">↑</button><button data-rzm="${x[0]}" data-o="1" ${i<nav.length-1?'':'disabled'} aria-label="${esc(x[2])} doprava">↓</button></li>`).join('')}</ul><p class="dim note">Nahoře je záložka, která bude dole úplně vlevo.</p></section>
  <section class="fbox"><h2>Co se otevře první</h2><div class="chips rzs" role="group" aria-label="První obrazovka">${st.map(([v,n])=>`<button data-rzk="start" data-v="${v}" aria-pressed="${(D.start||'')===v}">${esc(n)}</button>`).join('')}</div></section>
  <button class="tsave" data-rzr>Vrátit celé rozhraní na původní</button>`}
function okno(k){
  const typ=k[0],id=k.slice(2),vy=typ==='t'?ZAL[id]:NADP[id]?.[0],jm=typ==='t'?NAV.find(x=>x[0]===id)?.[2]:NADP[id]?.[1];if(!vy||!jm)return;const g=$('#ydlg'),akt=emo(D[k])||vy;
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">${esc(jm)}</h2><div class="rzg" role="group" aria-label="Emoji">${[...new Set([vy,...EMOJI])].map(e=>`<button data-e="${e}" aria-pressed="${e===akt}" aria-label="${e}${e===vy?', původní':''}">${e}</button>`).join('')}</div><label class="f">Nebo napiš vlastní<input id="rz-e" maxlength="20" autocomplete="off" placeholder="Jedno emoji z klávesnice"></label><p id="rz-r" role="alert" style="color:var(--down)"></p><div class="row" style="margin-top:14px"><button class="x" data-dc>Zavřít</button><button class="x go" data-ok>Použít vlastní</button></div>`;
  const dej=e=>{g.close();zmen({[k]:e===vy?null:e})};
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('dc'in b.dataset)return g.close();if(b.dataset.e)return dej(b.dataset.e);if('ok'in b.dataset){const v=emo($('#rz-e').value);if(!v)return void($('#rz-r').textContent='Vlož jedno emoji, třeba 🔥.');dej(v)}};
  g.showModal();g.scrollTop=0}
function click(b){const s=b.dataset;
  if(s.rzk){zmen({[s.rzk]:s.v});document.querySelector(`[data-rzk="${s.rzk}"][data-v="${s.v}"]`)?.focus({preventScroll:true});return true}
  if(s.rze){okno(s.rze);return true}
  if(s.rzm){const l=poradi(NAV).map(x=>x[0]),i=l.indexOf(s.rzm),j=i+ +s.o;if(j<0||j>=l.length)return true;[l[i],l[j]]=[l[j],l[i]];const v=l.join();zmen({lista:v===NAV.map(x=>x[0]).join()?null:v});
    const q=o=>document.querySelector(`[data-rzm="${s.rzm}"][data-o="${o}"]:not(:disabled)`);(q(s.o)||q(-s.o))?.focus({preventScroll:true});return true}
  if('rzr'in s){const o=D,vr=h.barvy.vse();zmen(Object.fromEntries(Object.keys(o).map(k=>[k,null])));toast('Rozhraní je zase původní',()=>{vr();zmen(o)});return true}
  return h.barvy.click(b)}
return{apply,html,click};
};
return{make,EM,zal,poradi,start:()=>typeof D.start==='string'&&/^[a-z]+$/.test(D.start)?D.start:''};
})(),EM=ROZHRANI.EM;
