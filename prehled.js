/* Souhrn > Vývoj: dlouhodobé grafy a statistiky ze zápisů cviků. */
const PREHLED=h=>{
const{$,esc,f,isN,pl,today,asDate,key,shift,store,telo,GROUPS,gc,pic}=h;
const monday=d=>{const x=asDate(d);return key(shift(x,-(x.getDay()+6)%7))},plus=(d,n)=>key(shift(asDate(d),n));
const dm=d=>{const x=asDate(d);return x.getDate()+'. '+(x.getMonth()+1)+'.'};
const WEEKS=12,MIN=3;
// Odhad maxima na jedno opakování (Epley). Nad 12 opakování je moc nepřesný, takové série se vynechají.
const orm=e=>Math.max(0,...e.s.filter(s=>s&&isN(s.r)&&s.r>=1&&s.r<=12&&s.w>0).map(s=>s.r===1?s.w:s.w*(1+s.r/30)));
const half=x=>Math.round(x*2)/2;
let pick=store.get('maximum',null);
// Kolik týdnů po sobě je aspoň jeden trénink. Rozjetý týden bez tréninku řadu nepřeruší.
function streak(set){let d=monday(today()),n=0;if(!set.has(d))d=plus(d,-7);while(set.has(d)){n++;d=plus(d,-7)}
  let best=0,run=0,prev='';for(const x of[...set].sort()){run=prev&&plus(prev,7)===x?run+1:1;best=Math.max(best,run);prev=x}return{n,best}}
function bars(id,title,l,fmt,zav=''){
  const mx=Math.max(...l.map(x=>x.v),1),every=Math.ceil(l.length/4);
  return KARTA('vy:'+id,`<h2>${title}</h2><p class="read num" id="r-${id}"></p><div class="wbars" id="b-${id}" role="img" aria-label="${esc(title+'. '+l.map(x=>`${dm(x.d)}: ${fmt(x.v)}`).join(', '))}">${l.map((x,i)=>`<div data-i="${i}"><i style="height:calc((100% - 26px)*${(x.v/mx).toFixed(4)})"></i><small>${(l.length-1-i)%every?'':dm(x.d)}</small></div>`).join('')}</div>${zav}`,fmt(l.at(-1).v));
}
function wire(id,l,fmt){
  const el=$('#b-'+id),show=i=>{const x=l[i];$('#r-'+id).textContent=`${x.d===monday(today())?'Tento týden zatím':`Týden od ${dm(x.d)}`}: ${fmt(x.v)}`;[...el.children].forEach((c,j)=>c.classList.toggle('on',j===i))};
  show(l.length-1);el.onpointerdown=el.onpointermove=e=>{const r=el.getBoundingClientRect();show(Math.max(0,Math.min(l.length-1,Math.floor((e.clientX-r.left)/r.width*l.length))))};
}
function html(ss){
  const wk=new Set(ss.map(x=>monday(x.d))),now=monday(today()),first=monday(ss[ss.length-1].d),st=streak(wk);
  const done=[1,2,3,4].map(i=>plus(now,-7*i)).filter(d=>d>=first),cnt=d=>h.treninku(ss.filter(x=>monday(x.d)===d)),avg=done.length?done.reduce((a,d)=>a+cnt(d),0)/done.length:null;
  const rec=ss.filter(x=>x.d>plus(today(),-30)).flatMap(x=>x.items).filter(x=>h.record(x.ex,x.e)).length;
  const card=(v,l,s='')=>`<div><b class="num">${v}</b>${l}${s?`<small>${s}</small>`:''}</div>`;
  let o=KARTA('vy:cisla',`<div class="facts">${card(f(h.treninku(ss)),h.word(h.treninku(ss),'trénink','tréninky','tréninků')+' celkem')}${card(f(st.n),h.word(st.n,'týden','týdny','týdnů')+' v řadě',st.best>st.n?`nejvíc ${st.best}`:'')}${avg===null?'':card(f(Math.round(avg*10)/10),'tréninku týdně',done.length>1?`za poslední ${done.length} týdny`:'za minulý týden')}${(q=>q?card(h.mereni().txt(q.m),'průměrný trénink',`z ${q.n} změřených`):'')(h.mereni().prumer(ss.map(x=>x.d)))}${card(f(rec),h.word(rec,'rekord','rekordy','rekordů')+' za 30 dní')}</div>`),mx='',mxs='';
  const list=[];for(let d=first>plus(now,-7*(WEEKS-1))?first:plus(now,-7*(WEEKS-1));d<=now;d=plus(d,7)){const T=h.totals(ss,{a:d,b:plus(d,6)});list.push({d,t:h.treninku(T.days),kg:T.kg,by:T.by})}
  const run=[];
  if(wk.size>1&&list.filter(x=>x.t).length>1){
    const A=list.map(x=>({d:x.d,v:x.kg})),B=list.map(x=>({d:x.d,v:x.t})),fk=v=>f(v)+' kg',ft=v=>pl(v,'trénink','tréninky','tréninků');
    if(A.some(x=>x.v)){o+=bars('kg','Zvednuté kilogramy po týdnech',A,fk);run.push(()=>wire('kg',A,fk))}
    o+=bars('tr','Tréninky po týdnech',B,ft,'<p class="dim note">Klepnutím na sloupec uvidíš přesné číslo.</p>');run.push(()=>wire('tr',B,ft));
  }else o+='<p class="empty">Grafy po týdnech se ukážou, až budeš mít tréninky aspoň ze dvou týdnů.</p>';
  // čas cvičení po týdnech, jen když je z čeho
  {const M=h.mereni(),C=list.map(x=>({d:x.d,v:M.prumer(ss.filter(y=>monday(y.d)===x.d).map(y=>y.d))?.s||0})),fm=v=>v?M.txt(v):'nezměřeno';if(C.filter(x=>x.v).length>1){o+=bars('cas','Čas cvičení po týdnech',C,fm);run.push(()=>wire('cas',C,fm))}}
  // maximum
  const c=h.exs().map(ex=>({ex,p:h.entries(ex).filter(e=>e.d&&!e.cas).map(e=>({d:e.d,y:half(orm(e))})).filter(x=>x.y>0)})).filter(x=>x.p.length>=MIN).sort((a,b)=>b.p.length-a.p.length).slice(0,8);
  mx='<h2>Odhad maxima na jedno opakování</h2>';
  if(c.length){const x=c.find(y=>y.ex.id===pick)||c[0],p=x.p,a=p[0],z=p[p.length-1],df=Math.round((z.y-a.y)*10)/10;mxs=`${f(z.y)} kg`;
    mx+=`<div class="chips" role="group" aria-label="Cvik">${c.map(y=>`<button data-max="${esc(y.ex.id)}" aria-pressed="${y===x}">${esc(y.ex.name)}</button>`).join('')}</div><p>Teď zhruba <b class="num">${f(z.y)} kg</b>, ${df?`o ${f(Math.abs(df))} kg ${df>0?'víc':'míň'} než ${dm(a.d)}`:`stejně jako ${dm(a.d)}`}</p><p class="read num" id="r-max"></p><div class="plot" id="p-max"></div><p class="dim note">Počítá se z váhy a opakování nejlepší série, je to jen odhad. Maximum kvůli tomu nezkoušej.</p>`;
    run.push(()=>{const ys=p.map(q=>q.y),d=Math.max(...ys)-Math.min(...ys),step=[.5,1,2.5,5,10,20,50].find(s=>d/s<=4)||100;
      telo.plot('#p-max','#r-max',[{c:'c1',pts:p.map(q=>({x:telo.day(q.d),y:q.y,d:q.d}))}],{step,label:`Odhad maxima, ${x.ex.name}`,read:q=>`${dm(q.d)}: ${f(q.y)} kg`})});
  }else mx+=`<p class="dim">Ukáže se u cviků, které máš zapsané aspoň třikrát s váhou a nejvýš 12 opakováními.</p>`;
  o+=KARTA('vy:max',mx,mxs);
  const often=h.exs().map(ex=>({ex,n:h.entries(ex).filter(e=>e.d).length})).filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,5);
  if(often.length>1)o+=KARTA('vy:casto',`<h2>Nejčastější cviky</h2><ul>${often.map(x=>`<li><button class="ex" data-go="cvik-${esc(x.ex.id)}"><span class="mini ${gc(x.ex.group)}">${pic(x.ex,.8)}</span><span class="x"><b>${esc(x.ex.name)}</b></span><b class="num">${x.n}×</b></button></li>`).join('')}</ul>`,often[0].ex.name);
  const l4=list.slice(-4),G=GROUPS.filter(g=>!h.skr(g)&&l4.some(x=>x.by[g])),m4=Math.max(1,...l4.flatMap(x=>Object.values(x.by)));
  if(l4.filter(x=>x.t).length>1)o+=KARTA('vy:partie',`<details><summary>Série na partii po týdnech</summary><div class="tw heat"><table><thead><tr><th>Týden od</th>${l4.map(x=>`<th>${dm(x.d)}</th>`).join('')}</tr></thead><tbody>${G.map(g=>`<tr data-partie="${g}"><th>${g}</th>${l4.map(x=>{const v=x.by[g]||0;return`<td class="num" style="--p:${Math.round(v/m4*45)}%">${v||'–'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></details>`);
  return{o,wire:()=>run.forEach(x=>x())};
}
return{html,pick:id=>{pick=id;store.set('maximum',id)}};
};
