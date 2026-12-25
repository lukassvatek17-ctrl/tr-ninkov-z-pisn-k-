/* Váha a strava: ranní váha, jídlo, cíl kalorií a InBody. Data jsou v kolekci telo, každý dokument má mapu log podle data. */
const TELO=h=>{
const{$,esc,f,isN,num,pad,today,asDate,key,shift,cap,store,nav,put,toast}=h;
// Zápis stravy je vypnutý; uložená data zůstávají, true ho znovu ukáže
const STRAVA=false;
const LO=.15,HI=.3,H0='0000-00-00';
let data={},B=null,mon=0,span=store.get('telo-graf','1'),editId=null;
const sg=(x,n=2)=>(x>0?'+':x<0?'−':'')+Math.abs(x).toLocaleString('cs-CZ',{minimumFractionDigits:0,maximumFractionDigits:n});
const kg=x=>x.toLocaleString('cs-CZ',{minimumFractionDigits:1,maximumFractionDigits:2});
const dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'},dmy=d=>d===H0?'bez data':dm(d)+' '+d.slice(0,4);
const s=x=>isN(x)?String(x).replace('.',','):'';
// Uložené záznamy i to, co ještě čeká na odeslání
const log=k=>{const l={...(data[k]?.log||{}),...(h.pending()['telo-'+k]||{})};return Object.keys(l).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&l[d]!=null).sort().map(d=>({d,v:l[d]}))};
const at=(k,d)=>log(k).find(x=>x.d===d)?.v;
const weights=()=>log('vaha').filter(x=>isN(x.v));
const monday=d=>{const x=asDate(d);return key(shift(x,-(x.getDay()+6)%7))};
const r2=x=>Math.round(x*100)/100;
// Průměr týdne se hodnotí až od 4 vážení
function weeks(){const g={};for(const x of weights())(g[monday(x.d)]??=[]).push(x.v);let p=null;
  return Object.keys(g).sort().map(d=>{const a=g[d],avg=r2(a.reduce((q,x)=>q+x,0)/a.length),z=p===null?null:r2(avg-p);p=avg;
    return{d,avg,z,n:a.length,k:a.length<4?'part':z===null?'':z<0?'drop':z<LO?'slow':z<=HI?'ok':'fast'}})}
const K={part:'málo vážení',slow:'pomalu',drop:'pokles',ok:'v cíli',fast:'rychle','':'první týden'};
const goalOn=d=>log('cile').filter(x=>x.d<=d&&isN(x.v.kcal)).pop();
function form(d){const w=at('vaha',d),j=at('strava',d)||{};return{d,w:s(w),kcal:s(j.kcal),b:s(j.b),s:s(j.s),t:s(j.t),wasw:isN(w),wasf:at('strava',d)!=null}}
const keep=()=>store.set('telo-form',B&&(B.dw||B.df)?B:null);

const plus=(d,n)=>key(shift(asDate(d),n));
const mk=v=>isN(v.b)&&isN(v.s)&&isN(v.t)?`B ${f(v.b)} · S ${f(v.s)} · T ${f(v.t)} g`:'';
// Návrh podle posledního skončeného týdne. Mění se jen sacharidy (4 kcal na gram), cíl se změní až po potvrzení.
function advice(ws){
  const now=monday(today()),g=goalOn(today()),W=d=>ws.find(x=>x.d===d&&x.n>=4),w=W(plus(now,-7)),p=W(plus(now,-14)),q=W(plus(now,-21)),c=ws.find(x=>x.d===now),next=dm(plus(now,7));
  if(!ws.length)return null;
  const z=w&&p?r2(w.avg-p.avg):null,z2=p&&q?r2(p.avg-q.avg):null,cp=ws.find(x=>x.d===plus(now,-7));
  const run=c?` Tento týden je zatím ${kg(c.avg)} kg${cp?` (${sg(r2(c.avg-cp.avg))} kg)`:''}.`:'',when=` V pondělí ${next} tu bude další vyhodnocení.`;
  if(!g)return{k:'',t:'Nastav si denní makra',d:'Pak ti po každém týdnu spočítám, co přidat nebo ubrat.'};
  const full=monday(g.d)===g.d?g.d:plus(monday(g.d),7);
  if(full>plus(now,-7))return{k:'',t:'Nech nová makra běžet',d:`Platí od ${dm(g.d)}, vyhodnotím je v pondělí ${dm(plus(full,7))}`+run};
  if(z===null)return{k:'',t:'Kalorie zatím nech',d:'Na porovnání potřebuju dva týdny po sobě aspoň se 4 váženími.'+run+when};
  const was=`Minulý týden ${kg(w.avg)} kg, změna ${sg(z)||'0'} kg.`;
  if(z>=LO&&z<=HI)return{k:'ok',t:'Jsi v cíli, nic neměň',d:was+run+when};
  if(z>HI&&!(z2>HI&&full<=plus(now,-14)))return{k:'',t:'Kalorie zatím nech',d:was+' To je rychle, ale zatím jen jeden týden.'+run+when};
  const ds=z<LO?25:z>=.5?-35:-25,n={...g.v,kcal:g.v.kcal+ds*4,note:`úprava podle váhy, sacharidy ${sg(ds)} g`};if(isN(g.v.s))n.s=Math.max(0,g.v.s+ds);
  return{k:ds>0?'slow':'fast',t:ds>0?`Přidej ${ds} g sacharidů denně`:`Uber ${-ds} g sacharidů denně`,
    d:was+(z<0?' Váha klesla.':ds>0?' To je pomalu, cíl je aspoň +0,15 kg.':' Už druhý týden je to rychle, cíl je nejvýš +0,3 kg.')+(ds>0?' Těch 25 g je zhruba jeden větší banán.':''),g,n,ds};
}
const offer=a=>a.n?`<div class="tw plan"><table><tbody>${[['Sacharidy','s','g'],['Bílkoviny','b','g'],['Tuky','t','g'],['Kalorie','kcal','kcal']].filter(x=>isN(a.g.v[x[1]])).map(([l,k,u])=>{const o=a.g.v[k],v=a.n[k];return`<tr class="${o===v?'':'chg'}"><th>${l}</th><td class="num">${o===v?f(v)+' '+u:`${f(o)} → <b>${f(v)} ${u}</b>`}</td><td class="num">${o===v?'beze změny':sg(v-o)+' '+u}</td></tr>`}).join('')}</tbody></table></div><button class="go tsave" data-accept>Nastavit nová makra</button><p class="note">Nová čísla si pak přepiš i do kalorické aplikace.</p>`:'';

