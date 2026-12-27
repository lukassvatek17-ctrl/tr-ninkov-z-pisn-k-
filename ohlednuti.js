/* Měsíční ohlédnutí: krátký souhrn minulého měsíce nahoře v Souhrn, Měsíc a jedno upozornění pod zvonečkem, když začne nový.
   Všechno se počítá ze zápisů, nic nového se neukládá. Který měsíc už byl oznámený, si pamatuje jen telefon (localStorage zapisnik-ohl). */
const OHLEDNUTI=h=>{
const{esc,f,pl,store,today,asDate,key}=h,FEW=4;
const mesic=m=>asDate(m+'-01').toLocaleDateString('cs-CZ',{month:'long',year:'numeric'});
const minuly=()=>{const t=asDate(today());return key(new Date(t.getFullYear(),t.getMonth()-1,1)).slice(0,7)};
const zpatky=m=>{const a=asDate(today()),[y,n]=m.split('-').map(Number);return(a.getFullYear()-y)*12+a.getMonth()+1-n};
const TR=n=>pl(n,'trénink','tréninky','tréninků');
// PR ze záložky Rekordy, která v tom měsíci padla, od každého cviku jen nejtěžší
const padla=m=>{if(h.hid('tp'))return[];const b=new Map();for(const x of Object.values(h.raw('pr')))if(x&&typeof x==='object'&&typeof x.n==='string'&&x.w>0&&String(x.d).startsWith(m)&&!(b.get(x.n)?.w>=x.w))b.set(x.n,x);return[...b.values()].sort((a,c)=>c.w-a.w)};
const I={t:'<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',z:'<path d="M4 17l5-5 3 3 8-8M14.500 7H20v5.500"/>',p:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500a4 4 0 0 0 4 4.500M17 5.500h3.500a4 4 0 0 1-4 4.500M12 14v4M8 20.500h8"/>',s:'<path d="M5 20V10M12 20V4M19 20v-7"/>',k:'<path d="M8 5v14M16 5v14"/>'};
const radek=(i,a,b,go)=>{const x=`<svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg><span class="x"><b>${a}</b>${b?`<small>${b}</small>`:''}</span>`;return`<li>${go?`<button data-go="${esc(go)}">${x}<span class="dim" aria-hidden="true">›</span></button>`:`<div>${x}</div>`}</li>`};
// T součty měsíce, P součty měsíce předtím, M rozbor cviků (zlepšené, další rekordy, stojící)
function karta(m,T,P,M){
  const n=h.treninku(T.days),z=P?.days.length?n-h.treninku(P.days):null,few=n<FEW,b=M.up[0],pr=padla(m),rec=[...M.up.filter(x=>x.rec),...M.rec],g=Object.entries(T.by).sort((a,c)=>c[1]-a[1])[0];
  return`<section class="fbox ohl"><h2>Ohlédnutí za ${esc(mesic(m).split(' ')[0])}</h2><ul>
  ${radek('t',TR(n),z===null?'':z>0?`o ${f(z)} víc než měsíc předtím`:z<0?`o ${f(-z)} míň než měsíc předtím`:'stejně jako měsíc předtím')}
  ${b&&!few?radek('z','Nejvíc ses posunul: '+esc(b.ex.name),esc(b.c.text),'cvik-'+b.ex.id):''}
  ${pr.length?radek('p',pl(pr.length,'nové PR','nová PR','nových PR'),pr.slice(0,3).map(x=>`${esc(x.n)} ${f(x.w)} kg`).join(', ')+(pr.length>3?` a ${pl(pr.length-3,'další','další','dalších')}`:''),'rekordy'):rec.length&&!few?radek('p',pl(rec.length,'nový rekord','nové rekordy','nových rekordů'),rec.slice(0,3).map(x=>`${esc(x.ex.name)} ${esc(h.setT(x.rec))}`).join(', ')):''}
  ${g?radek('s','Nejvíc jsi trénoval: '+esc(g[0]),pl(g[1],'série','série','sérií')):''}
  ${M.stay.length&&!few?radek('k',`${pl(M.stay.length,'cvik stojí','cviky stojí','cviků stojí')} na místě`,'najdeš je níž'):''}</ul>${few?'<p class="dim note">Na hodnocení zlepšení je to málo tréninků.</p>':''}</section>`}
// Jednou za měsíc, a jen když v tom minulém nějaký trénink byl
function oznam(){
  const m=minuly();if(store.get('ohl','')===m||h.hid('ts')||h.hid('tg'))return;
  const n=h.dny().filter(d=>d.startsWith(m)).length;if(!n)return;store.set('ohl',m);
  const pr=padla(m).length,s=mesic(m).split(' ')[0];
  h.upo({i:'mesic',n:'Ohlédnutí za '+s,s:[TR(n),pr?pl(pr,'nové PR','nová PR','nových PR'):''].filter(Boolean).join(', ')+'. Koukni, kde ses zlepšil.',g:'souhrn',m})}
return{padla,karta,oznam,zpatky};
};
