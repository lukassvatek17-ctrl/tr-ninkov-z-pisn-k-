/* Video, co aplikace umí (video/ukazka-2.mp4, minuta). Nováčkům se jednou pustí samo při prvním otevření (uvod.js), potom je v Nastavení > Průvodce aplikací.
   Čísla ve videu jsou vymyšlená. Do telefonu se neukládá, stahuje se jen při přehrání. Nové video ulož pod novým názvem, ať prohlížeč nepustí staré. */
const UKAZKA=h=>{
const{$}=h,VIDEO='video/ukazka-2.mp4',CEKEJ=8000;
const d=()=>$('#ukdlg');
// Samo se nepustí bez internetu, při šetření dat a tomu, kdo má v telefonu vypnuté animace
const samo=()=>navigator.onLine!==false&&!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
// po: co potom, i když se video přeskočí nebo nenačte. prvni: pouští se samo při prvním otevření, tedy bez zvuku, a při potížích tiše skončí.
function hraj(po,prvni=false){
  if(prvni&&!samo())return po?.();
  const g=d();let cas=null,chyba=false;
  g.innerHTML=`<div class="ukv"><video playsinline preload="auto" disablepictureinpicture aria-label="Video, co aplikace umí"></video><div class="ukh"><button data-uv></button><button data-ux>${prvni?'Přeskočit':'Zavřít'}</button></div><p class="ukz" role="status">Načítám video…</p><div class="uke" hidden><p>Video se nenačetlo. Jsi připojený k internetu?</p><button class="go tsave" data-ur>Zkusit znovu</button></div><div class="ukp" aria-hidden="true"><i></i></div></div>`;
  const v=g.querySelector('video'),zv=g.querySelector('[data-uv]'),z=g.querySelector('.ukz'),e=g.querySelector('.uke'),li=g.querySelector('.ukp i');
  const zvuk=()=>{zv.textContent=v.muted?'🔇 Zapnout zvuk':'🔊 Vypnout zvuk'};
  const zavri=()=>{if(g.open)g.close()};
  const spatne=()=>{if(chyba||!g.open)return;clearTimeout(cas);if(prvni)return zavri();chyba=true;v.pause();z.hidden=true;e.hidden=false};
  // Čeká se jen na začátek a na zaseknutí, ne když si člověk video sám zastavil
  const hlidej=()=>{clearTimeout(cas);if(!chyba){z.hidden=false;cas=setTimeout(spatne,CEKEJ)}},jede=()=>{clearTimeout(cas);z.hidden=true};
  // Se zvukem prohlížeč pustí video jen po klepnutí. Když to odmítne, zkusí se bez něj a nakonec se čeká na klepnutí.
  const pust=()=>v.play().catch(x=>{if(!g.open||x?.name!=='NotAllowedError')return;if(!v.muted){v.muted=true;return pust()}jede();z.textContent='▶ Klepni a video se pustí';z.hidden=false});
  const start=()=>{chyba=false;e.hidden=true;z.textContent='Načítám video…';v.src=VIDEO;hlidej();pust()};
  v.onplaying=jede;v.onwaiting=hlidej;v.onerror=spatne;v.onvolumechange=zvuk;v.onended=zavri;
  v.ontimeupdate=()=>{li.style.transform=`scaleX(${v.duration?v.currentTime/v.duration:0})`};
  g.onclick=x=>{const b=x.target.closest('button'),s=b?.dataset;if(!b){if(chyba)return;if(v.paused)pust();else v.pause();return}
    if('ux'in s)zavri();else if('uv'in s){v.muted=!v.muted;if(v.paused)pust()}else if('ur'in s)start()};
  const skryt=()=>{if(document.hidden)v.pause();else if(!chyba)pust()};document.addEventListener('visibilitychange',skryt);
  g.onclose=()=>{g.onclose=null;clearTimeout(cas);document.removeEventListener('visibilitychange',skryt);v.onerror=null;v.pause();v.removeAttribute('src');v.load();g.replaceChildren();po?.()};
  v.muted=prvni;zvuk();g.showModal();g.querySelector('[data-ux]').focus({preventScroll:true});start()}
return{hraj};
};
