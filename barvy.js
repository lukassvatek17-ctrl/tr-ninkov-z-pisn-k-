/* Vlastní barvy: druhy tréninku (k0–k9), volno, partie (g0–g7), pozadí, záhlaví, zvýraznění, karta Dnes je na řadě, tlačítka a záložky dole (lt cviky, tr tréninky, pr rekordy, st tělo, us úspěchy, ns nastavení).
   Ukládá se do telo/barvy (klíč: #rrggbb), kopie v localStorage je kvůli tomu, aby aplikace po otevření neblikla v původních barvách.
   Světlý režim má vlastní pozadí a záhlaví (sbg, shead), ostatní barvy jsou společné a na světlém se podle potřeby ztmaví.
   Každý odstín se před použitím upraví (jen světlost), aby na něm nebo vedle něj zůstal text čitelný. */
const BARVY=(()=>{
const HEX=/^#[0-9a-f]{6}$/i;
const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum=x=>{const[r,g,b]=rgb(x).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const kon=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,p)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*p))};
// Posouvá barvu k bílé nebo k černé, dokud neplatí podmínka
function az(x,k,ok){for(let p=0;p<=1;p+=.02){const y=mix(x,k,p);if(ok(y))return y}return k}
const W='#ffffff',K='#000000',soft=b=>mix(b,W,.058);
// Světlý, nebo tmavý režim: telo/rozhrani rezim ('' tmavý, s světlý, a podle telefonu), nastavuje ho rozhrani.js
let L=false;const MM=matchMedia('(prefers-color-scheme:light)'),SOFT='#f0f2f4',softS=b=>mix(b,K,.045);
const text=x=>L?az(x,K,y=>kon(y,SOFT)>=4.6):svetla(x);
const svetla=x=>az(x,W,y=>kon(y,'#14161a')>=6&&kon(y,'#2b2d32')>=4.5);
const PRAV={
  k:svetla,o:text,sbg:x=>az(x,W,y=>kon(softS(y),'#565d6d')>=5),shead:x=>az(x,W,y=>kon(y,'#4f5666')>=5.5),dnes:x=>az(x,W,y=>kon(mix(y,K,.08),'#14161c')>=7),gold:x=>az(x,W,y=>kon(y,'#1d1800')>=7),
  g:x=>az(x,K,y=>kon(y,W)>=4.6),btn:x=>az(x,K,y=>kon(y,W)>=4.6),
  bg:x=>az(x,K,y=>kon(soft(y),'#a4abbb')>=5.8),head:x=>az(x,K,y=>kon(y,'#a4abbb')>=6)};
const ZALO=['lt','tr','pr','st','us','ns'];
const druh=k=>/^k\d$|^volno$/.test(k)?'k':/^g\d$/.test(k)?'g':ZALO.includes(k)?'o':k;
const uprav=(k,x)=>HEX.test(x)?PRAV[druh(k)](x.toLowerCase()):null;
const VYCH={k0:'#e8758f',k1:'#5bb385',k2:'#e18f47',k3:'#6aaee8',k4:'#afd872',k5:'#f4bab4',k6:'#ceb785',k7:'#86d4d8',k8:'#ab8066',k9:'#f2dc7a',volno:'#8b98b3',
  g0:'#2a62a0',g1:'#4d7a26',g2:'#b53d3d',g3:'#a06212',g4:'#0a8078',g5:'#7d4e3a',g6:'#4a566b',g7:'#7a6a12',bg:'#1e1f22',head:'#000000',gold:'#ffd02b',btn:'#2f7d1f',dnes:'#f7c72e',lt:'#7fd462',tr:'#7fd462',pr:'#ff9069',st:'#4fd0e6',us:'#ffd02b',ns:'#cdd5e3',sbg:'#ffffff',shead:'#ffffff'};
// Původní barvy, které jsou ve světlém režimu jiné
const VYCHS={lt:'#2a7a12',tr:'#2a7a12',pr:'#b0431b',st:'#0a6c80',us:'#8a6500',ns:'#4b5669'},vy=k=>L&&VYCHS[k]||VYCH[k];
// Proměnné stránky pro jednu barvu, u některých i odvozené odstíny
const VARS={bg:x=>({'--bg':x,'--soft':soft(x),'--line':mix(x,W,.14)}),head:x=>({'--head':x}),sbg:x=>({'--bg':x,'--soft':softS(x),'--line':mix(x,K,.13)}),shead:x=>({'--head':x}),gold:x=>({'--gold':x,...(L?{'--goldt':text(x)}:{})}),
  btn:x=>({'--btn':x,'--zel':L?text(x):az(x,W,y=>kon(y,'#2b2d32')>=5.5),'--mute':mix(x,L?W:'#1e1f22',L?.65:.5)}),dnes:x=>({'--dn1':mix(x,W,.2),'--dn2':mix(x,K,.08)}),lt:x=>({'--olt':x}),tr:x=>({'--otr':x}),pr:x=>({'--opr':x}),us:x=>({'--ous':x}),ns:x=>({'--ons':x,'--onsp':x}),st:x=>({'--ost':x,'--ostb':PRAV.btn(x)}),volno:x=>({'--volno':x,'--volnot':text(x)})};
