/* Krátká animovaná ukázka, co aplikace umí. Sama se ukáže jednou, když novou aplikaci někdo poprvé otevře,
   potom je k přehrání v Nastavení > Průvodce aplikací. Data v obrázcích jsou vymyšlená. */
const UKAZKA=h=>{
const{$,store}=h,{T,z,hl,btn,ob,tx,seg,cv,dva,rad,mob}=h.obr,DOBA=4400;
// a(zpoždění, prvek): prvek přiletí až za chvíli
const a=(d,x)=>`<span class="ua" style="--d:${d}s">${x}</span>`,po=(d,x)=>`<span class="uk" style="--d:${d}s">${x}</span>`;
const S=[
  ['Vítej!','Tohle je tvůj tréninkový zápisník. Za půl minuty víš, co umí.',()=>`<div class="ufi g0"><svg viewBox="0 0 120 120" id="uk-f" aria-hidden="true"></svg></div>`],
  ['Vyber si cviky','V knihovně jich je přes 300. Klepni na + a je tvůj.',()=>mob(0,[seg(['Tréninky','Cviky','Knihovna'],2),dva(a(.3,cv('bench','Bench',2,z('mk-p','+')+po(1.9,z('mk-p ok','✓')))),a(.5,cv('squat','Dřep',5,z('mk-p','+')+po(2.4,z('mk-p ok','✓'))))),dva(a(.7,cv('curl','Biceps',4,z('mk-p','+'))),a(.9,cv('pulldown','Kladka',0,z('mk-p','+')+po(2.9,z('mk-p ok','✓')))))])],
  ['Slož si trénink','V posilovně ho pak jen odškrtáváš.',()=>mob(0,[z('mk-k','<small>Dnes je na řadě</small>','<b>Push A</b>'),...['Bench','Tlaky','Triceps'].map((n,i)=>a(.4+i*.25,`<span class="mk-r"><b>${n}</b><span class="mk-uc">${po(1.5+i*.6,'✓')}</span></span>`))])],
  ['Zapiš váhu','Hned uvidíš, jestli jsi lepší než minule.',()=>mob(0,[hl('Bench'),tx('Váha (kg)'),z('mk-w','<span>−</span>',`<b class="usw"><s>60</s><em>62,5</em></b>`,T('<span>+</span>')),a(2.1,z('mk-l','▲ Lepší než minule')),a(2.5,btn('Uložit cvik'))])],
  ['Hlídej si pokrok','Rekordy, váhu i spánek máš na jednom místě.',()=>mob(2,[a(.3,z('mk-c g2 mk-pr',FIG.svg('bench',.8),'<b>Bench press</b>','<strong>92,5 kg</strong>','<small>🏆 nové PR</small>')),z('mk-sp ugr',...[60,78,52,84,72].map((v,i)=>`<i class="${v>=70?'ok':''}" style="height:${v*.6}px;--d:${1.3+i*.18}s"></i>`),'<em></em>')])],
  ['Soutěž s kamarády','Kdo zvedne víc? Pošli jim odkaz a uvidíte.',()=>mob(4,[hl('Bench press'),z('mk-st ust','<span style="height:54px;--d:.8s"><b>2.</b>Honza</span>','<span style="height:80px;--d:1.3s"><b>1.</b>Petra</span>','<span style="height:44px;--d:.4s"><b>3.</b>Karel</span>'),a(2.2,rad('🔥 Série','12 dní','ok'))])],
  ['Je celá tvoje','Barvy, písmo i záložky si nastavíš podle sebe. Návod na všechno najdeš v Nastavení, Průvodce aplikací.',()=>`<div class="uba">${mob(5,[hl('Uživatelské rozhraní'),seg(['Malé','Běžné','Větší'],1),z('mk-q','<span class="k0">Push</span>','<span class="k1">Pull</span>','<span class="k2">Legs</span>'),ob('🎨 Barvy')])}</div>`]];
let i=0,t0=0,zb=DOBA,cas=null,stoj=false,raf=0;
const klid=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,d=()=>$('#ukdlg');
function kresli(){
  const[n,t,o]=S[i],posl=i===S.length-1;
  d().querySelector('.uin').innerHTML=`<div class="upr" aria-hidden="true">${S.map((_,j)=>`<i class="${j<i?'on':j===i?'ted':''}"><b></b></i>`).join('')}</div>
    <div class="row uho">${posl?'':`<button class="bare" data-us aria-label="${stoj?'Přehrávat dál':'Zastavit'}">${stoj?'▶':'❚❚'}</button>`}<span class="x"></span>${posl?'':'<button class="bare" data-ux>Přeskočit</button>'}</div>
    <div class="uob" data-ud>${o()}</div><div class="ute" aria-live="polite"><h2 id="uk-t" tabindex="-1">${n}</h2><p>${t}</p></div>
    <div class="row uta"><button class="x" data-uz ${i?'':'disabled'}>Zpět</button><button class="x go" ${posl?'data-ux':'data-ud'}>${posl?'Jdeme na to':'Další'}</button></div>`;
  d().classList.toggle('stoj',stoj);cancelAnimationFrame(raf);
  const f=$('#uk-f');if(f){const z0=performance.now(),snim=n=>{if(!f.isConnected)return;if(!stoj){const p=((n-z0)%2600)/2600,q=p<.5?p*2:2-p*2;f.innerHTML=FIG.draw('pulldown',q*q*(3-2*q))}if(!klid())raf=requestAnimationFrame(snim)};snim(z0)}
  zb=DOBA;bez()}
// Poslední obrázek sám nezmizí a kdo má v telefonu vypnuté animace, přepíná si sám
function bez(){clearTimeout(cas);if(stoj||klid()||i===S.length-1)return;t0=performance.now();cas=setTimeout(()=>jdi(1),zb)}
function jdi(o){const n=Math.max(0,Math.min(S.length-1,i+o));if(n===i)return;i=n;kresli()}
function pauza(p){if(p===stoj)return;stoj=p;if(p){clearTimeout(cas);zb=Math.max(300,zb-(performance.now()-t0))}else bez();
  d().classList.toggle('stoj',p);const b=d().querySelector('[data-us]');if(b){b.textContent=p?'▶':'❚❚';b.setAttribute('aria-label',p?'Přehrávat dál':'Zastavit')}}
function hraj(po){const g=d();i=0;stoj=false;g.innerHTML='<div class="uin"></div>';kresli();
  g.onclick=e=>{const b=e.target.closest('[data-ux],[data-uz],[data-us],[data-ud]');if(!b)return;const s=b.dataset;if('ux'in s)g.close();else if('uz'in s)jdi(-1);else if('us'in s)pauza(!stoj);else jdi(1)};
  const skryt=()=>{if(document.hidden)pauza(true)};document.addEventListener('visibilitychange',skryt);
  g.onclose=()=>{g.onclose=null;clearTimeout(cas);cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',skryt);g.replaceChildren();po?.()};
  g.showModal();$('#uk-t').focus({preventScroll:true})}
// Jednou a jen v prázdné aplikaci. Kdo už v ní něco má, tomu se nevnucuje.
function poprve(){
  if(store.get('ukazka',0))return;const v=h.stav();if(v==='ne')return store.set('ukazka',1);
  if(v==='cekej'||document.querySelector('dialog[open]'))return;
  store.set('ukazka',1);hraj()}
return{hraj,poprve,pocet:S.length};
};
