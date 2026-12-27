/* Nabídka po podržení partie (Záda, Ramena…) nebo políčka v Knihovně (Vše, Nejčastější, Doma…): barva, cviky z Knihovny a skrytí.
   Skrýt jde dvojím způsobem, v telo/nastaveni jako ostatní vypínače: x_g<pořadí> = partie není vidět nikde, x_kn<pořadí nebo písmeno> = jen políčko v Knihovně.
   Nic se nemaže: zápisy, tréninky i součty počítají dál se vším a hledání cvik najde. Doma s vlastní vahou ukazuje svoje cviky i ze skrytých partií. */
const PARTIE=h=>{
const{GROUPS,VSE,TOPS,DOMA,VLAST,toast,telo}=h,Z={[VSE]:'a',[TOPS]:'t',[DOMA]:'d',[VLAST]:'v'},je=g=>GROUPS.includes(g),kl=g=>'g'+GROUPS.indexOf(g),kn=g=>'kn'+(je(g)?GROUPS.indexOf(g):Z[g]);
const skr=g=>je(g)&&telo.hid(kl(g)),knS=g=>skr(g)||(je(g)||g in Z)&&telo.hid(kn(g)),vsechny=()=>[VSE,TOPS,DOMA,...GROUPS,...(h.vlastni()?[VLAST]:[])];
// Políčka v Knihovně, aspoň jedno zůstane vždycky
const vKn=()=>{const l=vsechny().filter(g=>!knS(g));return l.length?l:[VSE]},kde=g=>{const l=vKn();return l.includes(g)?g:l[0]};
const vKnihovne=(vybrane,g)=>vybrane===DOMA||!knS(g);
const skryte=()=>GROUPS.filter(skr),skryteKn=()=>vsechny().filter(g=>knS(g)&&!skr(g)),pocet=()=>skryte().length+skryteKn().length;
const uloz=m=>{h.putAll(m.map(([k,on])=>['telo-nastaveni','x_'+k,on?1:null]));h.kresli()};
const zmen=(l,on,text)=>{const m=l.filter(k=>!!telo.hid(k)!==!!on);if(!m.length)return;uloz(m.map(k=>[k,on]));toast(text,()=>uloz(m.map(k=>[k,!on])))};
const jen=g=>zmen(vsechny().filter(x=>x!==g).map(kn),1,`V Knihovně je teď jen ${g}`);
const vse=()=>zmen([...GROUPS.map(kl),...vsechny().map(kn),kn(VLAST)],0,'Všechno je zase vidět');
function okno(){const a=skryte(),b=skryteKn();if(!pocet())return;
  h.okno('Skryté partie','Klepni a bude to zase vidět. Zápisy zůstaly.',[...(pocet()>1?[{i:'vr',t:'Vrátit všechno',f:vse}]:[]),...a.map(g=>({i:'vr',t:'Vrátit '+g,s:'Skryté v celé aplikaci',f:()=>zmen([kl(g)],0,`Zase vidět: ${g}`)})),...b.map(g=>({i:'vr',t:'Vrátit '+g,s:'Skryté jen v Knihovně',f:()=>zmen([kn(g)],0,`Zase v Knihovně: ${g}`)}))])}
function misto(t){const b=t.closest('[data-partie],#chips [data-g],.vch button');if(!b)return null;const d=b.dataset,g=d.partie||d.g||d.pkg||d.kkg||d.wkg,k=b.matches('.vch button')||h.knihovna()&&!!b.closest('#chips,.knh');return je(g)||k&&g in Z?{b,g,k}:null}
function menu(t){const m=t.closest&&misto(t);if(!m)return null;const{b,g,k}=m;
  return{el:b,me:()=>{const n=pocet(),l=[];
    if(je(g)){l.push({i:'ba',t:'Změnit barvu',s:'Hned všude, kde partie je',f:()=>h.barvy().okno(kl(g))});
      if(h.barvy().vlastni(kl(g)))l.push({i:'vr',t:'Vrátit původní barvu',f:()=>h.barvy().puvodni(kl(g))});
      if(!k&&!b.closest('dialog')&&!knS(g))l.push({i:'pl',t:'Přidat cviky z Knihovny',f:()=>h.doKnihovny(g)})}
    if(k&&!knS(g)&&vKn().length>1)l.push({i:'sk',t:'Skrýt v Knihovně',s:je(g)?'V Moje cviky partie zůstane':'Políčko zmizí, cviky najdeš hledáním',f:()=>zmen([kn(g)],1,`${g}: v Knihovně skryté`)},{i:'mi',t:'Nechat v Knihovně jen tohle',s:'Ostatní políčka se skryjí, kdykoliv je vrátíš',f:()=>jen(g)});
    if(je(g))l.push(skr(g)?{i:'vr',t:'Vrátit partii',f:()=>zmen([kl(g)],0,`Zase vidět: ${g}`)}:{i:'sk',t:k?'Skrýt v celé aplikaci':'Skrýt partii',s:'Zmizí i s cviky. Zápisy a tréninky zůstanou, kdykoliv ji vrátíš',f:()=>zmen([kl(g)],1,`${g}: skryté. Vrátíš přes Skryté partie.`)});
    if(n)l.push({i:'vr',t:`Skryté partie (${n})`,dal:1,f:okno});
    return{n:g,obr:je(g)?`<span class="mini ${kl(g)}">${h.kresba(g)}</span>`:'',t:je(g)?'Základní nastavení partie':'Políčko v Knihovně',l}}}}
// Tlačítko všude tam, kde kvůli skrytí něco chybí. V Moje cviky jen kvůli tomu, co je skryté všude.
const tlac=(knih,c='tsave')=>{const n=knih?pocet():skryte().length;return n?`<button class="${c}" data-spa>Skryté partie (${n})</button>`:''};
return{skr,vKn,kde,vKnihovne,okno,menu,tlac,klic:kn,vsechny};
};