function screen(){
  B=B||store.get('telo-form',null)||form(today());if(!B.dw&&!B.df&&B.auto&&B.auto!==today())B=form(today());if(B.d===today())B.auto=today();
  const F=(id,l,ph='')=>`<label class="f">${l}<input id="t-${id}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${esc(B[id])}"></label>`;
  $('#app').innerHTML=`<header><div class="in"><h1>Váha</h1><p class="sub" id="t-sub"></p></div></header>${nav('telo')}
  <main class="in"><section class="wbox"><div class="row"><h2 class="x">Ranní váha</h2><input id="t-d" type="date" max="${today()}" value="${B.d}" aria-label="Datum" style="width:auto"></div>
  <div class="wt"><button data-tw="-0.1" aria-label="Ubrat 0,1 kg">−</button><input id="t-w" aria-label="Ranní váha v kg" enterkeyhint="done" inputmode="decimal" autocomplete="off" placeholder="${s(weights().pop()?.v)}" value="${esc(B.w)}"><button data-tw="0.1" aria-label="Přidat 0,1 kg">+</button></div>
  <p id="e-w" class="er" role="alert"></p><button class="go tsave" data-tsave="w">${B.wasw?'Uložit změnu':'Uložit váhu'}</button></section>
  ${STRAVA?`<section class="fbox"><h2>Strava ${B.d===today()?'dnes':dm(B.d)}</h2><div class="four">${F('kcal','Kalorie (kcal)')}${F('b','Bílkoviny (g)')}${F('s','Sacharidy (g)')}${F('t','Tuky (g)')}</div>
  <p id="e-f" class="er" role="alert"></p><button class="go tsave" data-tsave="f">${B.wasf?'Uložit změny':'Uložit stravu'}</button></section>`:''}<div id="t-body"></div></main>`;
  body();
}
function body(){
  const el=$('#t-body');if(!el)return;
  const w=weights(),lw=w[w.length-1],ws=weeks(),adv=advice(ws),lk=ws.filter(x=>x.n>=4).pop(),g=goalOn(today()),ib=log('inbody'),li=ib.filter(x=>x.d!==H0).pop(),st=log('strava'),cl=log('cile');
  $('#t-sub').textContent=lw?`Naposledy ${kg(lw.v)} kg, ${lw.d===today()?'dnes':dmy(lw.d)}`:'Zapiš první ranní váhu.';
  const card=(v,l,m)=>`<div><b class="num">${v}</b>${l}<small>${m}</small></div>`;
  const n=new Date(),m0=new Date(n.getFullYear(),n.getMonth()-mon,1),len=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),lead=(m0.getDay()+6)%7;
  const inM=w.filter(x=>x.d.slice(0,7)===key(m0).slice(0,7)),vals=inM.map(x=>x.v),lo=Math.min(...vals),hi=Math.max(...vals),by=new Map(w.map(x=>[x.d,x.v])),ate=new Set(STRAVA?st.map(x=>x.d):[]);
  const mac=st[st.length-1],mm=mac?[['Bílkoviny',mac.v.b,4],['Sacharidy',mac.v.s,4],['Tuky',mac.v.t,9]]:[],full=mm.length&&mm.every(x=>isN(x[1])),sum=mm.reduce((a,x)=>a+x[1]*x[2],0);
  const seg=['ruka_l_pct','ruka_p_pct','trup_pct','noha_l_pct','noha_p_pct'],c=(v,x)=>`<td>${isN(v[x])?f(v[x]):typeof v[x]==='string'?esc(v[x]):'–'}</td>`;
  const table=(cols)=>`<div class="tw"><table><thead><tr><th>Sken</th>${cols.map(x=>`<th>${x[1]}</th>`).join('')}</tr></thead><tbody>${[...ib].reverse().map(x=>`<tr><th>${dmy(x.d)}</th>${cols.map(q=>c(x.v,q[0])).join('')}</tr>`).join('')}</tbody></table></div>`;
  el.innerHTML=`${adv?`<div class="verdict adv ${adv.k}"><b>${adv.t}</b>${adv.d}${offer(adv)}</div>`:''}
  <section class="fbox makra"><div class="row"><h2 class="x">Denní makra</h2><button data-tdlg="cile" ${at('cile',today())?`data-id="${today()}"`:''}>${g?'Změnit':'Nastavit'}</button></div>${g?`<p class="kc num"><b>${f(g.v.kcal)}</b> kcal</p><div class="six">${GM.map(([k,l],i)=>`<div class="${i<3?'big':''}"><b class="num">${isN(g.v[k])?f(g.v[k])+' g':'–'}</b>${l.replace(' (g)','')}</div>`).join('')}</div><p class="dim note">Platí pro každý den od ${dmy(g.d)}, dokud je nezměníš.</p>`:'<p class="dim note">Nastav je jednou a platí každý den, dokud je nezměníš.</p>'}</section>
  <div class="facts three">${card(lk?kg(lk.avg)+' kg':'–','průměr týdne',lk?`od ${dm(lk.d)}${lk.z===null?'':', změna '+sg(lk.z)+' kg'}`:'až po 4 váženích')}${li&&isN(li.v.tuk_pct)?card(f(li.v.tuk_pct)+' %','tělesný tuk','InBody '+dmy(li.d)):''}${li&&isN(li.v.svaly_kg)?card(f(li.v.svaly_kg)+' kg','svaly','InBody '+dmy(li.d)):''}</div>
  <h2>Vývoj váhy</h2><div class="seg" role="group" aria-label="Období grafu">${[['1','Měsíc'],['3','3 měsíce'],['0','Vše']].map(([k,l])=>`<button data-span="${k}" aria-pressed="${k===span}">${l}</button>`).join('')}</div>
  <p class="read num" id="r-w"></p><div class="plot" id="p-w"></div><div class="leg"><span><i class="c1"></i>Ranní váha</span><span><i class="c2"></i>Průměr týdne</span></div><p class="dim note">Každý pruh je jeden týden, dole je datum pondělí.${span==='1'?' Nahoře je průměr týdne a rozdíl proti minulému.':''}</p>
  <h2>Kalendář vah</h2><div class="row pn" style="margin:0"><button data-mon="1" ${w[0]&&w[0].d<key(m0)?'':'disabled'}>‹ Starší</button><b class="x" style="text-align:center">${cap(m0.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}))}</b><button data-mon="-1" ${mon?'':'disabled'}>Novější ›</button></div>
  <div class="cal wcal">${['Po','Út','St','Čt','Pá','So','Ne','Týden'].map(x=>`<span>${x}</span>`).join('')}${Array.from({length:Math.ceil((lead+len)/7)},(_,r)=>{
    const q=ws.find(x=>x.d===key(shift(m0,r*7-lead)));
    return Array.from({length:7},(_,c)=>{const i=r*7+c-lead;if(i<0||i>=len)return'<i></i>';const d=key(shift(m0,i)),v=by.get(d);
      return`<button data-day-open="${d}" ${d>today()?'disabled':''} class="num ${isN(v)?'h'+(hi>lo?Math.min(5,1+Math.floor((v-lo)/(hi-lo)*5)):3):''} ${d===today()?'now':''}" aria-label="${dmy(d)}${isN(v)?', '+kg(v)+' kg':', bez váhy'}${ate.has(d)?', strava zapsaná':''}"><small>${i+1}${ate.has(d)?' •':''}</small>${isN(v)?kg(v):''}</button>`}).join('')
      +(q?`<div class="wk num w-${q.k}"><b>${kg(q.avg)}</b>${q.z===null?'':sg(q.z)}</div>`:'<div></div>')}).join('')}</div>
  <div class="leg"><span class="scale">nižší <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><i class="h5"></i> vyšší váha</span></div>
  <p class="dim note">Vpravo je průměr týdne a o kolik kg je to víc nebo míň než minulý týden. <b class="t-ok">Zelená</b> je v cíli (+0,15 až +0,3 kg), <b class="t-slow">oranžová</b> málo nebo pokles, <b class="t-fast">červená</b> moc rychle. Klepnutím na den ho otevřeš a opravíš.</p>
  ${ws.length?`<h2>Průměry po týdnech</h2><ul class="rows">${ws.slice(-8).reverse().map(x=>`<li><span class="x"><b class="num">${kg(x.avg)} kg</b><small>${dm(x.d)} – ${dm(key(shift(asDate(x.d),6)))}, ${x.n}× váženo</small></span><span class="num">${x.z===null?'':sg(x.z)+' kg'}</span><span class="tag w-${x.k}">${K[x.k]}</span></li>`).join('')}</ul>`:''}
  ${STRAVA?`<h2>Strava</h2>${st.length?`${full&&sum?`<p class="dim">Rozdělení energie ${dmy(mac.d)}</p><div class="mac" aria-hidden="true">${mm.map((x,i)=>`<i class="c${i+1}" style="flex-grow:${x[1]*x[2]}"></i>`).join('')}</div><div class="leg">${mm.map((x,i)=>`<span><i class="c${i+1}"></i>${x[0]} ${f(x[1])} g, ${Math.round(x[1]*x[2]/sum*100)} %</span>`).join('')}</div>`:''}
  <ul class="rows">${st.slice(-14).reverse().map(({d,v})=>{const q=goalOn(d);return`<li><button class="ex" data-day-open="${d}"><span class="x"><b class="num">${isN(v.kcal)?f(v.kcal)+' kcal':'kcal nezapsány'}</b><small>${dmy(d)}${isN(v.b)||isN(v.s)||isN(v.t)?`, B ${f(v.b)} · S ${f(v.s)} · T ${f(v.t)} g`:''}</small></span>${q&&isN(v.kcal)?`<span class="dim num">${v.kcal===q.v.kcal?'přesně cíl':sg(v.kcal-q.v.kcal)+' proti cíli'}</span>`:''}</button></li>`}).join('')}</ul>`:'<p class="dim">Zatím nic zapsaného.</p>'}`:''}
  <h2>Jak se makra měnila</h2><ul class="rows">${[...cl].reverse().map(({d,v})=>`<li><button class="ex" data-tdlg="cile" data-id="${d}"><span class="x"><b class="num">${f(v.kcal)} kcal</b><small>${mk(v)?mk(v)+'<br>':''}od ${dmy(d)}${v.note?', '+esc(v.note):''}</small></span></button></li>`).join('')}</ul>
  <details><summary>Kdy kalorie měnit</summary><ul class="tips"><li>Važ se každé ráno po záchodě, rozhoduje průměr týdne, ne jeden den.</li><li>Cíl je růst o 0,15 až 0,3 kg za týden.</li><li>Když průměr nevyroste aspoň o 0,15 kg, přidej 100 kcal, to je 25 g sacharidů.</li><li>Když roste dva týdny po sobě o víc než 0,3 kg, uber 100 až 150 kcal, taky ze sacharidů.</li><li>Měň jednu věc najednou a nech ji běžet aspoň 1 až 2 týdny.</li></ul></details>
  <div class="row h"><h2 class="x">InBody</h2><button data-tdlg="inbody">Přidat sken</button></div>${ib.length?`<p class="read num" id="r-i"></p><div class="plot" id="p-i"></div><div class="leg"><span><i class="c1"></i>Svaly (kg)</span><span><i class="c2"></i>Tuk (kg)</span></div>
  ${table([['vaha_kg','Váha'],['svaly_kg','Svaly'],['tuk_kg','Tuk kg'],['tuk_pct','Tuk %'],['bez_tuku_kg','Bez tuku'],['voda_l','Voda l'],['skore','Skóre'],['utrobni_tuk','Útrobní'],['bmr_kcal','BMR'],['pas_boky','Pas/boky']])}
  <h3 style="margin-top:20px">Svaly po částech těla (% normy)</h3>${table([[seg[0],'Levá ruka'],[seg[1],'Pravá ruka'],[seg[2],'Trup'],[seg[3],'Levá noha'],[seg[4],'Pravá noha']])}
  <h3 style="margin-top:20px">Svaly po částech těla (kg)</h3>${table([['ruka_l_kg','Levá ruka'],['ruka_p_kg','Pravá ruka'],['trup_kg','Trup'],['noha_l_kg','Levá noha'],['noha_p_kg','Pravá noha']])}
  <p class="row" style="flex-wrap:wrap;margin-top:12px">${ib.filter(x=>x.d!==H0).reverse().map(x=>`<button data-tdlg="inbody" data-id="${x.d}">Upravit ${dmy(x.d)}</button>`).join('')}</p>`:'<p class="dim">Zatím žádný sken.</p>'}
  ${(data.plan?.sections||[]).map(x=>`<details><summary>${esc(x.h)}</summary><ul class="tips">${x.items.map(y=>`<li>${esc(y)}</li>`).join('')}</ul></details>`).join('')}`;
  draw();
}
/* ---------- grafy ---------- */
const day=d=>Math.round(asDate(d).getTime()/864e5);
function plot(box,read,series,o){
  const el=$(box);if(!el)return;const pts=series.flatMap(q=>q.pts);if(!pts.length){el.textContent='Zatím žádná data.';return}
  const W=el.clientWidth||340,HH=o.weeks?260:220,l=40,r=o.weeks?4:14,b=26,t=o.weeks&&(W-44)/o.weeks.length>=44?48:16,xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x0=o.x0??Math.min(...xs),x1=o.x1??Math.max(...xs),wk=o.weeks||[];
  const st=o.step||((Math.max(...ys)-Math.min(...ys))>4?2:1)*.5,y0=o.zero?0:Math.floor((Math.min(...ys)-.1)/st)*st,y1=Math.ceil((Math.max(...ys)+.1)/st)*st;
  const X=x=>o.weeks?l+(x-x0+.5)/(x1-x0+1)*(W-l-r):x1>x0?l+(x-x0)/(x1-x0)*(W-l-r-12)+6:(W+l)/2,Y=y=>t+(y1-y)/(y1-y0)*(HH-t-b);let g='';
  const ww=wk.length?(W-l-r)/wk.length:0,every=Math.ceil(46/(ww||46));
  wk.forEach((q,i)=>{const a=l+i*ww;g+=`<rect x="${a}" y="0" width="${ww}" height="${HH-b}" class="${i%2?'wb':'wa'}"/>`+(i?`<line x1="${a}" x2="${a}" y1="0" y2="${HH-b+6}" class="ws"/>`:'')+((wk.length-1-i)%every?'':`<text x="${a+ww/2}" y="${HH-6}" text-anchor="middle">${dm(q.d)}</text>`)+(t>40&&q.avg?`<text x="${a+ww/2}" y="18" text-anchor="middle" class="v">${kg(q.avg)}</text>`+(q.z===null?'':`<text x="${a+ww/2}" y="35" text-anchor="middle" class="z-${q.k}">${sg(q.z)}</text>`):'')});
  for(let y=y0;y<=y1+1e-9;y+=st)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(y)}" y2="${Y(y)}" class="gr"/><text x="${l-6}" y="${Y(y)+4}" text-anchor="end">${f(r2(y))}</text>`;
  const T=o.ticks||(()=>{const k=Math.max(2,Math.min(5,Math.floor(W/90),x1-x0+1));return Array.from({length:x1>x0?k:1},(_,i)=>Math.round(x0+(x1-x0)*i/(k-1||1)))})();
  const lab=x=>{const d=new Date(x*864e5+432e5);return o.my?(d.getUTCMonth()+1)+'/'+d.getUTCFullYear():d.getUTCDate()+'. '+(d.getUTCMonth()+1)+'.'};
  if(!o.weeks)T.forEach((x,i)=>{g+=`<text x="${X(x)}" y="${HH-6}" text-anchor="${T.length>1&&i===0?'start':T.length>1&&i===T.length-1?'end':'middle'}">${lab(x)}</text>`});
  for(const q of series){if(q.bars)for(const s of q.pts)g+=`<line x1="${X(Math.max(s.x,x0))}" x2="${X(Math.min(s.e,x1))+(s.e>s.x?0:4)}" y1="${Y(s.y)}" y2="${Y(s.y)}" stroke="var(--${q.c})" stroke-width="4" stroke-linecap="round"/>`;
    else{g+=`<polyline points="${q.pts.map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="none" stroke="var(--${q.c})" stroke-width="2" stroke-linejoin="round"/>`+q.pts.map(p=>`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="var(--${q.c})"/>`+(o.labels?`<text class="v" x="${X(p.x)}" y="${Y(p.y)-10}" text-anchor="${p.x===x0?'start':p.x===x1?'end':'middle'}">${f(p.y)}</text>`:'')).join('')}}
  el.innerHTML=`<svg width="${W}" height="${HH}" role="img" aria-label="${esc(o.label)}">${g}<line class="cr" y1="${t}" y2="${HH-b}" hidden/></svg>`;
  const main=series.find(q=>!q.bars).pts,cr=el.querySelector('.cr'),show=(p,on)=>{$(read).textContent=o.read(p);cr.toggleAttribute('hidden',!on);cr.setAttribute('x1',X(p.x));cr.setAttribute('x2',X(p.x))};
  show(main[main.length-1],false);
  el.onpointermove=el.onpointerdown=e=>{const px=e.clientX-el.getBoundingClientRect().left;show(main.reduce((a,p)=>Math.abs(X(p.x)-px)<Math.abs(X(a.x)-px)?p:a),true)};
}
function draw(){
  const w=weights(),n=new Date(),from=span==='0'?'':monday(key(new Date(n.getFullYear(),n.getMonth()-+span,n.getDate()))),q=w.filter(x=>x.d>=from),ws=weeks();
  if(q.length){
    // Každý týden má svůj pruh od pondělí do neděle, i když v něm žádná váha není
    const wl=[];for(let d=monday(q[0].d);d<=q[q.length-1].d;d=key(shift(asDate(d),7)))wl.push(ws.find(x=>x.d===d)||{d});
    const a=day(wl[0].d);
    plot('#p-w','#r-w',[{c:'c1',pts:q.map(x=>({x:day(x.d),y:x.v,d:x.d}))},{c:'c2',bars:1,pts:wl.filter(x=>x.avg).map(x=>({x:day(x.d),e:day(x.d)+6,y:x.avg}))}],{weeks:wl,x0:a,x1:a+wl.length*7-1,label:'Graf ranní váhy a týdenních průměrů, rozdělený po týdnech',read:p=>{const k=ws.find(x=>x.d===monday(p.d));return`${dmy(p.d)}: ${kg(p.y)} kg${k?', průměr týdne '+kg(k.avg)+' kg':''}`}})}
  else if($('#p-w'))$('#p-w').textContent='V tomhle období není žádná váha.';
  const ib=log('inbody').filter(x=>x.d!==H0&&isN(x.v.svaly_kg)&&isN(x.v.tuk_kg));
  if(ib.length)plot('#p-i','#r-i',[{c:'c1',pts:ib.map(x=>({x:day(x.d),y:x.v.svaly_kg,v:x.v,d:x.d}))},{c:'c2',pts:ib.map(x=>({x:day(x.d),y:x.v.tuk_kg}))}],{zero:1,step:10,my:1,labels:1,ticks:ib.length>1?[day(ib[0].d),day(ib[ib.length-1].d)]:[day(ib[0].d)],label:'Graf svalů a tuku podle InBody',read:p=>`${dmy(p.d)}: svaly ${f(p.v.svaly_kg)} kg, tuk ${f(p.v.tuk_kg)} kg`});
}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if($('#p-w'))draw()},150)});

