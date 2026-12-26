/* Záloha a obnovení: jeden textový soubor se všemi cviky, tréninky a vahami. */
const ZALOHA=h=>{
const{$,esc,store,toast,today,pl,flush,pending}=h,APP='treninkovy-zapisnik';
let found=null,file=null;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const DAY=864e5;
async function build(){
  await flush();const d=await ULOZISTE.dump();
  // Kdyby se něco ještě nestihlo uložit, přidá se to do zálohy taky.
  for(const[id,l]of Object.entries(pending())){const t=id.startsWith('telo-'),c=t?'telo':'cviky',k=t?id.slice(5):id;d[c][k]={...(d[c][k]||{}),log:{...(d[c][k]?.log||{}),...l}}}
  return JSON.stringify({aplikace:APP,verze:1,vytvoreno:new Date().toISOString(),...d});
}
function parse(text){
  let j;const a=text.indexOf('{'),b=text.lastIndexOf('}');
  try{j=JSON.parse(text.slice(a,b+1))}catch{throw'Tohle není celá záloha zápisníku. Zkus vybrat jiný soubor.'}
  if(j?.aplikace!==APP||!obj(j.cviky)||!obj(j.telo))throw'Tohle není záloha Tréninkového zápisníku.';
  // Verze 2 je doplněk: jen pár cviků k vrácení. Starší aplikace ho odmítne, takže jím nejde omylem nahradit všechno.
  if(j.verze!==1&&!(j.verze===2&&j.doplnek))throw'Záloha je z novější verze. Zavři aplikaci, otevři ji znovu a zkus to ještě jednou.';
  for(const c of['cviky','telo'])for(const[id,v]of Object.entries(j[c]))if(!/^[\w-]{1,64}$/.test(id)||!obj(v)||v.log!=null&&!obj(v.log)||c==='cviky'&&typeof v.name!=='string'&&!v.smazano)throw'Záloha je poškozená, nic jsem nezměnil.';
  return j;
}
const count=d=>{const days=new Set();for(const v of Object.values(d.cviky))for(const[k,e]of Object.entries(v.log||{}))if(e)days.add(k);
  return{c:Object.values(d.cviky).filter(v=>!v.smazano).length,t:days.size,w:Object.values(d.telo.vaha?.log||{}).filter(x=>typeof x==='number').length}};
const say=n=>`${pl(n.c,'cvik','cviky','cviků')}, ${pl(n.t,'den s tréninkem','dny s tréninkem','dnů s tréninkem')} a ${pl(n.w,'vážení','vážení','vážení')}`;
// Vrácení cviků z doplňku: smazaný se vrátí i s hodnotami z tabulky, skrytý se ukáže, nic jiného se nezmění a nic nevznikne dvakrát
const jm=x=>String(x??'').trim().toLowerCase();
const cil=(cur,id,v)=>cur[id]&&!cur[id].smazano?id:Object.keys(cur).find(k=>!cur[k].smazano&&jm(cur[k].name)===jm(v.name))||id;
async function vrat(){
  const cur=(await ULOZISTE.dump()).cviky,l=Object.entries(found.cviky).filter(([,v])=>!v.smazano).map(([id,v])=>[cil(cur,id,v),v]);
  try{await ULOZISTE.apply(l.map(([id,v])=>['cviky',id,o=>!o||o.smazano?{...v,hidden:false}:o.hidden||!o.base&&v.base?{...o,hidden:false,base:o.base||v.base||null}:o]))}catch{$('#z-err').textContent='Nepovedlo se to uložit. Zkontroluj, jestli je v telefonu volné místo.';return}
  dl.close();h.zpet(l[0][0]);toast(l.length===1?'Cvik je v Moje cviky':'Cviky jsou v Moje cviky');
}
const age=()=>{const t=store.get('zaloha',0);return t?Math.floor((Date.now()-t)/DAY):null};
const ago=()=>{const a=age();return a===null?'Zatím jsi nezálohoval.':'Naposledy: '+(a<1?'za posledních 24 hodin.':`před ${a} ${a===1?'dnem':'dny'}.`)};
const dl=$('#zdlg');
async function open(){
  found=null;file=null;const n=count(await ULOZISTE.dump()),has=n.c||n.t||n.w;
  dl.innerHTML=`<h2 style="margin-top:0">Záloha</h2>${has?`${h.ucet().me()?'<p>Zápisy se ukládají na účet. Záloha je pojistka navíc.</p>':'<p>Všechno je uložené jen v tomhle telefonu. Zálohu si pošli třeba na Disk nebo do e-mailu, ať o zápisy nepřijdeš, když telefon ztratíš. Nebo si v Nastavení založ účet a bude se to ukládat samo.</p>'}<p class="dim note">${ago()}</p>
  <button class="go tsave" data-z="share" hidden>Poslat zálohu</button><button class="tsave" data-z="down">Stáhnout do telefonu</button><h2>Obnovit ze zálohy</h2>`:'<p>Vyber soubor se zálohou a aplikace z něj načte cviky, tréninky i váhy.</p>'}
  <button class="${has?'':'go '}tsave" data-z="pick">Vybrat soubor se zálohou</button><input type="file" id="z-f" hidden>
  <details><summary>Soubor nejde vybrat?</summary><label class="f">Vlož sem celý text zálohy<textarea id="z-t" rows="3"></textarea></label><button class="tsave" data-z="text">Načíst vložený text</button></details>
  <p id="z-err" class="er" role="alert"></p><div id="z-ok"></div><button class="bare" data-z="close">Zavřít</button>`;
  $('#z-f').onchange=async e=>{const x=e.target.files[0];e.target.value='';if(x)check(await x.text())};
  if(!dl.open)dl.showModal();
  if(has){file=await make();
    const b=$('[data-z=share]',dl);if(b)b.hidden=!navigator.canShare?.({files:[file]})}
}
const make=async()=>new File([await build()],`zapisnik-zaloha-${today()}.txt`,{type:'text/plain'});
const done=()=>{store.set('zaloha',Date.now());h.redraw()};
const save=f=>{const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);done();toast('Záloha je ve Stažených souborech')};
async function check(text){
  const er=$('#z-err'),ok=$('#z-ok');er.textContent='';ok.innerHTML='';
  try{found=parse(text)}catch(e){found=null;er.textContent=typeof e==='string'?e:'Soubor nejde přečíst.';return}
  if(found.doplnek){const l=Object.values(found.cviky).filter(v=>!v.smazano);if(!l.length){er.textContent='V souboru žádný cvik není.';return}
    ok.innerHTML=`<div class="verdict"><b>${l.length===1?'Cvik':'Cviky'} k vrácení</b>${l.map(v=>`${esc(v.name)} (${esc(v.group||'')})`).join('<br>')}</div><button class="go tsave" data-z="vrat">Vrátit do Moje cviky</button><p class="dim note">Ostatní cviky a zápisy zůstanou, jak jsou.</p>`;ok.scrollIntoView({block:'nearest'});return}
  const cur=await ULOZISTE.dump(),back=Object.keys(cur.cviky).filter(id=>cur.cviky[id].smazano&&found.cviky[id]&&!found.cviky[id].smazano).length,now=count(cur),has=now.c||now.t||now.w,made=new Date(found.vytvoreno);
  ok.innerHTML=`<div class="verdict"><b>Záloha je v pořádku</b>${isNaN(made)?'':`Z ${esc(made.toLocaleDateString('cs-CZ'))}. `}Obsahuje ${say(count(found))}.</div>`+
  (has?`<button class="go tsave" data-z="merge">Doplnit, co v telefonu chybí</button><p class="dim note">Zápisy v telefonu zůstanou, jak jsou.</p><button class="tsave" data-z="replace">Nahradit vším ze zálohy</button><p class="dim note">V telefonu máš teď ${say(now)}. Nahradí se.${back?` Vrátí se i ${pl(back,'cvik, který jsi smazal','cviky, které jsi smazal','cviků, které jsi smazal')}.`:''}</p>`:'<button class="go tsave" data-z="replace">Načíst do telefonu</button>');
  ok.scrollIntoView({block:'nearest'});
}
const reload=m=>{store.set('zprava',m);location.hash='cviky';location.reload()};
async function use(replace){
  try{if(!replace)await flush();await ULOZISTE.restore(found,replace)}catch{$('#z-err').textContent='Obnovení se nepovedlo, nic se nezměnilo. Zkontroluj, jestli je v telefonu volné místo.';return}
  // Rozepsané hodnoty patřily ke stavu před obnovou
  if(replace)for(const k of['pending','drafts'])store.set(k,{});
  store.set('sestava',null);navigator.storage?.persist?.().catch(()=>{});reload('obnoveno');
}
dl.addEventListener('click',async e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z;
  if(z==='close')return dl.close();
  if(z==='pick')return $('#z-f').click();
  if(z==='text')return check($('#z-t').value);
  if(z==='vrat'){b.disabled=true;await vrat();b.disabled=false;return}
  if(z==='merge'||z==='replace'){b.disabled=true;await use(z==='replace');b.disabled=false;return}
  if(!file)return;
  if(z==='share'){try{await navigator.share({files:[file],title:'Záloha zápisníku'});done();dl.close();toast('Záloha odeslána')}catch(x){if(x?.name!=='AbortError')$('#z-err').textContent='Odeslání nejde spustit. Použij Stáhnout do telefonu.'}return}
  if(z==='down'){save(file);dl.close()}
});
function hello(){if(store.get('zprava',null)==='obnoveno'){store.set('zprava',null);toast('Záloha načtena',async()=>{await ULOZISTE.undo();reload('')})}}
return{open,hello};
};