const vars=o=>{const r={};for(const k in VYCH){if((L?['bg','head']:['sbg','shead']).includes(k))continue;const x=o&&uprav(k,o[k]);if(x)Object.assign(r,VARS[k]?VARS[k](x):{['--'+k]:x})}return r};
let dane=[];
let posl={};
function nastav(o){posl=o;const s=document.documentElement.style,v=vars(o);for(const k of dane)if(!(k in v))s.removeProperty(k);for(const k in v)s.setProperty(k,v[k]);dane=Object.keys(v);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',L?uprav('shead',o?.shead)||VYCH.shead:uprav('head',o?.head)||VYCH.head)}
let rez='';
function rezim(r){rez=r;L=r==='s'||r==='a'&&MM.matches;const c=L?'light':'dark';document.documentElement.style.colorScheme=c;document.querySelector('meta[name=color-scheme]')?.setAttribute('content',c);nastav(posl)}
let poZmene=()=>{};MM.addEventListener?.('change',()=>{if(rez==='a'){rezim(rez);poZmene()}});
try{rezim(JSON.parse(localStorage.getItem('zapisnik-rozhrani'))?.rezim)}catch{}
try{nastav(JSON.parse(localStorage.getItem('zapisnik-barvy')))}catch{}

// Nabídka hotových odstínů: světlé pod tmavý text, sytější pod bílý, tmavé na pozadí
const SVET=['#e8758f','#ff9d8a','#f4bab4','#e18f47','#ffb95e','#ceb785','#f2dc7a','#afd872','#5bb385','#7fe0b0','#86d4d8','#4fd0e6','#6aaee8','#a9cdf5','#ab8066','#cfd6e2'],
  SYT=['#b53d3d','#c2414f','#b23a68','#8f3f74','#a34a1c','#a06212','#7a6a12','#4d7a26','#2f7d1f','#1f7a4d','#0a8078','#0c7488','#2a62a0','#23538f','#6b4a35','#4a566b'],
  TMA=['#1e1f22','#000000','#14171c','#20242a','#14212b','#0f2436','#10262a','#19221c','#12261a','#24211b','#2a2014','#241a17','#2e1512','#251b20','#2e1020','#26282d'];
const TEM=['#1f5c0d','#2a7a12','#0a6c50','#0a6c80','#1f5f9e','#0a3f7a','#4b5669','#2b2f3a','#8a6500','#9a4206','#b0431b','#b3261e','#b23a68','#8f3f74','#6b4a35','#55600f'],
  BIL=['#ffffff','#f4f6fb','#f3f4f6','#eef4fb','#e6f1f8','#e8f5f5','#edf7ef','#eaf6e2','#f8f5ec','#fdf6e0','#fdf1ea','#fdeeee','#fdf0f4','#fbeaf4','#ececef','#f6f1ea'];
const PAL={sbg:BIL,shead:BIL,k:SVET,o:SVET,dnes:SVET,gold:['#ffd02b','#ffe27a','#ffad42','#ff9069','#ffa9c4','#f4bab4','#b9dd6a','#7fe0b0','#6fd3f2','#a9cdf5','#ecd08a','#dce4f0'],g:SYT,btn:SYT,bg:TMA,head:TMA};
const VZHLED=[['Původní',{}],['Černá',{sbg:'#ffffff',shead:'#f3f4f6',bg:'#000000',head:'#000000'}],['Moře',{sbg:'#eef6fb',shead:'#dcecf6',bg:'#14212b',head:'#0b1a26',btn:'#1f6f9c',gold:'#6fd3f2'}],['Les',{sbg:'#f0f7f1',shead:'#dff0e2',bg:'#19221c',head:'#0e1a12',btn:'#2f7d4f',gold:'#b9dd6a'}],
  ['Oheň',{sbg:'#fdf4ef',shead:'#fbe4d8',bg:'#241a17',head:'#2a0d08',btn:'#b5402a',gold:'#ffad42'}],['Malina',{sbg:'#fdf2f6',shead:'#f9e0ea',bg:'#251b20',head:'#2e1020',btn:'#b23a68',gold:'#ffa9c4'}],['Ocel',{sbg:'#f3f5f8',shead:'#e3e7ee',bg:'#20242a',head:'#14171c',btn:'#56657a',gold:'#dce4f0'}],['Písek',{sbg:'#faf6ee',shead:'#f0e7d4',bg:'#24211b',head:'#171410',btn:'#8a6426',gold:'#ecd08a'}]];
const ote=new Set([0]);
document.addEventListener('toggle',e=>{const k=e.target.dataset?.bvd;if(k!==undefined)ote[e.target.open?'add':'delete'](+k)},true);
const VSE=['bg','head','sbg','shead','gold','btn'],vzh=()=>L?['sbg','shead','gold','btn']:['bg','head','gold','btn'],zakl=()=>[...vzh(),'dnes'];

// Jedna karta ve vlastní barvě (upravy.js): lehce zabarvený podklad, rámeček, ikony, čáry v grafu a pět odstínů kalendáře vah
function karta(x){if(!HEX.test(x))return null;const s=getComputedStyle(document.documentElement).getPropertyValue('--soft').trim(),zakl=HEX.test(s)?s:L?SOFT:'#2b2d32',t=text(x),h4=az(x,K,y=>kon(y,W)>=4.6),v={'--kb':x,'--soft':mix(zakl,x,.1),'--a':t,'--k':t,'--c1':t,'--h1':mix(x,W,.8),'--h2':mix(x,W,.55),'--h3':az(mix(x,W,.2),W,y=>kon(y,'#12151d')>=6),'--h4':h4,'--h5':mix(h4,K,.45)};
  return{v,k:x+zakl+(L?'s':'t')}}
return Object.assign(h=>{
const{$,esc,store,toast,raw,putAll,GROUPS,COVER}=h;poZmene=()=>h.redraw();
const ulozene=()=>Object.fromEntries(Object.entries(raw('barvy')).filter(([k,x])=>k in VYCH&&HEX.test(x)));
// Zelené záložky se bez vlastní barvy řídí barvou tlačítek
const ted=k=>{const s=ulozene();return uprav(k,s[k])||((k==='lt'||k==='tr')&&s.btn?VARS.btn(uprav('btn',s.btn))['--zel']:vy(k))};
const apply=()=>{const o=ulozene();store.set('barvy',o);nastav(o)};
// Uloží změny {klíč: barva nebo null} najednou a umí je vrátit
function zmen(o,text){const s=ulozene(),stare=Object.fromEntries(Object.keys(o).map(k=>[k,s[k]||null]));putAll(Object.entries(o).map(([k,x])=>['telo-barvy',k,x]));apply();
  if(text)toast(text,()=>{putAll(Object.entries(stare).map(([k,x])=>['telo-barvy',k,x]));apply();h.redraw()})}
const KN=['Push','Pull','Legs','Upper','Lower','Hrudník','Záda','Ramena','Ruce','Doma'],KK=['k0','k1','k2','k3','k4','k5','k7','k6','k8','k9'];
const JMENA={volno:'Rest',...Object.fromEntries(KK.map((k,i)=>[k,KN[i]])),...Object.fromEntries(GROUPS.map((g,i)=>['g'+i,g])),bg:'Pozadí',head:'Záhlaví',sbg:'Pozadí',shead:'Záhlaví',gold:'Pruh, rámečky a zvýraznění',btn:'Tlačítka',dnes:'Karta Dnes je na řadě',lt:'Cvičení',tr:'Kalendář',pr:'Rekordy',st:'Tělo',us:'Úspěchy a kamarádi',ns:'Nastavení'};
const SEK=()=>[['Vzhled aplikace',zakl()],['Druhy tréninku a Rest',[...KK,'volno']],['Partie',GROUPS.map((g,i)=>'g'+i)],['Záložky',ZALO]];
const mob=o=>`<span class="bvm" aria-hidden="true" style="${Object.entries(vars(o)).map(([k,x])=>k+':'+x).join(';')}"><i class="bh"></i><i class="bs"></i><i class="bb"></i></span>`;
const puvodni=()=>Object.fromEntries(vzh().map(k=>[k,VYCH[k]]));
function html(){
  const s=ulozene(),akt=VZHLED.findIndex(([,v])=>vzh().every(k=>(s[k]||'')===(v[k]||'')));
  return`<section class="fbox bv"><h2>${EM('barvy')}Barvy</h2><p class="dim note">Vyber hotový vzhled, nebo klepni na jednotlivou barvu. Měníš je jen u sebe, kamarádi mají svoje.</p>
    <div class="bvz" role="group" aria-label="Hotové vzhledy">${VZHLED.map(([n,v],i)=>`<button data-bvv="${i}" aria-pressed="${i===akt}">${mob({...puvodni(),...v})}${L&&n==='Černá'?'Šedá':n}</button>`).join('')}</div>
    ${SEK().map(([t,l],i)=>`<details class="gvi bvd" data-bvd="${i}" ${ote.has(i)?'open':''}><summary>${t}</summary><div class="bvl">${l.map(k=>`<button data-bvo="${k}"><i style="background:${ted(k)}"></i><span>${esc(JMENA[k])}</span></button>`).join('')}${i===1?h.druhy().zive().map(x=>`<button data-drd="${x.id}"><i style="background:${svetla(x.b)}"></i><span>${esc(x.n)}</span></button>`).join('')+'<button data-drn><i>+</i><span>Přidat vlastní</span></button>':''}</div></details>`).join('')}
    ${Object.keys(s).length?'<button class="bare rmday" data-bvr>Vrátit všechny původní barvy</button>':''}</section>`}
const ukazka=k=>druh(k)==='k'?`<span class="bvu"><span class="bvk" style="background:var(--${k})">${esc(JMENA[k])}</span></span>`:druh(k)==='g'?`<span class="bvu"><span class="pc ${k}">${h.svg(COVER[JMENA[k]],.8)}<span>${esc(JMENA[k])}</span></span></span>`:
  k==='dnes'?`<span class="bvu"><span class="dnes bvk">Dnes je na řadě</span></span>`:druh(k)==='o'?`<span class="bvu"><span class="bvk" style="background:var(--o${k})${L?';color:#fff':''}">${esc(JMENA[k])}</span></span>`:`<span class="bvu">${mob({...puvodni(),...ulozene()})}</span>`;
function okno(k){
  if(!(k in VYCH))return;const g=$('#ydlg');
  const kresli=()=>{const x=ted(k),p=[...new Set([vy(k),...(L&&druh(k)==='o'?TEM:PAL[druh(k)]).map(y=>uprav(k,y))])],stejne=druh(k)==='k'||druh(k)==='g'?Object.keys(JMENA).filter(y=>y!==k&&druh(y)===druh(k)&&ted(y)===x):[];
    g.innerHTML=`<h2 id="y-t" style="margin-top:0">${esc(JMENA[k])}</h2>${ukazka(k)}<div class="bvp" role="group" aria-label="Odstíny">${p.map(y=>`<button data-bvc="${y}" style="background:${y}" aria-pressed="${y===x}" aria-label="Odstín ${y}${y===vy(k)?', původní':''}"></button>`).join('')}</div>
      ${stejne.length?`<p class="dim note">Stejnou barvu má i ${stejne.map(y=>esc(JMENA[y])).join(', ')}.</p>`:''}<label class="f bvi">Vlastní odstín<input type="color" id="bv-c" value="${x}"></label><p class="dim note">Moc světlý nebo tmavý odstín se trochu upraví, aby se text dobře četl.</p>
      <div class="row" style="margin-top:14px">${ulozene()[k]?'<button class="x" data-bvn>Původní barva</button>':''}<button class="x go" data-dc>Hotovo</button></div>`;
    // Během tahání po paletě se barva jen ukazuje, uloží se po výběru
    $('#bv-c').oninput=e=>nastav({...ulozene(),[k]:e.target.value});$('#bv-c').onchange=e=>{zmen({[k]:e.target.value});kresli()}};
  kresli();
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;if('dc'in s)return g.close();if('bvn'in s)zmen({[k]:null});else if(s.bvc)zmen({[k]:s.bvc===vy(k)&&k!=='lt'&&k!=='tr'?null:s.bvc});else return;
    kresli();(s.bvc?[...g.querySelectorAll('[data-bvc]')].find(y=>y.dataset.bvc===s.bvc):$('#ydlg [data-dc]'))?.focus({preventScroll:true})};
  g.addEventListener('close',()=>{apply();h.redraw()},{once:true});g.showModal();g.scrollTop=0}
function click(b){const s=b.dataset;
  if(s.bvo){okno(s.bvo);return true}
  if(s.bvv){const[n,v]=VZHLED[+s.bvv];zmen(Object.fromEntries([...VSE,'dnes'].map(k=>[k,v[k==='dnes'?'gold':k]||null])),`Vzhled: ${L&&n==='Černá'?'Šedá':n}`);h.redraw();return true}
  if('bvr'in s){zmen(Object.fromEntries(Object.keys(ulozene()).map(k=>[k,null])),'Barvy jsou zase původní');h.redraw();return true}
  return false}
// Smaže všechny vlastní barvy a vrátí funkci, která je obnoví
function vse(){const o=ulozene();zmen(Object.fromEntries(Object.keys(o).map(k=>[k,null])));return()=>zmen(o)}
return{citelna:svetla,zabrane:()=>KK.map(ted),karta,odstiny:()=>PAL.k,typy:()=>[...KK,'volno'].map(k=>[k,JMENA[k]]),apply,html,click,okno,vse,vlastni:k=>!!ulozene()[k],puvodni:k=>{zmen({[k]:null},`${JMENA[k]}: původní barva`);h.redraw()}};
},{rezim});
})();
