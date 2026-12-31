/* Okno Filtr v Moje cviky a v Knihovně: na čem se cvičí (vybavení).
   Vybavení se pozná podle nářadí v kresbě, u variant se stejnou kresbou rozhoduje název. Nic se neukládá, je to jen pohled na seznam. */
const FILTRY=h=>{
const{FIG,plain}=h;
const VYB=['Velká činka, kotouč','Jednoručky','Kettlebell','Smith machine','Kladka','Stroj','Vlastní váha','Guma','Hladký válec','Válec s vroubky','Ostatní pomůcky'],[OSA,JED,KB,MUL,KLA,STR,TEL,GUM,VAL,VRO,OST]=VYB;
const NARADI=[[MUL,'smith'],[VAL,'valec valecp valeck valecy'],[VRO,'valecv'],[GUM,'guma gumaK band'],[KB,'kb'],[OST,'wheel ball strap batoh batohW svih pytel lana'],[KLA,'cable rope cables low cableF ankle'],[JED,'db dbs dbv mid'],
  [STR,'lever levers pads elb sled padS crpl pullover overarm lowarm tbar presarm knee belt foot plat seat'],[OSA,'bar barS barH mine wrist']].map(([n,l])=>[n,new Set(l.split(' '))]);
// Kresby, u kterých nářadí samo nestačí
const RUCNE={calfsit:STR,sledpush:STR,sledpull:STR,legext:STR,legext1:STR,legcurl:STR,legcurls:STR,legcurlsit:STR,bulgm:STR,svend:OSA,latsit:JED,press:JED,arnold:JED,pressbs:OSA};
const SLOVA=[[GUM,/\bgum/],[KB,/kettlebell/],[MUL,/multipres|smith/],[JED,/jednoruc/],[KLA,/\bklad(ka|ce|ky|kou|kach|ek)\b/],[OSA,/\bkotouc|velk(a|e|ou) cink|\bosou\b|\bzavaz/],[STR,/\bstroj/]],pam=new Map();
// {p kresba nebo '', n název}; null = nejde poznat
function vybava(p,n){const k=p+'|'+n;if(pam.has(k))return pam.get(k);const t=plain(n),m=FIG.M[p],s=SLOVA.find(([,r])=>r.test(t))?.[0];let v=s||null;
  if(m){const d=(m.p||[]).map(x=>x[0]),z=RUCNE[p]||NARADI.find(([,l])=>d.some(x=>l.has(x)))?.[0]||TEL;
    // Název má přednost tam, kde kresba slouží i pro jinou variantu; základní cvik jde podle kresby
    v=plain(m.n)===t||!s?z:s}
  pam.set(k,v);return v}
return{VYB,vybava};
};
