/* Osobní rekordy (PR): jen cvik, kila a datum, bez sérií. Jsou v telo/pr, log podle id: {n název, g partie, p kresba, w kg, d datum}.
   Kamarádi je vidí, jen když to člověk zapne (sdilene/ klíč o). Zápisy ve Cvicích nemění a cvik z katalogu se kvůli rekordu mezi moje cviky nepřidává. */
const REKORDY=h=>{
const{$,esc,f,pl,today,asDate,key,shift,num,plain}=h,D=/^\d{4}-\d\d-\d\d$/,pad=n=>String(n).padStart(2,'0');
const all=()=>Object.entries(h.raw('pr')).filter(([,v])=>v&&typeof v==='object'&&typeof v.n==='string'&&v.w>0&&D.test(v.d)).map(([id,v])=>({id,...v})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.w-b.w||(a.id<b.id?-1:1));
const own=({id,...v})=>v,put=(id,v)=>h.put('telo-pr',id,v);
const ex=x=>({name:x.n,group:x.g,pic:x.p}),kg=x=>f(x)+' kg',dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'. '+x.getFullYear()};
// Cviky podle nejlepšího rekordu; l je historie, z o kolik je rekord lepší než ten před ním
function groups(){const m=new Map();for(const x of all()){const k=plain(x.n);m.get(k)?.push(x)??m.set(k,[x])}
  return[...m].map(([k,l])=>{let b=l[0],z=null,o='';for(const x of l.slice(1))if(x.w>b.w){z=x.w-b.w;o=b.d;b=x}return{k,l,b,o,z:z===null?null:Math.round(z*100)/100,n:l.at(-1).n}}).sort((a,b)=>b.b.w-a.b.w||(a.b.d<b.b.d?-1:1))}
let mon=0,on='';
/* Stupně vítězů: tři cviky podle hvězdiček (telo/nastaveni pr3, v pořadí výběru). Bez výběru bench, dřep a mrtvý tah, zbytek doplní nejtěžší. Pořadí je vždy podle kil. */
const zvol=()=>{const l=h.raw('nastaveni').pr3;return Array.isArray(l)?l:null};
function trojka(g){
  const c=zvol()?.map(k=>g.find(x=>x.k===k)).filter(Boolean).slice(-3);
  let l=c?.length?c:['bench','drep','tah'].map(t=>g.find(x=>h.lift(ex(x.b))===t)).filter(Boolean);
  if(!c?.length)for(const x of g)if(l.length<3&&!l.includes(x))l.push(x);
  return l}
const KOR='<svg class="kor" viewBox="0 0 40 26" aria-hidden="true"><path d="M4 22L2 6l10 7 8-11 8 11 10-7-2 16z" fill="#ffd02b" stroke="#14161c" stroke-width="2" stroke-linejoin="round"/></svg>';
// x: {n, w, g, p, k}; bez k je to stupeň kamaráda a nejde na něj klepnout
const step=(x,i)=>{const T=x.k?'button':'div';return`<${T} class="stp p${i}" ${x.k?`data-rk="${esc(x.k)}" aria-label="${i}. místo: ${esc(x.n)}, ${kg(x.w)}"`:''}>${i===1?KOR:''}<span class="pf ${h.gc(x.g)}">${h.pic(ex(x))}</span><b class="pn2">${esc(x.n)}</b><span class="pb"><i>${i}</i><b class="num">${f(x.w)}</b><small>kg</small></span></${T}>`};
const stupne=l=>{l=[...l].sort((a,b)=>b.w-a.w);return`<div class="stup">${[1,0,2].map(i=>l[i]?step(l[i],i+1):`<div class="stp p${i+1} vol"><span class="pb"><i>${i+1}</i><small>volné</small></span></div>`).join('')}</div>`};
const kr=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'+(d.slice(0,4)===today().slice(0,4)?'':' '+d.slice(0,4))};
const HV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.300-4.100 5.900-.8z"/></svg>';
const tile=(x,top)=>`<li class="rk ${h.gc(x.b.g)}"><button class="rkb" data-rk="${esc(x.k)}">${h.pic(ex(x.b))}<span class="x"><span class="rn">${esc(x.n)}</span><b class="num">${kg(x.b.w)}</b>${x.z?`<i class="num">+${f(x.z)} kg od ${kr(x.o)}</i>`:'<i class="prv">první PR</i>'}</span></button><span class="rr"><small>${kr(x.b.d)}</small><button class="hv" data-rh="${esc(x.k)}" aria-pressed="${top.includes(x)}" aria-label="${esc(x.n)} na stupních vítězů">${HV}</button></span></li>`;
function hvezda(k){
  const g=groups(),top=trojka(g),x=g.find(y=>y.k===k),old=zvol(),set=l=>{h.put('telo-nastaveni','pr3',l);h.redraw()};if(!x)return;
  const back=()=>set(old);
  if(top.includes(x)){if(top.length<2)return h.toast('Aspoň jeden cvik na stupních zůstane');set(top.filter(y=>y!==x).map(y=>y.k));return h.toast(x.n+' už na stupních není',back)}
  const out=top.length>2?top[0]:null;set([...top.filter(y=>y!==out),x].map(y=>y.k));h.toast(out?`${x.n} je na stupních místo cviku ${out.n}`:x.n+' je na stupních',back)}
