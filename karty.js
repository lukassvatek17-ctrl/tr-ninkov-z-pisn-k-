/* Pořadí karet na záložkách. Kartu obalí KARTA('obrazovka:karta', html), po každém překreslení ji KARTY srovná podle uloženého pořadí.
   Ukládá se do telo/rozhrani pod klíčem kp_<obrazovka> jako názvy karet oddělené svislou čárou. Co není karta, zůstává na svém místě. */
// sou: pár slov nebo číslo vedle nadpisu, když je karta sbalená (čistý text)
const KARTA=(id,html,sou='')=>html&&html.trim()?`<div class="krt" data-karta="${id}"${sou===''?'':` data-sou="${String(sou).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"`}>${html}</div>`:'';
const KARTY=h=>{
const cisty=k=>k.replaceAll('|',' '),jm=x=>cisty(x.dataset.karta.slice(x.dataset.karta.indexOf(':')+1)),ulozene=o=>(h.get('kp_'+o)||'').split('|').filter(Boolean);
// Nová karta, kterou uložené pořadí nezná, přijde za tu, za kterou je v původním pořadí
function serad(l,o){const u=ulozene(o);if(!u.length)return l;
  const v=u.filter(k=>l.includes(k));l.forEach((k,i)=>{if(!u.includes(k))v.splice(i?v.indexOf(l[i-1])+1:0,0,k)});return v}
function srovnej(p){
  const deti=[...p.children],k=deti.filter(x=>x.dataset.karta);if(!k.length)return;const o=k[0].dataset.karta.split(':')[0];if(p.dataset.karty!==o)p.dataset.karty=o;
  const l=k.map(jm),v=serad(l,o);if(v.every((x,i)=>x===l[i]))return;
  const by=new Map(k.map(x=>[jm(x),x])),cil=deti.map(x=>x.dataset.karta?by.get(v.shift()):x);
  // Přesun v dokumentu by shodil kurzor a posunutí grafů do strany
  const f=document.activeElement,fok=p.contains(f)?f:null,pos=k.flatMap(x=>[...x.querySelectorAll('.wbars,.tw,.plot,.vos,.chips')]).filter(x=>x.scrollLeft).map(x=>[x,x.scrollLeft]);
  cil.forEach((x,i)=>{if(p.children[i]!==x)p.insertBefore(x,p.children[i])});
  for(const[x,s]of pos)x.scrollLeft=s;if(fok&&document.activeElement!==fok)fok.focus({preventScroll:true})}
const vse=()=>{for(const p of new Set([...document.querySelectorAll('#app [data-karta]')].map(x=>x.parentElement)))srovnej(p);h.po?.()};
new MutationObserver(vse).observe(document.getElementById('app'),{childList:true,subtree:true});
function presunuto(a,b,p,l){const o=p.dataset.karty;presunL(o,l.map(jm),a,b,h.zaklad(o),vse)}
// o: název seznamu, z0: co je vidět, zaklad: celý seznam v původním pořadí, po: překreslení
function presunL(o,z0,a,b,zaklad,po){
  const stare=h.get('kp_'+o)||null,z=z0.map(cisty),n=presun(z,a,b),u=ulozene(o);
  // Karty, které teď nejsou vidět, si svoje místo nechají
  const celek=serad([...new Set([...(zaklad||z).map(cisty),...u])],o);let i=0;const novy=celek.map(k=>z.includes(k)?n[i++]:k);
  const dej=v=>{h.put('kp_'+o,v);po()};dej(novy.join('|'));h.toast('Pořadí uložené',()=>dej(stare))}
// Stejné pořadí pro seznam, ze kterého se vykreslí jen část
const dle=(l,klic,o)=>{const by=new Map(l.map(x=>[cisty(klic(x)),x]));return serad([...by.keys()],o).map(k=>by.get(k))};
return{vse,dle,presunuto,presunL,zmenene:()=>h.klice().filter(k=>k.startsWith('kp_'))};
};
