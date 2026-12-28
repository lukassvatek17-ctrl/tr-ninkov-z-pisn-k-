/* Přetahování prstem: podržením položky se zvedne a jde přesunout, za úchyt (data-grip) hned. Obyčejné posouvání a klepnutí funguje dál.
   seznamy: [{sel: výběr seznamu, item: výběr položek v něm, done(z, na, seznam), mala: 1 zmenší položky při tažení, rada: 1 je řádek, který jde posouvat do strany, krome: výběr míst, odkud se netáhne}]; z a na jsou pořadí mezi položkami.
   menu: {najdi(prvek), otevri(co)} pro podržení a puštění bez tažení; funguje i tam, kde se nic nepřesouvá. */
const TAZENI=(seznamy,menu)=>{
const DRZ=380,HNUTI=9;let p=null,klid=0;
const najdi=t=>{for(const s of seznamy){const ul=t.closest?.(s.sel);if(!ul)continue;const li=[...ul.querySelectorAll(s.item)].find(x=>x.contains(t));if(li)return{s,ul,li}}return null};
const bod=e=>[e.clientX+scrollX+(p?.sl||0),e.clientY+scrollY],mista=l=>l.map(x=>{const r=x.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}});
function zvedni(){
  const l=[...p.ul.querySelectorAll(p.s.item)];if(!p.ul.isConnected||l.length<2)return p.c&&!p.hnul?drz():konec();
  p.drzi=false;p.c?.el.classList.remove('drzi');
  // Velké karty se na chvíli smrsknou na nadpis, ať je vidět, kam je dát. Zvednutá zůstane pod prstem.
  if(p.s.mala){p.y0=scrollY;p.ul.classList.add('mala');const r=p.li.getBoundingClientRect();scrollBy(0,r.top+r.height/2-p.cy)}
  // Položky mimo obrazovku mají do první kresby jen odhadnutou výšku (content-visibility). Při tažení platí skutečná a zvednutá zůstane pod prstem.
  {const y=p.li.getBoundingClientRect().top;p.ul.classList.add('tahne');const o=p.li.getBoundingClientRect().top-y,s=scrollY;if(o&&!p.s.mala){scrollBy(0,o);p.bod[1]+=scrollY-s}}
  p.l=l;p.z=p.na=l.indexOf(p.li);p.m=mista(l);p.sl0=p.ul.scrollLeft;p.sl=0;p.slm=p.ul.scrollWidth-p.ul.clientWidth;
  // Posun se zadává v jednotkách prvku, které zvětšení písma mění
  p.li.style.transform='translateY(100px)';p.k=(p.li.getBoundingClientRect().top+scrollY-p.m[p.z].y)/100||1;p.li.style.transform='';
  p.mriz=p.m.some((a,i)=>p.m.some((b,j)=>j>i&&Math.abs(a.y-b.y)<4));p.zvednuto=true;if(p.s.mala){p.bod=[p.sx+scrollX,p.cy+scrollY];p.b0=[p.bod[0],p.m[p.z].y+p.m[p.z].h/2];p.my=p.cy}else p.b0=p.bod;
  p.ul.classList.add('tahne');p.li.classList.add('tah');getSelection()?.removeAllRanges();navigator.vibrate?.(18);p.raf=requestAnimationFrame(jed);posun()}
// Podržené místo: počká na puštění. Velká karta se zvedne až při pohybu, ať při pouhém podržení neposkočí
function drz(){p.drzi=true;p.c.el.classList.add('drzi');getSelection()?.removeAllRanges();navigator.vibrate?.(18)}
function posun(){
  if(p.s.rada)return posunR();
  const{m,z,l}=p,dx=p.mriz?p.bod[0]-p.b0[0]:0,dy=p.bod[1]-p.b0[1],cx=m[z].x+m[z].w/2+dx,cy=m[z].y+m[z].h/2+dy;let na=z;
  if(p.mriz){let d=1/0;m.forEach((r,i)=>{const q=Math.hypot(r.x+r.w/2-cx,r.y+r.h/2-cy);if(q<d){d=q;na=i}})}
  else if(p.my===undefined||Math.abs(p.cy-p.my)>HNUTI){p.my=undefined;const nad=m[z].y+dy,pod=nad+m[z].h;for(let i=0;i<z;i++)if(nad<m[i].y+m[i].h/2){na=i;break}if(na===z)for(let i=l.length-1;i>z;i--)if(pod>m[i].y+m[i].h/2){na=i;break}}
  p.na=na;const por=l.map((_,i)=>i);por.splice(z,1);por.splice(na,0,z);let y=m[0].y;
  por.forEach((i,j)=>{const c=p.mriz?m[j]:{x:m[i].x,y};if(!p.mriz)y+=m[i].h+(j<l.length-1?m[j+1].y-m[j].y-m[j].h:0);if(i!==z)l[i].style.transform=c.x===m[i].x&&Math.abs(c.y-m[i].y)<1?'':`translate(${(c.x-m[i].x)/p.k}px,${(c.y-m[i].y)/p.k}px)`;else p.cil=c});
  p.li.style.transform=`translate(${dx/p.k}px,${dy/p.k}px) scale(1.03)`}