/* ---------- kamarádi ---------- */
// Co odejde, když to člověk povolí: [název, partie, kresba, [[kg, datum]…], na stupních]
const ven=()=>{const g=groups(),t=trojka(g);return g.slice(0,150).map(x=>[x.n.slice(0,60),x.b.g,x.b.p||'',x.l.slice(-12).concat(x.l.slice(-12).includes(x.b)?[]:[x.b]).map(y=>[y.w,y.d]),t.includes(x)?1:0])};
// Data od kamaráda se nejdřív zkontrolují
function cti(l){
  return(Array.isArray(l)?l:[]).slice(0,150).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0].trim()&&Array.isArray(x[3])).map(x=>{
    const e=x[3].slice(0,20).filter(y=>Array.isArray(y)&&Number.isFinite(y[0])&&y[0]>0&&y[0]<=1000&&D.test(y[1])).map(y=>({w:y[0],d:y[1]})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.w-b.w);
    if(!e.length)return null;const b=e.reduce((m,y)=>y.w>m.w?y:m);return{n:x[0].trim().slice(0,60),g:h.GROUPS.includes(x[1])?x[1]:'',p:/^[\w-]{1,30}$/.test(x[2])?x[2]:'',e,w:b.w,d:b.d,s:x[4]===1}}).filter(Boolean).sort((a,b)=>b.w-a.w)}
function kamarad(l){
  if(!Array.isArray(l))return'';const g=cti(l),t=h.hd('tp','Rekordy');if(!g.length)return t+'<p class="dim">Zatím žádný PR.</p>';const s=g.filter(x=>x.s).slice(0,3);
  return`${t}<section class="sin">${stupne(s.length?s:g.slice(0,3))}</section><details><summary>Všechny PR (${g.length})</summary><ul class="rek">${g.map(x=>`<li><span>${esc(x.n)}<small>${x.e.slice(-4).reverse().map(y=>`${kr(y.d)} ${kg(y.w)}`).join(' · ')}</small></span><b class="num">${kg(x.w)}</b></li>`).join('')}</ul></details>`}
/* Nové PR kamaráda proti tomu, co telefon viděl naposled (localStorage kam-pr). Poprvé se nic nehlásí, starší než týden taky ne. */
function novinky(l){
  const s={...h.store.get('kam-pr',{})},ev=[],od=key(shift(asDate(today()),-7));
  for(const{u,n,o}of l){if(!Array.isArray(o)){delete s[u];continue}const now=Object.fromEntries(cti(o).map(x=>[h.plain(x.n),x])),was=s[u];
    if(was){const w=Object.entries(now).filter(([k,x])=>x.d>=od&&!(was[k]>=x.w)).map(([,x])=>x);
      if(w.length)ev.push({i:'pohar',n:`${n} má nový PR: ${w[0].n} ${kg(w[0].w)}`,s:w.length>1?'A ještě '+w.slice(1,4).map(x=>`${x.n} ${kg(x.w)}`).join(', '):was[h.plain(w[0].n)]?`O ${kg(Math.round((w[0].w-was[h.plain(w[0].n)])*100)/100)} víc než předtím`:'První u tohohle cviku',g:'kamaradi'})}
    s[u]=Object.fromEntries(Object.entries(now).map(([k,x])=>[k,x.w]))}
  h.store.set('kam-pr',s);return ev}
