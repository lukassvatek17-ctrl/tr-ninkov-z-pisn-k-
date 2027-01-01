/* Nabídka po podržení cviku. Podržet a pustit ji otevře, podržet a táhnout cvik přesune (tazeni.js).
   Kde se cvik podržel: {id můj cvik, x jeho místo v tréninku a i pořadí (jen v otevřeném tréninku plan), k cvik z knihovny, ids víc mých cviků k jedné kartě}. */
const NABIDKA=h=>{
const{$,esc,toast,byId,plans,planBy,clean,putPlan}=h;
const I={ba:'<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2.200-.600-1.600.300-2.800 2-2.800h2a3 3 0 0 0 3-3c0-5-3.800-9-8.500-9zM8 10.500h.01M12 7.500h.01M16 10.500h.01"/>',na:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11.500v4.500M12 8h.01"/>',ca:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',up:'<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>',ob:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900-4.300-4.100 5.900-.8z"/>',pr:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500a4 4 0 0 0 4 4.500M17 5.500h3.500a4 4 0 0 1-4 4.500M12 14v4M8 20.500h8"/>',tr:'<path d="M4 6h10M4 12h10M4 18h6M18 11v8M14 15h8"/>',sw:'<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',mi:'<circle cx="12" cy="12" r="8.500"/><path d="M8 12h8"/>',sk:'<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 4l16 16"/>',vr:'<path d="M4 9h10a5.500 5.500 0 0 1 0 11H8M8 5 4 9l4 4"/>',pl:'<path d="M12 5v14M5 12h14"/>',sm:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'};
// Trénink: šablona, naplánovaný den, rest day, nebo odjetý trénink. Cviky uvnitř karty mají svoji nabídku.
function najdiT(t){
  const a=t.closest('.plans [data-go^="sablona-"]');if(a){const p=planBy(a.dataset.go.slice(8));return p?{el:a,tr:'s',p:p.id}:null}
  const k=t.closest('.dnk'),n=k?.querySelector('[data-pld]');if(n)return{el:k,tr:'n',d:n.dataset.pld};
  const r=t.closest('.restrow'),v=r?.querySelector('[data-rest]');if(v)return{el:r,tr:'r',d:v.dataset.rest};
  const o=k?.querySelector('[data-den]');return o?{el:k,tr:'h',d:o.dataset.den,p:o.dataset.dil||''}:null}
function najdi(t){
  const v=t.closest?.('#app'),c=najdiC(t)||(v?najdiT(t)||h.casti(t):h.partie(t));if(c?.tr||c?.me)c.nf=h.popis(t);return c}
function najdiC(t){
  if(!t.closest?.('#app'))return null;const l=t.closest('.plan-l li[data-i]');
  if(l){const p=planBy(h.view().id),sab=!!h.view().s,i=+l.dataset.i,x=p&&(sab?p.x:h.zaklad(p))[i];if(x===undefined||!p)return null;return{el:l,plan:p.id,sab,i,x,id:typeof x==='string'?!sab&&h.swapOf(p,x)||x:null}}
  const b=t.closest('#items .cards li,.knl li,[data-go^="cvik-"]');if(!b)return null;
  const k=b.querySelector('[data-krem]')?.dataset.krem||b.querySelector('[data-kadd]')?.dataset.kadd,ids=k?h.moje(k).map(e=>e.id):[];if(k)return ids.length===1?{el:b,id:ids[0]}:{el:b,k,ids};
  const q=b.matches('[data-go]')?b:b.querySelector('[data-go^="cvik-"]'),id=q?.dataset.go.slice(5);return byId(id)?{el:b,id}:null}
const pokus=async f=>{const y=scrollY;try{await f()}catch{toast(h.NOSPACE);return false}h.refresh(true);scrollTo(0,y);return true};
// Odebrat = pryč z Moje cviky, zůstane jen v Knihovně. Skrýt = do seznamu Skryté cviky. Zápisy zůstanou vždycky.
const skryt=async(e,on,pryc)=>{const byl=!!e.hidden;if(await pokus(()=>h.skryj(e.id,on,pryc)))toast(!on?`Zpátky v Moje cviky: ${e.name}`:pryc?`${byl?'Odebráno ze skrytých':'Odebráno z Moje cviky'}: ${e.name}. V Knihovně ho zase přidáš.`:`Skryto: ${e.name}. Najdeš ho dole přes Skryté cviky.`,()=>pokus(()=>byl?h.skryj(e.id,true,on?false:undefined):h.skryj(e.id,false)))};
function doTreninku(pid,id){const p=planBy(pid);if(!p||p.x.includes(id))return;const y=scrollY;putPlan(pid,{...clean(p),x:[...p.x,id]});h.refresh(true);scrollTo(0,y);
  toast(`Přidáno do tréninku ${p.n}`,()=>{const q=planBy(pid);if(q)putPlan(pid,{...clean(q),x:q.x.filter(x=>x!==id)});h.refresh(true)})}
function odebrat(c){const p=planBy(c.plan);if(!p||p.x[c.i]===undefined)return;const old=clean(p),y=scrollY;h.zavriVyber();putPlan(c.plan,{...old,x:p.x.filter((_,i)=>i!==c.i)});h.refresh(true);scrollTo(0,y);
  toast(`Odebráno ze šablony ${p.n}, cvik zůstal`,()=>{if(planBy(c.plan))putPlan(c.plan,old);h.refresh(true)})}
function ukaz(obr,n,t,l,vic){
  const g=$('#ndlg');g.innerHTML=`<div class="cvh">${obr}<div class="x"><h2 id="n-t" tabindex="-1">${esc(n)}</h2>${t?`<p class="dim" style="white-space:pre-line">${esc(t)}</p>`:''}</div></div><ul class="nab">${l.map((x,i)=>`<li><button data-n="${i}" class="${x.z?'zl':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[x.i]}</svg><span class="x">${esc(x.t)}${x.s?`<small>${esc(x.s)}</small>`:''}</span>${x.dal?'<span class="dim">›</span>':''}</button></li>`).join('')}</ul>${vic?'<button class="bare" data-n="vic">Víc v průvodci</button>':''}<button class="tsave" data-n="ven">Zavřít</button>`;
  g.onclick=ev=>{if(ev.target===g)return g.close();const n=ev.target.closest('button')?.dataset.n;if(n===undefined)return;if(n==='ven')return g.close();if(n==='vic'){g.close();return h.pruvodce(vic)}const x=l[+n];if(!x.dal)g.close();x.f()};
  if(!g.open)g.showModal();g.scrollTop=0;$('#n-t').focus({preventScroll:true})}
// Trénink: krátký popis a pod ním úpravy. U mazání je vždy napsané, co zmizí a co zůstane.
function otevriT(c){
  const t=c.nf?.[1]||'',vic=c.nf?.[2]||'';
  if(c.tr==='s'){const p=planBy(c.p);if(p)ukaz('',p.n,t,[{i:'up',t:'Upravit trénink',s:'Název, cviky a pořadí v šabloně',f:()=>h.uprav(p.id)},{i:'sm',t:'Smazat trénink',s:'Zmizí jen šablona, odjeté tréninky a cviky zůstanou',z:1,f:()=>h.smazT(p.id)}],vic);return}
  if(c.tr==='n'){const n=h.denPl(c.d);ukaz('',n.n,[n.d,t].filter(Boolean).join('\n'),[{i:'up',t:'Změnit plán na ten den',f:()=>h.planDlg(c.d)},{i:'sm',t:'Smazat z plánu',s:n.r?'Zmizí jen volno v tomhle dni':'Zmizí jen z tohohle dne, trénink v Moje tréninky zůstane',z:1,f:()=>h.zPlanu(c.d)}],vic);return}
  if(c.tr==='r'){ukaz('','Rest day',[h.denPl(c.d).d,t&&'Den volna. Drží ti sérii, i když necvičíš.'].filter(Boolean).join('\n'),[{i:'up',t:'Zapsat místo něj trénink',s:'První uložený cvik volno nahradí',f:()=>h.zapisO(c.d)},{i:'sm',t:'Smazat rest day',s:'Den zůstane bez záznamu, hned to jde vrátit',z:1,f:()=>h.volnoPryc(c.d)}],vic);return}
  const x=h.odjety(c.d,c.p);if(!x)return;
  const smaz=()=>ukaz('','Opravdu smazat?',`${x.n}, ${x.d}`,[{i:'sm',t:`Smazat i se zápisy (${h.cviku(x.c)})`,s:'Šablona v Moje tréninky zůstane',z:1,f:()=>h.smazO(c.d,c.p)}]);
  ukaz('',x.n,[x.d,t].filter(Boolean).join('\n'),[{i:'up',t:'Upravit trénink',s:'Cviky, série a váhy z toho dne',f:()=>h.upravO(c.d,c.p)},{i:'up',t:'Změnit název',f:()=>h.nazevO(c.d,c.p)},...(h.mereni()?[{i:'ca',t:x.m?'Opravit délku':'Dopsat délku',f:()=>h.delkaO(c.d,c.p)}]:[]),{i:'sm',t:'Smazat trénink',s:'I s tím, co jsi v něm zapsal',z:1,dal:1,f:smaz}],vic)}
function otevri(c){
  if(c.tr)return otevriT(c);
  // Záznam na jiné záložce: {n název, t popis, l nabídka} skládá ta část aplikace, které patří
  if(c.me){const x=c.me();return void(x&&ukaz(x.obr||'',x.n,[x.t,c.nf?.[1]].filter(Boolean).join('\n'),[...x.l,...h.kZaznamu(c.el)],c.nf?.[2]||''))}
  const e=c.id&&byId(c.id),kat=c.k&&h.kat(c.k),p=c.plan&&planBy(c.plan),a=[],add=(i,t,f,o={})=>a.push({i,t,f,...o});
  const vyber=dej=>{const l=plans().filter(q=>!e||!q.x.includes(e.id));obsah('Do kterého tréninku?',l.map(q=>({i:'tr',t:q.n,s:h.cviku(h.pocet(q)),f:()=>dej(q.id)})))};
  if(p&&e&&!c.sab){add('sw',h.dnes()+' vyměnit',()=>h.swap(p.id,c.x),{s:'Šablona zůstane, jak je'});if(h.swapOf(p,c.x)!==0)add('mi',h.dnes()==='Dnes'?'Odebrat jen dnes':'Odebrat jen ten den',()=>h.dnesPryc(p.id,c.x))}
  const na=h.navod(e||kat||{});if(na&&(e||kat&&!c.ids.length))add('na','Jak na cvik',na,{s:'Nastavení, postup, svaly a častá chyba'});
  if(e){
    add('up','Upravit cvik',()=>h.dialog(e));
    if(h.zapsano(e))add('sw','Změnil jsem provedení',()=>h.prov(e.id),{s:'Začne se porovnávat znovu'});
    if(!h.hid('ob'))add('ob',h.fav(e.id)?'Odebrat z oblíbených':'Přidat do oblíbených',()=>h.obl(e.id));
    if(!h.hid('tp')&&!h.hid('rm')){const r=h.pr(e);add('pr',r?'Ukázat PR':'Přidat do PR',()=>h.klikPr(e),{s:r?`${h.f(r.w)} kg`:''})}
    if(!e.hidden&&plans().some(q=>!q.x.includes(e.id)))add('tr','Přidat do tréninku',()=>vyber(q=>doTreninku(q,e.id)),{dal:1});
  }
  if(p&&e&&!c.sab&&h.pauzaDS(p.id,e.id))add('ca','Pauza mezi sériemi',()=>h.pauzaD(p.id,e.id),{s:h.pauzaDS(p.id,e.id)});
  if(p&&e&&c.sab&&h.pauzaS(p.id,e.id))add('ca','Pauza po sérii',()=>h.pauza(p.id,e.id),{s:h.pauzaS(p.id,e.id)});
  if(p&&c.sab)add('mi',`Odebrat ze šablony ${p.n}`,()=>odebrat(c),{s:e?'Cvik i zápisy zůstanou':''});
  if(e){const kde='Zápisy zůstanou, v Knihovně ho zase přidáš'+(h.zKnihovny(e)?'':' (Moje vlastní)');
    if(e.hidden)add('vr','Vrátit do Moje cviky',()=>skryt(e,false));
    if(!e.hidden||!e.pryc)add('mi',e.hidden?'Odebrat ze skrytých':'Odebrat z mých cviků',()=>skryt(e,true,true),{s:kde});
    if(!e.hidden)add('sk','Skrýt cvik',()=>skryt(e,true,false),{s:'Najdeš ho dole pod tlačítkem Skryté cviky'});
    add('sm','Smazat cvik',()=>h.smaz(e),{z:1})}
  else if(kat&&c.ids.length){for(const id of c.ids)add('up',byId(id).name,()=>otevri({id}),{dal:1});add('sk','Odebrat všechny z Moje cviky',()=>h.knRem(c.k),{s:'Zápisy zůstanou, plusem se vrátí'})}
  else if(kat){add('pl','Přidat do Moje cviky',()=>h.knAdd(c.k));if(plans().length)add('tr','Přidat do tréninku',()=>vyber(async q=>{let id;if(await pokus(async()=>{[id]=await h.addKat([c.k])})&&id)doTreninku(q,id)}),{s:'Přidá se i do Moje cviky',dal:1})}
  const obsah=(t,l)=>ukaz(e||kat?h.mini(e||{name:kat.n,group:kat.g,pic:kat.p}):'',e?.name||kat?.n||c.x?.t||'Cvik',t,l);
  if(a.length)obsah('',a)}
return{najdi,otevri,okno:(n,t,l)=>ukaz('',n,t,l),ukaz};
};
