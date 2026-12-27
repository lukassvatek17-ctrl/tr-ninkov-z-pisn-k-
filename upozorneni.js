/* Upozornění pod zvonečkem: pozvánky a kamarádi, dnešní trénink podle plánu, nové odznaky a levely.
   Seznam je jen v tomhle telefonu (localStorage zapisnik-upo), do zálohy ani na účet nejde. Co čeká na odpověď a co je dnes v plánu, se počítá pokaždé znovu. */
const UPOZORNENI=h=>{
const{$,esc,store,today,asDate,key,shift}=h,MAX=60;
const BELL='<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>',I={kal:'<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>',srdce:'<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',pohar:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500a4 4 0 0 0 4 4.500M17 5.500h3.500a4 4 0 0 1-4 4.500M12 14v4M8 20.500h8"/>',lide:'<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c.7-4 3.400-6 7.500-6s6.800 2 7.500 6"/>',odznak:'<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500L7 21l5-2.500 5 2.500-1.500-7.500"/>',cinka:'<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',mesic:'<path d="M5 20V10M12 20V4M19 20v-7"/>',level:'<path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/>'};
const svg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`;
// Vypnuté druhy (telo/nastaveni): upo všechno, up plán, uo odznaky a levely, uk kamarádi, um měsíční ohlédnutí
// Schované Úspěchy (us) nebo Kamarádi (ka) schovají i svoje upozornění
const JE={uk:'ka',uo:'us',um:'ts'},off=k=>h.hid('upo')||h.hid(k)||h.hid(JE[k]||k),videt=x=>!h.hid(JE[kind(x)]),kind=x=>x.i==='mesic'?'um':x.i==='odznak'||x.i==='level'?'uo':'uk';
const list=()=>{const l=store.get('upo',null);return Array.isArray(l)?l.filter(x=>x&&typeof x.n==='string'):null};
// {i ikona, n text, s podrobnost, g kam vede, u a d kamarád a den, který se otevře, b odznak, r přečtené}
const add=(...l)=>{l=l.filter(x=>!off(kind(x)));if(!l.length)return;const t=Date.now();store.set('upo',[...l.map(x=>({t,...x})),...(list()||seed())].slice(0,MAX));h.bar();if(h.shown()&&!document.querySelector('dialog[open]'))screen()};
// Než přijde první upozornění, jsou v seznamu poslední získané odznaky
const seed=()=>off('uo')?[]:h.badges().sort((a,b)=>a.at<b.at?1:-1).slice(0,5).map(x=>({t:+asDate(x.at),i:'odznak',n:'Odznak: '+x.name,s:x.d,b:x.id,r:1,den:1}));
const plan=()=>{const p=off('up')?null:h.plan(),k=p&&p.n+'|'+today();return p&&{...p,k,nove:store.get('upo-plan','')!==k}};
// Číslo na zvonečku je jen to, co přibylo od posledního otevření seznamu (upo-vid: t kdy, w kolik čekalo pozvánek, p který plán). V seznamu zůstává všechno.
const ceka=()=>off('uk')?0:h.kam().wait(),videno=()=>store.get('upo-vid',null)||{};
const uvidel=()=>store.set('upo-vid',{t:Date.now(),w:ceka(),p:plan()?.k||''});
const count=()=>{const v=videno(),w=ceka(),p=plan();if(w<(v.w||0))store.set('upo-vid',{...v,w});return Math.max(0,w-(v.w||0))+(p?.nove&&p.k!==v.p?1:0)+(list()||[]).filter(x=>!x.r&&videt(x)&&!(x.t<=v.t)).length};
const bell=on=>{if(h.hid('upo')&&!on)return'';const n=count();return`<button class="bell" data-go="upozorneni" ${on?'aria-current="page"':''} aria-label="Upozornění${n?', nových '+n:''}">${svg(BELL)}${n?`<i>${n>9?'9+':n}</i>`:''}</button>`};
const kdy=x=>{const d=new Date(x.t),k=key(d),c=x.den?'':' '+d.toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'});return(k===today()?'Dnes':k===key(shift(asDate(today()),-1))?'Včera':d.toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'}))+c};
const row=(x,i,time)=>`<li><button class="upo ${x.r?'':'nove'} ${I[x.i]?x.i:''}" data-ur="${i}">${svg(I[x.i]||BELL)}<span class="x"><b>${esc(x.n)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}${time?`<small class="dim">${time}</small>`:''}</span>${x.r?'':'<i class="tecka" aria-label="nepřečtené"></i>'}</button></li>`;
function screen(){
  if(!list())store.set('upo',seed());uvidel();
  const l=list().map((x,i)=>({...x,ix:i})).filter(videt),p=plan(),k=h.kam(),P=p?row({i:'kal',n:'Dnes tě čeká '+p.n,s:'Podle tvého plánu'+(p.s?', s kamarádem: '+p.s:''),r:!p.nove},'plan'):'',ul=(x,add)=>x||add?`<ul class="upl">${add||''}${x}</ul>`:'',rows=q=>q.map(x=>row(x,x.ix,kdy(x))).join('');
  const nw=l.filter(x=>!x.r),old=l.filter(x=>x.r),c=off('uk')?'':k.zve()+k.zadosti()+k.cekaji(),n=nw.length+(p?.nove?1:0);
  $('#app').innerHTML=`${h.nav('upo')}<main class="in ach upoz"><h1 class="ih">${svg(BELL).replace('<svg','<svg class="hi" style="--k:var(--goldt)"')}Upozornění</h1>${c}${n?`<h2>Nepřečtené</h2>${ul(rows(nw),p?.nove&&P)}${n>1?'<button class="tsave" data-ua>Označit vše jako přečtené</button>':''}`:''}${old.length||p&&!p.nove?`<h2>Přečtené</h2>${ul(rows(old),!p?.nove&&P)}${old.length?'<button class="tsave" data-uv>Vymazat přečtené</button>':''}`:n||c?'':h.hid('upo')?'<p class="dim">Upozornění máš vypnutá.</p>':'<p class="dim">Zatím tu nic není. Uvidíš tu pozvánky, tréninky kamarádů, trénink podle plánu a nové odznaky.</p>'}${h.sw()}</main>`;
  h.bar();
}
// Číslo zmizí otevřením seznamu, přečtené je až to, na co se klepne
function click(b){const s=b.dataset,redraw=()=>{const y=scrollY;screen();scrollTo(0,y)};
  if(s.k)return h.kam().click(b);
  if(s.ur==='plan'){const p=plan();if(p){store.set('upo-plan',p.k);h.bar();h.go(p.g)}else redraw();return true}
  if(s.ur){const l=list(),x=l?.[+s.ur];if(!x)return true;x.r=1;store.set('upo',l);if(x.b){redraw();h.badge(x.b)}else if(x.g){h.bar();if(x.m)h.mesic(x.m);h.go(x.g);if(x.m)setTimeout(()=>document.querySelector('.ohl')?.scrollIntoView({block:'center'}),80);if(x.u)setTimeout(()=>h.kam().ukaz(x.u,x.d),80)}else redraw();return true}
  if('ua'in s){store.set('upo',list().map(x=>videt(x)?{...x,r:1}:x));const p=plan();if(p)store.set('upo-plan',p.k);redraw();return true}
  if('uv'in s){const l=list();store.set('upo',l.filter(x=>!x.r||!videt(x)));redraw();h.toast('Vymazáno',()=>{store.set('upo',l);screen()});return true}
  return false}
return{add,bell,off,screen,click};
};