// Řádek, který jde posouvat do strany: políčka jsou různě široká, proto se skládají za sebe. Nahoru a dolů se netáhne.
function posunR(){
  const{m,z,l}=p,dx=p.bod[0]-p.b0[0],a=m[z].x+dx,b=a+m[z].w;let na=z;
  for(let i=0;i<z;i++)if(a<m[i].x+m[i].w/2){na=i;break}if(na===z)for(let i=l.length-1;i>z;i--)if(b>m[i].x+m[i].w/2){na=i;break}
  p.na=na;const por=l.map((_,i)=>i);por.splice(z,1);por.splice(na,0,z);let x=m[0].x;
  por.forEach((i,j)=>{if(i!==z)l[i].style.transform=Math.abs(x-m[i].x)<1?'':`translateX(${(x-m[i].x)/p.k}px)`;x+=m[i].w+(j<l.length-1?m[j+1].x-m[j].x-m[j].w:0)});
  p.li.style.transform=`translateX(${dx/p.k}px) scale(1.03)`}
// U kraje obrazovky se stránka posouvá sama, ale až když prst míří ke kraji
function jed(){
  if(!p?.zvednuto)return;if(!p.ul.isConnected)return konec();
  if(p.s.rada){const r=p.ul.getBoundingClientRect(),x=p.cx,v=x<r.left+46&&x<p.sx-12?-(r.left+46-x)/5:x>r.right-46&&x>p.sx+12?(x-r.right+46)/5:0;
    if(v){p.ul.scrollLeft=Math.max(0,Math.min(p.slm,p.ul.scrollLeft+Math.max(-12,Math.min(12,v))));const s=p.ul.scrollLeft-p.sl0;if(s!==p.sl){p.bod=[p.bod[0]+s-p.sl,p.bod[1]];p.sl=s;posunR()}}
    p.raf=requestAnimationFrame(jed);return}
  const y=p.cy,h=innerHeight-90,v=y<110&&y<p.sy-12?-(110-y)/9:y>h-60&&y>p.sy+12?(y-h+60)/9:0;
  if(v){const s=scrollY;scrollBy(0,Math.max(-14,Math.min(14,v)));if(scrollY!==s){p.bod=[p.bod[0],p.cy+scrollY];posun()}}
  p.raf=requestAnimationFrame(jed)}
function konec(ulozit){
  if(!p)return;const q=p;p=null;clearTimeout(q.t);if(q.drzi){q.c.el.classList.remove('drzi');klid=performance.now()+250}if(!q.zvednuto)return;cancelAnimationFrame(q.raf);klid=performance.now()+250;
  for(const x of q.l)x.style.transform='';q.ul.classList.remove('tahne','mala');q.li.classList.remove('tah');
  const jo=ulozit&&q.na!==q.z&&q.ul.isConnected;if(jo)q.s.done(q.z,q.na,q.ul,q.l);
  if(q.s.mala){if(jo&&q.li.isConnected)scrollBy(0,q.li.getBoundingClientRect().top-Math.max(120,Math.min(q.cy-40,innerHeight*.5)));else scrollTo(0,q.y0)}}
document.addEventListener('pointerdown',e=>{if(p)return konec();if(!e.isPrimary||e.button)return;if(e.target.closest?.('input,select,textarea'))return;let n=najdi(e.target);if(n?.s.krome&&e.target.closest(n.s.krome))n=null;const c=menu?.najdi(e.target);if(!n&&!c)return;
  p={...n,c,cx:e.clientX,id:e.pointerId,bod:bod(e),cy:e.clientY,sx:e.clientX,sy:e.clientY};if(e.target.closest('[data-grip]'))zvedni();else p.t=setTimeout(n&&!(n.s.mala&&c)?zvedni:drz,DRZ)});
document.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;p.cx=e.clientX;p.cy=e.clientY;p.bod=bod(e);if(Math.hypot(p.cx-p.sx,p.cy-p.sy)>HNUTI)p.hnul=true;if(p.zvednuto)posun();else if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>HNUTI)p.drzi&&p.ul?zvedni():konec()});
document.addEventListener('pointerup',e=>{if(!p||e.pointerId!==p.id)return;const c=(p.zvednuto||p.drzi)&&!p.hnul&&p.c;konec(!c);if(c)menu.otevri(c)});document.addEventListener('pointercancel',e=>{if(p&&e.pointerId===p.id)konec()});
document.addEventListener('touchmove',e=>{if(p?.zvednuto||p?.drzi&&p.ul)e.preventDefault()},{passive:false});
document.addEventListener('scroll',()=>{if(p&&!p.zvednuto)konec()},{passive:true});
document.addEventListener('contextmenu',e=>{if(p||performance.now()<klid)e.preventDefault()});
document.addEventListener('dragstart',e=>{if(p)e.preventDefault()});
// Puštění po přesunu není klepnutí
document.addEventListener('click',e=>{if(performance.now()<klid){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&p?.zvednuto){e.preventDefault();return konec()}
  const g=e.target.closest?.('[data-grip]'),o={ArrowUp:-1,ArrowDown:1}[e.key];if(!g||!o)return;const n=najdi(g);if(!n)return;e.preventDefault();const l=[...n.ul.querySelectorAll(n.s.item)],z=l.indexOf(n.li),na=z+o;if(na<0||na>=l.length)return;
  n.s.done(z,na,n.ul,l);document.querySelectorAll(n.s.sel+' [data-grip]')[na]?.focus({preventScroll:true})});
};
// Seznam s položkou přesunutou z místa a na místo b
const presun=(l,a,b)=>{const x=[...l];x.splice(b,0,x.splice(a,1)[0]);return x};
