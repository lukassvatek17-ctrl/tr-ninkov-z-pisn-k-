/* Graf Vývoj opakování v detailu cviku: malý na stránce a velký v okně s osami.
   Tréninky se stejnými váhami stojí u sebe, nová váha začíná o kus dál. Série se porovnává se stejnou sérií minule, jen když měla stejnou váhu. */
const VYVOJ=h=>{
const{$,esc,f,isN,pl,asDate}=h,MALO=40;
const kg=e=>e.s.filter(s=>s&&(isN(s.w)||isN(s.r))).map(s=>s.w||0),stejne=(a,b)=>{if((a.era||0)!==(b.era||0))return false;const x=kg(a),y=kg(b),n=Math.min(x.length,y.length);return n>0&&x.slice(0,n).every((w,i)=>w===y[i])};
const vaha=e=>{const l=kg(e),a=Math.min(...l),b=Math.max(...l);return!l.length||!b?'bez váhy':a===b?f(b)+' kg':l.length<5?l.map(f).join(' / ')+' kg':`${f(a)} až ${f(b)} kg`};
const datum=(e,rok)=>{if(!e.d)return'tabulka';const d=asDate(e.d);return`${d.getDate()}. ${d.getMonth()+1}.${rok?' '+d.getFullYear():''}`};
const rozdil=(p,e,i)=>{const a=p?.s[i],b=e.s[i];return a&&b&&isN(a.r)&&isN(b.r)&&(p.era||0)===(e.era||0)&&(a.w||0)===(b.w||0)?Math.round((b.r-a.r)*100)/100:null};
const zn=x=>(x>0?'+':'−')+f(Math.abs(x));
// Celá čísla na ose po rozumném kroku, nejvýš n dílků
function osa(max,n){const k=[1,2,3,4,5,10,20,25,50,100,200,500].find(x=>max/x<=n)||1000,m=Math.max(1,Math.ceil(max/k));return{m:m*k,t:Array.from({length:m+1},(_,i)=>i*k)}}
function graf(a,velky,vyb){
  const od=velky?0:Math.max(0,a.length-MALO),L=a.slice(od),max=Math.max(1,...L.flatMap((e,i)=>e.s.map((s,j)=>Math.max(s?.r||0,(rozdil(a[od+i-1],e,j)??0)<0?a[od+i-1].s[j].r:0)))),O=osa(max,velky?6:4),pc=x=>(x/O.m*100).toFixed(2)+'%',sk=[];
  L.forEach((e,i)=>{const n=od+i;if(i&&stejne(a[n-1],e))sk.at(-1).push(n);else sk.push([n])});
  const sl=n=>{const e=a[n],p=a[n-1];return`<${velky?'button':'div'} class="vof ${n===a.length-1?'vted':''}" ${velky?`data-vo="${n}" aria-pressed="${n===vyb}"`:''} aria-label="${esc(datum(e,1)+': '+h.text(e))}"><span class="vob">${e.s.map((s,j)=>{const r=s?.r||0,z=rozdil(p,e,j)||0,u=z>0?Math.min(z,r):0;
    return`<i style="height:${pc(r+(z<0?-z:0))}">${isN(s?.r)?`<em>${velky?`<b>${f(r)}</b>`:''}${z?`<u class="${z>0?'up':'dn'}">${zn(z)}</u>`:''}</em>`:''}${z<0?`<s class="vmi" style="flex:${-z}"></s>`:''}${u?`<s class="vpl" style="flex:${u}"></s>`:''}${r-u>0?`<s style="flex:${r-u}"></s>`:''}</i>`}).join('')}</span><small>${datum(e)}${velky&&e.d&&(n===0||a[n-1].d.slice(0,4)!==e.d.slice(0,4))?`<br>${e.d.slice(0,4)}`:''}</small></${velky?'button':'div'}>`};
  return`<div class="vo ${velky?'vel':''}"><div class="voy num" aria-hidden="true">${O.t.map(t=>`<span style="bottom:${pc(t)}">${t}</span>`).join('')}</div><div class="vos" tabindex="0" role="group" aria-label="Opakování v sériích podle tréninků"><div class="vov"><div class="voc" aria-hidden="true">${O.t.map(t=>`<i style="bottom:${pc(t)}"></i>`).join('')}</div>${sk.map(g=>`<div class="vog num"><b>${vaha(a[g[0]])}</b><div>${g.map(sl).join('')}</div></div>`).join('')}</div></div></div>`}
const legenda=a=>{const z=a.flatMap((e,i)=>e.s.map((_,j)=>rozdil(a[i-1],e,j)||0)),p=z.some(x=>x>0),m=z.some(x=>x<0);return p||m?`<p class="vleg">${p?'<span><i class="vpl"></i>navíc proti minule</span>':''}${m?'<span><i class="vmi"></i>míň než minule</span>':''}</p>`:''};
const maly=a=>`<div class="row voh"><h2 class="x">Vývoj ${h.cas()==='m'?'vzdálenosti':h.cas()?'času':'opakování'}</h2><button data-vov>Zvětšit</button></div><div data-vov>${graf(a,0)}</div>${legenda(a.slice(-MALO))}`;
// Porovnání vybraného tréninku s předchozím, série po sérii
function popis(a,n){const e=a[n],p=a[n-1],v=x=>x&&(isN(x.w)||isN(x.r))?`${x.w?f(x.w)+' kg × ':''}${isN(x.r)?f(x.r)+(h.cas()?h.jd(h.cas()):x.w?'':'×'):'–'}`:'–';
  return`<h3>${esc(datum(e,1))}${h.jmeno(e)?`, ${esc(h.jmeno(e))}`:''}</h3><p class="dim note">${!p?'První zápis, není s čím porovnat.':(p.era||0)!==(e.era||0)?'Odtud jiné provedení, s dřívějškem se neporovnává.':'Proti: '+esc(datum(p,1))+(h.jmeno(p)?`, ${esc(h.jmeno(p))}`:'')+(stejne(p,e)?'':e.s.some((_,j)=>rozdil(p,e,j)!==null)?'. Porovnávají se jen série se stejnou váhou.':'. Jiná váha, opakování se neporovnávají.')}</p><ul>${e.s.map((s,j)=>{const z=rozdil(p,e,j);return`<li><span>${j+1}. série</span><b class="num">${v(s)}</b><span class="num ${z>0?'up':z<0?'dn':''}">${z===null?v(p?.s[j])!=='–'?'předtím '+v(p.s[j]):'':z?zn(z):'stejně'}</span></li>`}).join('')}</ul>`}
const konec=s=>{s.scrollLeft=s.scrollWidth};
function otevri(){
  const a=h.zapisy(),g=$('#vodlg');if(!a.length)return;let n=a.length-1;
  g.innerHTML=`<div class="row"><h2 id="vo-t" tabindex="-1" class="x">Vývoj ${h.cas()==='m'?'vzdálenosti':h.cas()?'času':'opakování'}</h2><button data-voz>Zavřít</button></div><p class="dim">${esc(h.nazev())}</p><p class="voa dim">${h.slj(h.cas()).N}</p>${graf(a,1,n)}<p class="voa x dim">Datum tréninku</p>${legenda(a)}<div id="vo-p" class="vop" aria-live="polite">${popis(a,n)}</div>${a.length>4?'<p class="dim note">Starší tréninky najdeš posunutím do strany. Klepni na trénink a uvidíš porovnání.</p>':''}`;
  g.onclick=e=>{if(e.target===g||e.target.closest('[data-voz]'))return g.close();const b=e.target.closest('[data-vo]');if(!b)return;n=+b.dataset.vo;for(const x of g.querySelectorAll('[data-vo]'))x.setAttribute('aria-pressed',x===b);$('#vo-p').innerHTML=popis(a,n)};
  g.showModal();konec(g.querySelector('.vos'));g.scrollTop=0;$('#vo-t').focus({preventScroll:true})}
return{maly,otevri,konec};
};
