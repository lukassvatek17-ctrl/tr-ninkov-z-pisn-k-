/* Profil: jméno a profilovka v pruhu nahoře. Obojí je v telefonu (telo/profil) a v záloze. Profilovku vidí kamarádi, jen když to člověk zaškrtne.
   Profilovka je buď ikona ("i:lev:2" = ikona a barva pozadí), nebo malý čtvercový obrázek z vlastní fotky. */
const PROFIL=h=>{
const{$,esc,putAll,toast,raw,redraw}=h;
const IK={lev:['🦁','Lev'],vlk:['🐺','Vlk'],gorila:['🦍','Gorila'],medved:['🐻','Medvěd'],byk:['🐂','Býk'],orel:['🦅','Orel'],zralok:['🦈','Žralok'],tygr:['🐯','Tygr'],drak:['🐲','Drak'],liska:['🦊','Liška'],panda:['🐼','Panda'],kocka:['🐱','Kočka'],biceps:['💪','Biceps'],vzpirani:['🏋️','Vzpírání'],box:['🥊','Box'],beh:['🏃','Běh'],kolo:['🚴','Kolo'],plavani:['🏊','Plavání'],lezeni:['🧗','Lezení'],mic:['⚽','Míč'],ohen:['🔥','Oheň'],blesk:['⚡','Blesk'],koruna:['👑','Koruna'],pohar:['🏆','Pohár'],raketa:['🚀','Raketa'],diamant:['💎','Diamant'],terc:['🎯','Terč'],hvezda:['⭐','Hvězda'],robot:['🤖','Robot'],ufon:['👽','Ufon'],nindza:['🥷','Nindža'],lebka:['💀','Lebka']};
const BG=[['#ffd02b','Žlutá'],['#5fb4ff','Modrá'],['#4fd0e6','Tyrkysová'],['#5fd28f','Zelená'],['#ff8f6b','Oranžová'],['#dfe3ec','Světlá'],['#3a4152','Tmavá']];
const jmeno=()=>{const x=raw().jmeno;return typeof x==='string'?x:''};
// Záloha může přijít odkudkoliv, proto se bere jen známá ikona nebo opravdový malý obrázek
const icon=x=>{const m=/^i:(\w+):(\d)$/.exec(x);return m&&Object.hasOwn(IK,m[1])&&BG[m[2]]?{k:m[1],b:+m[2]}:null};
const photo=x=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)&&x.length<2e5;
const safe=x=>typeof x==='string'&&(icon(x)||photo(x))?x:'';
const foto=()=>safe(raw().foto);
function av(x=foto(),n=jmeno()){
  const i=icon(x);if(i)return`<span class="av em" style="background:${BG[i.b][0]}">${IK[i.k][0]}</span>`;
  return x?`<img class="av" src="${x}" alt="">`:`<span class="av">${n?esc([...n][0].toUpperCase()):'+'}</span>`;
}