/* ---------- zápis ---------- */
const FL=[['w','Váha',30,300],['kcal','Kalorie',0,9999],['b','Bílkoviny',0,999],['s','Sacharidy',0,1999],['t','Tuky',0,999]];
function save(q){
  const v={},er=$('#e-'+q),d=B.d;er.textContent='';
  for(const[k,l,a,z]of FL.filter(x=>(x[0]==='w')===(q==='w'))){const t=String(B[k]).trim();v[k]=t?num(t):null;if(t&&(v[k]===null||v[k]<a||v[k]>z)){er.textContent=`${l}: zkontroluj číslo.`;$('#t-'+k).focus();return}}
  const kind=q==='w'?'vaha':'strava',old=at(kind,d)??null,now=q==='w'?v.w:Object.values(v).some(isN)?v:null;
  if(now===null&&old===null){er.textContent=q==='w'?'Napiš váhu.':'Vyplň aspoň kalorie.';return}
  const show=()=>{const n=form(d);for(const[k]of FL)if(k==='w'?q==='w':q!=='w')B[k]=n[k];B.wasw=n.wasw;B.wasf=n.wasf;B[q==='w'?'dw':'df']=0;keep();const y=scrollY;screen();scrollTo(0,y)};
  document.activeElement?.blur();put('telo-'+kind,d,now);show();
  toast(now===null?'Záznam smazán':q==='w'?`Uloženo: ${kg(now)} kg, ${d===today()?'dnes':dm(d)}`:'Strava uložena',()=>{put('telo-'+kind,d,old);if(B.d===d)show();else body()});
}
const IB=[['vaha_kg','Váha (kg)'],['svaly_kg','Svaly (kg)'],['tuk_kg','Tuk (kg)'],['tuk_pct','Tuk (%)'],['bez_tuku_kg','Bez tuku (kg)'],['voda_l','Voda (l)'],['skore','Skóre'],['utrobni_tuk','Útrobní tuk'],['bmr_kcal','BMR (kcal)'],['pas_boky','Pas/boky'],['ruka_l_kg','Levá ruka (kg)'],['ruka_p_kg','Pravá ruka (kg)'],['trup_kg','Trup (kg)'],['noha_l_kg','Levá noha (kg)'],['noha_p_kg','Pravá noha (kg)'],['ruka_l_pct','Levá ruka (%)'],['ruka_p_pct','Pravá ruka (%)'],['trup_pct','Trup (%)'],['noha_l_pct','Levá noha (%)'],['noha_p_pct','Pravá noha (%)']];
const GM=[['b','Bílkoviny (g)'],['s','Sacharidy (g)'],['t','Tuky (g)'],['vl','Vláknina (g)'],['cu','Cukry (g)'],['sul','Sůl (g)']];
// pre = čísla přečtená z obrázku: {v hodnoty, sure co je jisté, date, dateSure}
function dialog(kind,id,pre){
  editId=id||null;const ib=kind==='inbody',old=id?at(kind,id):null,v=old||(ib?{}:{...(goalOn(today())?.v||{}),note:''}),dl=$('#tdlg');dl.dataset.kind=kind;
  const val=k=>s(pre?.v[k]??v[k]),miss=k=>pre&&pre.v[k]==null,chk=k=>pre&&(miss(k)?!isN(v[k]):!pre.sure[k]),was=k=>pre&&old&&!miss(k)&&(old[k]??null)!==pre.v[k];
  const todo=pre?IB.filter(([k])=>chk(k)).length+(pre.dateSure?0:1):0,diff=pre&&old?IB.filter(([k])=>was(k)).length:0;
  const hint=k=>chk(k)?`<small class="hint">${miss(k)?'nepřečteno, doplň':'zkontroluj'}</small>`:was(k)?`<small class="hint old">uloženo ${isN(old[k])?f(old[k]):'nic'}</small>`:'';
  dl.innerHTML=`<form method="dialog"><h2 style="margin-top:0">${ib?(id?'Upravit sken':'Nový sken InBody'):'Denní makra'}</h2>${pre?`<div class="verdict ${todo?'todo':'up'}" role="status"><b>${todo?`Zkontroluj ${todo} ${todo===1?'pole':todo<5?'pole':'polí'}`:'Přečteno'}</b>${todo?'Oranžově označená čísla se nepodařilo přečíst jistě.':'Čísla porovnej s listem a ulož.'}${old?` Sken z ${dmy(id)} už máš uložený, ${diff?'uložením ho přepíšeš.':'čísla jsou stejná.'}`:''}</div>`:ib&&!id?`<div class="ocr" id="g-ocr"><div class="row"><button type="button" class="go x" data-gpic="g">Přidat obrázek</button><button type="button" class="x" data-gpic="c">Vyfotit</button></div>
  <input type="file" accept="image/*" id="g-pg" hidden><input type="file" accept="image/*" capture="environment" id="g-pc" hidden><p class="dim note" id="g-say">Načte čísla z listu InBody 270. Obrázek zůstane v telefonu. Poprvé se stáhne čtečka, nejvýš ${INBODY.MB} MB, pak to jde i bez internetu.</p><div class="ocrb" id="g-bar" hidden><i></i></div></div>`:''}<label class="f">${ib?'Datum':'Platí od'}<input type="date" id="g-d" required value="${pre?pre.date||'':id||today()}" class="${pre&&!pre.dateSure?'chk':''}">${pre&&!pre.dateSure?`<small class="hint">${pre.date?'zkontroluj':'nepřečteno, doplň'}</small>`:''}</label>
  ${ib?`<div class="four">${IB.map(([k,l])=>`<label class="f">${l}<input id="g-${k}" inputmode="decimal" autocomplete="off" class="${chk(k)?'chk':''}" value="${val(k)}">${hint(k)}</label>`).join('')}</div><p class="dim note">Vyplň, co na papíře máš, zbytek nech prázdný.</p>`:`<div class="four">${GM.map(([k,l])=>`<label class="f">${l}<input id="g-${k}" inputmode="decimal" autocomplete="off" value="${s(v[k])}"></label>`).join('')}</div><label class="f">Kalorie za den (kcal)<input id="g-kcal" inputmode="numeric" autocomplete="off" value="${s(v.kcal)}"></label><p class="dim note">Kalorie se dopočítají, když změníš bílkoviny, sacharidy nebo tuky. Starší dny si nechají hodnoty, které tehdy platily.</p><label class="f">Poznámka<input id="g-note" maxlength="200" value="${esc(v.note||'')}"></label>`}
  <p id="g-err" role="alert"></p><div class="row" style="margin-top:16px"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div>${id?'<button type="button" class="bare rmday" data-gdel>Smazat</button>':''}</form>`;
  if(!dl.open)dl.showModal();dl.scrollTop=0;
  for(const x of dl.querySelectorAll('.chk'))x.addEventListener('input',()=>{x.classList.remove('chk');x.parentNode.querySelector('.hint')?.remove()},{once:true});
  for(const x of dl.querySelectorAll('#g-pg,#g-pc'))x.onchange=()=>{const p=x.files[0];x.value='';if(p)scan(p)};
  dl.oninput=ib?null:e=>{if(!/^g-[bst]$/.test(e.target.id))return;const[b,c,t]=['b','s','t'].map(k=>num($('#g-'+k).value));if(isN(b)&&isN(c)&&isN(t))$('#g-kcal').value=s(Math.round(4*b+4*c+9*t))};
  dl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('gx'in b.dataset)dl.close();if(b.dataset.gpic)$('#g-p'+b.dataset.gpic).click();if('gdel'in b.dataset){dl.close();put('telo-'+kind,id,null);body();toast('Smazáno',()=>{put('telo-'+kind,id,v);body()})}};
  dl.firstChild.onsubmit=e=>{e.preventDefault();const d=$('#g-d').value,o={...v};let bad='';
    for(const k of ib?IB.map(x=>x[0]):['kcal',...GM.map(x=>x[0])]){const t=$('#g-'+k).value.trim();o[k]=t?num(t):null;if(t&&o[k]===null)bad=bad||k}
    if(!bad&&ib&&!isN(o.vaha_kg)&&!isN(o.svaly_kg))bad='vaha_kg';if(!bad&&!ib&&!(o.kcal>=500))bad='kcal';
    if(!bad&&d!==id&&at(kind,d))return $('#g-err').textContent='Pro tohle datum už záznam je. Uprav ten.';
    if(bad){$('#g-err').textContent='Zkontroluj označené číslo.';return $('#g-'+bad).focus()}
    if(!ib)o.note=$('#g-note').value.trim();
    if(id&&d!==id)put('telo-'+kind,id,null);put('telo-'+kind,d,o);dl.close();body();toast('Uloženo')};
}
// Přečte list z obrázku a otevře předvyplněný formulář. Ukládá až tlačítko Uložit.
let run=0;$('#tdlg').addEventListener('close',()=>{run++;INBODY.stop()});
async function scan(file){
  const me=++run,bar=$('#g-bar'),t=$('#g-say');for(const b of $('#tdlg').querySelectorAll('[data-gpic],[type=submit]'))b.disabled=true;
  bar.hidden=false;t.classList.remove('bad');t.setAttribute('role','status');const say=(m,p)=>{if(me!==run)return;if(t.textContent!==m+'…')t.textContent=m+'…';bar.firstChild.style.width=Math.round(p*100)+'%'};
  let r=null,er='';try{r=await INBODY.scan(file,say)}catch(e){er=typeof e==='string'?e:'Čtení se nepovedlo. Zkus to znovu, nebo čísla vyplň ručně.'}
  if(me!==run)return;INBODY.stop();
  if(r)return dialog('inbody',r.date&&at('inbody',r.date)?r.date:null,r);
  bar.hidden=true;t.textContent=er;t.classList.add('bad');for(const b of $('#tdlg').querySelectorAll('[data-gpic],[type=submit]'))b.disabled=false;
}
function click(b){const q=b.dataset;
  if(q.tsave){save(q.tsave);return true}
  if(q.tw){const c=num(B.w)??weights().pop()?.v??80;B.w=s(r2(num(B.w)===null&&weights().length?c:Math.max(0,c+ +q.tw)));B.dw=1;$('#t-w').value=B.w;keep();return true}
  if(q.span){span=q.span;store.set('telo-graf',span);body();return true}
  if(q.mon){mon=Math.max(0,mon+ +q.mon);const y=scrollY;body();scrollTo(0,y);return true}
  if(q.dayOpen){B=form(q.dayOpen);keep();screen();scrollTo(0,$('nav.main').offsetTop);return true}
  if('accept'in q){const a=advice(weeks()),d=today();if(!a?.n)return true;const old=at('cile',d)??null;put('telo-cile',d,a.n);body();toast(`Nastaveno: ${isN(a.n.s)?f(a.n.s)+' g sacharidů, ':''}${f(a.n.kcal)} kcal`,()=>{put('telo-cile',d,old);body()});return true}
  if(q.tdlg){dialog(q.tdlg,q.id);return true}
  return false}
function input(t){const k=/^t-(w|kcal|b|s|t|d)$/.exec(t.id)?.[1];if(!k)return false;
  if(k==='d'){if(!t.value||t.value>today())return true;const n=form(t.value);if(B.dw&&!n.w){n.w=B.w;n.dw=1}if(B.df&&!n.wasf){for(const x of['kcal','b','s','t'])n[x]=B[x];n.df=1}B=n;keep();screen();return true}
  B[k]=t.value;B[k==='w'?'dw':'df']=1;keep();return true}
return{log,raw:k=>({...(data[k]?.log||{}),...(h.pending()['telo-'+k]||{})}),screen,body,click,input,set:d=>{data=d;if(B&&!B.dw&&!B.df)B=form(B.d)},merge:(k,l)=>{data[k]={...(data[k]||{}),log:{...(data[k]?.log||{}),...l}}},snap:()=>B};
};
