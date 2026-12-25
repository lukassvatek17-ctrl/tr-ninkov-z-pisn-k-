/* Spojení se službou Firebase pro účet a kamarády. Samo nic neposílá, volají ho jen ucet.js a kamaradi.js, když si je člověk zapne.
   Klíč je veřejný, označuje jen projekt. Kdo co smí číst a měnit, hlídá firestore.rules přímo ve službě. */
const SLUZBA=(()=>{
const S={projekt:'zapisnik-kamaradi',klic:'AIzaSyBoF5R7zysNB58x8c_89Z9oW4Sdw_ia1zQ'};
const AUTH='https://identitytoolkit.googleapis.com/v1/accounts:',DB='https://firestore.googleapis.com/v1/',TOKEN='https://securetoken.googleapis.com/v1/token',DOCS=`projects/${S.projekt}/databases/(default)/documents`;
// k je druh chyby pro aplikaci, m původní text ze služby
class Chyba extends Error{constructor(k,m=''){super(k);this.k=k;this.m=m}}
async function call(url,body,token,method='POST',ms=15000,head={}){
  let r;try{r=await fetch(url,{method,headers:{...(body?{'content-type':'application/json'}:{}),...(token?{authorization:'Bearer '+token}:{}),...head},body:body?typeof body==='string'?body:JSON.stringify(body):undefined,signal:AbortSignal.timeout(ms),referrerPolicy:'strict-origin-when-cross-origin'})}catch{throw new Chyba('sit')}
  const j=await r.json().catch(()=>null);if(r.ok){if(j===null)throw new Chyba('sit');return j}
  const m=(Array.isArray(j)?j[0]:j)?.error,t=String(m?.message||'');
  throw new Chyba(r.status===404?'neni':r.status===429||m?.status==='RESOURCE_EXHAUSTED'?'plno':r.status===401||r.status===403?'nesmi':r.status===409||m?.status==='FAILED_PRECONDITION'?'zmena':/INVALID_LOGIN|EMAIL_NOT_FOUND|INVALID_PASSWORD|USER_DISABLED/.test(t)?'profil':'jina',t);
}
const auth=(what,b,head)=>call(`${AUTH}${what}?key=${S.klic}`,b,null,'POST',15000,head);
const renew=t=>call(`${TOKEN}?key=${S.klic}`,'grant_type=refresh_token&refresh_token='+encodeURIComponent(t),null,'POST',15000,{'content-type':'application/x-www-form-urlencoded'});
const enc=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?{integerValue:String(Math.round(v))}:typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:encF(v)}};
const encF=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,enc(v)]));
const dec=v=>'stringValue'in v?v.stringValue:'integerValue'in v?+v.integerValue:'booleanValue'in v?v.booleanValue:'arrayValue'in v?(v.arrayValue.values||[]).map(dec):'mapValue'in v?decF(v.mapValue.fields):null;
const decF=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,dec(v)]));
return{on:()=>!!S.projekt,DB,DOCS,Chyba,call,auth,renew,encF,decF};
})();