/* ---------- vlastní fotka ---------- */
const OUT=192;
// Přes obyčejný obrázek: otočí fotku podle telefonu a zvládne i soubory s useknutým koncem
async function load(file){const u=URL.createObjectURL(file),i=new Image();i.src=u;try{await i.decode();return i}catch{return null}finally{URL.revokeObjectURL(u)}}
function crop(img,done){
  const box=$('#j-crop'),c=box.querySelector('canvas'),z=box.querySelector('input'),x=c.getContext('2d'),w=img.naturalWidth,H=img.naturalHeight,min=OUT/Math.min(w,H);let k=min,cx=w/2,cy=H/2;c.width=c.height=OUT;z.value=0;
  const draw=()=>{const r=OUT/2/k;cx=Math.max(r,Math.min(w-r,cx));cy=Math.max(r,Math.min(H-r,cy));x.fillStyle='#fff';x.fillRect(0,0,OUT,OUT);x.imageSmoothingQuality='high';x.drawImage(img,cx-r,cy-r,2*r,2*r,0,0,OUT,OUT)};
  let p=null;c.onpointerdown=e=>{p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointerup=c.onpointercancel=()=>p=null;
  c.onpointermove=e=>{if(!p)return;const q=OUT/c.clientWidth/k;cx-=(e.clientX-p[0])*q;cy-=(e.clientY-p[1])*q;p=[e.clientX,e.clientY];draw()};
  z.oninput=()=>{k=min*(1+3*z.value/100);draw()};
  box.querySelector('[data-pok]').onclick=()=>done(c.toDataURL('image/jpeg',.85));draw();
}

/* ---------- okno ---------- */
function open(){
  const d=$('#jdlg'),old={j:jmeno(),f:foto(),s:h.share()};let f=old.f,b=icon(f)?.b??0;d.setAttribute('aria-label','Profil');
  d.innerHTML=`<form method="dialog" class="prof"><div id="j-main"><div class="ptop"><span id="j-av"></span><label class="f x">Jméno<input id="j-n" maxlength="20" autocomplete="off" value="${esc(old.j)}"></label></div>
  <h3>Profilovka</h3><div class="two"><button type="button" data-pf>Vlastní fotka</button><button type="button" data-pl>Písmeno</button></div><input type="file" accept="image/*" id="j-f" hidden><p id="j-e" class="er" role="alert"></p>
  ${old.s===null?'<p class="dim note">Jméno i profilovka zůstanou jen v tomhle telefonu a v záloze.</p>':`<label class="check"><input type="checkbox" id="j-s" ${old.s?'checked':''}><span>Ukázat profilovku kamarádům</span></label>`}
  <div class="pik" role="group" aria-label="Ikony">${Object.entries(IK).map(([k,[e,l]])=>`<button type="button" data-pi="${k}" aria-label="${l}">${e}</button>`).join('')}</div>
  <div class="pbg" role="group" aria-label="Barva pozadí ikony">${BG.map(([c,l],i)=>`<button type="button" data-pb="${i}" aria-label="${l}"><i style="background:${c}"></i></button>`).join('')}</div>
  <div class="row pend"><button type="submit" class="go x">Uložit</button><button type="button" data-gx>Zrušit</button></div><button type="button" class="bare" data-nast>Další nastavení ›</button></div>
  <div id="j-crop" hidden><h2>Posuň a přibliž</h2><canvas></canvas><label class="f">Přiblížení<input type="range" min="0" max="100" value="0"></label><div class="row pend"><button type="button" class="go x" data-pok>Použít fotku</button><button type="button" data-pz>Zpět</button></div></div></form>`;
  const show=()=>{const i=icon(f);$('#j-av').innerHTML=av(f,$('#j-n').value.trim());for(const x of d.querySelectorAll('[data-pi]'))x.setAttribute('aria-pressed',x.dataset.pi===i?.k);d.querySelector('.pbg').hidden=!i;for(const x of d.querySelectorAll('[data-pb]'))x.setAttribute('aria-pressed',+x.dataset.pb===b);d.querySelector('[data-pl]').setAttribute('aria-pressed',!f);d.querySelector('[data-pf]').setAttribute('aria-pressed',!!f&&!i)};
  const mode=c=>{$('#j-crop').hidden=!c;$('#j-main').hidden=c;d.scrollTop=0};
  $('#j-n').oninput=show;
  $('#j-f').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;$('#j-e').textContent='';const img=await load(file);if(!$('#j-e'))return;if(!img?.naturalWidth){$('#j-e').textContent='Tenhle soubor nejde otevřít jako obrázek. Zkus jinou fotku.';return}mode(true);crop(img,x=>{f=x;mode(false);show()})};
  d.onclick=e=>{const t=e.target.closest('button');if(!t)return;const s=t.dataset;if('gx'in s)d.close();else if('nast'in s){d.close();h.nast()}else if('pf'in s)$('#j-f').click();else if('pl'in s){f='';show()}else if('pz'in s)mode(false);else if(s.pi){f=`i:${s.pi}:${b}`;show()}else if(s.pb){b=+s.pb;f=`i:${icon(f).k}:${b}`;show()}};
  d.firstChild.onsubmit=e=>{e.preventDefault();if($('#j-main').hidden)return;const n=$('#j-n').value.replace(/\s+/g,' ').trim(),s=old.s===null?null:$('#j-s').checked,set=(j,x,y)=>{if(y!==null&&y!==h.share())h.setShare(y);putAll([['telo-profil','jmeno',j||null],['telo-profil','foto',x||null]]);redraw()};d.close();if(n===old.j&&f===old.f&&s===old.s)return;set(n,f,s);toast('Profil uložený',()=>set(old.j,old.f,old.s))};
  show();d.showModal();
}
return{jmeno,foto,av,open,face:(x,n)=>av(safe(x),n)};
};