const sdilet=()=>{const p=h.priv();return p===undefined?'':p?`<label class="sw rsd"><span class="x"><b>Ukázat kamarádům</b><small>${p.denied?'Služba to teď nepovoluje':p.o?'Vidí stupně vítězů a všechny PR':'Teď je nevidí nikdo'}</small></span><input type="checkbox" role="switch" data-np="o" ${p.o?'checked':''}></label>`:'<button class="tsave rsd" data-go="kamaradi">Ukázat kamarádům</button>'};
function cal(){
  const n=asDate(today()),a=new Date(n.getFullYear(),n.getMonth()-mon,1),len=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),m=a.getFullYear()+'-'+pad(a.getMonth()+1),l=all(),by=new Map();for(const x of l)if(x.d.startsWith(m))by.set(x.d,[...(by.get(x.d)||[]),x]);
  if(!on.startsWith(m)||!by.has(on))on=[...by.keys()].sort().at(-1)||'';const t=a.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}),c=[...by.values()].flat().length;
  return`<section class="fbox tcal rcal"><div class="row pn"><button data-rmon="1" ${l[0]&&l[0].d.slice(0,7)<m?'':'disabled'} aria-label="Předchozí měsíc">‹</button><b class="x">${t[0].toUpperCase()+t.slice(1)}<small>${c?pl(c,'rekord','rekordy','rekordů'):'zatím žádný rekord'}</small></b><button data-rmon="-1" ${mon?'':'disabled'} aria-label="Další měsíc">›</button></div>
  <div class="cal">${['Po','Út','St','Čt','Pá','So','Ne'].map(x=>`<span>${x}</span>`).join('')}${'<i></i>'.repeat((a.getDay()+6)%7)}${Array.from({length:len},(_,i)=>{const d=m+'-'+pad(i+1),x=by.get(d);return`<button class="num ${x?'on prd':''} ${d===today()?'now':''}" ${x?`data-rday="${d}" aria-pressed="${d===on}" aria-label="${dm(d)}, ${pl(x.length,'rekord','rekordy','rekordů')}"`:d>today()?'disabled':`data-rnew="${d}" aria-label="${dm(d)}, přidat PR"`}>${i+1}<small>${x?x.length>1?x.length+'×':'★':''}</small></button>`}).join('')}</div>
  ${on?`<h3>${dm(on)}</h3><ul class="ibl">${by.get(on).map(x=>`<li><span class="x">${esc(x.n)}</span><b class="num">${kg(x.w)}</b></li>`).join('')}</ul>`:''}<p class="dim note">Klepni na den a přidáš PR s jeho datem.</p></section>`}
function screen(){
  const g=groups(),top=trojka(g);
  $('#app').innerHTML=`${h.head('rek')}<main class="in vaha rekz"><div class="row rh">${h.hd('tp','Rekordy','x')}<button class="zlb" data-rnew="">+ Přidat PR</button></div>
  ${g.length?`<section class="sin" aria-label="Stupně vítězů">${stupne(top.map(x=>({...x.b,n:x.n,k:x.k})))}</section>${sdilet()}${cal()}<h2>Všechny cviky</h2><p class="dim note">Klepni na cvik a uvidíš historii. Hvězdička ho dá na stupně vítězů.</p><ul class="rks">${g.map(x=>tile(x,top)).join('')}</ul>`:`<section class="fbox rpr">${h.art('pohar')}<h2>Stupně vítězů jsou volné</h2><p>Vyber cvik, napiš kila a den, kdy to padlo. Série tu nejsou, jen tvoje maximum.</p><button class="go tsave" data-rnew="">Přidat první PR</button></section>${sdilet()}`}</main>`}
