/* Vlastní druhy tréninku: název a barva, které si člověk přidá v Novém tréninku vedle Push, Pull a dalších.
   Ukládají se do telo/druhy podle id: {n název, b #rrggbb, s: [dřívější názvy], x: 1 = smazaný}. Trénink, den i plán si drží název druhu, jaký měl v tu chvíli,
   proto se po přejmenování pozná podle dřívějších názvů. Smazaný druh se nenabízí, ale tréninkům, které ho mají, název a barva zůstanou.
   Třída barvy je kd<id>, styl pro ni se vytváří tady. Kamarádům se posílá jen „Jiný“ bez barvy, vlastní název ne. */
const DRUHY=h=>{
const{$,esc,toast,plain}=h,MAX=12,HEX=/^#[0-9a-f]{6}$/i,ID=/^[a-z0-9]{3,20}$/;
const raw=()=>h.raw('druhy'),c=n=>plain(String(n||'').trim()),tr=id=>'kd'+id;
const vse=()=>Object.entries(raw()).filter(([id,v])=>ID.test(id)&&v&&typeof v.n==='string'&&v.n&&HEX.test(v.b)).map(([id,v])=>({id,...v,s:Array.isArray(v.s)?v.s:[]})),zive=()=>vse().filter(x=>!x.x);
// Podle názvu: nejdřív ten, co se tak jmenuje teď, potom smazaný a nakonec přejmenovaný
const najdi=n=>{if(!n)return null;const k=c(n),l=vse(),J=l.filter(x=>c(x.n)===k);return J.find(x=>!x.x)||J[0]||l.find(x=>x.s.some(y=>c(y)===k))||null};
const jm=n=>najdi(n)?.n||n,trida=n=>{const x=najdi(n);return x?tr(x.id):''};
let css='';
function apply(){
  const t=vse().map(x=>{const b=h.citelna(x.b);return`.${tr(x.id)}{--kc:${b}}.plans .${tr(x.id)}{--d1:color-mix(in srgb,${b},#fff 18%);--d2:color-mix(in srgb,${b},#000 14%)}`}).join('');
  if(t===css)return;css=t;let e=$('#kdcss');if(!e){e=document.createElement('style');e.id='kdcss';document.head.append(e)}e.textContent=t}
const uloz=(id,v)=>{h.put('telo-druhy',id,v);apply()},cisty=({id,...v})=>v;
/* Okno pro nový druh i pro úpravu (id). hotovo(název) se zavolá po uložení. */
function okno(id,hotovo){
  const o=id?vse().find(x=>x.id===id):null,g=$('#ydlg'),P=h.odstiny();if(id&&!o)return;if(!o&&zive().length>=MAX)return toast(`Vlastních druhů může být nejvýš ${MAX}`);
  let b=o?.b||P.find(x=>!vse().some(y=>y.b===x)&&!h.obsazene().includes(x))||P[0];
  g.innerHTML=`<h2 id="y-t" style="margin-top:0">${o?'Upravit druh':'Nový druh tréninku'}</h2><label class="f">Název<input id="dr-n" maxlength="20" autocomplete="off" placeholder="Třeba Box" value="${esc(o?.n||'')}"></label><p id="dr-e" class="er" role="alert"></p>
    <div class="f" id="dr-l">Barva</div><div id="dr-u"></div><div class="bvp" role="group" aria-labelledby="dr-l">${P.map(y=>`<button type="button" data-drb="${y}" style="background:${y}" aria-label="Odstín ${y}"></button>`).join('')}</div>
    <label class="f bvi">Vlastní odstín<input type="color" id="dr-c" value="${b}"></label>${o?'<p class="dim note">Změní se všude, kde tenhle druh máš.</p>':''}
    <div class="row" style="margin-top:14px"><button class="x" data-dr="ven">Zrušit</button><button class="x go" data-dr="ano">${o?'Uložit':'Přidat'}</button></div>${o&&!o.x?'<button class="bare rmday" data-dr="smaz">Smazat druh</button>':''}`;
  const kresli=()=>{$('#dr-u').innerHTML=`<span class="bvu"><span class="bvk" style="background:${h.citelna(b)}">${esc($('#dr-n').value.trim()||'Název')}</span></span>`;for(const y of g.querySelectorAll('[data-drb]'))y.setAttribute('aria-pressed',y.dataset.drb===b);$('#dr-c').value=b};kresli();
  g.oninput=e=>{if(e.target.id==='dr-c')b=e.target.value;$('#dr-e').textContent='';kresli()};
  g.addEventListener('close',()=>{g.oninput=null},{once:true});
  g.onclick=e=>{const s=e.target.closest('button')?.dataset;if(!s)return;if(s.drb){b=s.drb;return kresli()}if(s.dr==='ven')return g.close();
    if(s.dr==='smaz'){g.close();return smaz(id)}if(s.dr!=='ano')return;
    const n=$('#dr-n').value.replace(/\s+/g,' ').trim(),er=t=>{$('#dr-e').textContent=t;$('#dr-n').focus()};
    if(!n)return er('Napiš název.');if(h.obsazeno(n)||zive().some(x=>x.id!==id&&c(x.n)===c(n)))return er('Takový druh už tu je. Zkus jiný název.');
    g.close();
    if(o){const S=[...new Set([...o.s,...(c(o.n)!==c(n)?[o.n]:[])])].filter(x=>c(x)!==c(n)).slice(-20),{x:_,...r}=cisty(o);uloz(id,{...r,n,b,s:S});h.redraw();hotovo?.(n);return toast('Druh uložený',()=>{uloz(id,c(o.n)===c(n)?cisty(o):{...cisty(o),s:[...o.s,n]});h.redraw();hotovo?.(o.n)})}
    // Dřív smazaný druh stejného jména se obnoví, ať na něj navážou staré tréninky
    const z=vse().find(x=>x.x&&c(x.n)===c(n)),k=z?.id||Date.now().toString(36)+Math.random().toString(36).slice(2,5);uloz(k,{n,b,s:z?.s||[]});h.redraw();hotovo?.(n);toast(`Druh přidaný: ${n}`)};
  g.showModal();if(!o)$('#dr-n').focus()}
function smaz(id){const o=vse().find(x=>x.id===id);if(!o)return;uloz(id,{...cisty(o),x:1});h.redraw();toast(`Druh ${o.n} smazaný. Tréninkům, které ho mají, zůstane.`,()=>{uloz(id,cisty(o));h.redraw()})}
// Podržení vlastního druhu v Novém tréninku
function menu(t){
  const b=t.closest('[data-ptyp]'),x=b&&zive().find(y=>tr(y.id)===trida(b.dataset.ptyp));if(!x)return null;
  return{el:b,me:()=>({obr:'',n:x.n,t:'Tvůj vlastní druh tréninku',l:[{i:'up',t:'Upravit název a barvu',f:()=>okno(x.id)},{i:'sm',t:'Smazat druh',s:'Tréninkům, které ho mají, zůstane',z:1,f:()=>smaz(x.id)}]})}}
return{zive,najdi,jm,trida,je:n=>!!najdi(n),apply,okno,menu};
};