/* ---------- přidání a oprava ---------- */
function dlg(o,old){ // o: {n,g,p,w,d}, old: upravovaný záznam
  const g=$('#ydlg');let x=o.n?{n:o.n,g:o.g,p:o.p}:null;
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">${old?'Upravit PR':'Nový PR'}</h2><button class="cvb" id="r-e" type="button"></button><label class="f">Kolik kilo<input id="r-w" class="rw num" inputmode="decimal" autocomplete="off" placeholder="0" value="${o.w?f(o.w):''}"></label><label class="f">Kdy to padlo<input id="r-d" type="date" max="${today()}" value="${o.d||today()}"></label><p id="r-err" role="alert" style="color:var(--down)"></p><div class="row" style="margin-top:14px"><button class="x" data-rc>Zavřít</button><button class="x go" data-rs>Uložit</button></div>${old?'<button class="bare rmday" data-rdel>Smazat tenhle PR</button>':''}`;
  const draw=()=>{const b=x&&groups().find(y=>y.k===plain(x.n))?.b;$('#r-e').innerHTML=x?`${h.mini(ex(x))}<b>${esc(x.n)}${b&&!old?`<br><small>zatím nejvíc ${kg(b.w)}</small>`:''}</b><small>Změnit</small>`:`${h.mini({name:'',group:'Hrudník',pic:'bench'})}<b>Vybrat cvik</b>`};draw();
  const pick=()=>h.pick(h.exs(),h.exs().find(e=>x&&plain(e.name)===plain(x.n))?.id,y=>{const e=y.id?h.ex(y.id):h.kat(y.k);if(!e)return;x={n:e.name.slice(0,60),g:e.group,p:e.pic||''};draw();$('#r-w').focus()});
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
    if(b.id==='r-e')return pick();if('rc'in s)return g.close();
    if('rdel'in s){g.close();put(old.id,null);h.redraw();return h.toast('PR smazaný',()=>{put(old.id,own(old));h.redraw()})}
    if(!('rs'in s))return;
    const w=num($('#r-w').value),d=$('#r-d').value,err=t=>{$('#r-err').textContent=t};
    if(!x)return err('Vyber cvik.');if(!(w>0&&w<=1000))return err('Napiš kila jako číslo, třeba 102,5.');if(!D.test(d)||d>today())return err('Datum nemůže být v budoucnu.');
    // Oslava jen za nový nejlepší výkon, ne za opravu nebo dopsání staršího slabšího
    const prev=groups().find(y=>y.k===plain(x.n))?.b,id=old?.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v={...x,w:Math.round(w*100)/100,d};
    g.close();on=d;const n=asDate(today()),q=asDate(d);mon=(n.getFullYear()-q.getFullYear())*12+n.getMonth()-q.getMonth();put(id,v);h.redraw();
    if(!old&&(!prev||w>prev.w))return h.slava({t:prev?'Nový rekord!':'První PR je tam',n:x.n,w:kg(v.w),d:prev?`O ${kg(Math.round((v.w-prev.w)*100)/100)} víc než minule.`:'Od teď je co překonávat.',s:h.pic(ex(x)),c:h.gc(x.g)},d);
    h.toast('Uloženo',old?()=>{put(id,own(old));h.redraw()}:()=>{put(id,null);h.redraw()})};
  g.showModal();if(!o.n&&!old)$('#r-e').focus()}
function detail(k){
  const x=groups().find(y=>y.k===k);if(!x)return;const g=$('#udlg');let b=0;const l=x.l.map(y=>{const z=b?Math.round((y.w-b)*100)/100:null;b=Math.max(b,y.w);return{...y,z}}).reverse();
  g.innerHTML=`<div class="shr"><div class="cvh">${h.mini(ex(x.b))}<div class="x"><h2>${esc(x.n)}</h2><p class="rdv"><b class="num">${kg(x.b.w)}</b> ${dm(x.b.d)}</p></div></div><h3>Historie</h3><ul class="ibl">${l.map(y=>`<li><span class="x">${kr(y.d)}</span><b class="num">${kg(y.w)}</b><small class="num ${y.z>0?'up':''}">${y.z===null?'první':y.z>0?'+'+f(y.z):''}</small><button class="bare" data-red="${y.id}" aria-label="Upravit PR z ${dm(y.d)}">Upravit</button></li>`).join('')}</ul><div class="row" style="margin-top:14px"><button class="x" data-ux>Zavřít</button><button class="x go" data-radd>Přidat PR</button></div></div>`;
  g.onclick=e=>{const s=e.target.closest('button')?.dataset;if(!s)return;if('ux'in s)return g.close();if('radd'in s){g.close();return dlg({n:x.n,g:x.b.g,p:x.b.p})}if(s.red){const o=x.l.find(y=>y.id===s.red);g.close();if(o)dlg(o,o)}};
  g.showModal()}
function click(b){const s=b.dataset;
  if('rnew'in s){dlg({d:s.rnew});return true}
  if('rk'in s){detail(s.rk);return true}
  if('rh'in s){hvezda(s.rh);return true}
  if(s.rday||s.rmon){if(s.rday)on=s.rday;else{mon=Math.max(0,mon+ +s.rmon);on=''}const y=scrollY;screen();scrollTo(0,y);return true}
  return false}
return{screen,redraw:h.redraw,click,ven,kamarad,novinky};
};
