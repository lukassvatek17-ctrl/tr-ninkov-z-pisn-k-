// Kreslené postavy: každý pohyb má začátek (a) a konec (b), mezi nimi se plynule přechází.
// Boční pohled: S rameno, H kyčel, W zápěstí, F kotník. Přední pohled (front): x je vzdálenost od osy těla.
// p = nářadí, c = pokyny. Svaly ke každému pohybu jsou v U: hlavní se kreslí zlatě, vedlejší jsou jen v popisu.
const FIG=(()=>{
const ARM=21,LEG=27,lerp=(a,b,t)=>a+(b-a)*t,mix=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],R=n=>Math.round(n*10)/10;
function ik(a,b,l,dir){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01,m=Math.min(d,2*l-.2);dx/=d;dy/=d;const h=Math.sqrt(l*l-m*m/4);return[[a[0]+dx*m/2+dy*h*dir,a[1]+dy*m/2-dx*h*dir],[a[0]+dx*m,a[1]+dy*m]]}
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function arc(oA,oB,o,l,dA,dB,t,pa,pb){const A=ik(oA,pa,l,dA),B=ik(oB,pb,l,dB);const f=(x,y)=>{let d=y-x;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return x+d*t};
  const u=f(ang(oA,A[0]),ang(oB,B[0])),v=f(ang(A[0],A[1]),ang(B[0],B[1]));const j=[o[0]+Math.cos(u)*l,o[1]+Math.sin(u)*l];return[j,[j[0]+Math.cos(v)*l,j[1]+Math.sin(v)*l]]}
const L=(pts,w,c,o='')=>`<polyline points="${pts.map(p=>R(p[0])+','+R(p[1])).join(' ')}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const C=(p,r,c)=>`<circle cx="${R(p[0])}" cy="${R(p[1])}" r="${r}" fill="var(--${c})"/>`;
const B=(x,y,w,h,r,c)=>`<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" rx="${r}" fill="var(--${c})"/>`;
// Sval je hladký tvar z bodů [podíl délky od a k b, odsazení kolmo]; s = na které straně je předek.
const blob=(ps,c)=>{const n=ps.length,q=i=>ps[(i+n)%n],z=p=>R(p[0])+' '+R(p[1]);return`<path d="M${z(ps[0])}${ps.map((p,i)=>{const a=q(i-1),b=q(i+1),d=q(i+2);return`C${z([p[0]+(b[0]-a[0])/6,p[1]+(b[1]-a[1])/6])} ${z([b[0]-(d[0]-p[0])/6,b[1]-(d[1]-p[1])/6])} ${z(b)}`}).join('')}Z" fill="var(--${c})" stroke="var(--tile)" stroke-width="1.3"/>`};
const seg=(a,b,s,ps)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[(b[1]-a[1])/d*s,-(b[0]-a[0])/d*s];return ps.map(([f,o])=>[lerp(a[0],b[0],f)+n[0]*o,lerp(a[1],b[1],f)+n[1]*o])};
const TRUP={ch:[[-.02,1],[.03,9],[.24,13],[.43,10],[.48,2],[.24,-3.5]],za:[[.02,-1],[.03,-9.5],[.3,-12],[.6,-10.5],[.8,-6],[.56,2.5],[.28,4]],chu:[[.0,1],[.03,8],[.13,11],[.23,10.5],[.24,2],[.12,-2]],chl:[[.18,2],[.18,10],[.3,12],[.42,9.5],[.46,3],[.32,-1]],
  la:[[.16,0],[.12,-9.5],[.34,-12],[.62,-10.5],[.82,-6],[.58,2.5],[.32,4]],rh:[[.02,-3],[.02,-9],[.14,-10.5],[.24,-9],[.24,-1],[.12,1]],tr:[[-.28,-.5],[-.14,-7],[.06,-11.5],[.36,-10.5],[.24,-2],[-.02,5]],
  lo:[[.52,-2],[.54,-9.5],[.78,-11],[1,-10],[1.02,-2],[.78,2]],ab:[[.42,3],[.42,9.5],[.66,10.5],[.94,9],[.94,3],[.68,2]],ob:[[.42,1],[.46,-5],[.86,-5],[.92,2],[.7,3]],gl:[[.9,-2],[.92,-10],[1.08,-12],[1.24,-8],[1.2,-1],[1.04,2]]};TRUP.gm=TRUP.gl.map(([f,o])=>[f,-o]);
const NOHA={ad:[[.06,1],[.12,6.5],[.42,9],[.8,7],[.95,3],[.8,.4],[.42,-.5]],qu:[[.06,1],[.12,6.5],[.42,9],[.8,7],[.95,3],[.8,.4],[.42,-.5]],ha:[[.14,-1],[.16,-6.5],[.42,-8.5],[.78,-6.5],[.95,-3],[.78,-.6],[.42,.3]]},LYTKO=[[.06,-1],[.1,-5],[.32,-8.5],[.58,-6],[.7,-2],[.34,1]];
const PAZE={bi:[[.12,.5],[.26,6],[.58,9],[.9,6],[1.04,1],[.6,-2.5]],te:[[.06,-.5],[.2,-6],[.54,-9],[.88,-6.5],[1.06,-1.5],[.56,2.5]],ds:[[-.3,0],[-.16,6],[.16,7],[.46,1],[.16,-7],[-.16,-6]],df:[[-.3,0],[-.16,6],[.16,7.4],[.46,2],[.16,0]],dr:[[-.36,1],[-.24,-6.5],[.12,-9],[.56,-4],[.4,2.5],[0,4]]},PREDL=[[.06,-3],[.06,3],[.3,5],[.72,3],[.72,-3],[.3,-5]];
const plate=p=>C(p,14,'feq')+C(p,10.5,'feq2')+C(p,8.5,'feq')+C(p,2.5,'feq2');
const stack=(x,t)=>B(x-11,-8,22,150,3,'feq2')+B(x-8,-4,16,142,2,'feq')+B(x-1,-4,2,142,0,'feq2')+[0,1,2,3,4,5].map(i=>B(x-7,(i<4?92:112)+(i<4?i*8:(i-4)*8+12)-(i<4?t*24:0),14,6.5,1.5,'fpad')).join('');

function side(m,t,mu){
  if(mu.includes('chu')&&mu.includes('chl'))mu=['ch'];if(mu.includes('la')&&mu.includes('rh'))mu=['za'];
  const a=m.a,b={...m.a,...m.b},g=k=>mix(a[k],b[k],t),S=g('S'),H=g('H');
  const ad=m.ad??-1,kd=m.kd??1;
  const arm=(k,o=S)=>m.arc?arc(a.S,b.S,o,ARM,ad,ad,t,a[k],b[k]):ik(o,g(k),ARM,ad);
  const leg=(k,o=H)=>m.larc?arc(a.H,b.H,o,LEG,kd,kd,t,a[k],b[k]):ik(o,g(k),LEG,k==='F2'?(m.kd2??kd):kd);
  const[E,W]=arm('W'),[K,F]=leg('F');
  const off=(ps,x,y)=>ps.map(p=>[p[0]+x,p[1]+y]);
  const A2=a.W2?arm('W2'):off([E,W],5,-1.5),L2=a.F2?leg('F2'):off([K,F],5,-1);
  const toe=(k,A,Kn)=>{const T=a[k]?g(k):null;if(T)return T;const u=ang(Kn,A)-Math.PI/2*(m.kd===-1&&k==='T'?-1:1);return[A[0]+Math.cos(u)*10,A[1]+Math.sin(u)*10+1]};
  const T=toe('T',F,K),T2=a.F2?toe('T2',L2[1],L2[0]):off([T],5,-1)[0];
  const u=[(S[0]-H[0])/40,(S[1]-H[1])/40],hd=m.head?g2(m.head,t):[S[0]+u[0]*15+(m.hx??2),S[1]+u[1]*15];
  const x={S,H,E,W,K,F,T,W2:A2[1],F2:L2[1],t,hd};
  const paint=fn=>mu.map(k=>{const q=fn(k);return q?blob(q,'fmus'):''}).join('');
  const body=paint(k=>k==='ca'?seg(K,F,kd,LYTKO):k==='ti'?seg(K,F,-kd,LYTKO):NOHA[k]?seg(H,K,kd,NOHA[k]):TRUP[k]&&seg(S,H,m.flip?-1:1,TRUP[k]));
  const near=L([S,E,W],12.5,'tile')+L([S,mix(S,E,.4)],9,'fig')+L([S,E,W],9,'fig');
  const n=(m.p||[]).map(p=>props(p,x)),bk=n.map(q=>q[0]).join(''),fr=n.map(q=>q[1]||'').join('');
  return bk+L([H,L2[0],L2[1],T2],9,'fig2')+(m.noFar?'':L([S,A2[0],A2[1]],7,'fig2'))+L([S,mix(S,H,.9)],17,'fig')+C(hd,9.5,'fig')+L([K,F],10,'fig')+L([H,K],13,'fig')+L([F,T],7,'fig')+
    ghost(near,body)+paint(k=>PAZE[k]?seg(S,E,-ad,PAZE[k]):k==='fa'&&seg(E,W,1,PREDL))+fr;
}
// Paže nesmí zakrýt sval na trupu: sval je navrchu a paže přes něj jen prosvítá.
const ghost=(arm,body)=>arm+body+(body?`<g opacity=".22">${arm}</g>`:'');
const g2=(h,t)=>mix(h[0],h[1],t);
// Válec z boku. Čárka uvnitř ukazuje, že se točí. Vroubky jsou zuby po obvodu.
const valec=(x,y,a,vr)=>{const q=(r,f)=>[x+Math.cos(a+f)*r,y+Math.sin(a+f)*r];return vr?C([x,y],7.5,'feq')+Array.from({length:9},(_,i)=>{const f=i*Math.PI*2/9;return L([q(6.5,f-.16),q(8.2,f),q(6.5,f+.16)],2.6,'feq')}).join('')+C([x,y],4,'feq2')+C(q(2,0),1.3,'feq'):C([x,y],9,'feq')+C([x,y],6,'feq2')+C([x,y],3,'feq')+L([q(5,0),q(7.500,0)],1.8,'feq2')};
function props(p,x){const[k,...v]=p,W=x.W;switch(k){
  case'pad':return[L([[v[0],v[1]],[v[2],v[3]]],9,'fpad')];
  case'post':return[L([[v[0],v[1]],[v[2],v[3]]],5,'feq')];
  case'step':return[B(v[0],v[1],v[2],142-v[1],2,'feq')];
  case'bar':return[plate(W),C(W,4,'feq2')];
  case'barS':return[plate([x.S[0]-5,x.S[1]-5]),C([x.S[0]-5,x.S[1]-5],3.5,'feq2')];
  case'padS':return[L([[x.S[0]-9,x.S[1]+2],[x.H[0]-10,x.H[1]-2]],8,'fpad')+L([[x.S[0]-5,x.S[1]-7],[x.S[0]+14,x.S[1]-7]],7,'fpad')];
  case'db':return['',L([[W[0]-7,W[1]],[W[0]+7,W[1]]],3.5,'feq2')+L([[W[0]-7,W[1]-3],[W[0]-7,W[1]+3]],6,'feq')+L([[W[0]+7,W[1]-3],[W[0]+7,W[1]+3]],6,'feq')];
  case'cable':return[L([v,[v[0]+(v[2]??14),v[1]]],4.5,'feq')+stack(v[0]+(v[2]??14),x.t)+L([[v[0],v[1]],W],1.8,'fline')+C(v,5,'feq'),L([[W[0]-1,W[1]-5],[W[0]+1,W[1]+5]],4,'feq2')];
  case'lever':return[L([v,W],6,'feq')+C(v,6,'feq2'),L([[W[0],W[1]-5],[W[0],W[1]+5]],4.5,'feq2')];
  case'roll':return[L([v,x.F],5,'feq')+C(v,5,'feq2'),C([x.F[0]+(v[2]||0),x.F[1]+(v[3]||0)],6,'fpad')];
  case'sled':{const f=x.F,d=[.71,.71];return[L([[30,146],[150,26]],0,'feq')+L([[f[0]-10,f[1]-18],[f[0]+18,f[1]+10]],7,'feq')+plate([f[0]+16,f[1]-14])+L([[f[0]+6,f[1]-6],[v[0],v[1]]],4,'feq')]}
  case'smith':{const q=v[0],y=v[1]==='S'?x.S[1]-5:W[1];return[L([[q-6,-9],[q+40,-9],[q+40,141],[q-40,141]],7,'feq')+[14,34,54,74,94].map(h=>C([q+40,h],1.8,'feq2')).join('')+L([[q,-8],[q,140]],4,'feq2')+B(q-6,y-11,12,22,3,'feq')]}
  case'pullover':{const S=x.S,E=x.E,a=ang(S,W),o=[Math.cos(a+Math.PI/2)*9,Math.sin(a+Math.PI/2)*9],q=[lerp(38,43,x.t),lerp(126,108,x.t)];
    return[L([[30,141],[112,141]],6,'feq')+L([[92,118],[78,141]],6,'feq')+L([[50,141],[30,62],[38,50],[S[0],S[1]+6]],6,'feq')+L([[S[0]-6,S[1]+8],q],5,'feq')+plate(q)+L([[S[0]+o[0],S[1]+o[1]],[W[0]+o[0]*.6,W[1]+o[1]*.6],W],5,'feq')+L([mix(S,E,.45),mix(S,E,1.05)].map(p=>[p[0]+o[0]*.9,p[1]+o[1]*.9]),8,'fpad'),L([[W[0]-1,W[1]-5],[W[0]+1,W[1]+5]],4.5,'feq2')]}
  case'overarm':{const Q=[48,3],G=mix([104,10],[92,42],x.t),k=lerp(95,107,x.t)*Math.PI/180,q=[Q[0]+Math.cos(k)*112,Q[1]+Math.sin(k)*112];
    return[L([[10,141],[122,141]],6,'feq')+L([[50,141],Q,[26,60],[18,141]],5.5,'feq')+L([[108,141],[108,79],[98,79]],5.5,'feq')+L([Q,q],5,'feq')+plate(q)+L([[96,79],[96,88]],8,'fpad')+L([[91,96],[104,96]],8,'fpad')+L([Q,G],7.5,'feq')+C(Q,5.5,'feq2')+L([G,[W[0]+3,W[1]-5]],3.5,'feq'),L([[W[0]-3,W[1]-6],[W[0]+3,W[1]+6]],4.5,'feq2')]}
  case'lowarm':{const Q=[130,24],k=lerp(172,196,x.t)*Math.PI/180,q=[Q[0]+Math.cos(k)*28,Q[1]+Math.sin(k)*28];
    return[L([[58,141],[158,141]],6,'feq')+L([[122,141],[136,82],Q,[150,141]],5.5,'feq')+L([[97,80],[137,80]],5.5,'feq')+L([Q,q],6,'feq')+plate(q)+L([Q,W],6.5,'feq')+C(Q,5.5,'feq2'),L([[W[0]-1,W[1]-6],[W[0]+1,W[1]+6]],4.5,'feq2')]}
  // Pákový stroj na břicho: opěrka tlačí shora na záda, madla u hlavy, kotouč vzadu, nohy za válci
  case'crpl':{const Q=[80,112],S=x.S,H=x.H,d=Math.hypot(S[0]-H[0],S[1]-H[1]),e=[(S[0]-H[0])/d,(S[1]-H[1])/d],P=l=>[S[0]+e[1]*11+e[0]*l,S[1]-e[0]*11+e[1]*l],k=ang(Q,P(0))-56*Math.PI/180,q=[Q[0]+Math.cos(k)*50,Q[1]+Math.sin(k)*50];
    return[L([[34,141],[140,141]],6,'feq')+L([Q,[72,141]],6,'feq')+L([[96,118],[112,141]],5,'feq')+L([Q,q,P(-2)],5.5,'feq')+plate(q)+C(Q,5,'feq2')+L([[70,115],[100,113]],9,'fpad')+L([P(3),P(12),[W[0]-1,W[1]-3]],4,'feq')+L([P(-13),P(3)],9,'fpad'),L([[112,141],[x.F[0]+9,x.F[1]-7]],4.5,'feq')+C([x.F[0]+9,x.F[1]-7],6.5,'fpad')+C([x.F[0]+9,x.F[1]-7],2,'feq2')+L([[W[0]-3,W[1]-4],[W[0]+3,W[1]+4]],4.5,'feq2')]}
  case'tbar':{const Q=[62,130],k=lerp(-15.5,-30.5,x.t)*Math.PI/180,at=l=>[Q[0]+Math.cos(k)*l,Q[1]+Math.sin(k)*l],q=at(75);
    return[L([[44,141],[150,141]],6,'feq')+L([[92,141],[108,68],[142,141]],5.5,'feq')+L([[30,110],[52,133],[60,141]],6,'feq')+L([Q,q],6,'feq')+C(Q,5,'feq2')+plate(q)+L([at(56),W],4.5,'feq')+L([[114,61],[102,73]],9,'fpad'),L([[W[0]-5,W[1]-2],[W[0]+5,W[1]+2]],4.5,'feq2')]}
  case'presarm':{const Q=[62,2],k=ang(Q,W)-25*Math.PI/180,q=[Q[0]+Math.cos(k)*52,Q[1]+Math.sin(k)*52];
    return[L([[28,141],[112,141]],6,'feq')+L([Q,[47,58],[54,92],[82,141]],6,'feq')+L([[52,88],[36,141]],5.5,'feq')+L([Q,q],6.5,'feq')+L([mix(Q,q,.8),[W[0]+2,W[1]+4]],5.5,'feq')+plate(q)+C(Q,5.5,'feq2'),L([[W[0],W[1]-6],[W[0],W[1]+6]],4.5,'feq2')]}
  case'rope':return[L([v,[v[0]+(v[2]??14),v[1]]],4.5,'feq')+stack(v[0]+(v[2]??14),x.t)+L([[v[0],v[1]],W],2,'fline')+C(v,5,'feq'),L([W,[W[0]-1,W[1]+9]],2,'fline')+C([W[0]-1,W[1]+10],3.5,'feq2')];
  case'rail':return[L([[v[0],v[1]],[v[2],v[3]]],4,'feq')];
  case'floor':return[L([[v[0],143],[v[1],143]],3.5,'feq')];
  case'hbar':return[L([[W[0],W[1]],[W[0]+(v[0]??34),W[1]],[W[0]+(v[0]??34),141]],5,'feq'),C(W,4.5,'feq2')];
  case'dbv':return['',L([[W[0],W[1]-7],[W[0],W[1]+7]],3.5,'feq2')+[-7,7].map(d=>L([[W[0]-3,W[1]+d],[W[0]+3,W[1]+d]],6,'feq')).join('')];
  case'kb':{const d=ang(x.S,W),q=[W[0]+Math.cos(d)*12,W[1]+Math.sin(d)*12];return[L([W,q],7,'feq2')+C(q,8.5,'feq')]}
  case'mine':{const d=ang(v,W),q=l=>[W[0]+Math.cos(d)*l,W[1]+Math.sin(d)*l];return[L([v,q(v[2]??10)],4.5,'feq2')+C(v,6,'feq')+plate(q(v[3]??-8))]}
  case'barH':return['',plate([x.H[0]+4,x.H[1]-14])+C([x.H[0]+4,x.H[1]-14],4,'feq2')];
  case'cableF':return[L([v,[v[0]+v[2],v[1]]],4.5,'feq')+stack(v[0]+v[2],x.t)+L([[v[0],v[1]],[x.F[0],x.F[1]-5]],1.8,'fline')+C(v,5,'feq'),L([[x.F[0]-4,x.F[1]-6],[x.F[0]+4,x.F[1]-6]],5,'feq2')];
  case'wrist':{const d=ang(x.E,W)+lerp(v[0],v[1],x.t),q=[W[0]+Math.cos(d)*9,W[1]+Math.sin(d)*9];return['',L([W,q],7,'fig')+plate(q)]}
  case'strap':return[L([v,W],1.8,'fline')+C(v,4,'feq'),L([[W[0]-1,W[1]-5],[W[0]+1,W[1]+5]],4,'feq2')];
  // Masážní válec: hladký, s vroubky (valecv), po délce pod tělem (valecp), mezi koleny (valeck) a svisle po zdi (valecy)
  case'valec':case'valecv':return[valec(lerp(v[0],v[1],x.t),v[2]??132.5,(v[1]-v[0])*x.t/9,k==='valecv')];
  case'valecy':return[valec(v[0],lerp(v[1],v[2],x.t),(v[2]-v[1])*x.t/9)];
  case'valeck':return['',valec(x.K[0],x.K[1],0)];
  case'valecp':return[B(v[0]-14,125,v[1]-v[0]+14,16.5,5,'feq')+B(v[0]-10,129,v[1]-v[0]+6,3,1.5,'feq2')];
  case'ball':return[C([x.F[0]+2,x.F[1]+19],14,'feq')];
  case'belt':return[L([[x.H[0]+4,x.H[1]],[x.H[0]+4,x.H[1]+28]],2,'fline')+plate([x.H[0]+4,x.H[1]+30])];
  case'foot':return[L([[x.F[0]+8,x.F[1]+2],[x.F[0]+22,x.F[1]+2],[x.F[0]+22,138]],5,'feq')+L([[x.F[0]+8,x.F[1]-18],[x.F[0]+8,x.F[1]+10]],7,'feq')];
  case'wheel':return['',C([W[0],W[1]+3],11,'feq')+C([W[0],W[1]+3],4,'feq2')];
  // Odporová guma: od úchytu [x, y] nebo od chodidla k ruce, 'zada' vede od země přes záda k ruce, 'noha' od kolena k druhému kolenu
  case'guma':{const z=v[0]==='zada'?[[W[0]+3,W[1]],[x.S[0]+4,x.S[1]-9],[x.S[0]+16,x.S[1]-6]]:v[0]==='noha'?[[W[0]+2,W[1]],[x.F[0],x.F[1]]]:v[0]==='ramena'?[[x.F[0]+4,x.F[1]+3],W]:v.length>1?[v,W]:[[x.F[0]+4,x.F[1]+3],W];
    return v.length>1?[C(v,5,'feq')+L([[v[0],v[1]-12],[v[0],v[1]+12]],4,'feq')+L(z,3.5,'feq2'),L([[W[0]-1,W[1]-5],[W[0]+1,W[1]+5]],5,'feq2')]:['',L(z,3.5,'feq2')+(v[0]==='zada'?'':L([[W[0]-5,W[1]],[W[0]+5,W[1]]],5,'feq2'))]}
  case'batoh':{const d=[(x.H[0]-x.S[0])/40,(x.H[1]-x.S[1])/40],n=[d[1]*-1,d[0]],s=v[0]??1,o=(a,b)=>[x.S[0]+d[0]*a+n[0]*b*s,x.S[1]+d[1]*a+n[1]*b*s];
    return[`<polygon points="${[o(1,9),o(1,21),o(27,23),o(27,9)].map(q=>R(q[0])+','+R(q[1])).join(' ')}" fill="var(--feq)" stroke="var(--feq)" stroke-width="7" stroke-linejoin="round"/>`+L([o(13,17),o(24,18)],4,'feq2'),'']}
  case'pytel':return['',`<g transform="rotate(-8 ${R(x.S[0]+17)} ${R(x.S[1]+21)})">`+B(x.S[0]+8,x.S[1]+4,19,36,8,'feq')+L([[x.S[0]+12,x.S[1]+14],[x.S[0]+23,x.S[1]+14]],2.5,'feq2')+L([[x.S[0]+12,x.S[1]+30],[x.S[0]+23,x.S[1]+30]],2.5,'feq2')+'</g>'+L([mix(x.E,W,.3),W],9,'fig')];
  case'lana':{const q=(o,s)=>Array.from({length:13},(_,i)=>{const z=i/12;return[lerp(o[0],v[0],z),lerp(o[1],v[1],z**.8)+Math.sin(z*11)*s*(1-z)*9]});return[L(q(x.W2,2*x.t-1),4.5,'feq2'),L(q(W,1-2*x.t),4.5,'feq')]}
  // Vyhrbená záda u kočky: oblouk nad trupem
  case'hrbet':return[`<path d="M${R(x.S[0])} ${R(x.S[1])}Q${R((x.S[0]+x.H[0])/2)} ${R(x.S[1]+12-34*x.t)} ${R(x.H[0])} ${R(x.H[1])}" fill="none" stroke="var(--fig)" stroke-width="16" stroke-linecap="round"/>`];
  case'batohW':return[L([W,[W[0],W[1]+7]],4,'feq2'),B(W[0]-10,W[1]+6,20,25,6,'feq')+B(W[0]-6,W[1]+17,12,9,2,'feq2')];
  case'svih':{const u=lerp(-1,1,x.t),c=W[0]-4,y=lerp(142,-6,(1-u)/2);return[`<path d="M${R(W[0])} ${R(W[1])}C${R(c-56)} ${R(y)} ${R(c+56)} ${R(y)} ${R(W[0]+2)} ${R(W[1])}" fill="none" stroke="var(--feq2)" stroke-width="3" stroke-linecap="round"/>`,L([[W[0]-5,W[1]],[W[0]+5,W[1]]],5,'feq')]}}
  return['']}

function front(m,t,mu){
  const a=m.a,b={...a,...m.b},c=100,g=k=>mix(a[k],b[k],t),sy=lerp(a.sy,b.sy,t),hy=lerp(a.hy,b.hy,t),le=lerp(a.lean||0,b.lean||0,t);
  const P=(p,s,q=0)=>[c+p[0]*s+q,p[1]],up=y=>le*Math.max(0,(hy-y)/40);
  const E=g('E'),W=g('W'),K=g('K'),F=g('F');
  const J=s=>{const o=m.one&&s<0,e=o?(m.rest||[a.E,a.W])[0]:E,w=o?(m.rest||[a.E,a.W])[1]:W;return{S:P([14,sy+Math.abs(0)-s*le*.12],s,up(sy)),E:P(e,s,up(e[1])),W:P(w,s,up(w[1])),H:P([7,hy],s),K:P(m.oneL&&s<0?mix(m.oneL[0],m.oneL[2]||m.oneL[0],t):K,s),F:P(m.oneL&&s<0?mix(m.oneL[1],m.oneL[3]||m.oneL[1],t):F,s)}};
  const r=J(1),l=J(-1),q=[r,l],top=[c+up(sy),sy],hip=[c,hy],D=(m.p||[]).map(p=>p[0]);let bk='',fr='';
  for(const[k,...v]of m.p||[]){
    if(k==='bench')bk+=B(c-15,v[0]-24,30,v[1]-v[0]+24,8,'fpad');
    if(k==='back')bk+=B(c-17,sy-10,34,hy-sy+12,8,'fpad');
    if(k==='seat')bk+=L([[c,hy+10],[c,140]],7,'feq')+B(c-22,hy+2,44,10,5,'fpad')+L([[c-18,141],[c+18,141]],5,'feq');
    if(k==='dbs')for(const j of m.one?[r]:q)fr+=L([[j.W[0]-8,j.W[1]],[j.W[0]+8,j.W[1]]],3.5,'feq2')+[-8,8].map(d=>L([[j.W[0]+d,j.W[1]-3.5],[j.W[0]+d,j.W[1]+3.5]],6,'feq')).join('');
    if(k==='bar'){const y=r.W[1];bk+=L([[c-62,y],[c+62,y]],3.5,'feq2')+[-1,1].map(s=>B(c+s*56-3,y-15,6,30,2,'feq')+B(c+s*49-2.5,y-11,5,22,2,'feq')).join('')}
    if(k==='hbar'){const y=r.W[1];bk+=L([[c-60,141],[c-60,y],[c+60,y],[c+60,141]],5,'feq')+L([[c-34,y],[c+34,y]],4,'feq2')}
    if(k==='zem')bk+=L([[c-70,143],[c+70,143]],3.5,'feq');
    if(k==='crpl'){const x=c+up(sy),z=le*.5;bk+=L([[c-30,141],[c+30,141]],6,'feq')+L([[c,hy+12],[c,141]],7,'feq')+B(c-22,hy+4,44,10,5,'fpad')+L([[c-52,hy-14-z],[c+52,hy-14+z]],5,'feq')+[-1,1].map(j=>B(c+j*50-4,hy-29+j*z,8,30,2.5,'feq')+B(c+j*43-2.5,hy-24+j*z,5,20,2,'feq2')).join('')+L([[x-24,sy+7-z*.6],[x+24,sy+7+z*.6]],15,'fpad')+q.map(j=>L([[j.S[0]+(j.W[0]-j.S[0])*1.6,j.S[1]+4],j.W],4,'feq')).join('');
      fr+=[-1,1].map(j=>L([[c+j*13,F[1]-9],[c+j*31,F[1]-9]],11,'fpad')).join('')+L([[c-8,F[1]-9],[c+8,F[1]-9]],4,'feq2')+q.map(j=>L([[j.W[0]-3,j.W[1]-3],[j.W[0]+3,j.W[1]+3]],4.5,'feq2')).join('')}
    if(k==='plat')bk+=B(c-26,F[1]+5,52,7,3,'fpad')+L([[c,F[1]+12],[c,141]],5,'feq');
    if(k==='mid'){const y=r.W[1];fr+=L([[c,y-2],[c,y+12]],5,'feq2')+B(c-9,y-4,18,6,2,'feq')+B(c-9,y+11,18,7,2,'feq')}
    if(k==='smith'){const y=r.W[1];bk+=L([[c-46,140],[c-46,-9],[c+46,-9],[c+46,140]],7,'feq')+[-1,1].map(s=>L([[c+s*38,-6],[c+s*38,140]],3.5,'feq2')+L([[c+s*54,142],[c+s*32,142]],6,'feq')+B(c+s*38-5,y-9,10,18,3,'feq')).join('')}
    if(k==='cables')for(const[j,s]of m.one?[[r,m.cross?-1:1]]:[[r,1],[l,-1]])bk+=stack(c+s*88,t)+L([[c+s*76,v[0]],j.W],1.8,'fline')+C([c+s*76,v[0]],5,'feq');
    if(k==='band'){const y=lerp(r.W[1],57,t);fr+=L([l.W,[c-14*t,y],[c+14*t,y],r.W],3,'feq2')}
    if(k==='guma')bk+=q.map(j=>L([[j.F[0],j.F[1]+4],j.W],3.5,'feq2')).join('')+L([[r.F[0],r.F[1]+4],[l.F[0],l.F[1]+4]],3.5,'feq2'),fr+=q.map(j=>L([[j.W[0]-5,j.W[1]],[j.W[0]+5,j.W[1]]],5,'feq2')).join('');
    if(k==='gumaK')fr+=L([l.K,r.K],4,'feq2');
    if(k==='ankle'){const s=v[0];bk+=stack(c+s*88,t)+L([[c+s*76,134],[r.F[0],r.F[1]-4]],1.8,'fline')+C([c+s*76,134],5,'feq');fr+=L([[r.F[0]-5,r.F[1]-5],[r.F[0]+5,r.F[1]-5]],4,'feq2')}
    if(k==='low')bk+=q.map(j=>L([[c,138],j.W],1.8,'fline')).join('')+C([c,139],6,'feq');
    if(k==='levers')for(const[j,s]of[[r,1],[l,-1]])bk+=L([[c+s*v[0],v[1]],j.W],6,'feq')+C([c+s*v[0],v[1]],6,'feq2');
    if(k==='pads')for(const[j,s]of[[r,1],[l,-1]])bk+=L([[j.W[0]+s*3,j.W[1]-10],[j.W[0]+s*3,j.W[1]+12]],8,'fpad')+L([[c+s*6,-6],[j.W[0]+s*3,-6],[j.W[0]+s*3,j.W[1]-10]],4,'feq');
    if(k==='elb')for(const[j,s]of[[r,1],[l,-1]])bk+=L([[c+s*v[0],v[1]],[j.E[0]+s*7,j.E[1]]],5,'feq')+L([[j.E[0]+s*7,j.E[1]-6],[j.E[0]+s*7,j.E[1]+8]],7,'fpad');
    if(k==='knee')for(const[j,s]of[[r,1],[l,-1]])fr+=L([[j.K[0]+s*v[0],j.K[1]-9],[j.K[0]+s*v[0],j.K[1]+9]],7,'fpad')+L([[j.K[0]+s*v[0],j.K[1]+9],[c+s*14,136]],4,'feq');
  }
  const T=(s,ps)=>ps.map(([f,x])=>{const y=lerp(sy,hy,f);return[c+up(y)+s*x*(1-f*.3),y]}),bv=m.back;
  const TR={chu:[[.0,.6],[-.04,9],[.06,17],[.2,16],[.22,.6]],chl:[[.24,.6],[.23,16],[.38,14],[.46,7],[.42,.6]],tr:bv?[[-.26,0],[-.2,4],[-.04,16],[.16,9],[.5,0]]:[[-.24,3],[-.08,9],[-.03,17],[.05,5]],rh:[[.14,.6],[.1,11],[.28,12],[.46,.6]],la:[[.26,9],[.2,18],[.5,17],[.8,7],[.72,1],[.44,2]],
    ob:[[.46,10],[.44,18],[.72,18],[1,16],[.86,9]],ab:[[.46,.6],[.46,8],[.7,8.5],[.98,6],[1.06,.6]]};
  const LG={qu:[[.08,0],[.2,5],[.5,6.5],[.88,3],[.88,-3],[.4,-3]],ad:[[-.1,-1],[.05,-6.5],[.45,-7.5],[.95,-5],[.8,2],[.2,3]],gm:[[-.3,1],[-.24,7],[.05,8],[.3,5],[.1,0]],gl:[[-.1,-4],[-.12,4],[.15,6],[.3,0],[.15,-5]]};
  const AR={bi:[[.26,0],[.4,5],[.68,5],[.94,0],[.68,-5],[.4,-5]],ds:[[-.3,0],[-.14,6.5],[.16,7],[.5,0],[.16,-7],[-.14,-6.5]],df:[[-.24,1],[-.1,6],[.18,6],[.46,1],[.18,-1]]};AR.te=AR.bi;AR.dr=AR.ds;
  const paint=fn=>mu.map(k=>q.map((j,i)=>{if(m.oneL&&!m.oneL[2]&&i&&LG[k])return'';const p=fn(k,j,i?-1:1);return p?blob(p,'fmus'):''}).join('')).join('');
  const min=(a,b,l)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return d<l?[a[0]+(b[0]-a[0])/d*l,a[1]+(b[1]-a[1])/d*l]:b};
  const body=paint((k,j,s)=>TR[k]?T(s,TR[k]):LG[k]&&seg(j.H,min(j.H,j.K,24),s,LG[k]));
  const near=q.map(j=>L([mix(j.S,j.E,.25),j.E,j.W],12.5,'tile')+L([j.S,j.E,j.W],9,'fig')).join('');
  const tw=s=>[c+s*13+up(sy),sy];
  return bk+q.map(j=>L([j.H,j.K,j.F],11,'fig')+L([j.F,[j.F[0]+(j===r?4:-4),j.F[1]+2]],8,'fig')).join('')+
   `<polygon points="${[tw(-1),tw(1),[c+8,hy],[c-8,hy]].map(p=>R(p[0])+','+R(p[1])).join(' ')}" fill="var(--fig)" stroke="var(--fig)" stroke-width="10" stroke-linejoin="round"/>`+
   L([top,[c+le*1.25,sy-9]],8,'fig')+C([c+le*1.4,sy-17],9.5,'fig')+
   ghost(near,body)+paint((k,j,s)=>m.one&&s<0&&k!=='tr'?null:AR[k]?seg(j.S,min(j.S,j.E,18),k==='df'?-s:s,AR[k]):k==='fa'&&seg(j.E,j.W,1,PREDL))+fr+(mu.includes('ad')?body:'');
}

/* ---- základní postoje ---- */
const sit={H:[78,104],F:[104,138]},stand={H:[84,85],F:[84,138],S:[84,45]};
const fs={sy:46,hy:86,K:[9,112],F:[10,138]},fsit={sy:58,hy:98,K:[22,108],F:[20,136]};
const seat=['pad',66,113,96,113],post=['post',80,116,80,140],backr=['pad',62,66,63,106];
const lie=['pad',50,109,116,109],lp=['post',60,112,60,140],lp2=['post',108,112,108,140];
const flat={H:[106,97],S:[66,97],F:[130,138]},inc={H:[104,104],S:[74,77],F:[130,138]},dec={H:[106,90],S:[68,102],F:[134,116]};
const ip=[['pad',106,114,116,114],['pad',62,78,98,112],['post',106,116,106,140],['post',72,92,72,140]];
const X=(o,n)=>({...o,...n});
const M={};
M.pulldown={n:'Stahování kladky shora',a:{...sit,S:[76,64],W:[94,26]},b:{S:[71,65],W:[88,64]},p:[seat,post,['pad',92,91,104,91],['cable',98,-2,52]],c:['Stehna zapři pod opěrky, hrudník drž vzhůru.','Táhni lokty dolů k bokům, tyč ke klíčním kostem.','Nahoru pouštěj pomalu až do natažených paží.']};
M.highrow={n:'Tah shora na stroji',a:{...sit,S:[78,64],W:[104,32]},b:{W:[88,70],S:[74,64]},p:[seat,post,['pad',92,74,92,92],['lever',140,18]],c:['Hrudník opři o opěrku.','Táhni lokty šikmo dolů a dozadu.','Vpředu nech lopatky vytáhnout.']};
M.row={n:'Veslování na kladce v sedě',a:{H:[62,112],S:[70,73],W:[109,88],F:[112,118]},b:{S:[60,72],W:[80,92]},p:[['pad',46,121,78,121],['post',62,124,62,140],['rail',116,106,122,132],['cable',160,96]],c:['Záda rovná, kolena lehce pokrčená.','Přitáhni k břichu a stáhni lopatky k sobě.','Vracej pomalu, nepředkláněj se v bedrech.']};
M.rowm={n:'Veslování na stroji',a:{...sit,S:[78,64],W:[118,76]},b:{W:[90,80]},p:[seat,post,['pad',93,66,93,92],['lever',134,138]],c:['Hrudník drž na opěrce po celou sérii.','Lokty táhni dozadu, na konci stáhni lopatky.','Pouštěj pomalu do natažených paží.']};
M.lowrow={n:'Tah zdola na stroji',a:{...sit,S:[78,64],W:[112,90]},b:{W:[86,86]},p:[seat,post,['pad',93,66,93,86],['lever',146,132]],c:['Opři se hrudníkem a nadechni se.','Táhni lokty podél těla dozadu nahoru.','Netrhej, závaží pouštěj pod kontrolou.']};
M.bent={n:'Veslování v předklonu',a:{H:[66,88],S:[99,65],F:[82,138],W:[100,107]},b:{W:[86,86]},p:[['bar']],c:['Předkloň se s rovnými zády, kolena pokrčená.','Přitáhni osu k břichu, lokty podél těla.','Trup drž na místě, nepomáhej si švihem.']};
M.dead={n:'Mrtvý tah',a:{H:[60,100],S:[95,81],F:[84,138],W:[92,126]},b:{H:[84,85],S:[84,45],W:[90,87]},p:[['bar']],c:['Osa nad středem chodidel, záda rovná.','Zatlač nohama do země, osu veď těsně u těla.','Nahoře se narovnej, nezaklánej se.']};
M.backext={n:'Zvedání trupu na spodní záda',kd:-1,a:{H:[96,88],S:[126,114],F:[62,130],W:[116,122]},b:{S:[122,57],W:[126,74]},p:[['pad',88,98,106,88],['post',96,98,96,140],['pad',56,120,64,124],['post',56,124,80,140]],c:['Opěrka patří těsně pod kyčle.','Předkloň se s rovnými zády.','Zvedni se do roviny s nohama, ne výš.']};
M.shrug={n:'Krčení ramen',a:{...stand,S:[84,48],W:[90,89]},b:{S:[84,39],W:[90,80]},p:[['bar']],c:['Paže nech natažené, jen drží váhu.','Zvedni ramena rovně k uším.','Nahoře vydrž vteřinu, nekruž rameny.']};
M.revfly={n:'Obrácený motýlek',front:1,back:1,a:{...fsit,E:[18,62],W:[7,62]},b:{E:[37,60],W:[58,58]},p:[['seat'],['pads']],c:['Hrudník opři o opěrku, lokty mírně pokrčené.','Rozpaž do stran až do roviny s rameny.','Vracej pomalu, nenech závaží dopadnout.']};
M.facepull={n:'Tah na zadní ramena',a:{...stand,W:[122,50]},b:{W:[100,40]},ad:1,p:[['cable',160,34]],c:['Kladka zhruba ve výši očí.','Táhni k obličeji, lokty vysoko do stran.','Stáhni lopatky a pomalu pusť.']};
M.lat={n:'Upažování s jednoručkami',front:1,a:{...fs,E:[19,67],W:[19,87]},b:{E:[36,49],W:[57,47]},p:[['dbs']],c:['Lokty mírně pokrčené, ramena dole.','Zvedej do stran jen do výše ramen.','Dolů pomalu, bez houpání trupem.']};
M.latm={n:'Upažování na stroji v sedě',front:1,a:{...fsit,E:[21,79],W:[13,92]},b:{E:[38,60],W:[42,79]},p:[['back'],['seat'],['elb',26,38]],c:['Osa stroje patří do výše ramen.','Tlač lokty do stran, ne rukama.','Zastav ve výši ramen a pomalu vrať.']};
M.latms={...{n:'Upažování na stroji ve stoje',front:1,p:[['elb',26,26]],c:['Postav se vzpřímeně, ramena dole.','Tlač lokty do stran do výše ramen.','Vracej pomalu, nezvedej ramena k uším.']},a:{...fs,E:[21,67],W:[15,82]},b:{E:[38,48],W:[42,66]}};
M.latc={n:'Upažování na kladce',front:1,one:1,cross:1,rest:[[19,67],[13,84]],a:{...fs,E:[17,67],W:[4,85]},b:{E:[36,49],W:[57,47]},p:[['cables',136]],c:['Kladka dole na opačné straně těla.','Zvedej paži do strany do výše ramene.','Dolů pomalu, drž napětí v lanku.']};
M.upright={n:'Tah k bradě',front:1,a:{...fs,E:[20,66],W:[11,86]},b:{E:[37,45],W:[11,54]},p:[['bar']],c:['Osu veď těsně podél těla.','Lokty jdou první a jsou nejvýš.','Zastav, jakmile jsou lokty ve výši ramen.']};
M.uprightc={...{n:'Tah k bradě na spodní kladce',front:1,p:[['low']],c:['Postav se čelem těsně ke kladce.','Táhni podél těla, lokty vedou pohyb.','Zastav, jakmile jsou lokty ve výši ramen.']},a:{...fs,E:[20,66],W:[9,86]},b:{E:[37,45],W:[9,54]}};
M.press={n:'Tlaky nad hlavu v sedě',front:1,a:{...fsit,E:[33,68],W:[33,46]},b:{E:[25,38],W:[16,18]},p:[['back'],['seat'],['dbs']],c:['Záda opři, břicho zpevni.','Tlač nahoru nad hlavu, lokty nezamykej.','Spouštěj k uším, zápěstí nad lokty.']};
M.pressm={...{n:'Tlaky nad hlavu na stroji',front:1,p:[['back'],['seat'],['levers',52,86]],c:['Sedák nastav tak, aby madla byla u ramen.','Tlač nahoru, záda nech na opěrce.','Spouštěj pomalu zpět k ramenům.']},a:{...fsit,E:[33,72],W:[33,50]},b:{E:[29,40],W:[25,18]}};
M.pressb={n:'Tlak velké činky nad hlavu',front:1,a:{...fs,E:[26,64],W:[25,43]},b:{E:[27,26],W:[25,6]},p:[['bar']],c:['Stoj pevně, zpevni břicho a zadek.','Tlač osu rovně nahoru těsně kolem obličeje.','Nezaklánej se v bedrech.']};
const bpc=['Lopatky stáhni k sobě, nohy pevně na zemi.','Spusť k hrudníku, lokty šikmo od těla.','Vytlač nahoru, zadek zůstává na lavici.'];
M.bench={n:'Bench press',a:{...flat,W:[72,84]},b:{W:[70,57]},p:[lie,lp,lp2,['bar']],c:bpc};
M.benchdb={n:'Tlaky s jednoručkami',a:{...flat,W:[72,82]},b:{W:[70,57]},p:[lie,lp,lp2,['db']],c:['Lopatky stáhni k sobě, nohy pevně na zemi.','Spouštěj činky vedle hrudníku, předloktí svisle.','Vytlač nahoru a lehce k sobě.']};
M.benchm={n:'Tlaky na stroji v leže',a:{...flat,W:[72,82]},b:{W:[70,57]},p:[lie,lp,lp2,['lever',22,92]],c:['Madla patří do výše prsou.','Tlač nahoru, lopatky drž u sebe.','Spouštěj pomalu do protažení.']};
M.incline={n:'Šikmý bench nahoru',a:{...inc,W:[88,68]},b:{W:[88,38]},p:[...ip,['bar']],c:['Lavici nastav zhruba na 30 stupňů.','Spusť na horní část hrudníku.','Tlač svisle nahoru, lopatky u sebe.']};
M.inclinedb=X(M.incline,{n:'Šikmé tlaky s jednoručkami',p:[...ip,['db']],c:['Lavici nastav zhruba na 30 stupňů.','Spouštěj činky vedle horní části hrudníku.','Tlač nahoru, předloktí drž svisle.']});
M.smithinc=X(M.incline,{n:'Šikmý bench na Smith machine',p:[['smith',88],...ip,['bar']],c:['Lavici posuň tak, aby osa šla na horní hrudník.','Spouštěj pomalu, lokty pod osou.','Vytlač nahoru, lokty nezamykej.']});
M.smith=X(M.bench,{n:'Bench na Smith machine',a:{...flat,W:[71,84]},b:{W:[71,57]},p:[['smith',71],lie,lp,lp2,['bar']],c:['Lavici posuň tak, aby osa šla na střed prsou.','Lopatky stáhni k sobě, spouštěj pomalu.','Vytlač nahoru, lokty nezamykej.']});
M.decline={n:'Šikmý bench dolů',a:{...dec,W:[78,88]},b:{W:[76,61]},p:[['pad',56,114,112,98],['post',64,114,64,140],['post',106,102,106,140],['pad',126,108,132,108],['post',128,110,128,140],['bar']],c:['Nohy zahákni pod opěrky.','Spusť na spodní část hrudníku.','Tlač svisle nahoru, lopatky u sebe.']};
M.chest={n:'Tlaky na prsa v sedě',a:{...sit,S:[76,64],W:[90,76]},b:{W:[117,72]},p:[seat,post,backr,['lever',122,138]],c:['Madla nastav do výše středu prsou.','Tlač dopředu, lopatky drž na opěrce.','Vracej pomalu do protažení prsou.']};
M.chestup=X(M.chest,{n:'Tlaky na horní hrudník v sedě',a:{...sit,S:[76,64],W:[90,68]},b:{W:[112,46]},p:[seat,post,backr,['lever',136,128]],c:['Sedák níž, madla ve výši horního hrudníku.','Tlač šikmo nahoru, ramena dole.','Vracej pomalu, lopatky na opěrce.']});
M.chestdn=X(M.chest,{n:'Tlaky na spodní prsa v sedě',a:{...sit,S:[76,64],W:[90,82]},b:{W:[112,86]},p:[seat,post,backr,['lever',140,30]],c:['Sedák výš, madla u spodní části prsou.','Tlač dopředu a mírně dolů.','Vracej pomalu, ramena nezvedej.']});
M.fly={n:'Motýlek na stroji',front:1,a:{...fsit,E:[37,62],W:[57,60]},b:{E:[20,66],W:[7,64]},p:[['back'],['seat'],['pads']],c:['Záda opři, lokty mírně pokrčené.','Sveď ruce před hrudník a krátce vydrž.','Otevírej jen do příjemného protažení.']};
const lay={sy:50,hy:90,K:[14,114],F:[16,138]};
M.flym={n:'Motýlek v leže na stroji (pohled shora)',front:1,a:{...lay,E:[36,54],W:[56,50]},b:{E:[20,58],W:[7,56]},p:[['bench',50,96],['levers',62,8]],c:['Lopatky stáhni k sobě na lavici.','Obloukem sveď paže nad hrudník.','Rozpažuj pomalu, lokty mírně pokrčené.']};
M.flydb=X(M.flym,{n:'Rozpažování s jednoručkami (pohled shora)',p:[['bench',50,96],['dbs']]});
const cb={front:1,m:['chest']};
M.crosshi={...cb,n:'Kladky z vrchu',a:{...fs,E:[36,42],W:[54,30]},b:{E:[22,64],W:[6,80]},p:[['cables',2]],c:['Udělej krok dopředu, trup mírně předkloň.','Stahuj obloukem dolů před boky.','Pouštěj pomalu nahoru do protažení.']};
M.crossmid={...cb,n:'Kladky ze středu',a:{...fs,E:[36,52],W:[56,50]},b:{E:[22,58],W:[6,56]},p:[['cables',50]],c:['Kladky nastav do výše prsou.','Sveď ruce před hrudník a krátce vydrž.','Lokty zůstávají mírně pokrčené.']};
M.crosslo={...cb,n:'Kladky ze spodu',a:{...fs,E:[34,66],W:[50,82]},b:{E:[24,56],W:[6,42]},p:[['cables',134]],c:['Kladky nastav dolů, krok dopředu.','Zvedej obloukem do výše horního hrudníku.','Pouštěj pomalu, ramena dole.']};
M.push={n:'Stahování kladky na triceps',arc:1,a:{...stand,S:[80,46],H:[82,85],W:[104,58]},b:{W:[92,86]},p:[['cable',106,-4,40]],c:['Lokty drž u těla, nehýbou se.','Stlač dolů až do natažených paží.','Vracej jen do pravého úhlu v lokti.']};
M.pushsit=X(M.push,{n:'Stahování kladky v sedě',a:{...sit,S:[78,64],W:[102,77]},b:{W:[92,103]},p:[seat,post,backr,['cable',106,-4,46]]});
M.over={n:'Triceps za hlavou na kladce',arc:1,ad:-1,a:{...stand,S:[84,48],W:[70,32]},b:{W:[98,9]},p:[['cable',40,132,-14]],hx:5,c:['Stoupni si zády ke kladce.','Lokty míří dopředu a zůstávají u hlavy.','Natáhni paže nahoru, vracej do protažení.']};
M.overdb=X(M.over,{n:'Činka za hlavou',a:{...sit,S:[78,64],W:[66,50]},b:{W:[90,24]},p:[seat,post,backr,['db']],c:['Záda opři, břicho zpevni.','Lokty drž u hlavy, míří dopředu.','Spusť za hlavu a natáhni paže nahoru.']});
M.overbar=X(M.over,{n:'Velká činka za hlavou',p:[['bar']],c:['Stoj pevně, břicho zpevněné.','Spusť osu za hlavu, lokty drž u sebe.','Natáhni paže nahoru bez prohnutí v zádech.']});
M.dipm={n:'Dipy na stroji v sedě',a:{...sit,S:[78,64],W:[88,82]},b:{W:[90,104]},p:[seat,post,backr,['lever',140,92]],c:['Zapři se zády, ramena dole.','Tlač madla dolů podél těla.','Vracej do pravého úhlu v loktech.']};
M.dip={n:'Kliky na bradlech',kd:-1,a:{S:[92,74],H:[86,113],F:[62,130],W:[94,86]},b:{S:[92,44],H:[88,84],F:[64,108]},kd:1,p:[['post',94,88,94,140],['rail',74,88,116,88]],c:['Ramena drž dole, trup mírně předkloněný.','Spusť se do pravého úhlu v loktech.','Vytlač se nahoru bez švihu nohama.']};
M.curl={n:'Bicepsový zdvih s velkou činkou',arc:1,a:{...stand,W:[90,87]},b:{W:[102,52]},p:[['bar']],c:['Lokty drž u těla.','Zvedej předloktí, trupem nehoupej.','Spouštěj pomalu do natažení.']};
M.curldb=X(M.curl,{n:'Bicepsový zdvih s jednoručkami',p:[['db']],c:['Lokty drž u těla.','Při zvedání vytoč dlaň nahoru.','Spouštěj pomalu do natažení.']});
M.curlsit=X(M.curldb,{n:'Bicepsový zdvih v sedě',a:{...sit,S:[78,64],W:[84,105]},b:{W:[98,68]},p:[seat,post,backr,['db']]});
M.curlc=X(M.curl,{n:'Bicepsový zdvih na kladce',p:[['cable',122,136,34]],c:['Postav se čelem ke spodní kladce.','Lokty u těla, zvedej jen předloktí.','Dolů pomalu, drž napětí v lanku.']});
M.curlcs=X(M.curlc,{n:'Bicepsový zdvih na kladce v sedě',a:{...sit,S:[78,64],W:[92,102]},b:{W:[98,68]},p:[seat,post,['cable',130,134,30]],c:['Sedni si čelem ke spodní kladce, záda rovná.','Lokty u těla, zvedej jen předloktí.','Dolů pomalu, drž napětí v lanku.']});
const pr={H:[70,104],F:[98,138],S:[74,65]},pp=[['pad',84,82,104,96],['post',98,96,98,140],['pad',58,113,84,113],['post',70,116,70,140]];
M.preacher={n:'Biceps na lavici',arc:1,a:{...pr,W:[108,90]},b:{W:[97,58]},p:[...pp,['bar']],c:['Paže polož celou plochou na opěrku.','Zvedej, lokty zůstávají na opěrce.','Spouštěj pomalu, dole loket nepropínej.']};
M.preacherm=X(M.preacher,{n:'Stroj na biceps',p:[...pp,['lever',92,84]],c:['Loket zarovnej s osou stroje.','Přitáhni madla k ramenům.','Vracej pomalu skoro do natažení.']});
M.preacherdb=X(M.preacher,{n:'Biceps s oporou lokte',p:[...pp,['db']],noFar:1,c:['Paži opři o lavičku nebo vnitřek stehna.','Zvedni činku k rameni bez pomoci těla.','Spouštěj pomalu do natažení.']});
M.legpress={n:'Leg press',kd:-1,a:{S:[34,92],H:[66,116],F:[86,92],W:[64,118],T:[79,85]},b:{F:[102,79],T:[95,72]},p:[['pad',24,96,56,122],['pad',58,126,78,126],['post',48,122,48,140],['sled',146,34]],c:['Celá záda i zadek nech na opěrce.','Spouštěj, dokud se nezvedá zadek.','Tlač přes paty, kolena nahoře nepropínej.']};
M.legpress1=X(M.legpress,{n:'Leg press jednou nohou',a:{...M.legpress.a,F2:[94,136],T2:[104,138]},b:{F:[102,79],T:[95,72]},kd2:1});
const sqH=['Chodidla na šířku ramen, špičky mírně ven.','Dřepni s rovnými zády, kolena míří nad špičky.','Zvedej se přes celé chodidlo.'];
M.squat={n:'Dřep s velkou činkou',a:{H:[84,85],S:[86,45],F:[84,138],W:[90,50]},b:{H:[62,113],S:[84,80],W:[88,85]},p:[['barS']],c:sqH};
M.smithsq=X(M.squat,{n:'Dřep na Smith machine',a:{...M.squat.a,S:[84,45],W:[89,50]},b:{H:[66,113],S:[84,77],W:[89,82]},p:[['smith',79,'S'],['barS']],c:['Osu opři o horní záda, chodidla kousek před osu.','Dřepni s rovnými zády, osa jede svisle.','Zvedej se přes celé chodidlo.']});
M.hack={n:'Dřep na stroji',a:{H:[78,88],S:[72,49],F:[96,138],W:[82,56]},b:{H:[62,112],S:[56,73],W:[66,80]},p:[['rail',34,20,78,142],['padS']],c:['Záda i zadek drž na opěrce.','Spouštěj do hloubky, kolena nad špičky.','Tlač přes paty, nahoře kolena nepropínej.']};
M.legext={n:'Předkopávání',larc:1,a:{H:[72,98],S:[62,60],F:[96,126],W:[72,101]},b:{F:[126,96]},p:[['pad',62,108,94,108],['pad',50,62,58,104],['post',76,112,76,140],['roll',99,104,3,-6]],c:['Koleno zarovnej s osou stroje.','Natáhni nohy a nahoře vteřinu vydrž.','Spouštěj pomalu, zadek drž na sedáku.']};
M.legext1=X(M.legext,{n:'Předkopávání jednou nohou',a:{...M.legext.a,F2:[98,125]},b:{F:[126,96],F2:[98,125]}});
M.legcurl={n:'Zakopávání v leže',larc:1,kd:-1,a:{S:[56,96],H:[96,96],F:[149,99],W:[56,124]},b:{F:[130,72]},p:[['pad',42,107,118,107],['post',56,110,56,140],['post',106,110,106,140],['roll',123,104,2,-7]],head:[[40,94],[40,94]],c:['Kolena těsně za hranou lavice.','Přitáhni paty k zadku, boky nezvedej.','Spouštěj pomalu do natažení.']};
M.legcurls={n:'Zakopávání ve stoje',larc:1,a:{H:[84,85],S:[90,46],F:[82,138],W:[112,66],F2:[88,138],T2:[98,139]},b:{F:[58,110],F2:[88,138]},p:[['pad',98,78,98,104],['post',100,60,100,140],['rail',100,66,116,66],['roll',86,112,-2,-6]],c:['Stehno opři o opěrku, stůj rovně.','Přitáhni patu k zadku.','Spouštěj pomalu, bokem neuhýbej.']};
M.calf={n:'Lýtka ve stoje',a:{H:[84,79],S:[84,39],F:[82,132],T:[93,128],W:[92,44]},b:{H:[86,68],S:[86,28],F:[86,118],W:[94,33]},p:[['step',88,132,24],['padS']],c:['Špičky na hraně, paty volně dolů.','Zvedni se co nejvýš na špičky.','Dole se vždy protáhni, nehoupej.']};
M.calfsit={n:'Lýtka v sedě',a:{H:[66,102],S:[66,62],F:[94,130],T:[104,127],W:[86,84]},b:{F:[96,119]},p:[['pad',52,111,78,111],['post',64,114,64,140],['step',100,131,24],['pad',84,88,98,88],['post',98,86,130,80]],c:['Opěrka leží těsně nad koleny.','Zvedni paty co nejvýš a vydrž.','Spusť je dolů až do protažení.']};
const bg={H:[78,88],S:[80,48],F:[96,138],F2:[44,112],T2:[36,116]},bgb={H:[72,111],S:[76,71]};
M.bulg={n:'Bulharský dřep s jednoručkami',a:{...bg,W:[82,90]},b:{...bgb,W:[78,113]},p:[['pad',28,122,54,122],['post',40,126,40,140],['db']],c:['Nárt zadní nohy polož na lavičku.','Klesej rovně dolů, váha na přední patě.','Zatlač přední nohou a zvedni se.']};
M.bulgm=X(M.bulg,{n:'Bulharský dřep ve stroji',a:{...bg,W:[84,54]},b:{...bgb,W:[80,77]},p:[['rail',75,-8,75,140],['pad',28,122,54,122],['post',40,126,40,140],['barS']]});
M.add={n:'Snožování',front:1,a:{...fsit,E:[22,78],W:[20,96],K:[42,106],F:[40,134]},b:{K:[13,110],F:[12,137]},p:[['back'],['seat'],['knee',-8]],c:['Záda opři, drž se madel.','Stáhni kolena k sobě a krátce vydrž.','Otevírej pomalu do protažení.']};
M.abd=X(M.add,{n:'Odnožování',a:{...fsit,E:[22,78],W:[20,96],K:[13,110],F:[12,137]},b:{K:[42,106],F:[40,134]},p:[['back'],['seat'],['knee',9]],c:['Záda opři, drž se madel.','Roztlač kolena do stran.','Vracej pomalu, závaží nepouštěj.']});
M.crunch={n:'Břicho na stroji',a:{...sit,S:[74,64],W:[86,58]},b:{S:[98,71],W:[108,68]},p:[seat,post,['pad',60,72,62,106],['lever',56,20]],c:['Záda opři, madla drž u ramen.','Vydechni a zakulať se břichem dopředu.','Vracej pomalu, netahej rukama.']};
M.side={n:'Šikmé břicho na stroji',front:1,a:{...fsit,lean:-15,E:[30,72],W:[20,54]},b:{lean:15},p:[['seat']],c:['Boky drž pevně na sedáku.','Ukloň se do strany silou břicha.','Vracej pomalu, pak vyměň strany.']};
M.crunchpl={n:'Zkracovačky na pákovém stroji',a:{S:[81,64],H:[84,103],F:[112,131],T:[122,133],W:[92,48]},b:{S:[107,76],W:[123,66]},p:[['crpl']],c:['Opěrku měj na horní části zad, madla u hlavy, kotníky za válci.','Vydechni a zakulať břicho, hrudník táhni k pánvi.','Vracej pomalu, kotouč nesmí dosednout.']};
M.crunchplo={n:'Šikmé zkracovačky na pákovém stroji',front:1,a:{...fsit,lean:-6,E:[31,74],W:[20,48]},b:{sy:72,lean:15,E:[31,88],W:[20,62]},p:[['crpl']],c:['Opěrku měj na horní části zad, kotníky za válci.','Vytoč trup a zakulať se jedním ramenem k opačnému kolenu.','Vracej pomalu, pak vyměň strany.']};

// Smith machine: osa jede jen svisle po vodicích tyčích
M.bents=X(M.bent,{n:'Veslování v předklonu na Smith machine',a:{...M.bent.a,W:[95,106]},b:{W:[95,82]},p:[['smith',95],['bar']],c:['Postav se těsně k ose, předkloň se s rovnými zády.','Přitáhni osu k břichu, lokty podél těla.','Osa jede svisle, trup drž na místě.']});
M.uprights=X(M.upright,{n:'Tah k bradě na Smith machine',p:[['smith'],['bar']],c:['Postav se těsně k ose, úchop na šířku ramen.','Táhni nahoru, lokty jdou první a jsou nejvýš.','Zastav, jakmile jsou lokty ve výši ramen.']});
M.bulgs=X(M.bulg,{n:'Bulharský dřep na Smith machine',a:{...bg,W:[84,54]},b:{...bgb,S:[80,72],W:[84,81]},p:[['smith',75,'S'],['pad',28,122,54,122],['post',40,126,40,140],['barS']],c:['Osu opři o horní záda, nárt zadní nohy na lavičku.','Klesej svisle dolů, váha na přední patě.','Zatlač přední nohou a zvedni se.']});

// Podle fotky stroje: záda v záklonu, triceps na opěrkách, madlo končí v klíně
M.pullover={n:'Pullover na stroji',arc:1,a:{H:[84,108],S:[62,74],F:[124,134],W:[51,35]},b:{W:[97,94]},p:[['pullover'],['pad',78,118,108,114],['pad',51,80,71,113]],c:['Opři záda i zadek, triceps polož na opěrky.','Tlač lokty obloukem dolů, až je madlo v klíně.','Nahoru pouštěj pomalu, dokud cítíš protažení zad.']};

M.highrow1={n:'Tah shora na stroji jednou rukou',a:{...sit,S:[80,64],W:[101,34],W2:[107,77]},b:{S:[67,66],W:[86,67]},p:[seat,post,['overarm']],c:['Stehna zapři pod válce, volnou rukou se drž stroje.','Táhni loket dolů a dozadu k boku, hrudník vypni.','Nahoru pouštěj pomalu do natažené paže.']};

M.lowrowh={n:'Tah zdola na stroji s kotouči',a:{...sit,S:[80,64],W:[113,90]},b:{S:[74,64],W:[90,87]},p:[seat,post,['lowarm'],['pad',95,68,95,90]],c:['Hrudník opři o opěrku, nohy pevně na zemi.','Táhni oběma rukama k pasu, lokty dozadu a do stran.','Na konci stáhni lopatky, pak pomalu natáhni paže.']};

M.tbar={n:'T-bar s hrudní opěrkou',a:{H:[79,76],S:[107,48],F:[46,118],T:[53,126],W:[112,89]},b:{W:[97,74]},p:[['tbar']],c:['Hrudník opři o opěrku, tělo natažené, nohy zapři o plošinu.','Táhni madla k tělu, lokty dozadu.','Nahoře stáhni lopatky, pak pomalu natáhni paže.']};

M.chesth={n:'Tlaky v sedě na stroji s kotouči',a:{H:[80,104],S:[71,65],F:[106,138],W:[88,79]},b:{W:[112,67]},p:[['presarm'],['pad',68,113,98,113],['pad',57,64,67,106]],c:['Sedák nastav tak, aby madla byla ve výšce hrudníku.','Záda opři, lopatky stáhni k sobě.','Tlač dopředu, pak pomalu vracej do protažení prsou.']};

M.push1={n:'Stahování lanka jednou rukou',arc:1,a:{...M.push.a,W2:[92,80]},b:{W:[92,86],W2:[92,80]},p:[['rope',106,-4,40]],c:['Chyť přímo lanko z horní kladky, bez madla.','Loket drž u těla, hýbe se jen předloktí.','Stlač dolů do natažené paže a pomalu vracej.']};

M.curlback={n:'Biceps na kladce zády ke stroji',arc:1,a:{H:[98,85],S:[102,46],F:[96,138],W:[80,80],W2:[106,85]},b:{W:[112,51],W2:[106,85]},p:[['cable',46,132,-15]],c:['Stoupni si zády ke spodní kladce, ruka začíná natažená za tělem.','Loket nech vzadu a zvedej jen předloktí.','Vracej pomalu, dokud neucítíš protažení bicepsu.']};

/* ---- další cviky na výběr ---- */
const fl=['floor',30,170],hang={S:[84,36],H:[84,76],F:[78,129],W:[86,-5]},bend={H:[66,88],S:[99,65],F:[82,138]};
const plank={S:[56,100],H:[94,112],F:[146,130],T:[142,140],W:[56,138]},supine={S:[50,130],H:[90,130]};
const lun={S:[84,46],H:[84,86],F:[104,138],F2:[60,134],T2:[66,141]},lunb={S:[84,69],H:[84,109],F:[106,138],F2:[42,132],T2:[46,141]};
// Záda
M.pullup={n:'Shyby',front:1,back:1,a:{sy:36,hy:76,K:[7,102],F:[7,126],E:[22,16],W:[28,-5]},b:{sy:14,hy:54,K:[7,80],F:[7,104],E:[36,14],W:[28,-5]},p:[['hbar']],c:['Úchop o něco širší než ramena.','Táhni lokty dolů, až je brada nad hrazdou.','Spouštěj se pomalu do natažených paží.']};
M.pullupas=X(M.pullup,{n:'Shyby s dopomocí na stroji',a:{sy:36,hy:76,K:[9,102],F:[9,104],E:[22,16],W:[28,-5]},b:{sy:14,hy:54,K:[9,80],F:[9,82],E:[36,14],W:[28,-5]},p:[['hbar'],['plat']],c:['Klekni na plošinu, větší závaží víc pomáhá.','Táhni lokty dolů, až je brada nad hrazdou.','Spouštěj se pomalu, neodrážej se koleny.']});
M.chinup={n:'Shyby podhmatem',a:hang,b:{S:[78,13],H:[80,53],F:[72,106]},p:[['hbar']],c:['Dlaně míří k tobě, úchop na šířku ramen.','Přitáhni se, až je brada nad hrazdou.','Spouštěj se pomalu do natažených paží.']};
M.rowdb={n:'Přítah jednoručky v předklonu',a:{H:[64,88],S:[101,74],F:[84,138],F2:[50,138],W:[102,115],W2:[120,107]},b:{W:[86,88],W2:[120,107]},p:[['pad',108,113,146,113],['post',128,116,128,140],['db']],c:['Volnou rukou se opři o lavičku, záda rovná.','Táhni loket podél těla k boku.','Spouštěj pomalu, trupem nerotuj.']};
M.rowmine={n:'T-bar bez opěrky',a:{H:[70,90],S:[102,66],F:[84,138],W:[100,107]},b:{W:[92,86]},p:[['mine',16,136,26,18]],c:['Osu měj mezi nohama, záda rovná.','Přitáhni ji k břichu, lokty podél těla.','Spouštěj pomalu, trup drž na místě.']};
M.pullst={n:'Stahování kladky nataženýma rukama',arc:1,a:{H:[78,87],S:[90,49],F:[80,138],W:[127,30]},b:{W:[94,90]},p:[['cable',150,-6,20]],c:['Mírně se předkloň, paže skoro natažené.','Stáhni tyč obloukem ke stehnům.','Nahoru pouštěj pomalu, dokud cítíš protažení zad.']};
M.rowinv={n:'Přítahy na nízké hrazdě',a:{S:[62,104],H:[101,113],F:[154,122],W:[64,63]},b:{S:[63,81],H:[101,95],F:[153,118]},p:[['hbar',-26],fl],c:['Tělo drž rovné od ramen po paty.','Přitáhni hrudník k ose, lopatky k sobě.','Spouštěj se pomalu do natažených paží.']};
M.rdl={n:'Rumunský mrtvý tah',a:{...stand,W:[90,87]},b:{H:[62,90],S:[97,71],W:[94,112]},p:[['bar']],c:['Kolena jen lehce pokrčená, záda rovná.','Tlač boky dozadu, osu veď po stehnech.','Zvedni se silou zadku a zadních stehen.']};
M.rdldb=X(M.rdl,{n:'Rumunský mrtvý tah s jednoručkami',p:[['db']],c:['Kolena jen lehce pokrčená, záda rovná.','Tlač boky dozadu, činky veď těsně u nohou.','Zvedni se silou zadku a zadních stehen.']});
M.sumo={n:'Mrtvý tah sumo',front:1,a:{sy:78,hy:104,E:[12,100],W:[9,122],K:[33,116],F:[34,138]},b:{sy:46,hy:86,E:[14,66],W:[9,86],K:[21,112],F:[34,138]},p:[['bar']],c:['Široký postoj, špičky ven, ruce mezi koleny.','Kolena tlač do stran, záda drž rovná.','Osu veď těsně u těla a nahoře se narovnej.']};
M.morning={n:'Předklon s osou na zádech',a:{...stand,W:[90,52]},b:{H:[64,90],S:[101,75],W:[104,84]},p:[['barS']],c:['Osa leží na horních zádech, kolena lehce pokrčená.','Tlač boky dozadu a předkloň se s rovnými zády.','Zvedni se silou zadních stehen.']};
M.superman={n:'Zvedání trupu vleže na zemi',flip:1,kd:-1,a:{S:[70,132],H:[110,134],F:[163,136],T:[171,139],W:[29,134]},b:{S:[72,120],F:[161,122],T:[170,120],W:[33,106]},head:[[55,130],[58,112]],p:[fl],c:['Lehni si na břicho, paže natažené dopředu.','Zvedni zároveň hrudník i nohy.','Krátce vydrž a pomalu polož.']};
M.shrugdb=X(M.shrug,{n:'Krčení ramen s jednoručkami',p:[['db']],c:['Činky drž volně podél těla.','Zvedni ramena rovně k uším.','Nahoře vydrž vteřinu, nekruž rameny.']});
// Hrudník
M.pushup={n:'Kliky',flip:1,kd:-1,ad:1,a:plank,b:{S:[57,121],H:[96,124],F:[148,133],T:[145,141]},p:[fl],c:['Tělo drž rovné od hlavy po paty.','Spusť hrudník těsně nad zem, lokty šikmo od těla.','Vytlač se nahoru, břicho drž pevné.']};
M.pushupkn={n:'Kliky na kolenou',flip:1,ad:1,kd:-1,a:{S:[62,100],H:[97,119],F:[143,124],W:[62,138]},b:{S:[63,121],H:[100,130],F:[146,122]},p:[fl],c:['Opři se o kolena, trup a stehna v jedné linii.','Spusť hrudník těsně nad zem.','Vytlač se nahoru, boky nenech propadnout.']};
M.pushupin={n:'Kliky s rukama na lavici',flip:1,kd:-1,ad:1,a:{S:[62,72],H:[94,96],F:[136,130],T:[133,140],W:[52,111]},b:{S:[58,91],H:[93,110],F:[138,132],T:[136,141]},p:[['pad',34,119,70,119],['post',52,122,52,140],fl],c:['Ruce na lavici, tělo drž rovné.','Spusť hrudník k hraně lavice.','Vytlač se nahoru, je to lehčí než na zemi.']};
M.pushupdec={n:'Kliky s nohama na lavici',flip:1,kd:-1,ad:1,a:{S:[56,98],H:[96,99],F:[149,103],T:[147,112],W:[54,138]},b:{S:[58,121],H:[97,113],F:[149,104]},p:[['pad',134,117,166,117],['post',150,120,150,140],fl],c:['Nárty polož na lavici, tělo drž rovné.','Spusť hrudník těsně nad zem.','Vytlač se nahoru, boky neprohýbej.']};
M.dipchest={n:'Kliky na bradlech na prsa',a:{S:[98,74],H:[76,107],F:[46,120],W:[92,86]},b:{S:[98,46],H:[78,80],F:[48,96]},ad:-1,p:[['post',94,88,94,140],['rail',74,88,116,88]],c:['Předkloň trup, lokty mírně do stran.','Spusť se, až ucítíš protažení prsou.','Vytlač se nahoru a zůstaň v předklonu.']};
M.dipchest.kd=1;
M.pulldb={n:'Pullover s jednoručkou na lavici',arc:1,a:{...flat,W:[26,88]},b:{W:[70,56]},p:[lie,lp,lp2,['db']],c:['Lehni si na lavici, lokty mírně pokrčené.','Spusť činku obloukem za hlavu.','Vrať ji nad hrudník, boky drž dole.']};
M.crossone={...cb,n:'Kladka na prsa jednou rukou',one:1,rest:[[20,66],[13,84]],a:{...fs,E:[36,52],W:[56,50]},b:{E:[22,58],W:[-4,56]},p:[['cables',50]],c:['Kladku nastav do výše prsou.','Sveď paži před hrudník až za střed těla.','Vracej pomalu do protažení.']};
// Ramena
M.pressdb=X(M.press,{n:'Tlaky s jednoručkami ve stoje',a:{...fs,E:[33,58],W:[33,36]},b:{E:[25,27],W:[16,7]},p:[['dbs']],c:['Stoj pevně, zpevni břicho a zadek.','Tlač činky nahoru nad hlavu.','Spouštěj k uším, nezaklánej se.']});
M.arnold=X(M.press,{n:'Arnoldovy tlaky',a:{...fsit,E:[17,79],W:[10,58]},b:{E:[25,38],W:[16,18]},c:['Začni s činkami před obličejem, dlaně k sobě.','Při tlaku nahoru vytáčej dlaně dopředu.','Stejnou cestou pomalu zpět.']});
M.front={n:'Předpažování s jednoručkami',arc:1,a:{...stand,W:[90,86]},b:{W:[125,42]},p:[['db']],c:['Paže skoro natažené, trup v klidu.','Zvedej dopředu do výše ramen.','Spouštěj pomalu, nehoupej se.']};
M.frontpl=X(M.front,{n:'Předpažování s kotoučem',p:[['bar']],c:['Kotouč drž oběma rukama po stranách.','Zvedej dopředu do výše ramen.','Spouštěj pomalu, nehoupej se.']});
M.frontc=X(M.front,{n:'Předpažování na kladce',p:[['cable',40,134,-14]],c:['Stoupni si zády ke spodní kladce.','Zvedej paži dopředu do výše ramen.','Dolů pomalu, drž napětí v lanku.']});
M.reardb={n:'Rozpažování v předklonu',front:1,back:1,a:{sy:72,hy:92,E:[17,90],W:[11,109],K:[10,115],F:[10,138]},b:{E:[36,72],W:[56,66]},p:[['dbs']],c:['Předkloň se s rovnými zády, kolena pokrčená.','Zvedej činky do stran do výše ramen.','Spouštěj pomalu, netrhej trupem.']};
M.rearc={n:'Zadní ramena na kladce',front:1,back:1,one:1,cross:1,rest:[[19,67],[13,84]],a:{...fs,E:[15,54],W:[-5,50]},b:{E:[36,50],W:[57,48]},p:[['cables',44]],c:['Kladku nastav do výše ramen na opačné straně.','Táhni paži přes tělo do strany a dozadu.','Vracej pomalu, trup drž rovně.']};
M.landp={n:'Tlak s osou v rohu',a:{...stand,W:[102,52]},b:{W:[117,20]},p:[['mine',176,136,8,8]],c:['Konec osy drž u ramene, stoj pevně.','Tlač nahoru a dopředu.','Spouštěj pomalu zpět k rameni.']};
M.hands={n:'Kliky ve stojce u zdi',ad:1,a:{S:[84,97],H:[84,57],F:[86,4],T:[92,-5],W:[82,138]},b:{S:[84,115],H:[84,75],F:[86,22],T:[92,13]},p:[['rail',99,-12,99,141],fl],c:['Paty opři o zeď, ruce na šířku ramen.','Spouštěj se pomalu hlavou k zemi.','Vytlač se nahoru do natažených paží.']};
// Triceps
M.skull={n:'Francouzský tlak v leže',arc:1,ad:1,a:{...flat,W:[42,72]},b:{W:[60,56]},p:[lie,lp,lp2,['bar']],c:['Lokty míří ke stropu a nehýbou se.','Spusť osu k čelu nebo kousek za hlavu.','Natáhni paže, lokty drž u sebe.']};
M.closeb=X(M.bench,{n:'Bench úzkým úchopem',c:['Úchop na šířku ramen, ne užší.','Spouštěj na spodní hrudník, lokty u těla.','Vytlač nahoru do natažených paží.']});
M.kick={n:'Zapažování s jednoručkou',arc:1,ad:1,a:{...bend,W:[84,92],W2:[106,104]},b:{W:[59,72],W2:[106,104]},p:[['db']],c:['Předkloň se, nadloktí drž podél trupu.','Natáhni loket dozadu do rovné paže.','Vracej pomalu, loket zůstává na místě.']};
M.pushrope=X(M.push,{n:'Stahování lana na triceps',p:[['rope',106,-4,40]],c:['Lokty drž u těla, nehýbou se.','Stlač lano dolů a dole ho roztáhni do stran.','Vracej jen do pravého úhlu v lokti.']});
M.dipb={n:'Kliky o lavičku',ad:1,a:{S:[78,78],H:[88,117],F:[137,136],T:[143,127],W:[66,99]},b:{S:[74,58],H:[84,97],F:[136,136]},p:[['pad',40,107,70,107],['post',54,110,54,140],fl],c:['Ruce na hraně lavičky, zadek těsně před ní.','Spusť se do pravého úhlu v loktech.','Vytlač se nahoru, ramena drž dole.']};
M.overone=X(M.over,{n:'Činka za hlavou jednou rukou',noFar:1,p:[['db']],c:['Loket míří nahoru a zůstává u hlavy.','Spusť činku za hlavu.','Natáhni paži nahoru, trup drž rovně.']});
// Biceps
M.hammer=X(M.curl,{n:'Kladivový zdvih',p:[['dbv']],c:['Dlaně míří celou dobu k sobě.','Lokty drž u těla a zvedej jen předloktí.','Spouštěj pomalu do natažení.']});
M.curlrev=X(M.curl,{n:'Zdvih nadhmatem',c:['Uchop osu nadhmatem, dlaně dolů.','Lokty u těla, zápěstí drž rovně.','Spouštěj pomalu do natažení.']});
M.curlinc={n:'Bicepsový zdvih na šikmé lavici',arc:1,a:{H:[96,104],S:[68,75],F:[126,138],W:[70,116]},b:{W:[88,81]},p:[['pad',98,114,110,114],['pad',56,76,88,111],['post',102,116,102,140],['post',66,90,66,140],['db']],c:['Lavici nastav zhruba na 45 stupňů, paže visí dolů.','Lokty drž na místě a zvedej činky k ramenům.','Spouštěj pomalu do protažení.']};
M.curlcon={n:'Koncentrovaný zdvih v sedě',arc:1,noFar:1,a:{H:[64,104],S:[88,73],F:[104,138],W:[94,114]},b:{W:[108,82]},p:[['pad',48,113,78,113],['post',63,116,63,140],['db']],c:['Loket opři o vnitřní stranu stehna.','Zvedni činku k rameni bez švihu.','Spouštěj pomalu do natažení.']};
M.curlhigh={n:'Biceps na horních kladkách',front:1,a:{...fs,E:[35,45],W:[56,41]},b:{E:[35,45],W:[24,29]},p:[['cables',26]],c:['Paže do stran ve výši ramen, dlaně nahoru.','Přitáhni ruce k hlavě, lokty se nehýbou.','Vracej pomalu do natažení.']};
// Nohy
M.squatf={n:'Přední dřep s činkou',a:{...stand,W:[98,45]},b:{H:[62,113],S:[80,77],W:[94,77]},ad:-1,p:[['bar']],c:['Osa leží na předních ramenech, lokty vysoko.','Dřepni co nejvíc zpříma.','Zvedej se přes celé chodidlo.']};
M.goblet={n:'Dřep s jednoručkou před tělem',a:{...stand,W:[99,58]},b:{H:[62,113],S:[80,77],W:[95,89]},p:[['dbv']],c:['Činku drž svisle u hrudníku.','Dřepni mezi kolena, záda rovná.','Zvedej se přes celé chodidlo.']};
M.squatbw={n:'Dřep bez zátěže',a:{...stand,W:[90,86]},b:{H:[62,113],S:[84,80],W:[124,72]},p:[fl],c:sqH};
M.squatsumo={n:'Široký dřep s jednoručkou',front:1,a:{...fs,K:[23,112],F:[34,138],E:[13,66],W:[4,84]},b:{sy:67,hy:107,K:[38,114],F:[34,138],E:[13,87],W:[4,105]},p:[['mid']],c:['Široký postoj, špičky ven.','Dřepni rovně dolů, kolena tlač do stran.','Zvedni se a nahoře stáhni zadek.']};
M.lunge={n:'Výpady s jednoručkami',kd2:1,a:{...lun,W:[86,87]},b:{...lunb,W:[86,110]},p:[['db'],fl],c:['Udělej dlouhý krok, trup drž zpříma.','Spusť zadní koleno těsně nad zem.','Zatlač přední nohou a vrať se.']};
M.lungebar=X(M.lunge,{n:'Výpady s velkou činkou',a:{...lun,W:[90,52]},b:{...lunb,W:[90,75]},p:[['barS'],fl],c:['Osa leží na horních zádech, trup zpříma.','Spusť zadní koleno těsně nad zem.','Zatlač přední nohou a vrať se.']});
M.stepup={n:'Výstupy na bednu',a:{S:[80,45],H:[76,85],F:[104,110],F2:[72,138],W:[84,86]},b:{S:[102,18],H:[100,58],F:[104,110],F2:[94,110],W:[106,59]},p:[['step',84,116,44],['db'],fl],c:['Celé chodidlo polož na bednu.','Zvedni se silou horní nohy, spodní se neodrážej.','Dolů sestup pomalu.']};
M.thrust={n:'Hip thrust s činkou',a:{S:[56,96],H:[90,118],F:[118,138],W:[84,106]},b:{S:[56,93],H:[96,94],F:[120,138],W:[90,82]},head:[[43,86],[42,87]],p:[['pad',34,106,62,106],['post',48,110,48,140],['barH'],fl],c:['Lopatky opři o hranu lavice, osa leží na bocích.','Zvedni boky do roviny s trupem a stáhni zadek.','Spouštěj pomalu, brada u hrudníku.']};
M.bridge={n:'Zvedání boků vleže',a:{S:[52,132],H:[91,133],F:[122,138],W:[92,139]},b:{S:[54,131],H:[90,114],F:[122,138],W:[94,139]},p:[fl],c:['Lehni si na záda, chodidla blízko zadku.','Zvedni boky a nahoře stáhni zadek.','Spouštěj pomalu, tlač přes paty.']};
M.kickc={n:'Zanožování na kladce',larc:1,a:{S:[98,48],H:[84,85],F:[94,137],W:[124,66],F2:[84,138],T2:[94,139]},b:{F:[42,118],F2:[84,138]},p:[['cableF',142,134,18],['rail',126,66,160,66]],c:['Popruh na kotník, drž se stroje.','Zanož nataženou nohou dozadu, trup se nehýbe.','Vracej pomalu, neprohýbej se v bedrech.']};
M.legcurlsit={n:'Zakopávání v sedě',larc:1,a:{H:[72,98],S:[62,60],F:[125,96],W:[74,100]},b:{F:[92,124]},p:[['pad',62,108,94,108],['pad',50,62,58,104],['post',76,112,76,140],['roll',99,104,-2,7],['pad',84,84,96,84]],c:['Koleno zarovnej s osou stroje, stehna zapři.','Stáhni paty pod sedák.','Vracej pomalu skoro do natažení.']};
M.calfpress={n:'Lýtka na leg pressu',kd:-1,a:{S:[34,92],H:[66,116],F:[100,75],W:[64,118],T:[106,74]},b:{F:[101,75],T:[112,66]},p:[['pad',24,96,56,122],['pad',58,126,78,126],['post',48,122,48,140],['sled',146,34]],c:['Na plošině nech jen špičky, nohy skoro natažené.','Odtlač plošinu špičkami.','Vracej pomalu do protažení lýtek.']};
M.calfdb=X(M.calf,{n:'Lýtka s jednoručkami',a:{...M.calf.a,W:[86,80]},b:{...M.calf.b,W:[88,69]},p:[['step',88,132,24],['db']],c:['Špičky na hraně schůdku, paty volně dolů.','Zvedni se co nejvýš na špičky.','Dole se vždy protáhni.']});
M.swing={n:'Švihy s kettlebellem',arc:1,ad:-1,a:{H:[62,95],S:[94,71],F:[84,138],W:[71,106]},b:{H:[84,85],S:[82,45],W:[123,48]},p:[['kb'],fl],c:['Tlač boky dozadu, záda drž rovná.','Prudce narovnej boky, paže jen vedou.','Kettlebell švihne do výše hrudníku a zpátky.']};
M.rdlone={n:'Mrtvý tah na jedné noze',kd2:1,a:{...stand,W:[90,87],F2:[74,136],T2:[82,139]},b:{H:[72,87],S:[108,71],W:[108,113],F2:[20,74],T2:[17,84]},p:[['db'],fl],c:['Stojná noha lehce pokrčená, záda rovná.','Předkloň se a druhou nohu zvedej dozadu.','Vrať se silou zadku, boky drž rovně.']};
// Břicho
M.plank={n:'Plank',flip:1,kd:-1,ad:1,a:{S:[58,112],H:[97,117],F:[149,130],T:[146,140],W:[40,137]},b:{S:[58,111],H:[97,115]},p:[fl],c:['Předloktí na zemi, lokty pod rameny.','Tělo drž rovné, břicho i zadek zpevněné.','Dýchej a boky nenech propadnout.']};
M.situp={n:'Sedy lehy',a:{S:[58,132],H:[98,132],F:[133,138],W:[60,114]},b:{S:[88,94],W:[104,84]},p:[fl],c:['Kolena pokrčená, chodidla na zemi.','Zvedej trup až do sedu, netahej za hlavu.','Pokládej se pomalu zpět.']};
M.skullbh={n:'Velká činka za hlavu v leže',arc:1,ad:-1,a:{...flat,W:[31,93]},b:{W:[58,56]},p:[lie,lp,lp2,['bar']],c:['Lehni si na lavici a zvedni osu na natažené paže.','Pokrč lokty a spusť osu hluboko až za hlavu, lokty drž u sebe.','Natáhni paže zpátky nahoru, záda nech na lavici.']};
M.crunchf={n:'Zkracovačky vleže',a:{S:[58,132],H:[98,132],F:[133,138],W:[60,114]},b:{S:[62,116],W:[70,98]},p:[fl],c:['Kolena pokrčená, bedra zůstávají na zemi.','Zvedni jen lopatky a vydechni.','Vracej pomalu, netahej za hlavu.']};
M.legraise={n:'Přednožování vleže',larc:1,a:{...supine,F:[143,130],W:[91,136]},b:{F:[96,77]},p:[fl],c:['Bedra tlač do země, ruce podél těla.','Zvedni natažené nohy kolmo nahoru.','Spouštěj pomalu, paty nepokládej.']};
M.hangleg={n:'Přednožování ve visu',larc:1,a:{...hang,F:[86,129]},b:{F:[136,64]},p:[['hbar',-34]],c:['Vis na hrazdě, ramena aktivní.','Zvedni nohy dopředu aspoň do vodorovna.','Spouštěj pomalu, nehoupej se.']};
M.hangknee={n:'Přitahování kolen ve visu',a:{...hang,F:[80,129]},b:{H:[86,75],F:[100,95]},p:[['hbar',-34]],c:['Vis na hrazdě, ramena aktivní.','Přitáhni kolena k hrudníku a podsaď pánev.','Spouštěj pomalu, nehoupej se.']};
M.wheel={n:'Kolečko na břicho',flip:1,ad:1,kd:-1,a:{S:[104,88],H:[132,112],F:[166,133],W:[98,128]},b:{S:[78,112],H:[116,122],F:[166,133],W:[38,128]},p:[['wheel'],fl],c:['Klekni si, břicho a zadek zpevni.','Jeď dopředu, jen kam udržíš rovná záda.','Vrať se silou břicha.']};
M.crunchc={n:'Zkracovačky na kladce vkleče',a:{S:[94,72],H:[86,111],F:[58,136],W:[104,56]},b:{S:[112,86],H:[82,111],W:[118,70]},p:[['cable',132,-6,24],fl],c:['Klekni si čelem ke kladce, lano drž u hlavy.','Zakulať se břichem dolů, boky se nehýbou.','Vracej pomalu, netahej rukama.']};
M.climb={n:'Horolezec',flip:1,kd:-1,kd2:-1,ad:1,a:{...plank,F2:[144,131],T2:[140,140]},b:{F:[146,130],F2:[100,133],T2:[96,141]},p:[fl],c:['Opři se jako na klik, tělo zpevněné.','Přitahuj střídavě kolena k hrudníku.','Boky drž nízko a dýchej.']};
M.sidedb={n:'Úklony s jednoručkou',front:1,one:1,rest:[[34,60],[20,82]],a:{...fs,lean:9,E:[24,68],W:[24,90]},b:{lean:-9,E:[14,65],W:[17,86]},p:[['dbs']],c:['Činku drž v jedné ruce podél těla.','Ukloň se za činkou a silou boku se narovnej.','Nepředkláněj se, pak vyměň strany.']};
M.smithsh=X(M.pressb,{n:'Tlak nad hlavu na Smith machine',p:[['smith'],['bar']],c:['Osu nastav těsně před obličej.','Tlač nahoru, břicho zpevněné.','Spouštěj pomalu k bradě.']});
// Záda, druhá várka
M.latone={n:'Stahování kladky jednou rukou vkleče',a:{H:[82,111],S:[88,72],F:[56,136],W:[116,42],W2:[96,108]},b:{S:[85,71],W:[98,76],W2:[96,108]},p:[['cable',132,-6,24],fl],c:['Klekni si čelem ke kladce, trup zpříma.','Táhni loket dolů k boku.','Nahoru pouštěj pomalu do natažené paže.']};
M.rowst={n:'Přítah na kladce ve stoje',a:{H:[70,94],S:[86,57],F:[84,138],W:[125,72]},b:{S:[82,56],W:[92,82]},p:[['cable',152,84,20]],c:['Mírně podřepni, záda rovná.','Přitáhni k břichu, lokty podél těla.','Vracej pomalu, trupem se nehoupej.']};
M.trapbar={n:'Mrtvý tah s trap barem',a:{H:[62,104],S:[90,76],F:[84,138],W:[86,117]},b:{H:[84,85],S:[84,45],W:[86,87]},p:[['bar'],fl],c:['Stoupni si doprostřed osy, úchop po stranách.','Zatlač nohama do země, záda drž rovná.','Nahoře se narovnej, nezaklánej se.']};
const four={H:[106,98],S:[66,98],F:[132,134],T:[141,139],W:[66,138]};
M.birddog={n:'Protilehlá ruka a noha vkleče',flip:1,kd:-1,kd2:-1,ad:1,a:{...four,W2:[70,137],F2:[133,134],T2:[142,139]},b:{W:[25,92],W2:[70,137],F2:[158,95],T2:[164,103]},p:[fl],c:['Klekni si na všechny čtyři, záda rovná.','Natáhni ruku a protilehlou nohu do roviny.','Krátce vydrž, vrať se a vyměň strany.']};
M.rowinc={n:'Přítahy jednoruček na šikmé lavici',a:{H:[72,92],S:[101,64],F:[46,138],T:[54,143],W:[103,105]},b:{W:[88,88]},p:[['pad',110,76,84,102],['post',98,92,98,140],['post',84,140,112,140],['db']],c:['Hrudník opři o šikmou lavici, paže visí dolů.','Táhni lokty dozadu podél těla.','Nahoře stáhni lopatky, pak pomalu spusť.']};
M.revhyp={n:'Zanožování vleže na lavici',flip:1,larc:1,kd:-1,a:{S:[58,82],H:[98,82],F:[110,134],W:[56,110]},b:{F:[151,78]},head:[[43,80],[43,80]],p:[['pad',48,93,94,93],['post',56,96,56,140],['post',88,96,88,140]],c:['Lehni si břichem na vyšší lavici, boky na hraně.','Zvedni natažené nohy do roviny s trupem.','Spouštěj pomalu, nohama nešvihej.']};
M.farmer={n:'Chůze s těžkými činkami',kd2:1,a:{S:[84,46],H:[84,86],F:[102,136],F2:[64,133],T2:[70,141],W:[86,88]},b:{F:[64,133],T:[70,141],F2:[102,136],T2:[112,137]},p:[['db'],fl],c:['Činky drž pevně podél těla.','Hrudník vzhůru, ramena stáhni dolů.','Jdi krátkými kroky a nehoupej se.']};
M.farmer.a.T=[112,137];
// Ramena
M.yraise={n:'Zvedání paží do Y na šikmé lavici',front:1,back:1,a:{...fs,E:[16,66],W:[13,86]},b:{E:[27,29],W:[38,12]},p:[['bench',46,86],['dbs']],c:['Lehni si hrudníkem na šikmou lavici.','Zvedni paže šikmo nahoru do tvaru Y.','Stačí lehké činky, spouštěj pomalu.']};
M.extrot={n:'Vytáčení ramene ven na kladce',front:1,back:1,one:1,cross:1,rest:[[19,67],[13,84]],a:{...fs,E:[17,67],W:[-2,66]},b:{E:[17,67],W:[37,64]},p:[['cables',66]],c:['Loket drž u těla v pravém úhlu.','Vytoč předloktí ven, loket se nehýbe.','Použij malou váhu a vracej pomalu.']};
M.pike={n:'Kliky s vysokými boky',flip:1,ad:1,kd:-1,a:{S:[72,106],H:[100,78],F:[122,127],T:[119,138],W:[56,138]},b:{S:[69,118],H:[93,84],F:[122,127]},p:[fl],c:['Boky vystrč nahoru, tělo tvoří střechu.','Spusť hlavu mezi ruce těsně nad zem.','Vytlač se zpět, nohy nech natažené.']};
M.bandpull={n:'Roztahování gumy před tělem',front:1,a:{...fs,E:[20,53],W:[12,50]},b:{E:[36,48],W:[57,47]},p:[['band']],c:['Gumu drž před sebou ve výši ramen.','Roztáhni ji do stran a stáhni lopatky.','Vracej pomalu, ramena nezvedej.']};
// Hrudník
M.floorp={n:'Tlaky vleže na zemi',a:{S:[58,131],H:[98,131],F:[136,138],W:[66,113]},b:{W:[62,91]},p:[['db'],fl],c:['Lehni si na zem, kolena pokrčená.','Spusť činky, až se lokty dotknou země.','Krátce zastav a vytlač nahoru.']};
M.cablepress={n:'Tlaky na kladkách ve stoje',kd2:1,a:{S:[82,50],H:[76,88],F:[100,136],F2:[52,134],T2:[59,141],W:[95,62]},b:{W:[123,54]},p:[['cable',36,50,-16],fl],c:['Stoupni si zády ke kladkám, jedna noha vpředu.','Tlač madla dopředu před hrudník.','Vracej pomalu do protažení prsou.']};
M.trxpush={n:'Kliky v závěsných popruzích',flip:1,kd:-1,ad:1,a:{S:[62,72],H:[94,96],F:[136,130],T:[133,140],W:[50,111]},b:{S:[56,90],H:[92,109],F:[137,131]},p:[['strap',66,-10],fl],c:['Ruce v madlech, tělo drž rovné.','Spusť hrudník mezi madla.','Vytlač se nahoru, popruhy drž v klidu.']};
M.trxrow={n:'Přítahy v závěsných popruzích',a:{S:[62,82],H:[93,107],F:[137,138],T:[142,129],W:[96,60]},b:{S:[80,64],H:[103,97],W:[98,78]},p:[['strap',136,-10],fl],c:['Zakloň se, tělo drž rovné od ramen po paty.','Přitáhni hrudník k madlům, lokty podél těla.','Vracej se pomalu do natažených paží.']};
// Triceps
M.tricm={n:'Stroj na triceps',arc:1,a:{...pr,W:[97,58]},b:{W:[111,91]},p:[...pp,['lever',92,84]],c:['Nadloktí polož na opěrku.','Zatlač madla dolů do natažených paží.','Vracej pomalu, lokty se nehýbou.']};
M.skullinc={n:'Francouzský tlak na šikmé lavici',arc:1,ad:1,a:{...inc,W:[49,58]},b:{W:[76,36]},p:[...ip,['bar']],c:['Lavici nastav zhruba na 30 stupňů.','Spusť osu za hlavu, lokty míří nahoru.','Natáhni paže, lokty drž u sebe.']};
M.pushcross={n:'Triceps na kladce přes tělo',front:1,one:1,cross:1,rest:[[20,66],[13,84]],a:{...fs,E:[24,64],W:[7,53]},b:{E:[24,64],W:[39,79]},p:[['cables',2]],c:['Chyť lanko z horní kladky na opačné straně.','Loket drž na místě a natáhni paži šikmo dolů.','Vracej pomalu před hrudník.']};
// Biceps
M.spider={n:'Bicepsový zdvih vleže na šikmé lavici',arc:1,a:{H:[72,92],S:[101,64],F:[46,138],T:[54,143],W:[104,105]},b:{W:[121,76]},p:[['pad',110,76,84,102],['post',98,92,98,140],['post',84,140,112,140],['bar']],c:['Hrudník opři o šikmou lavici, paže visí dolů.','Zvedej předloktí, lokty se nehýbou.','Spouštěj pomalu do natažení.']};
M.hammerx={n:'Kladivový zdvih přes tělo',front:1,one:1,rest:[[19,66],[18,86]],a:{...fs,E:[20,66],W:[21,86]},b:{E:[20,66],W:[3,56]},p:[['dbs']],c:['Palec míří nahoru, loket drž u těla.','Zvedni činku šikmo k druhému rameni.','Spouštěj pomalu a střídej ruce.']};
// Nohy
M.sissy={n:'Dřep v záklonu na špičkách',a:{S:[84,42],H:[84,82],F:[84,134],T:[94,140],W:[96,62]},b:{S:[62,67],H:[84,100],F:[84,130],W:[80,82]},p:[fl],c:['Stoupni si na špičky, klidně se přidrž.','Kolena tlač dopředu, trup a stehna v jedné linii.','Zvedni se silou předních stehen.']};
M.wallsit={n:'Sed u zdi',a:{S:[79,48],H:[79,88],F:[106,136],W:[84,89]},b:{S:[79,72],H:[79,112],F:[106,138],W:[92,108]},p:[['rail',66,-8,66,141],fl],c:['Opři se zády o zeď a sjeď dolů.','Stehna drž vodorovně, kolena nad kotníky.','Vydrž, dokud to jde, a dýchej.']};
M.beltsq={n:'Dřep se závažím na opasku',a:{S:[86,31],H:[82,71],F:[90,124],W:[118,58]},b:{S:[86,63],H:[62,98],F:[90,124],W:[122,76]},p:[['post',124,56,124,140],['belt'],['step',80,130,30]],c:['Závaží visí na opasku mezi nohama.','Dřepni s rovnými zády, madla se jen přidržuj.','Zvedej se přes celé chodidlo.']};
M.nordic={n:'Pomalé pády vkleče',flip:1,kd:-1,ad:1,a:{S:[100,69],H:[100,109],F:[127,134],T:[136,138],W:[84,84]},b:{S:[46,94],H:[78,118],W:[40,122]},p:[['roll',150,140,3,-8],fl],c:['Klekni si, kotníky zapři pod oporu.','Padej pomalu dopředu, tělo drž rovné.','Dole se zachyť rukama a vrať se.']};
M.ballcurl={n:'Zakopávání na velkém míči',head:[[30,132],[30,132]],a:{S:[44,130],H:[82,113],F:[135,107],W:[80,138]},b:{H:[82,106],F:[108,107]},p:[['ball'],fl],c:['Lehni si na záda, paty polož na míč.','Zvedni boky a přitáhni míč k zadku.','Natahuj nohy pomalu, boky drž nahoře.']};
M.bridge1={n:'Zvedání boků na jedné noze',head:[[37,132],[40,133]],kd2:1,a:{S:[52,132],H:[91,133],F:[122,138],W:[92,139],F2:[136,105],T2:[142,97]},b:{S:[54,131],H:[90,114],F:[122,138],W:[94,139],F2:[138,91],T2:[145,84]},p:[fl],c:['Lehni si na záda, jednu nohu natáhni.','Zvedni boky přes patu druhé nohy.','Boky drž rovně, pak nohy vyměň.']};
M.donkey={n:'Zanožování vkleče',flip:1,kd:-1,kd2:-1,ad:1,a:{...four,F2:[133,134],T2:[142,139]},b:{F:[128,65],T:[137,61],F2:[133,134]},p:[fl],c:['Klekni si na všechny čtyři, záda rovná.','Zvedni pokrčenou nohu, chodidlo míří ke stropu.','Spouštěj pomalu, neprohýbej se v bedrech.']};
const legs={front:1,oneL:[[9,112],[10,138]]},hipsH={E:[27,64],W:[13,80]};
M.abdc={...legs,n:'Unožování na kladce',a:{...fs,...hipsH},b:{K:[24,107],F:[42,127]},p:[['ankle',-1]],c:['Popruh dej na vzdálenější nohu.','Unož do strany, trup drž rovně.','Vracej pomalu, neukláněj se.']};
M.addc={...legs,n:'Přinožování na kladce',a:{...fs,...hipsH,K:[24,107],F:[42,127]},b:{K:[5,112],F:[-3,137]},p:[['ankle',1]],c:['Popruh dej na nohu blíž ke kladce.','Přitáhni nohu před druhou nohu.','Vracej pomalu do protažení.']};
M.legpressh={n:'Leg press v sedě',a:{S:[50,71],H:[60,110],F:[94,94],T:[96,83],W:[70,113]},b:{F:[111,98],T:[113,87]},p:[['pad',48,121,76,121],['pad',38,64,46,112],['post',60,124,60,140],['foot']],c:['Záda i zadek nech na opěrce.','Odtlač plošinu přes paty.','Vracej pomalu, kolena nahoře nepropínej.']};
M.boxjump={n:'Výskoky na bednu',ad:-1,a:{S:[66,74],H:[46,108],F:[62,138],W:[36,96]},b:{S:[130,54],H:[112,89],F:[126,116],W:[162,61]},p:[['step',107,122,46],fl],c:['Podřepni a švihni pažemi.','Doskoč měkce na celá chodidla.','Dolů sestup, neseskakuj.']};
M.pistol={n:'Dřep na jedné noze',kd2:1,a:{S:[84,45],H:[84,85],F:[84,138],F2:[108,131],T2:[116,125],W:[118,66]},b:{S:[86,78],H:[66,113],F:[84,138],F2:[118,121],T2:[122,111],W:[126,86]},p:[fl],c:['Stoj na jedné noze, druhou drž před sebou.','Klesej pomalu, paty nezvedej.','Zatlač celým chodidlem a zvedni se.']};
M.tib={n:'Zvedání špiček u zdi',a:{S:[79,48],H:[80,88],F:[102,137],T:[112,139],W:[84,89]},b:{T:[110,128]},p:[['rail',66,-8,66,141],fl],c:['Opři se zády o zeď, nohy krok před sebou.','Zvedni špičky co nejvýš, paty zůstávají na zemi.','Spouštěj pomalu.']};
M.thruster={n:'Dřep s tlakem nad hlavu',ad:-1,a:{H:[62,113],S:[80,77],F:[84,138],W:[94,75]},b:{...stand,W:[89,4]},p:[['bar'],fl],c:['Osu drž na předních ramenech a dřepni.','Prudce se zvedni a hned tlač osu nad hlavu.','Spusť ji na ramena a plynule pokračuj.']};
M.clean={n:'Přemístění činky na ramena',ad:-1,a:{...M.dead.a},b:{...stand,W:[98,46]},p:[['bar'],fl],c:['Začni jako mrtvý tah, záda rovná.','Prudce narovnej boky a veď osu těsně u těla.','Podtoč lokty a chyť osu na ramenou.']};
// Břicho
M.sidep={n:'Boční plank',flip:1,kd:-1,ad:1,a:{S:[58,111],H:[97,129],F:[149,133],T:[153,140],W:[40,137],W2:[62,71]},b:{H:[96,121],W2:[62,70]},p:[fl],c:['Opři se o předloktí, loket pod ramenem.','Zvedni boky, tělo drž v jedné přímce.','Vydrž a pak vyměň strany.']};
M.twist={n:'Vytáčení trupu v sedě',a:{S:[66,101],H:[92,130],F:[136,116],T:[143,108],W:[100,96]},b:{W:[80,130]},p:[['db'],fl],c:['Mírně se zakloň, záda rovná, nohy nad zemí.','Vytáčej trup a činku z jedné strany na druhou.','Otáčej se břichem, ne jen rukama.']};
M.vup={n:'Sklapovačky',larc:1,arc:1,ad:1,a:{S:[58,132],H:[98,132],F:[150,131],W:[18,130]},b:{S:[74,100],F:[129,89],W:[112,86]},p:[fl],c:['Lehni si na záda, paže za hlavou.','Zvedni zároveň trup i natažené nohy.','Pokládej se pomalu, bedra tlač do země.']};
M.deadbug={n:'Protilehlá ruka a noha vleže',kd2:1,a:{S:[54,131],H:[94,131],F:[121,105],F2:[124,104],W:[56,90],W2:[60,90]},b:{F:[146,122],F2:[124,104],W:[56,90],W2:[18,113]},p:[fl],c:['Lehni si na záda, paže nahoru, kolena nad boky.','Natáhni ruku a protilehlou nohu těsně nad zem.','Bedra drž na zemi, pak vyměň strany.']};
M.bicycle={n:'Kolo vleže na břicho',kd2:1,a:{S:[62,116],H:[97,132],F:[112,107],F2:[148,118],W:[72,98]},b:{F:[148,118],F2:[112,107]},p:[fl],c:['Lopatky zvedni, ruce lehce u hlavy.','Přitahuj střídavě koleno k protějšímu lokti.','Šlapej pomalu, bedra drž na zemi.']};
M.declsit={n:'Sedy lehy na šikmé lavici',a:{S:[57,104],H:[93,87],F:[130,110],W:[62,86]},b:{S:[96,47],W:[110,62]},p:[['pad',42,122,102,95],['post',54,120,54,140],['post',98,100,98,140],['post',98,122,126,122],['pad',124,120,132,120]],c:['Nohy zahákni pod válce.','Zvedej trup břichem, netahej za hlavu.','Pokládej se pomalu zpět.']};
M.kneeup={n:'Zvedání kolen v opoře o předloktí',a:{S:[84,44],H:[84,84],F:[82,136],W:[104,65]},b:{H:[87,83],F:[106,103]},p:[['pad',71,40,71,82],['post',64,30,64,140],['pad',82,73,106,73],['post',64,76,80,76]],c:['Předloktí polož na opěrky, záda opři.','Přitáhni kolena k hrudníku.','Spouštěj pomalu, nohama nešvihej.']};
M.tuck={n:'Přitahování kolen v sedě na lavici',a:{S:[56,78],H:[82,107],F:[133,117],W:[64,112]},b:{S:[70,69],F:[110,112]},p:[['pad',56,117,92,117],['post',64,120,64,140],['post',84,120,84,140],fl],c:['Sedni si na kraj lavice a chyť se jí.','Přitáhni kolena k hrudníku.','Natahuj nohy pomalu, nepokládej je.']};
// Jiné nářadí u stejného pohybu
M.bentdb=X(M.bent,{n:'Veslování s jednoručkami v předklonu',p:[['db']],c:['Předkloň se s rovnými zády, kolena pokrčená.','Přitáhni činky k pasu, lokty podél těla.','Trup drž na místě, nepomáhej si švihem.']});
M.deaddb=X(M.dead,{n:'Mrtvý tah s jednoručkami',p:[['db']],c:['Činky vedle nohou, záda rovná.','Zatlač nohama do země, činky veď těsně u těla.','Nahoře se narovnej, nezaklánej se.']});
M.shrugsm=X(M.shrug,{n:'Krčení ramen na Smith machine',a:{...M.shrug.a,W:[92,89]},b:{...M.shrug.b,W:[92,80]},p:[['smith',92],['bar']]});
M.shrugc=X(M.shrug,{n:'Krčení ramen na kladce',a:{...M.shrug.a,W:[96,86]},b:{...M.shrug.b,W:[96,77]},p:[['cable',128,136,30]],c:['Postav se čelem ke spodní kladce.','Zvedni ramena rovně k uším.','Nahoře vydrž vteřinu, nekruž rameny.']});
M.declinedb=X(M.decline,{n:'Tlaky s jednoručkami na lavici hlavou dolů',p:[...M.decline.p.slice(0,-1),['db']]});
M.benchdbn=X(M.pulldb,{n:'Pullover s velkou činkou',p:[lie,lp,lp2,['bar']],c:['Lehni si na lavici, lokty mírně pokrčené.','Spusť osu obloukem za hlavu.','Vrať ji nad hrudník, boky drž dole.']});
M.pressbs=X(M.press,{n:'Tlak velké činky nad hlavu v sedě',a:{...fsit,E:[27,76],W:[26,55]},b:{E:[27,38],W:[25,18]},p:[['back'],['seat'],['bar']],c:['Záda opři, břicho zpevni.','Tlač osu rovně nahoru nad hlavu.','Spouštěj pomalu k bradě.']});
M.uprightdb=X(M.upright,{n:'Tah k bradě s jednoručkami',p:[['dbs']],c:['Činky veď těsně podél těla.','Lokty jdou první a jsou nejvýš.','Zastav, jakmile jsou lokty ve výši ramen.']});
M.latsit=X(M.lat,{n:'Upažování s jednoručkami v sedě',a:{...fsit,E:[19,79],W:[19,98]},b:{E:[36,61],W:[57,59]},p:[['seat'],['dbs']]});
M.skulldb=X(M.skull,{n:'Francouzský tlak s jednoručkami',p:[lie,lp,lp2,['db']],c:['Lokty míří ke stropu a nehýbou se.','Spusť činky vedle hlavy.','Natáhni paže, lokty drž u sebe.']});
M.kickcable=X(M.kick,{n:'Zapažování na kladce',p:[['cable',134,100,18]],c:['Předkloň se ke spodní kladce, nadloktí podél trupu.','Natáhni loket dozadu do rovné paže.','Vracej pomalu, loket zůstává na místě.']});
M.preacherc=X(M.preacher,{n:'Biceps na lavici s kladkou',p:[...pp,['cable',138,134,26]]});
M.lungebw=X(M.lunge,{n:'Výpady bez zátěže',p:[fl]});
M.lungesm=X(M.lungebar,{n:'Výpady na Smith machine',p:[['smith',79,'S'],['barS'],fl]});
M.bulgbw=X(M.bulg,{n:'Bulharský dřep bez zátěže',p:M.bulg.p.slice(0,2)});
M.bulgbar=X(M.bulgm,{n:'Bulharský dřep s velkou činkou',p:M.bulgm.p.slice(1)});
M.stepbw=X(M.stepup,{n:'Výstupy na bednu bez zátěže',p:[['step',84,116,44],fl]});
M.calfsm=X(M.calf,{n:'Lýtka na Smith machine',p:[['smith',79,'S'],['step',88,132,24],['barS']]});
M.calfbw=X(M.calfdb,{n:'Lýtka ve stoje bez zátěže',p:[['step',88,132,24]]});
M.rdlsm=X(M.rdl,{n:'Rumunský mrtvý tah na Smith machine',a:{...stand,W:[93,86]},b:{H:[60,90],S:[95,71],W:[93,112]},p:[['smith',93],['bar']]});
M.goodkb=X(M.goblet,{n:'Dřep s kettlebellem před tělem',p:[['kb']],c:['Kettlebell drž u hrudníku oběma rukama.','Dřepni mezi kolena, záda rovná.','Zvedej se přes celé chodidlo.']});
M.rdlkb=X(M.rdl,{n:'Rumunský mrtvý tah s kettlebellem',p:[['kb']],c:['Kolena jen lehce pokrčená, záda rovná.','Tlač boky dozadu, kettlebell veď podél nohou.','Zvedni se silou zadku a zadních stehen.']});
M.rowkb=X(M.rowdb,{n:'Přítah kettlebellu v předklonu',p:[...M.rowdb.p.slice(0,2),['kb']]});
M.deadkb=X(M.dead,{n:'Mrtvý tah s kettlebellem',p:[['kb'],fl],c:['Kettlebell mezi chodidly, záda rovná.','Zatlač nohama do země.','Nahoře se narovnej, nezaklánej se.']});
M.deadsm=X(M.dead,{n:'Mrtvý tah na Smith machine',a:{...M.dead.a,W:[92,125]},b:{...M.dead.b,W:[92,87]},p:[['smith',92],['bar']]});
M.closesm=X(M.smith,{n:'Bench úzkým úchopem na Smith machine',c:['Úchop na šířku ramen, ne užší.','Spouštěj na spodní hrudník, lokty u těla.','Vytlač nahoru do natažených paží.']});
M.declinesm=X(M.decline,{n:'Šikmý bench dolů na Smith machine',a:{...dec,W:[77,88]},b:{W:[77,61]},p:[['smith',77],...M.decline.p]});
M.presssm=X(M.pressbs,{n:'Tlak nad hlavu v sedě na Smith machine',p:[['smith'],['back'],['seat'],['bar']]});
M.overdbst=X(M.over,{n:'Činka za hlavou ve stoje',p:[['db']],c:['Stoj pevně, činku drž oběma rukama.','Spusť ji za hlavu, lokty drž u sebe.','Natáhni paže nahoru bez prohnutí v zádech.']});
M.overbarsit=X(M.overdb,{n:'Velká činka za hlavou v sedě',p:[seat,post,backr,['bar']]});
M.pushdia=X(M.pushup,{n:'Diamantové kliky',c:['Dlaně dej k sobě pod hrudník.','Spusť se dolů, lokty podél těla.','Vytlač se nahoru, tělo drž rovné.']});
M.hammersit=X(M.curlsit,{n:'Kladivový zdvih v sedě',p:[seat,post,backr,['dbv']],c:M.hammer.c});
M.hammerinc=X(M.curlinc,{n:'Kladivový zdvih na šikmé lavici',p:[...M.curlinc.p.slice(0,-1),['dbv']]});
M.squatdb=X(M.squatbw,{n:'Dřep s jednoručkami',a:{...stand,W:[86,87]},b:{H:[62,113],S:[84,80],W:[84,121]},p:[['db']],c:sqH});
M.squatfdb=X(M.squatf,{n:'Přední dřep s jednoručkami',p:[['db']],c:['Činky opři o ramena, lokty vysoko.','Dřepni co nejvíc zpříma.','Zvedej se přes celé chodidlo.']});
M.thrusterdb=X(M.thruster,{n:'Dřep s tlakem s jednoručkami',p:[['db'],fl],c:['Činky drž u ramen a dřepni.','Prudce se zvedni a hned je tlač nad hlavu.','Spusť je na ramena a plynule pokračuj.']});
M.lungekb=X(M.lunge,{n:'Výpady s kettlebelly',p:[['kb'],fl]});
// Třetí várka pohybů
M.renegade={n:'Přítahy jednoruček v podporu',flip:1,kd:-1,ad:1,a:{...plank,W2:[60,137]},b:{W:[78,109],W2:[60,137]},p:[['db'],fl],c:['Opři se o činky jako na klik, tělo zpevněné.','Přitáhni jednu činku k boku.','Boky drž v klidu a strany střídej.']};
M.deadhang={n:'Vis na hrazdě',a:hang,b:{S:[84,39],H:[84,79],F:[78,132]},p:[['hbar']],c:['Chyť se hrazdy na šířku ramen.','Vis klidně a drž pevný stisk.','Dýchej a postupně prodlužuj čas.']};
M.svend={n:'Tlak s kotoučem před hrudník',a:{...stand,W:[97,58]},b:{W:[124,55]},p:[['bar']],c:['Kotouč stiskni mezi dlaněmi u hrudníku.','Tlač ho dopředu a pořád ho svírej.','Vracej pomalu, ramena drž dole.']};
M.pushpress={n:'Tlak nad hlavu s pomocí nohou',ad:-1,a:{S:[82,55],H:[78,94],F:[84,138],W:[97,56]},b:{...stand,W:[89,4]},p:[['bar'],fl],c:['Osu drž na předních ramenech, krátce podřepni.','Prudce se narovnej a vytlač osu nad hlavu.','Spusť ji zpět na ramena.']};
M.snatch={n:'Trh',ad:-1,a:{...M.dead.a},b:{...stand,W:[86,4]},p:[['bar'],fl],c:['Široký úchop, záda rovná.','Prudce narovnej boky a veď osu těsně u těla.','Chyť ji nad hlavou v natažených pažích.']};
M.ohsquat={n:'Dřep s činkou nad hlavou',a:{...stand,W:[86,4]},b:{H:[62,113],S:[80,77],W:[84,36]},p:[['bar'],fl],c:['Široký úchop, paže natažené nad hlavou.','Dřepni co nejvíc zpříma, osa nad chodidly.','Zvedej se přes celé chodidlo.']};
M.jumpsq={n:'Dřep s výskokem',ad:-1,a:{H:[62,113],S:[82,78],F:[84,138],W:[62,104]},b:{S:[84,23],H:[84,63],F:[84,116],T:[92,124],W:[92,64]},p:[fl],c:['Dřepni a švihni pažemi dozadu.','Vyskoč co nejvýš.','Doskoč měkce rovnou do dalšího dřepu.']};
M.ghr={n:'Zvedání trupu vkleče na stroji',flip:1,kd:-1,ad:1,a:{S:[28,92],H:[68,95],F:[119,94],T:[122,104],W:[40,104]},b:{S:[92,28],H:[94,68],W:[80,46]},p:[['pad',88,108,102,108],['post',95,112,95,140],['pad',116,85,122,85],['post',134,140,134,94],['post',134,94,124,86],['post',80,141,146,141]],c:['Kolena na opěrku, kotníky zapři pod válce.','Zvedni tělo do kleku silou zadních stehen.','Spouštěj se pomalu do roviny.']};
M.sledpush={n:'Tlačení saní',kd2:1,a:{S:[94,72],H:[62,95],F:[82,134],F2:[28,128],T2:[34,137],W:[133,76]},b:{F:[28,128],T:[34,137],F2:[82,134],T2:[92,136]},p:[['post',137,58,137,132],['step',118,132,48],fl],c:['Nakloň se do saní, záda rovná.','Tlač krátkými silnými kroky.','Paže drž pevné, břicho zpevněné.']};
M.sledpush.a.T=[92,136];
M.pullthru={n:'Protahování kladky mezi nohama',a:{H:[60,92],S:[95,74],F:[84,138],W:[72,108]},b:{H:[84,85],S:[84,45],W:[90,87]},p:[['cable',30,128,-14],fl],c:['Stoupni si zády ke spodní kladce, lano mezi nohama.','Tlač boky dozadu, záda drž rovná.','Narovnej se silou zadku.']};
M.lungeside={n:'Boční výpad',front:1,oneL:[[9,112],[10,138],[33,121],[58,138]],a:{...fs,E:[19,64],W:[8,56]},b:{sy:63,hy:103,K:[25,109],F:[16,138],E:[19,81],W:[8,73]},c:['Udělej široký krok do strany.','Sedni si do jedné nohy, druhá zůstává natažená.','Odraz se zpátky a strany střídej.']};
M.wristc={n:'Zdvih zápěstí s podporou předloktí',a:{S:[76,66],H:[62,104],F:[98,138],W:[104,103]},p:[['pad',46,113,76,113],['post',61,116,61,140],['wrist',.95,-.75]],c:['Předloktí polož na stehna, zápěstí přes kolena.','Zvedej činku jen pohybem zápěstí.','Spouštěj pomalu do protažení.']};
M.wristc.b={};
M.chop={n:'Dřevorubec na kladce',arc:1,a:{...stand,S:[88,46],W:[124,26]},b:{S:[86,50],W:[74,88]},p:[['cable',150,-6,20],fl],c:['Stoupni si bokem ke kladce, ruce nahoře.','Stáhni lanko šikmo přes tělo k druhému boku.','Otáčej trupem, paže zůstávají skoro natažené.']};
M.hollow={n:'Držení lodičky na zádech',a:{S:[60,126],H:[98,134],F:[149,124],W:[22,113]},b:{S:[61,121],F:[148,115],W:[25,103]},p:[fl],c:['Lehni si na záda, bedra tlač do země.','Zvedni lopatky, paže i natažené nohy.','Vydrž a dýchej, bedra nezvedej.']};
M.lsit={n:'Výdrž v přednosu',a:{S:[84,86],H:[90,125],F:[113,128],W:[82,127]},b:{F:[142,121]},p:[['step',72,131,20],fl],c:['Zapři se rukama a zvedni zadek ze země.','Natáhni nohy dopředu do vodorovna.','Ramena tlač dolů a dýchej.']};
M.dragon={n:'Dračí vlajka',a:{S:[56,98],H:[96,95],F:[149,92],W:[30,100]},b:{H:[88,74],F:[130,43]},head:[[41,98],[41,99]],p:[['pad',28,109,104,109],['post',40,112,40,140],['post',94,112,94,140]],c:['Lehni si na lavici a chyť se jí za hlavou.','Zvedni celé tělo v jedné linii.','Spouštěj co nejpomaleji, neprohýbej se.']};
M.toesbar={n:'Přednožování až k hrazdě',larc:1,a:{...hang,F:[86,129]},b:{S:[78,38],H:[94,74],F:[104,22]},p:[['hbar',-34]],c:['Vis na hrazdě, ramena aktivní.','Zvedni natažené nohy až k hrazdě.','Spouštěj pomalu, nehoupej se.']};
M.revcrunch={n:'Obrácené zkracovačky',a:{S:[56,132],H:[96,132],F:[124,113],W:[92,138]},b:{H:[92,121],F:[92,90]},p:[fl],c:['Lehni si na záda, kolena pokrčená.','Přitáhni kolena k hrudníku a zvedni zadek.','Vracej pomalu, nohama nešvihej.']};
M.flutter={n:'Stříhání nohama vleže',kd2:1,a:{...supine,W:[91,137],F:[142,114],F2:[144,130],T2:[148,121]},b:{F:[144,130],F2:[142,114]},p:[fl],c:['Bedra tlač do země, ruce podél těla.','Nohy drž nízko a střídavě je zvedej.','Pohyb je krátký a plynulý.']};
M.flutter.a.T=[147,105];M.flutter.b.T=[148,121];M.flutter.b.T2=[147,105];
// Doma bez vybavení
M.burpee={n:'Angličák',flip:1,kd:-1,ad:1,a:{S:[70,88],H:[98,112],F:[84,132],T:[80,140],W:[58,138]},b:plank,p:[fl],c:['Z dřepu polož dlaně na zem.','Skoč nohama dozadu a udělej klik.','Přiskoč zpátky a vyskoč s rukama nad hlavu.']};
M.bear={n:'Výdrž medvěda',flip:1,kd:-1,ad:1,a:{S:[66,98],H:[106,98],F:[128,129],T:[125,139],W:[66,138]},b:{H:[106,95]},p:[fl],c:['Klekni si na všechny čtyři, ruce pod rameny.','Zvedni kolena kousek nad zem.','Záda drž rovná, vydrž a dýchej.']};
M.bearwalk={n:'Medvědí chůze',flip:1,kd:-1,kd2:-1,ad:1,a:{S:[66,98],H:[106,96],F:[134,128],T:[131,138],W:[58,138],W2:[80,136],F2:[118,130],T2:[115,140]},b:{F:[118,130],T:[115,140],W:[78,138],W2:[60,136],F2:[134,128],T2:[131,138]},p:[fl],c:['Kolena drž kousek nad zemí.','Jdi vpřed vždy opačnou rukou a nohou.','Boky drž nízko a nekývej s nimi.']};
M.revplank={n:'Obrácený plank',ad:1,a:{S:[60,97],H:[98,112],F:[149,132],T:[153,122],W:[56,138]},b:{H:[98,109]},p:[fl],c:['Sedni si, dlaně na zem za zadek.','Zvedni boky, ať je tělo rovné od ramen po paty.','Stáhni zadek, vydrž a dýchej.']};
M.towelcurl={n:'Zakopávání na zemi s ručníkem',head:[[34,132],[34,132]],a:{S:[50,132],H:[88,121],F:[139,136],T:[145,127],W:[90,139]},b:{H:[88,113],F:[116,136],T:[122,127]},p:[fl],c:['Lehni si na záda, paty na ručník, boky nahoru.','Posouvej paty pomalu od sebe.','Přitáhni je zpátky, boky nepokládej.']};
M.rdlbw=X(M.rdlone,{n:'Předklon na jedné noze bez zátěže',p:[fl]});
M.sidelegr={n:'Unožování vleže na boku',ad:1,head:[[36,120],[36,120]],a:{S:[52,126],H:[94,132],F:[147,136],T:[156,137],W:[75,139],F2:[147,128],T2:[156,127]},b:{F2:[139,102],T2:[147,97]},kd2:1,p:[fl],c:['Lehni si na bok, tělo v jedné přímce.','Zvedni horní nataženou nohu.','Spouštěj pomalu, boky nepřetáčej.']};
M.addlie={n:'Přinožování vleže na boku',ad:1,head:[[36,120],[36,120]],a:{S:[52,126],H:[94,132],F:[147,137],T:[156,137],W:[75,139],F2:[112,137],T2:[121,139]},b:{F:[146,117],T:[155,113]},kd2:1,p:[fl],c:['Lehni si na bok, horní nohu polož před sebe.','Zvedni spodní nataženou nohu.','Nahoře krátce vydrž a pomalu spusť.']};
M.sphinx={n:'Kliky z předloktí',flip:1,kd:-1,ad:1,a:{S:[58,112],H:[97,117],F:[149,130],T:[146,140],W:[40,137]},b:{S:[56,100],H:[96,111]},p:[fl],c:['Opři se o předloktí jako v planku.','Zatlač do dlaní a natáhni lokty.','Spouštěj předloktí pomalu zpátky, tělo drž rovné.']};
M.divebomb={n:'Kliky obloukem',flip:1,ad:1,kd:-1,a:{S:[72,106],H:[100,78],F:[134,120],T:[131,132],W:[56,138]},b:{S:[58,98],H:[92,126],F:[143,133],T:[146,141]},p:[fl],c:['Začni s boky nahoře, tělo tvoří střechu.','Projeď hrudníkem těsně nad zemí dopředu.','Skonči s hrudníkem nahoře a vrať boky zpátky.']};
M.shtap={n:'Plank s dotyky ramen',flip:1,kd:-1,ad:1,a:{...plank,W2:[64,137]},b:{W2:[66,103]},p:[fl],c:['Opři se jako na klik, nohy dál od sebe.','Dotkni se rukou opačného ramene.','Ruce střídej a boky nevytáčej.']};
M.plankup={n:'Z planku do kliku',flip:1,kd:-1,ad:1,a:{S:[58,112],H:[97,117],F:[149,130],T:[146,140],W:[40,137]},b:{S:[56,100],H:[95,112],W:[54,138]},p:[fl],c:['Začni v planku na předloktích.','Polož jednu dlaň, pak druhou a vytlač se nahoru.','Vrať se na předloktí, příště začni druhou rukou.']};
M.heeltap=X(M.crunchf,{n:'Dotyky pat vleže',a:{...M.crunchf.a,S:[60,119],H:[98,132],F:[126,138],W:[88,133]},b:{S:[59,121],W:[101,137]},c:['Lehni si na záda, kolena pokrčená, lopatky nad zem.','Ukloň se a sáhni si na patu.','Strany střídej, lopatky nepokládej.']});
M.shrimp={n:'Dřep na jedné noze s nohou vzadu',kd2:1,a:{S:[84,45],H:[84,85],F:[84,138],F2:[60,121],T2:[52,127],W:[118,62]},b:{S:[92,82],H:[66,112],F:[84,138],F2:[44,132],T2:[34,134],W:[130,84]},p:[fl],c:['Stoj na jedné noze, druhou pokrč za sebe.','Klesej pomalu, až se zadní koleno skoro dotkne země.','Zatlač celým chodidlem a zvedni se.']};
M.pogo={n:'Poskoky na špičkách',a:{...stand,W:[90,86]},b:{H:[84,72],S:[84,32],F:[84,123],T:[91,132],W:[92,72]},p:[fl],c:['Stoj rovně, kolena jen lehce povolená.','Odrážej se jen ze špiček, rychle a nízko.','Doskakuj měkce na přední část chodidla.']};
M.snowangel={n:'Sněhový anděl vleže na břiše',flip:1,kd:-1,ad:1,arc:1,head:[[55,120],[55,120]],a:{S:[70,126],H:[110,134],F:[163,136],T:[171,139],W:[30,118]},b:{W:[111,121]},p:[fl],c:['Lehni si na břicho, hrudník kousek nad zem.','Veď natažené paže obloukem od hlavy k bokům.','Stáhni lopatky k sobě a vrať se stejnou cestou.']};
M.tablerow={n:'Přítahy pod stolem',a:{S:[62,107],H:[101,115],F:[154,124],W:[64,66]},b:{S:[63,85],H:[101,98],F:[153,120]},p:[['pad',36,60,112,60],['post',40,64,40,140],['post',108,64,108,140],fl],c:['Lehni si pod pevný stůl a chyť se jeho hrany.','Přitáhni hrudník k desce, tělo drž rovné.','Spouštěj se pomalu do natažených paží.']};
// Domácí vybavení: odporová guma, batoh s knihami, švihadlo, míč a kolečko
M.gcurl=X(M.curl,{n:'Biceps s gumou',p:[['guma']],c:['Stoupni si na gumu, konce drž v rukou.','Lokty drž u těla a zvedej k ramenům.','Spouštěj pomalu, gumu nenech cuknout.']});
M.grow=X(M.bent,{n:'Přítahy gumy v předklonu',p:[['guma']],c:['Stoupni si na gumu a předkloň se s rovnými zády.','Přitáhni ruce k pasu, lokty podél těla.','Vracej pomalu do natažených paží.']});
M.gsit={n:'Veslování s gumou v sedě',a:{H:[62,128],S:[68,88],W:[104,104],F:[114,132]},b:{S:[62,87],W:[78,106]},p:[['guma'],fl],c:['Sedni si na zem, gumu omotej kolem chodidel.','Přitáhni ruce k břichu a stáhni lopatky k sobě.','Vracej pomalu, záda drž rovná.']};
M.gpull={n:'Stahování gumy nataženýma rukama',arc:1,a:M.pullst.a,b:M.pullst.b,p:[['guma',160,2]],c:['Gumu upevni nahoře, třeba do dveří, a ustup o krok.','Paže skoro natažené, stáhni gumu ke stehnům.','Nahoru pouštěj pomalu.']};
M.gface={n:'Tah gumy na zadní ramena',a:M.facepull.a,b:M.facepull.b,ad:1,p:[['guma',164,38]],c:['Gumu upevni ve výši očí.','Táhni k obličeji, lokty vysoko do stran.','Stáhni lopatky a pomalu pusť.']};
M.gpress={n:'Tlaky nad hlavu s gumou',front:1,a:{...fs,E:[33,58],W:[33,36]},b:{E:[25,27],W:[16,7]},p:[['guma']],c:['Stoupni si na gumu, ruce u ramen.','Tlač nahoru nad hlavu, břicho pevné.','Spouštěj pomalu k ramenům.']};
M.glat={n:'Upažování s gumou',front:1,a:{...fs,E:[19,67],W:[19,87]},b:{E:[36,49],W:[57,47]},p:[['guma']],c:['Stoupni si na gumu, ruce podél těla.','Zvedej do stran jen do výše ramen.','Dolů pomalu, guma nesmí povolit.']};
M.gchest={n:'Tlaky na prsa s gumou ve stoje',kd2:1,a:M.cablepress.a,b:M.cablepress.b,p:[['guma',30,52],fl],c:['Gumu upevni za sebou ve výši hrudníku.','Tlač ruce dopředu před hrudník.','Vracej pomalu do protažení prsou.']};
M.gpushup=X(M.pushup,{n:'Kliky s gumou přes záda',p:[['guma','zada'],fl],c:['Gumu veď přes horní záda, konce drž pod dlaněmi.','Spusť hrudník těsně nad zem.','Vytlač se nahoru proti gumě.']});
M.gpush={n:'Stahování gumy na triceps',arc:1,a:M.push.a,b:M.push.b,p:[['guma',120,-4]],c:['Gumu upevni nahoře, lokty drž u těla.','Stlač dolů až do natažených paží.','Vracej jen do pravého úhlu v lokti.']};
M.gover=X(M.over,{n:'Guma za hlavou na triceps',p:[['guma',44,134]],c:['Gumu přišlápni nebo upevni u země za sebou.','Lokty míří dopředu a zůstávají u hlavy.','Natáhni paže nahoru a pomalu vracej.']});
M.gsquat=X(M.squatf,{n:'Dřep s gumou',p:[['guma','ramena']],c:['Stoupni si na gumu a druhý konec drž u ramen.','Dřepni s rovnými zády, kolena míří nad špičky.','Nahoře je guma nejtěžší, dotáhni to do konce.']});
M.gdead=X(M.dead,{n:'Mrtvý tah s gumou',p:[['guma']],c:['Stoupni si na gumu, záda rovná, boky vzadu.','Zatlač nohama do země a narovnej se.','Spouštěj pomalu, guma tě táhne dolů.']});
M.gkick=X(M.donkey,{n:'Zanožování vkleče s gumou',p:[['guma','noha'],fl],c:['Gumu dej kolem chodidla a konce drž v rukou.','Zatlač nohu dozadu a nahoru.','Vracej pomalu, neprohýbej se v bedrech.']});
M.gside=X(M.lungeside,{n:'Úkroky do strany s gumou',p:[['gumaK']],c:['Gumu dej nad kolena, mírně podřepni.','Udělej krok do strany, kolena tlač od sebe.','Druhou nohu přisuň pomalu, guma zůstává napnutá.']});
M.wheelst={n:'Kolečko na břicho ze stoje',ad:1,kd:-1,flip:1,a:{S:[96,98],H:[122,72],F:[142,122],T:[133,138],W:[92,128]},b:{S:[66,113],H:[105,117],F:[157,130],T:[152,141],W:[26,128]},p:[['wheel'],fl],c:['Postav se, předkloň se a kolečko polož před sebe.','Jeď dopředu, tělo drž pevné jako prkno.','Vrať se silou břicha, boky jdou první.']};
M.svih=X(M.pogo,{n:'Skákání přes švihadlo',p:[['svih'],fl],c:['Švihadlem toč ze zápěstí, lokty u těla.','Skákej nízko, jen aby švihadlo prošlo.','Doskakuj měkce na přední část chodidla.']});
M.bsquat=X(M.squatbw,{n:'Dřep s batohem',p:[['batoh'],fl],c:['Batoh utáhni těsně k zádům.','Dřepni s rovnými zády, kolena míří nad špičky.','Zvedej se přes celé chodidlo.']});
M.blunge=X(M.lungebw,{n:'Výpady s batohem',p:[['batoh'],fl]});
M.bpushup=X(M.pushup,{n:'Kliky s batohem na zádech',p:[['batoh',-1],fl],c:['Batoh utáhni vysoko na zádech, ať nesjíždí k hlavě.','Spusť hrudník těsně nad zem, tělo rovné.','Vytlač se nahoru, bedra drž pevně.']});
M.brow=X(M.bent,{n:'Přítahy batohu v předklonu',p:[['batohW']],c:['Batoh drž za horní poutko, záda rovná.','Přitáhni ho k břichu, lokty podél těla.','Spouštěj pomalu do natažených paží.']});
M.ballpush={n:'Kliky s nohama na míči',flip:1,kd:-1,ad:1,a:{S:[56,98],H:[96,99],F:[149,103],T:[158,107],W:[54,138]},b:{S:[58,121],H:[97,113],F:[149,104]},p:[['ball'],fl],c:['Holeně nebo nárty polož na míč.','Spusť hrudník těsně nad zem, břicho pevné.','Vytlač se nahoru, míč drž na místě.']};
// Kettlebell a další silové cviky
M.getup={n:'Turecký vztyk',kd2:1,a:{S:[50,130],H:[90,130],F:[124,138],W:[54,89],F2:[140,134],T2:[147,126],W2:[72,139]},b:{...stand,W:[86,4],F2:[80,138],T2:[88,140],W2:[80,86]},head:[[35,130],[87,28]],p:[['kb'],fl],c:['Lehni si na záda, kettlebell drž v natažené paži nahoře.','Zvedni se na loket, na dlaň, do kleku a pak do stoje.','Stejnou cestou zpátky, ruka zůstává celou dobu svisle.']};
M.kbclean={n:'Přemístění kettlebellu k rameni',ad:-1,a:{H:[62,95],S:[94,71],F:[84,138],W:[74,107]},b:{...stand,W:[99,48]},p:[['kb'],fl],c:['Kettlebell zhoupni mezi nohama, záda rovná.','Prudce narovnej boky a loket drž u těla.','Chyť ho měkce u ramene, zápěstí rovné.']};
M.kbpress={n:'Tlak s kettlebellem nad hlavu',ad:-1,a:{...stand,W:[99,48]},b:{W:[89,4]},p:[['kb'],fl],c:['Kettlebell drž u ramene, loket u těla.','Zpevni břicho i zadek a vytlač ho nad hlavu.','Spouštěj pomalu zpátky k rameni.']};
M.kbsnatch={n:'Trh s kettlebellem jednou rukou',ad:-1,a:{H:[62,95],S:[94,71],F:[84,138],W:[71,106]},b:{...stand,W:[86,4]},p:[['kb'],fl],c:['Kettlebell zhoupni mezi nohama, záda rovná.','Prudce narovnej boky a táhni loket nahoru.','Protlač ruku nad hlavu, ať kettlebell nebouchne o předloktí.']};
M.kbhalo={n:'Kroužení kettlebellem kolem hlavy',ad:-1,a:{...stand,W:[100,42]},b:{W:[72,20]},p:[['kb'],fl],c:['Kettlebell drž oběma rukama před hrudníkem.','Veď ho pomalu dokola kolem hlavy.','Trup drž pevný, po každé sérii změň směr.']};
M.kbwind={n:'Větrník s kettlebellem',a:{...stand,W:[86,4],W2:[92,84]},b:{H:[72,87],S:[108,73],F:[84,138],W:[110,32],W2:[104,113]},p:[['kb'],fl],c:['Kettlebell vytlač nad hlavu, pořád se na něj dívej.','Vystrč bok a předkláněj se, druhá ruka jede po noze.','Vrať se stejnou cestou, paže zůstává svisle.']};
M.jerk={n:'Nadhoz',ad:-1,a:{...stand,W:[98,46],F2:[78,138],T2:[87,140]},b:{S:[84,52],H:[84,92],W:[86,11],F:[110,138],F2:[52,133],T2:[56,141]},p:[['bar'],fl],c:['Přemísti činku ze země na ramena.','Krátce podřepni a vyraz ji nohama nahoru.','Chyť ji na natažených pažích, pak srovnej nohy.']};
M.zercher={n:'Zercherův dřep',ad:-1,a:{...stand,W:[104,60]},b:{H:[62,113],S:[80,77],W:[98,96]},p:[['bar'],fl],c:['Osu drž v ohbí loktů, ruce u hrudníku.','Dřepni co nejvíc zpříma.','Zvedej se přes celé chodidlo, záda drž rovná.']};
M.deadblk={n:'Mrtvý tah z podložek',a:{H:[64,94],S:[98,72],F:[84,138],W:[93,112]},b:{H:[84,85],S:[84,45],W:[90,87]},p:[['step',74,127,38],['bar'],fl],c:['Činka leží na podložkách těsně pod koleny.','Zatlač nohama do země, osu veď u těla.','Nahoře se narovnej, nezaklánej se.']};
M.boxsq={n:'Dřep na bednu',a:{H:[84,85],S:[86,45],F:[92,138],W:[90,50]},b:{H:[60,106],S:[84,74],W:[88,79]},p:[['step',34,117,40],['barS'],fl],c:['Stoupni si před bednu, chodidla na šířku ramen.','Boky tlač dozadu a měkce dosedni.','Nepovoluj a rovnou se zvedni.']};
M.minesq={n:'Dřep s osou v rohu',ad:-1,a:{...stand,W:[102,52]},b:{H:[62,113],S:[80,77],W:[100,86]},p:[['mine',188,138],fl],c:['Konec osy drž oběma rukama u hrudníku.','Dřepni s rovnými zády, lokty jdou mezi kolena.','Zvedej se přes celé chodidlo.']};
M.hipull={n:'Vzpěračský tah',ad:1,a:{...M.dead.a},b:{H:[84,80],S:[82,40],F:[82,130],T:[90,139],W:[92,76]},p:[['bar'],fl],c:['Začni jako mrtvý tah, záda rovná.','Prudce narovnej boky a zvedni se na špičky.','Ramena krátce trhni k uším, osa jde těsně u těla.']};
// Nošení a tahání
const chuzeA={S:[84,46],H:[84,86],F:[102,136],F2:[64,133],T2:[70,141]},chuzeB={F:[64,133],T:[70,141],F2:[102,136],T2:[112,137]};
M.ohcarry={n:'Chůze s činkou nad hlavou',kd2:1,a:{...chuzeA,W:[86,5],W2:[78,87]},b:chuzeB,p:[['db'],fl],c:['Činku vytlač nad hlavu, loket natažený.','Břicho zpevni, žebra drž dole.','Jdi krátkými kroky, pak vyměň ruku.']};
M.rackcarry={n:'Chůze s kettlebelly u ramen',kd2:1,ad:-1,a:{...chuzeA,W:[99,50]},b:chuzeB,p:[['kb'],fl],c:['Kettlebelly drž u ramen, lokty u těla.','Hrudník vzhůru, nezaklánej se.','Jdi krátkými pevnými kroky a dýchej.']};
M.bagcarry={n:'Chůze s pytlem v náručí',kd2:1,ad:1,a:{...chuzeA,W:[106,72]},b:chuzeB,p:[['pytel'],fl],c:['Pytel obejmi a drž ho těsně u hrudníku.','Záda rovná, břicho zpevněné.','Jdi krátkými kroky a dýchej.']};
M.yoke={n:'Chůze s osou na zádech',kd2:1,a:{...chuzeA,W:[90,51]},b:chuzeB,p:[['barS'],fl],c:['Osu polož na horní záda, lopatky stáhni.','Zpevni břicho jako při dřepu.','Jdi krátkými kroky, trup se nekývá.']};
M.sledpull={n:'Tahání saní pozadu',kd2:1,ad:1,a:{S:[66,58],H:[50,94],F:[70,137],F2:[36,136],T2:[45,139],W:[104,76]},b:{F:[36,136],T:[45,139],F2:[70,137],T2:[80,139]},p:[['strap',142,124],['step',136,126,46],['post',160,96,160,128],fl],c:['Chyť popruhy a mírně podřepni.','Couvej krátkými kroky, tlač přes špičky.','Paže nech natažené, záda rovná.']};
M.ropes={n:'Vlnění s lany',ad:1,a:{S:[82,60],H:[66,97],F:[84,138],W:[116,54],W2:[114,94]},b:{W:[116,94],W2:[114,54]},p:[['lana',188,138],fl],c:['Mírně podřepni, záda rovná, lana v rukou.','Švihej rukama střídavě nahoru a dolů.','Drž stejné tempo a dýchej.']};
// Kalistenika
M.muscleup={n:'Vzepření na hrazdě',front:1,back:1,a:{sy:36,hy:76,K:[7,102],F:[7,126],E:[22,16],W:[24,-5]},b:{sy:-42,hy:-2,K:[7,24],F:[7,49],E:[25,-24],W:[24,-5]},p:[['hbar']],c:['Chyť se hrazdy a zpevni celé tělo.','Přitáhni se výbušně až k hrudníku a přetoč lokty nahoru.','Dotlač se do natažených paží, dolů pomalu.']};
M.flever={n:'Přední váha na hrazdě',ad:1,a:{S:[76,36],H:[114,48],F:[122,30],W:[86,-5]},b:{S:[72,33],H:[112,33],F:[165,34],T:[175,33],W:[86,-5]},p:[['hbar',-50]],c:['Vis na hrazdě, lopatky stáhni dolů.','Zvedni tělo do vodorovna čelem ke stropu.','Zpevni břicho i zadek, vydrž a dýchej.']};
M.blever={n:'Zadní váha na hrazdě',flip:1,kd:-1,ad:-1,a:{S:[72,36],H:[108,52],F:[112,84],T:[106,92],W:[88,-5]},b:{S:[70,35],H:[110,36],F:[163,38],T:[173,40],W:[88,-5]},p:[['hbar',-50]],c:['Ve visu protáhni nohy mezi rukama dozadu.','Spusť tělo do vodorovna čelem k zemi.','Zpevni břicho i zadek, vydrž a dýchej.']};
M.planche={n:'Planche',flip:1,kd:-1,ad:1,a:{S:[62,97],H:[98,84],F:[92,112],T:[88,120],W:[76,138]},b:{S:[58,97],H:[98,95],F:[151,93],T:[161,95],W:[76,138]},p:[fl],c:['Dlaně na zem, prsty mírně ven, lokty zamkni.','Nakloň ramena před dlaně a zvedni nohy ze země.','Tělo drž v jedné přímce, vydrž a dýchej.']};
M.hflag={n:'Lidská vlajka',ad:1,a:{S:[66,84],H:[102,98],F:[116,122],W:[36,54],W2:[36,112]},b:{S:[66,82],H:[106,80],F:[159,77],W:[36,52],W2:[36,112]},p:[['rail',36,-10,36,141],fl],c:['Chyť svislou tyč, spodní ruka tlačí, horní táhne.','Zvedni tělo do strany, začni s pokrčenými koleny.','Zpevni bok, vydrž a pak vyměň strany.']};
// Protažení a rozcvička
M.hipflex={n:'Natažení kyčle ve výpadu',kd2:1,a:{S:[78,64],H:[78,104],F2:[104,137],T2:[114,139],F:[36,134],T:[27,139],W:[96,98]},b:{S:[88,67],H:[88,107],W:[106,100]},p:[fl],c:['Klekni si na jedno koleno, druhá noha vepředu.','Podsaď pánev a stáhni zadek.','Posuň boky dopředu a vydrž, pak vyměň nohy.']};
M.pigeon={n:'Holubí pozice',flip:1,kd:-1,kd2:1,ad:1,a:{S:[78,82],H:[98,118],F:[70,132],T:[61,135],F2:[150,136],T2:[160,139],W:[66,122]},b:{S:[62,108],W:[36,136]},p:[fl],c:['Jednu nohu polož pokrčenou před sebe, druhou natáhni dozadu.','Boky drž rovně a pomalu se předkláněj.','Vydrž, plynule dýchej a vyměň nohy.']};
M.childp={n:'Dětská pozice',flip:1,kd:-1,ad:1,head:[[50,102],[50,128]],a:{S:[66,98],H:[106,98],F:[132,134],T:[141,139],W:[60,138]},b:{S:[66,122],H:[104,116],W:[27,138]},p:[fl],c:['Klekni si, kolena od sebe, palce nohou u sebe.','Sedni si na paty a natáhni ruce dopředu.','Čelo polož na zem, vydrž a dýchej do zad.']};
M.cobra={n:'Kobra',flip:1,kd:-1,ad:1,head:[[54,124],[62,82]],a:{S:[68,130],H:[108,134],F:[161,136],T:[170,139],W:[62,138]},b:{S:[73,100],H:[108,131],W:[68,138]},p:[fl],c:['Lehni si na břicho, dlaně vedle hrudníku.','Zvedni hrudník, boky nech na zemi.','Ramena tlač dolů od uší a dýchej.']};
M.catcow={n:'Kočka a kráva',flip:1,kd:-1,ad:1,head:[[50,88],[48,112]],a:{...four,S:[66,100],H:[106,102]},b:{S:[68,95],H:[104,95]},p:[['hrbet'],fl],c:['Klekni si na všechny čtyři, ruce pod rameny.','S výdechem záda vyhrb, bradu k hrudníku.','S nádechem je prohni a podívej se dopředu.']};
M.downdog={n:'Pes hlavou dolů',flip:1,ad:1,kd:-1,head:[[50,88],[60,121]],a:{...four},b:{S:[72,106],H:[100,78],F:[122,128],T:[116,138],W:[50,138]},p:[fl],c:['Z kleku zvedni boky co nejvýš.','Paže i záda drž v jedné přímce.','Paty tlač k zemi, kolena můžeš nechat pokrčená.']};
M.hamst={n:'Předklon v sedě s nataženýma nohama',ad:1,a:{S:[68,92],H:[64,132],F:[117,135],T:[120,125],W:[98,112]},b:{S:[97,112],W:[121,127]},p:[fl],c:['Sedni si, nohy natažené, špičky nahoru.','Předkláněj se od boků s dlouhými zády.','Zastav se, kde to jen mírně táhne, a dýchej.']};
M.butterf={n:'Motýl v sedě na třísla',front:1,a:{sy:70,hy:114,K:[32,112],F:[7,136],E:[24,94],W:[9,122]},b:{sy:74,K:[40,128]},p:[['zem']],c:['Sedni si a dej chodidla k sobě.','Chyť se za kotníky, záda drž rovná.','Kolena nech klesat k zemi, netlač je silou.']};
M.quadst={n:'Přitažení paty k zadku ve stoje',kd2:1,ad:-1,a:{...stand,F2:[86,138],T2:[95,140],T:[93,140],W:[80,86],W2:[104,78]},b:{F:[60,101],T:[52,97],W:[60,95]},p:[fl],c:['Stoj rovně, klidně se přidrž zdi.','Chyť kotník za sebou a přitáhni patu k zadku.','Kolena drž u sebe, pánev podsaď.']};
M.calfst={n:'Protažení lýtek u zdi',kd2:1,ad:1,a:{S:[104,58],H:[86,94],F2:[112,137],T2:[122,139],F:[52,137],T:[62,139],W:[139,56]},b:{S:[112,62],H:[92,96],W:[139,58]},p:[['rail',143,-8,143,141],fl],c:['Opři se rukama o zeď, jedna noha vzadu.','Zadní koleno natáhni, patu tlač do země.','Nakláněj se dopředu, pak nohy vyměň.']};
M.chestst={n:'Protažení hrudníku ve dveřích',ad:-1,a:{S:[78,46],H:[80,86],F:[84,138],W:[56,40]},b:{S:[90,47],H:[86,86],F:[84,138],F2:[102,137],T2:[112,139],W:[56,40]},p:[['rail',52,-8,52,141],fl],c:['Dlaň nebo předloktí opři o futro ve výši ramene.','Udělej krok dopředu a vytoč hrudník od ruky.','Rameno drž dole, vydrž a vyměň strany.']};
M.shcross={n:'Přitažení paže před tělem',front:1,one:1,rest:[[20,64],[4,54]],a:{...fs,E:[19,64],W:[17,84]},b:{E:[0,50],W:[-20,50]},c:['Nataženou paži dej vodorovně před hrudník.','Druhou rukou ji přitáhni k tělu.','Rameno drž dole, vydrž a vyměň ruce.']};
M.tricst={n:'Protažení tricepsu za hlavou',front:1,one:1,rest:[[24,26],[-14,14]],a:{...fs,E:[20,28],W:[18,8]},b:{E:[14,24],W:[3,42]},c:['Zvedni ruku a pokrč ji za hlavu.','Druhou rukou lehce zatlač na loket.','Stůj rovně, vydrž a vyměň ruce.']};
M.thorac={n:'Otáčení hrudníku vkleče',flip:1,kd:-1,ad:1,a:{...four,W:[58,122],W2:[66,138]},b:{W:[76,60],W2:[66,138]},p:[fl],c:['Klekni si na všechny čtyři, jednu ruku dej k hlavě.','Otoč hrudník a loket veď ke stropu.','Boky zůstávají na místě, pak vyměň strany.']};
M.deepsq={n:'Hluboký dřep ve výdrži',ad:1,a:{H:[70,108],S:[84,72],F:[84,138],W:[104,96]},b:{H:[66,116],S:[86,83],W:[108,104]},p:[fl],c:['Chodidla o něco šíř než ramena, špičky ven.','Sedni si co nejníž, paty nech na zemi.','Lokty rozpírej kolena, hrudník vzhůru.']};
M.legswing={n:'Kývání nohou vpřed a vzad',kd2:1,larc:1,a:{...stand,W:[110,60],F:[52,126],T:[54,136],F2:[84,138],T2:[93,140]},b:{F:[126,116],T:[133,109]},p:[['post',114,58,114,140],fl],c:['Přidrž se zdi nebo stojanu, stůj rovně.','Kývej volně nataženou nohou dopředu a dozadu.','Rozsah přidávej postupně, trup zůstává v klidu.']};
M.armcirc={n:'Kroužení pažemi',front:1,a:{...fs,E:[33,41],W:[52,38]},b:{E:[33,49],W:[52,56]},c:['Stoj rovně, paže upaž.','Dělej malé kruhy a postupně je zvětšuj.','V půlce změň směr.']};
M.worldst={n:'Výpad s vytočením trupu',ad:1,flip:1,kd:-1,kd2:-1,a:{S:[70,102],H:[104,104],F:[60,137],T:[50,139],F2:[154,131],T2:[151,141],W:[74,138],W2:[70,138]},b:{W:[74,61],W2:[70,138]},p:[fl],c:['Udělej dlouhý výpad a polož dlaně vedle chodidla.','Jednu ruku zvedni ke stropu a dívej se za ní.','Vrať ruku na zem a strany střídej.']};
M.kneech={n:'Přitažení kolen k hrudníku vleže',ad:-1,a:{S:[52,131],H:[92,131],F:[126,138],W:[84,122]},b:{H:[90,127],F:[108,106],W:[90,107]},p:[fl],c:['Lehni si na záda, hlavu nech na zemi.','Obejmi kolena a přitáhni je k hrudníku.','Bedra uvolni, vydrž a dýchej.']};
M.jumpjack={n:'Skákací panák',front:1,a:{...fs,K:[8,112],F:[8,138],E:[19,66],W:[19,86]},b:{sy:42,hy:82,K:[17,108],F:[30,133],E:[23,24],W:[10,6]},c:['Stoj rovně, ruce podél těla.','Vyskoč, nohy od sebe a ruce nad hlavu.','Druhým skokem se vrať, doskakuj na špičky.']};
// Masážní válec. Válcování je dvakrát, na hladkém válci a na válci s vroubky (klíč s v na konci), rozdíl je jen v kresbě válce a v popisu.
const vl=(a,b,y)=>['valec',a,b,y],naZad={S:[44,98],H:[70,126],W:[38,138]},poZad={S:[56,98],H:[84,126],W:[42,138]},prkno={S:[56,110],H:[95,116],F:[147,125],T:[153,133],W:[38,137]},prkno2={S:[68,108],H:[107,116],F:[159,125],T:[165,133],W:[44,137]};
const VALCE={
vlcalf:{n:'Lýtka',a:{...naZad,F:[122,122]},b:{...poZad,F:[136,122]},p:[vl(110,113)],c:['Sedni si, lýtko polož na válec a opři se rukama za sebou.','Zvedni boky a přejížděj od kotníku pod koleno.','Na tuhém místě se na chvíli zastav a dýchej.']},
vlham:{n:'Zadní stehna',a:{...naZad,F:[122,128]},b:{...poZad,F:[136,128]},p:[vl(88,93)],c:['Sedni si stehny na válec, ruce opři za sebou.','Přejížděj od zadku nad koleno.','Nohy drž uvolněné, pod koleno nejezdi.']},
vlglute:{n:'Zadek',a:{S:[52,98],H:[82,113],F:[112,138],W:[40,138]},b:{S:[60,98],H:[91,113],F:[112,138],W:[44,138]},p:[vl(82,87)],c:['Sedni si na válec a opři se rukou za sebou.','Nakloň se na jednu půlku a pomalu po ní přejížděj.','Víc to ucítíš, když si kotník dáš přes druhé koleno.']},
vlquad:{n:'Přední stehna',flip:1,kd:-1,ad:1,a:prkno,b:prkno2,p:[vl(122,126)],c:['Lehni si na předloktí, válec je pod stehny.','Přejížděj od kyčlí nad koleno.','Břicho drž pevné, bedra neprohýbej.']},
vlhip:{n:'Přední strana kyčlí',flip:1,kd:-1,ad:1,a:prkno,b:{...prkno2,S:[63,108],H:[102,116],F:[154,125],T:[160,133],W:[41,137]},p:[vl(99,102)],c:['Lehni si na předloktí, válec je těsně pod pánevní kostí.','Nakloň se na jednu stranu a jezdi jen pár centimetrů.','Zadek lehce stáhni a dýchej.']},
vlside:{n:'Boční strana stehna',flip:1,kd:-1,ad:1,a:{...prkno,W2:[62,138]},b:{...prkno2,W2:[74,138]},p:[vl(118,122)],c:['Lehni si bokem, válec je pod stehnem, opři se o předloktí.','Horní nohu dej před sebe na zem a uber jí váhu.','Přejížděj od boku nad koleno.']},
vladd:{n:'Vnitřní stehna',flip:1,kd:-1,ad:1,kd2:-1,a:{S:[52,112],H:[92,119],F:[104,136],T:[96,140],F2:[144,132],T2:[152,138],W:[36,137]},b:{S:[60,111],H:[100,119],F:[112,136],T:[104,140],F2:[152,132],T2:[160,138],W:[40,137]},p:[vl(82,86)],c:['Lehni si na předloktí, jednu nohu pokrč do strany a stehno polož na válec.','Přejížděj po vnitřní straně od kolene k tříslům.','Tlač jen lehce, pak nohy vyměň.']},
vltib:{n:'Přední strana bérců',flip:1,kd:-1,ad:1,a:{S:[58,100],H:[96,94],F:[122,122],T:[131,127],W:[56,138]},b:{S:[50,100],H:[88,94],F:[112,122],T:[121,127],W:[56,138]},p:[vl(108,104)],c:['Klekni si, holeně polož na válec, ruce na zem.','Přitahuj kolena a jezdi od kotníků pod kolena.','Jezdi po svalu vedle kosti, ne přímo po ní.']},
vlback:{n:'Horní záda',head:[[40,108],[50,108]],a:{S:[55,116],H:[92,123],F:[120,138],W:[82,106]},b:{S:[65,116],H:[102,121],F:[120,138],W:[92,106]},p:[vl(66,71)],c:['Lehni si lopatkami na válec, ruce překřiž na hrudníku.','Zvedni boky a jezdi od lopatek k ramenům.','Na bedra nesjížděj.']},
vllat:{n:'Široký sval zádový',ad:1,head:[[42,112],[52,112]],a:{S:[56,117],H:[95,127],F:[142,137],T:[151,138],W:[18,108]},b:{S:[66,117],H:[105,127],F:[152,137],T:[161,138],W:[28,108]},p:[vl(66,71)],c:['Lehni si na bok, spodní ruku natáhni nad hlavu.','Válec je pod podpažím, jezdi k půlce žeber.','Trup natoč trochu dozadu a dýchej.']},
vlpec:{n:'Hrudník',flip:1,kd:-1,ad:1,head:[[42,112],[48,110]],a:{S:[58,117],H:[97,128],F:[149,134],T:[158,138],W:[22,122]},b:{S:[65,117],H:[104,128],F:[156,134],T:[165,138],W:[28,120]},p:[vl(64,68)],c:['Lehni si na břicho, válec dej šikmo pod prsní sval k rameni.','Ruku natáhni do strany a pomalu se převaluj.','Vynech klíční kost a rameno.']},
vltri:{n:'Triceps',flip:1,kd:-1,ad:1,head:[[56,96],[64,96]],a:{S:[68,108],H:[104,108],F:[132,134],T:[141,139],W:[28,116]},b:{S:[76,108],H:[108,106],F:[132,134],T:[141,139],W:[36,116]},p:[vl(52,56)],c:['Klekni si, nataženou paži polož tricepsem na válec.','Přejížděj od podpaží nad loket.','Přes loket nejezdi, pak ruce vyměň.']},
vlfa:{n:'Předloktí',flip:1,kd:-1,ad:1,a:{S:[70,98],H:[106,100],F:[132,134],T:[141,139],W:[36,121]},b:{S:[62,100],H:[102,102],F:[132,134],T:[141,139],W:[26,121]},p:[vl(46,42)],c:['Klekni si, předloktí polož na válec.','Přejížděj od zápěstí pod loket.','Dlaň otoč nahoru i dolů, ať projedeš obě strany.']},
vlneck:{n:'Šíje',head:[[36,120],[38,123]],a:{S:[58,131],H:[98,131],F:[126,138],W:[98,137]},b:{},p:[vl(46,46)],c:['Lehni si na záda, válec dej pod zátylek.','Pomalu otáčej hlavu ze strany na stranu.','Hlavu nech těžkou, na krk netlač.']},
vlfoot:{n:'Chodidla',kd2:1,a:{...stand,F:[103,121],T:[113,122],F2:[82,138],T2:[91,140],W:[90,84]},b:{F:[96,121],T:[106,122]},p:[vl(108,104)],c:['Postav se a přidrž se zdi, jedno chodidlo dej na válec.','Přejížděj od paty ke špičce.','Tlak přidávej postupně, pak nohy vyměň.']}};
for(const[k,m]of Object.entries(VALCE)){const p=[...m.p,fl];M[k]={...m,n:m.n+' na hladkém válci',vl:1,p};M[k+'v']={...m,n:m.n+' na válci s vroubky',vl:2,p:p.map(x=>x[0]==='valec'?['valecv',...x.slice(1)]:x)}}
// Protažení a posilování s válcem
const podel=['valecp',46,102];
M.vlext={n:'Záklon hrudní páteře přes válec',head:[[50,104],[45,116]],a:{S:[63,113],H:[98,131],F:[124,138],W:[50,100]},b:{S:[60,119],W:[46,112]},p:[vl(66,66),fl],c:['Sedni si, válec dej příčně pod lopatky, ruce za hlavu.','Zadek nech na zemi a pomalu se přes válec zakloň.','S výdechem se vrať a posuň válec o kousek výš.']};
M.vlopen={n:'Otevření hrudníku vleže na válci',head:[[40,115],[40,115]],a:{S:[56,116],H:[95,116],F:[122,138],W:[66,78]},b:{W:[72,135]},p:[podel,fl],c:['Lehni si na válec po délce, od hlavy po kostrč.','Paže rozpaž a nech je klesnout k zemi.','Vydrž a zhluboka dýchej, bedra uvolni.']};
M.vlangel={n:'Sněhový anděl na válci',ad:1,head:[[40,115],[40,115]],a:{S:[56,116],H:[95,116],F:[122,138],W:[94,132]},b:{W:[16,122]},p:[podel,fl],c:['Lehni si na válec po délce, chodidla na zemi.','Paže veď obloukem od boků nad hlavu.','Hřbety rukou drž co nejblíž zemi.']};
M.vlchild={n:'Dětská pozice s rukama na válci',flip:1,kd:-1,ad:1,head:[[52,98],[50,119]],a:{S:[68,98],H:[106,98],F:[132,134],T:[141,139],W:[44,122]},b:{S:[66,113],H:[104,112],W:[27,121]},p:[vl(48,32),fl],c:['Klekni si, zápěstí polož na válec před sebou.','Sedej si na paty a válec posouvej dopředu.','Hrudník nech klesnout mezi paže a vydrž.']};
M.vlhipst={n:'Protažení kyčle s válcem pod křížem',kd2:1,ad:-1,a:{S:[54,130],H:[92,117],F:[122,138],F2:[106,86],W:[96,92]},b:{F:[144,131],F2:[104,84],W:[94,90]},p:[vl(92,92),fl],c:['Lehni si na záda, válec dej pod křížovou kost.','Jedno koleno si přitáhni k hrudníku.','Druhou nohu natáhni k zemi a vydrž, pak vyměň.']};
M.vlrot={n:'Otáčení trupu s kolenem na válci',ad:1,kd2:1,head:[[39,124],[39,124]],a:{S:[54,130],H:[94,130],F:[120,121],T:[128,126],F2:[142,137],T2:[151,138],W:[74,98],W2:[78,138]},b:{W:[22,112],W2:[78,138]},p:[vl(114,114),fl],c:['Lehni si na bok, horní koleno polož na válec.','Horní ruku otevři obloukem za sebe, hrudník jde s ní.','Koleno nech na válci, vydrž a vyměň strany.']};
M.vlcurl={n:'Zakopávání s patami na válci',head:[[30,131],[30,131]],a:{S:[44,130],H:[82,120],F:[134,120],W:[85,137]},b:{H:[82,105],F:[106,120]},p:[vl(131,106),fl],c:['Lehni si na záda, paty polož na válec.','Zvedni boky a přitáhni válec k zadku.','Natahuj nohy pomalu, boky drž nahoře.']};
M.vlbridge={n:'Zvedání boků s nohama na válci',a:{S:[52,131],H:[90,132],F:[118,120],T:[126,119],W:[92,139]},b:{S:[53,130],H:[89,111]},p:[vl(119,119),fl],c:['Lehni si na záda, chodidla polož na válec.','Zvedni boky, válec udrž na místě.','Nahoře stáhni zadek a pomalu se spusť.']};
M.vlsqz={n:'Zvedání boků se stiskem válce',a:{S:[52,131],H:[91,133],F:[122,138],W:[92,139]},b:{S:[54,130],H:[90,114]},p:[['valeck'],fl],c:['Lehni si na záda, válec dej mezi kolena.','Stiskni ho a zvedni boky.','Stisk drž i při spouštění.']};
M.vlplank={n:'Plank s předloktím na válci',flip:1,kd:-1,ad:1,a:{S:[60,101],H:[99,109],F:[149,130],T:[146,140],W:[40,121]},b:{S:[59,100],H:[99,107]},p:[vl(54,54),fl],c:['Předloktí polož na válec, lokty pod rameny.','Tělo drž rovné, válec se nesmí hýbat.','Dýchej a boky nenech propadnout.']};
M.vltuck={n:'Přitahování kolen s nohama na válci',flip:1,kd:-1,ad:1,a:{S:[56,98],H:[95,104],F:[147,120],T:[156,122],W:[54,138]},b:{S:[56,100],H:[90,86],F:[110,120],T:[119,122]},p:[vl(141,106),fl],c:['Ruce jako na klik, holeně polož na válec.','Přitáhni kolena k hrudníku a válec nech jet s sebou.','Vracej se pomalu, bedra neprohýbej.']};
M.vlpush={n:'Kliky s rukama na válci',flip:1,kd:-1,ad:1,a:{S:[58,84],H:[96,98],F:[147,130],T:[144,140],W:[56,122]},b:{S:[58,108],H:[97,113]},p:[vl(56,56),fl],c:['Chyť se válce, ruce pod rameny, tělo rovné.','Spusť hrudník k válci, válec drž na místě.','Vytlač se nahoru. Nejdřív to zkus na kolenou.']};
M.vldead={n:'Protilehlá ruka a noha na válci',kd2:1,head:[[40,115],[40,115]],a:{S:[56,116],H:[95,116],F:[121,90],F2:[124,89],W:[58,75],W2:[62,75]},b:{F:[147,110],F2:[124,89],W:[58,75],W2:[20,98]},p:[podel,fl],c:['Lehni si na válec po délce, paže nahoru, kolena nad boky.','Natáhni ruku a protilehlou nohu.','Drž rovnováhu, vrať se a vyměň strany.']};
M.vlsquat={n:'Dřep u zdi s válcem za zády',a:{H:[84,85],F:[98,138],S:[84,45],W:[92,84]},b:{H:[84,110],S:[84,70],W:[104,90]},p:[['rail',60,-8,60,141],['valecy',70,58,84],fl],c:['Válec dej mezi zeď a spodní záda, chodidla kousek dopředu.','Dřepni, válec se roluje po zádech.','Kolena jdou nad špičky, zvedni se přes paty.']};
M.vlwall={n:'Posouvání válce po zdi předloktím',ad:1,a:{...stand,W:[113,34]},b:{W:[110,8]},p:[['rail',124,-8,124,141],['valecy',115,40,14],fl],c:['Válec dej mezi zeď a předloktí, lokty ve výši ramen.','Tlač do zdi a vyjeď válcem nahoru.','Ramena neber k uším, bedra neprohýbej.']};
M.vlswim={n:'Zvedání hrudníku s rukama na válci',flip:1,kd:-1,head:[[56,126],[60,108]],ad:1,a:{S:[70,131],H:[110,134],F:[163,136],T:[171,139],W:[30,121]},b:{S:[73,117],W:[37,121]},p:[vl(36,43),fl],c:['Lehni si na břicho, paže natažené, předloktí na válci.','Přitáhni válec k sobě a zvedni hrudník.','Krátce vydrž a pomalu se vrať.']};
const N={la:'široký sval zádový',rh:'střed zad',tr:'trapézy',dr:'zadní ramena',ds:'střední ramena',df:'přední ramena',chu:'horní hrudník',chl:'střední a spodní hrudník',bi:'biceps',te:'triceps',fa:'předloktí',ab:'přímé břišní svaly',ob:'šikmé břišní svaly',qu:'přední stehna',ha:'zadní stehna',gl:'zadek',gm:'boční strana zadku',ad:'vnitřní stehna',ca:'lýtka',ti:'přední strana bérců',lo:'spodní záda'};
// pohyb: 'hlavní|vedlejší'
const U={};const u=(ks,v)=>ks.split(' ').forEach(k=>U[k]=v.split('|').map(x=>x.split(' ').filter(Boolean)));
u('pulldown highrow highrow1','la|rh bi dr');u('row rowm lowrow lowrowh bent bents tbar','la rh|bi dr');u('pullover','la|te rh');
u('dead','lo gl ha|qu la tr fa');u('backext','lo|gl ha');u('shrug','tr|fa');u('revfly facepull','dr|rh tr');
u('lat latm latms latc','ds|df tr');u('upright uprightc uprights','ds tr|df bi');u('press pressm pressb smithsh','df ds|te chu');
u('bench benchdb benchm smith chest chesth','chu chl|te df');u('incline inclinedb smithinc chestup','chu|df te');u('decline chestdn','chl|te df');
u('fly flym flydb crossmid','chu chl|df');u('crosshi','chl|df');u('crosslo','chu|df');
u('push push1 pushsit over overdb overbar','te|');u('dipm dip','te|chl df');
u('curl curldb curlsit curlc curlcs curlback preacher preacherm preacherdb','bi|fa');
u('legpress legpress1 squat smithsq bulg bulgm bulgs','qu gl|ha ad');u('hack','qu|gl ad');u('legext legext1','qu|');u('legcurl legcurls','ha|ca');u('calf calfsit','ca|');
u('add','ad|');u('abd','gm|gl');u('pullup pullupas pullst','la|rh bi dr');u('chinup','la bi|rh');u('rowdb rowmine rowinv','la rh|bi dr');U.pullst=[['la'],['te','ab']];
u('rdl rdldb rdlone','ha gl|lo');u('sumo','gl qu ad|ha lo tr');u('morning','ha lo|gl');u('superman','lo|gl');u('shrugdb','tr|fa');
u('pushup pushupkn','chu chl|te df');u('pushupin dipchest','chl|te df');u('pushupdec','chu|df te');u('pulldb','chl|la te');u('crossone','chu chl|df');
u('pressdb arnold landp hands','df ds|te chu');u('front frontpl frontc','df|ds chu');u('reardb rearc','dr|rh tr');
u('skull skullbh kick pushrope overone','te|');u('closeb dipb','te|chl df');u('hammer','bi fa|');u('curlrev','fa bi|');u('curlinc curlcon curlhigh','bi|fa');
u('squatf goblet squatbw','qu gl|ha ad');u('squatsumo','ad qu|gl');u('lunge lungebar stepup','qu gl|ha ad');u('thrust bridge kickc','gl|ha');u('legcurlsit','ha|ca');u('calfpress calfdb','ca|');u('swing','gl ha|lo df');
u('plank','ab|ob lo');u('situp crunchf legraise hangleg hangknee crunchc','ab|ob');u('wheel climb','ab|ob df');u('sidedb','ob|ab');
u('latone','la|rh bi dr');u('rowst rowinc trxrow','la rh|bi dr');u('trapbar','qu gl|ha lo tr');u('birddog','lo|gl ab');u('revhyp','lo|gl ha');u('farmer','tr fa|ab');
u('yraise','tr|dr ds');u('extrot bandpull','dr|rh');u('pike','df ds|te chu');u('floorp cablepress trxpush','chu chl|te df');u('tricm skullinc pushcross','te|');u('spider','bi|fa');u('hammerx','bi fa|');
u('sissy wallsit','qu|gl');u('beltsq pistol legpressh boxjump','qu gl|ha ad');u('nordic','ha|gl ca');u('ballcurl','ha|gl ca');u('bridge1 donkey','gl|ha');u('abdc','gm|gl');u('addc','ad|');u('tib','ti|');u('thruster','qu gl df|te ha');u('clean','gl ha tr|qu lo df');
u('sidep twist','ob|ab');u('vup deadbug bicycle declsit kneeup tuck','ab|ob');
u('bentdb renegade','la rh|bi dr');u('deaddb','lo gl ha|qu la tr fa');u('shrugsm shrugc','tr|fa');u('declinedb','chl|te df');u('benchdbn','chl|la te');u('pressbs pushpress','df ds|te chu');u('uprightdb','ds tr|df bi');u('latsit','ds|df tr');u('skulldb kickcable','te|');u('preacherc','bi|fa');
u('lungebw lungesm bulgbw bulgbar stepbw goodkb ohsquat jumpsq sledpush lungeside','qu gl|ha ad');u('calfsm calfbw','ca|');u('rdlsm rdlkb','ha gl|lo');u('ghr','ha|gl ca');u('pullthru','gl|ha lo');u('snatch','gl ha tr|qu ds');
u('rowkb','la rh|bi dr');u('deadkb deadsm','lo gl ha|qu la tr fa');u('closesm','te|chl df');u('declinesm','chl|te df');u('presssm','df ds|te chu');u('overdbst overbarsit','te|');u('pushdia','te|chu chl df');u('hammersit hammerinc','bi fa|');u('squatdb squatfdb lungekb','qu gl|ha ad');u('thrusterdb','qu gl df|te ha');
u('deadhang wristc','fa|');U.deadhang=[['fa'],['la']];u('svend','chu chl|df te');u('chop','ob|ab');u('hollow lsit dragon toesbar revcrunch flutter','ab|ob');
u('burpee','qu chu chl|te df gl ab');u('bear shtap','ab|df qu');u('bearwalk','ab|df qu te');u('revplank','gl ha|lo dr');u('towelcurl','ha|gl ca');u('rdlbw','ha gl|lo');u('sidelegr','gm|gl');u('addlie','ad|');u('sphinx','te|chu chl df');u('divebomb','chu chl|df te');u('plankup','ab|te chu chl');u('heeltap','ob|ab');u('shrimp','qu gl|ha ad');u('pogo','ca|');u('snowangel','rh dr|tr lo');u('tablerow','la rh|bi dr');
u('gcurl','bi|fa');u('grow gsit brow','la rh|bi dr');u('gpull','la|te rh');u('gface','dr|rh tr');u('gpress','df ds|te chu');u('glat','ds|df tr');u('gchest gpushup bpushup ballpush','chu chl|te df');u('gpush gover','te|');u('gsquat bsquat blunge','qu gl|ha ad');u('gdead','lo gl ha|qu la tr fa');u('gkick','gl|ha');u('gside','gm|gl qu');u('wheelst','ab|la ob');u('svih','ca|qu');
u('getup','ds df ab|gl qu te');u('kbclean','gl ha|lo fa df');u('kbpress','df ds|te ab');u('kbsnatch','gl ha|lo df tr');u('kbhalo','df ds|ab te');u('kbwind','ob|df gl ha');u('jerk','qu gl df|ha tr te');u('zercher','qu gl|ab bi lo');u('deadblk','lo gl|ha tr fa');u('boxsq','gl qu|ha ad');u('minesq','qu gl|ad ab');u('hipull','gl ha tr|qu lo');
u('ohcarry','df ds|ab tr');u('rackcarry','ab|tr fa gl');u('bagcarry','ab lo|bi gl qu');u('yoke','qu gl|ab lo');u('sledpull','qu|ca gl');u('ropes','df ds|ab fa');
u('muscleup','la|te chl bi');u('flever','la|ab rh');u('blever','la|ab bi lo');u('planche','df|chl ab te');u('hflag','ob|la df');
u('hipflex','qu|gl');u('pigeon','gl|gm');u('childp','la|lo gl');u('cobra','ab|chl');u('catcow','lo|ab');u('downdog','ha|ca la');u('hamst','ha|lo ca');u('butterf','ad|');u('quadst','qu|');u('calfst','ca|');u('chestst','chu chl|df bi');u('shcross','dr|rh');u('tricst','te|la');u('thorac','rh|ob');u('deepsq','ad|gl ca');u('legswing','ha|qu gl');u('armcirc','ds|df dr');u('worldst','qu|ha rh ad');u('kneech','lo|gl');u('jumpjack','ds|ca ad');
for(const[k,v]of Object.entries({vlcalf:'ca|',vlham:'ha|',vlglute:'gl|gm',vlquad:'qu|',vlhip:'qu|',vlside:'gm|qu',vladd:'ad|',vltib:'ti|ca',vlback:'rh|tr',vllat:'la|dr',vlpec:'chu chl|df',vltri:'te|',vlfa:'fa|',vlneck:'tr|',vlfoot:'ca|'})){u(k,v);u(k+'v',v)}
u('vlext','rh|chl');u('vlopen vlangel','chu chl|df');u('vlchild','la|rh');u('vlhipst','qu|gl');u('vlrot','rh|chu');u('vlcurl','ha|gl ca');u('vlbridge','gl|ha');u('vlsqz','gl ad|ha');u('vlplank','ab|ob lo');u('vltuck','ab|ob df');u('vlpush','chu chl|te df');u('vldead','ab|ob');u('vlsquat','qu gl|ha ad');u('vlwall','df tr|ds');u('vlswim','lo|gl tr');
u('crunch crunchpl','ab|ob');u('side crunchplo','ob|ab');
// Zavedené anglické názvy, ukazují se v katalogu a dá se podle nich hledat
`vlcalf=Calf Foam Rolling|vlcalfv=Calf Rolling (Textured Roller)|vlham=Hamstring Foam Rolling|vlhamv=Hamstring Rolling (Textured Roller)|vlglute=Glute Foam Rolling|vlglutev=Glute Rolling (Textured Roller)|vlquad=Quad Foam Rolling|vlquadv=Quad Rolling (Textured Roller)|vlhip=Hip Flexor Foam Rolling|vlhipv=Hip Flexor Rolling (Textured Roller)|vlside=Outer Thigh Foam Rolling|vlsidev=Outer Thigh Rolling (Textured Roller)|vladd=Adductor Foam Rolling|vladdv=Adductor Rolling (Textured Roller)|vltib=Shin Foam Rolling|vltibv=Shin Rolling (Textured Roller)|vlback=Upper Back Foam Rolling|vlbackv=Upper Back Rolling (Textured Roller)|vllat=Lat Foam Rolling|vllatv=Lat Rolling (Textured Roller)|vlpec=Chest Foam Rolling|vlpecv=Chest Rolling (Textured Roller)|vltri=Triceps Foam Rolling|vltriv=Triceps Rolling (Textured Roller)|vlfa=Forearm Foam Rolling|vlfav=Forearm Rolling (Textured Roller)|vlneck=Neck Foam Rolling|vlneckv=Neck Rolling (Textured Roller)|vlfoot=Foot Foam Rolling|vlfootv=Foot Rolling (Textured Roller)|vlext=Foam Roller Thoracic Extension|vlopen=Foam Roller Chest Opener|vlangel=Foam Roller Snow Angel|vlchild=Child's Pose on Foam Roller|vlhipst=Foam Roller Hip Flexor Stretch|vlrot=Open Book on Foam Roller|vlcurl=Foam Roller Hamstring Curl|vlbridge=Foam Roller Glute Bridge|vlsqz=Glute Bridge with Roller Squeeze|vlplank=Foam Roller Plank|vltuck=Foam Roller Knee Tuck|vlpush=Foam Roller Push-Up|vldead=Foam Roller Dead Bug|vlsquat=Foam Roller Wall Squat|vlwall=Foam Roller Wall Slide|vlswim=Foam Roller Swan|pulldown=Lat Pulldown|highrow=High Row Machine|row=Seated Cable Row|rowm=Seated Row Machine|lowrow=Low Row Machine|bent=Barbell Bent-Over Row|dead=Deadlift|backext=Back Extension|shrug=Barbell Shrug|bents=Smith Machine Bent-Over Row|pullover=Pullover Machine|highrow1=Single-Arm High Row|lowrowh=Plate-Loaded Low Row|tbar=Chest-Supported T-Bar Row|pullup=Pull-Up|pullupas=Assisted Pull-Up|chinup=Chin-Up|rowdb=One-Arm Dumbbell Row|rowmine=Landmine T-Bar Row|pullst=Straight-Arm Pulldown|rowinv=Inverted Row|superman=Superman|shrugdb=Dumbbell Shrug|latone=Half-Kneeling Single-Arm Lat Pulldown|rowst=Standing Cable Row|birddog=Bird Dog|rowinc=Chest-Supported Dumbbell Row|revhyp=Reverse Hyperextension|farmer=Farmer's Walk|yraise=Incline Y Raise|trxrow=TRX Row
revfly=Reverse Pec Deck|facepull=Face Pull|lat=Dumbbell Lateral Raise|latm=Seated Lateral Raise Machine|latms=Standing Lateral Raise Machine|latc=Cable Lateral Raise|upright=Barbell Upright Row|uprightc=Cable Upright Row|press=Seated Dumbbell Shoulder Press|pressm=Shoulder Press Machine|pressb=Overhead Press|uprights=Smith Machine Upright Row|pressdb=Standing Dumbbell Shoulder Press|arnold=Arnold Press|front=Dumbbell Front Raise|frontpl=Plate Front Raise|frontc=Cable Front Raise|reardb=Bent-Over Rear Delt Fly|rearc=Cable Rear Delt Fly|landp=Landmine Press|hands=Handstand Push-Up|smithsh=Smith Machine Shoulder Press|extrot=Cable External Rotation|pike=Pike Push-Up|bandpull=Band Pull-Apart
bench=Bench Press|benchdb=Dumbbell Bench Press|benchm=Lying Chest Press Machine|incline=Incline Bench Press|inclinedb=Incline Dumbbell Press|smithinc=Smith Machine Incline Press|smith=Smith Machine Bench Press|decline=Decline Bench Press|chest=Chest Press Machine|chestup=Incline Chest Press Machine|chestdn=Decline Chest Press Machine|fly=Pec Deck|flym=Lying Fly Machine|flydb=Dumbbell Fly|crosshi=High-to-Low Cable Fly|crossmid=Cable Crossover|crosslo=Low-to-High Cable Fly|chesth=Plate-Loaded Chest Press|pushup=Push-Up|pushupkn=Knee Push-Up|pushupin=Incline Push-Up|pushupdec=Decline Push-Up|dipchest=Chest Dip|pulldb=Dumbbell Pullover|crossone=Single-Arm Cable Fly|floorp=Dumbbell Floor Press|cablepress=Standing Cable Chest Press|trxpush=TRX Push-Up
push=Triceps Pushdown|pushsit=Seated Triceps Pushdown|over=Overhead Cable Triceps Extension|overdb=Overhead Dumbbell Triceps Extension|overbar=Overhead Barbell Triceps Extension|dipm=Seated Dip Machine|dip=Triceps Dip|push1=Single-Arm Triceps Pushdown|skull=Skull Crusher|skullbh=Behind-the-Head Skull Crusher|closeb=Close-Grip Bench Press|kick=Triceps Kickback|pushrope=Rope Pushdown|dipb=Bench Dip|overone=Single-Arm Overhead Triceps Extension|tricm=Triceps Extension Machine|skullinc=Incline Skull Crusher|pushcross=Cross-Body Triceps Extension
curl=Barbell Curl|curldb=Dumbbell Curl|curlsit=Seated Dumbbell Curl|curlc=Cable Curl|curlcs=Seated Cable Curl|preacher=Preacher Curl|preacherm=Biceps Curl Machine|preacherdb=Single-Arm Preacher Curl|curlback=Bayesian Curl|hammer=Hammer Curl|curlrev=Reverse Curl|curlinc=Incline Dumbbell Curl|curlcon=Concentration Curl|curlhigh=High Cable Curl|spider=Spider Curl|hammerx=Cross-Body Hammer Curl
legpress=Leg Press|legpress1=Single-Leg Press|squat=Back Squat|smithsq=Smith Machine Squat|hack=Hack Squat|legext=Leg Extension|legext1=Single-Leg Extension|legcurl=Lying Leg Curl|legcurls=Standing Leg Curl|calf=Standing Calf Raise|calfsit=Seated Calf Raise|bulg=Bulgarian Split Squat|bulgm=Machine Bulgarian Split Squat|add=Hip Adduction Machine|abd=Hip Abduction Machine|bulgs=Smith Machine Bulgarian Split Squat|rdl=Romanian Deadlift|rdldb=Dumbbell Romanian Deadlift|sumo=Sumo Deadlift|morning=Good Morning|squatf=Front Squat|goblet=Goblet Squat|squatbw=Bodyweight Squat|squatsumo=Dumbbell Sumo Squat|lunge=Dumbbell Lunge|lungebar=Barbell Lunge|stepup=Step-Up|thrust=Hip Thrust|bridge=Glute Bridge|kickc=Cable Glute Kickback|legcurlsit=Seated Leg Curl|calfpress=Leg Press Calf Raise|calfdb=Dumbbell Calf Raise|swing=Kettlebell Swing|rdlone=Single-Leg Romanian Deadlift|trapbar=Trap Bar Deadlift|sissy=Sissy Squat|wallsit=Wall Sit|beltsq=Belt Squat|nordic=Nordic Curl|ballcurl=Stability Ball Leg Curl|bridge1=Single-Leg Glute Bridge|donkey=Donkey Kick|abdc=Cable Hip Abduction|addc=Cable Hip Adduction|legpressh=Seated Leg Press|boxjump=Box Jump|pistol=Pistol Squat|tib=Tibialis Raise|thruster=Thruster|clean=Power Clean
bentdb=Dumbbell Bent-Over Row|deaddb=Dumbbell Deadlift|shrugsm=Smith Machine Shrug|shrugc=Cable Shrug|declinedb=Decline Dumbbell Press|benchdbn=Barbell Pullover|pressbs=Seated Barbell Shoulder Press|uprightdb=Dumbbell Upright Row|latsit=Seated Dumbbell Lateral Raise|skulldb=Dumbbell Skull Crusher|kickcable=Cable Triceps Kickback|preacherc=Cable Preacher Curl|lungebw=Bodyweight Lunge|lungesm=Smith Machine Lunge|bulgbw=Bodyweight Bulgarian Split Squat|bulgbar=Barbell Bulgarian Split Squat|stepbw=Bodyweight Step-Up|calfsm=Smith Machine Calf Raise|calfbw=Bodyweight Calf Raise|rdlsm=Smith Machine Romanian Deadlift|goodkb=Kettlebell Goblet Squat|rdlkb=Kettlebell Romanian Deadlift|rowkb=Kettlebell Row|deadkb=Kettlebell Deadlift|deadsm=Smith Machine Deadlift|closesm=Smith Machine Close-Grip Bench Press|declinesm=Smith Machine Decline Press|presssm=Seated Smith Machine Shoulder Press|overdbst=Standing Dumbbell Triceps Extension|overbarsit=Seated Barbell Triceps Extension|pushdia=Diamond Push-Up|hammersit=Seated Hammer Curl|hammerinc=Incline Hammer Curl|squatdb=Dumbbell Squat|squatfdb=Dumbbell Front Squat|thrusterdb=Dumbbell Thruster|lungekb=Kettlebell Lunge
renegade=Renegade Row|deadhang=Dead Hang|svend=Svend Press|pushpress=Push Press|snatch=Snatch|ohsquat=Overhead Squat|jumpsq=Jump Squat|ghr=Glute-Ham Raise|sledpush=Sled Push|pullthru=Cable Pull-Through|lungeside=Lateral Lunge|wristc=Wrist Curl|chop=Cable Woodchop|hollow=Hollow Body Hold|lsit=L-Sit|dragon=Dragon Flag|toesbar=Toes-to-Bar|revcrunch=Reverse Crunch|flutter=Flutter Kicks
crunch=Ab Crunch Machine|crunchpl=Plate-Loaded Crunch Machine|crunchplo=Plate-Loaded Oblique Crunch|side=Side Bend Machine|plank=Plank|situp=Sit-Up|crunchf=Crunch|legraise=Lying Leg Raise|hangleg=Hanging Leg Raise|hangknee=Hanging Knee Raise|wheel=Ab Wheel Rollout|crunchc=Kneeling Cable Crunch|climb=Mountain Climber|sidedb=Dumbbell Side Bend|sidep=Side Plank|twist=Russian Twist|vup=V-Up|deadbug=Dead Bug|bicycle=Bicycle Crunch|declsit=Decline Sit-Up|kneeup=Captain's Chair Knee Raise|tuck=Seated Knee Tuck
getup=Turkish Get-Up|kbclean=Kettlebell Clean|kbpress=Kettlebell Press|kbsnatch=Kettlebell Snatch|kbhalo=Kettlebell Halo|kbwind=Kettlebell Windmill|jerk=Clean and Jerk|zercher=Zercher Squat|deadblk=Block Pull|boxsq=Box Squat|minesq=Landmine Squat|hipull=Clean High Pull|ohcarry=Overhead Carry|rackcarry=Front Rack Carry|bagcarry=Sandbag Carry|yoke=Yoke Walk|sledpull=Backward Sled Drag|ropes=Battle Ropes|muscleup=Bar Muscle-Up|flever=Front Lever|blever=Back Lever|planche=Planche|hflag=Human Flag
hipflex=Kneeling Hip Flexor Stretch|pigeon=Pigeon Pose|childp=Child's Pose|cobra=Cobra Stretch|catcow=Cat-Cow|downdog=Downward Dog|hamst=Seated Forward Fold|butterf=Butterfly Stretch|quadst=Standing Quad Stretch|calfst=Wall Calf Stretch|chestst=Doorway Chest Stretch|shcross=Cross-Body Shoulder Stretch|tricst=Overhead Triceps Stretch|thorac=Quadruped Thoracic Rotation|deepsq=Deep Squat Hold|legswing=Leg Swings|armcirc=Arm Circles|worldst=World's Greatest Stretch|kneech=Knees-to-Chest Stretch|jumpjack=Jumping Jacks
burpee=Burpee|bear=Bear Plank|bearwalk=Bear Crawl|revplank=Reverse Plank|towelcurl=Sliding Leg Curl|rdlbw=Bodyweight Single-Leg Deadlift|sidelegr=Side-Lying Leg Raise|addlie=Side-Lying Adduction|sphinx=Sphinx Push-Up|divebomb=Dive Bomber Push-Up|shtap=Plank Shoulder Tap|plankup=Plank Up-Down|heeltap=Heel Taps|shrimp=Shrimp Squat|pogo=Pogo Jumps|snowangel=Reverse Snow Angel|tablerow=Table Row|gcurl=Band Curl|grow=Band Bent-Over Row|gsit=Seated Band Row|gpull=Band Straight-Arm Pulldown|gface=Band Face Pull|gpress=Band Overhead Press|glat=Band Lateral Raise|gchest=Band Chest Press|gpushup=Banded Push-Up|gpush=Band Triceps Pushdown|gover=Band Overhead Triceps Extension|gsquat=Band Squat|gdead=Band Deadlift|gkick=Band Donkey Kick|gside=Banded Lateral Walk|wheelst=Standing Ab Wheel Rollout|svih=Jump Rope|bsquat=Backpack Squat|blunge=Backpack Lunge|bpushup=Backpack Push-Up|brow=Backpack Row|ballpush=Swiss Ball Push-Up`.split(/[|\n]/).forEach(x=>{const[k,e]=x.split('=');M[k].e=e});
// Zavedené varianty se stejným pohybem i nářadím: kresba|česky|anglicky
const V=`pulldown|Stahování kladky širokým úchopem|Wide-Grip Lat Pulldown
pulldown|Stahování kladky úzkým úchopem|Close-Grip Lat Pulldown
pulldown|Stahování kladky podhmatem|Reverse-Grip Lat Pulldown
pulldown|Stahování kladky neutrálním úchopem|Neutral-Grip Lat Pulldown
pulldown|Stahování kladky s V madlem|V-Bar Pulldown
pullup|Shyby širokým úchopem|Wide-Grip Pull-Up
pullup|Negativní shyby|Negative Pull-Up
chinup|Shyby neutrálním úchopem|Neutral-Grip Pull-Up
chinup|Shyby úzkým podhmatem|Close-Grip Chin-Up
row|Veslování na kladce širokým úchopem|Wide-Grip Seated Cable Row
row|Veslování na kladce úzkým úchopem|Close-Grip Seated Cable Row
row|Veslování na kladce podhmatem|Underhand Seated Cable Row
rowst|Přítah na kladce ve stoje jednou rukou|Single-Arm Cable Row
bent|Veslování v předklonu podhmatem|Underhand Barbell Row
bent|Veslování podle Yatese|Yates Row
pullst|Stahování lana nataženýma rukama|Rope Straight-Arm Pulldown
trxrow|Přítahy na gymnastických kruzích|Ring Row
dead|Mrtvý tah s pauzou|Paused Deadlift
dead|Mrtvý tah širokým úchopem|Snatch-Grip Deadlift
backext|Hyperextenze v úhlu 45°|45-Degree Hyperextension
facepull|Tah lana na zadní ramena|Rope Face Pull
latc|Upažování na kladce v náklonu|Leaning Cable Lateral Raise
press|Tlaky nad hlavu neutrálním úchopem v sedě|Neutral-Grip Seated Dumbbell Press
pressb|Vojenský tlak|Military Press
pressbs|Tlak za hlavou v sedě|Seated Behind-the-Neck Press
front|Střídavé předpažování|Alternating Dumbbell Front Raise
frontpl|Předpažování s velkou činkou|Barbell Front Raise
upright|Tah k bradě s EZ osou|EZ-Bar Upright Row
bench|Bench press s pauzou|Paused Bench Press
bench|Bench press podhmatem|Reverse-Grip Bench Press
benchdb|Tlaky s jednoručkami u sebe|Dumbbell Squeeze Press
benchdb|Tlaky s jednoručkami neutrálním úchopem|Neutral-Grip Dumbbell Press
benchdb|Střídavé tlaky s jednoručkami na lavici|Alternating Dumbbell Bench Press
inclinedb|Šikmé tlaky neutrálním úchopem|Neutral-Grip Incline Dumbbell Press
pushup|Kliky širokým úchopem|Wide Push-Up
pushup|Kliky s tlesknutím|Clap Push-Up
trxpush|Kliky na gymnastických kruzích|Ring Push-Up
push|Stahování V madla na triceps|V-Bar Pushdown
push|Stahování rovné tyče na triceps|Straight-Bar Pushdown
push|Stahování kladky na triceps podhmatem|Reverse-Grip Pushdown
over|Triceps za hlavou s lanem|Overhead Rope Extension
overbar|Triceps za hlavou s EZ osou|EZ-Bar Overhead Extension
skullbh|EZ osa za hlavu v leže|EZ-Bar Behind-the-Head Skull Crusher
skull|Francouzský tlak s EZ osou|EZ-Bar Skull Crusher
curl|Bicepsový zdvih s EZ osou|EZ-Bar Curl
curl|Bicepsový zdvih úzkým úchopem|Close-Grip Barbell Curl
curl|Bicepsový zdvih širokým úchopem|Wide-Grip Barbell Curl
curl|Biceps 21|21s Curl
curldb|Střídavý bicepsový zdvih|Alternating Dumbbell Curl
curldb|Zottmanův zdvih|Zottman Curl
curlc|Bicepsový zdvih na kladce s EZ osou|EZ-Bar Cable Curl
curlc|Zdvih nadhmatem na kladce|Reverse Cable Curl
curlc|Bicepsový zdvih na kladce jednou rukou|Single-Arm Cable Curl
curlrev|Zdvih nadhmatem s EZ osou|EZ-Bar Reverse Curl
preacher|Biceps na lavici s EZ osou|EZ-Bar Preacher Curl
hammer|Střídavý kladivový zdvih|Alternating Hammer Curl
wristc|Obrácený zdvih zápěstí|Reverse Wrist Curl
squat|Dřep s osou nízko na zádech|Low-Bar Squat
squat|Dřep s osou vysoko na zádech|High-Bar Squat
squat|Dřep s pauzou|Paused Squat
legpress|Leg press s nohama vysoko|High-Foot Leg Press
legpress|Leg press s nohama nízko|Low-Foot Leg Press
legpress|Leg press s nohama úzko|Narrow-Stance Leg Press
legpress|Leg press s nohama široko|Wide-Stance Leg Press
hack|Dřep na stroji s nohama úzko|Narrow-Stance Hack Squat
lunge|Výpady vzad|Dumbbell Reverse Lunge
lunge|Výpady v chůzi|Walking Lunge
lunge|Statický výpad|Dumbbell Split Squat
lungebar|Výpady vzad s velkou činkou|Barbell Reverse Lunge
lungebar|Statický výpad s velkou činkou|Barbell Split Squat
lungebw|Výpady vzad bez zátěže|Bodyweight Reverse Lunge
rdl|Mrtvý tah s nataženýma nohama|Stiff-Leg Deadlift
rdldb|Mrtvý tah s jednoručkami a nataženýma nohama|Dumbbell Stiff-Leg Deadlift
plank|Plank na maximální napětí|RKC Plank
declsit|Zkracovačky na šikmé lavici|Decline Crunch
climb|Horolezec křížem|Cross-Body Mountain Climber
hollow|Kolébání v lodičce|Hollow Body Rock
row|Veslování na kladce neutrálním úchopem|Neutral-Grip Seated Cable Row
bench|Bench press širokým úchopem|Wide-Grip Bench Press
rowm|Veslování na stroji jednou rukou|Single-Arm Machine Row
chest|Tlaky na prsa na stroji jednou rukou|Single-Arm Machine Chest Press
floorp|Tlaky vleže na zemi jednou rukou|Single-Arm Floor Press
landp|Tlak s osou v rohu jednou rukou|Single-Arm Landmine Press
pressdb|Střídavé tlaky s jednoručkami|Alternating Dumbbell Shoulder Press
frontc|Předpažování na kladce s lanem|Rope Front Raise
curlc|Kladivový zdvih na kladce s lanem|Rope Hammer Curl
spider|Zdvih s EZ osou vleže na šikmé lavici|EZ-Bar Spider Curl
swing|Švih s kettlebellem jednou rukou|One-Arm Kettlebell Swing
lungesm|Výpady vzad na Smith machine|Smith Machine Reverse Lunge
lungekb|Výpady v chůzi s kettlebelly|Kettlebell Walking Lunge
pushdia|Kliky na triceps|Close-Grip Push-Up
hack|Dřep na stroji s nohama široko|Wide-Stance Hack Squat
pullup|Shyby se závažím na opasku|Weighted Pull-Up
pullup|Shyby s pauzou nahoře|Paused Pull-Up
chinup|Shyby podhmatem se závažím|Weighted Chin-Up
chinup|Negativní shyby podhmatem|Negative Chin-Up
bent|Pendlayovo veslování|Pendlay Row
rowm|Veslování na stroji širokým úchopem|Wide-Grip Machine Row
rowinc|Přítahy na šikmé lavici s lokty od těla|Wide-Elbow Chest-Supported Row
backext|Zvedání trupu s kotoučem|Weighted Back Extension
superman|Výdrž vleže na břiše|Superman Hold
revfly|Obrácený motýlek jednou rukou|Single-Arm Reverse Pec Deck
facepull|Tah na zadní ramena s vytočením|Face Pull with External Rotation
lat|Částečné upažování|Lateral Raise Partials
latc|Upažování na kladce za zády|Behind-the-Back Cable Lateral Raise
press|Střídavé tlaky nad hlavu v sedě|Alternating Seated Dumbbell Press
pressb|Tlak nad hlavu s pauzou u ramen|Paused Overhead Press
bench|Bench press s pauzou nad hrudníkem|Spoto Press
bench|Bench press s pomalým spouštěním|Tempo Bench Press
incline|Šikmý bench úzkým úchopem|Close-Grip Incline Bench Press
inclinedb|Střídavé šikmé tlaky s jednoručkami|Alternating Incline Dumbbell Press
fly|Motýlek jednou rukou|Single-Arm Pec Deck
crossmid|Kladky ze středu s překřížením rukou|Crossover Cable Fly
pushup|Kliky se zvednutím rukou ze země|Hand-Release Push-Up
pushup|Kliky s kotoučem na zádech|Weighted Push-Up
pushup|Negativní kliky|Negative Push-Up
dipchest|Kliky na bradlech na prsa se závažím|Weighted Chest Dip
dip|Kliky na bradlech se závažím|Weighted Dip
dip|Negativní kliky na bradlech|Negative Dip
push1|Stahování lanka jednou rukou podhmatem|Single-Arm Reverse-Grip Pushdown
dipb|Kliky o lavičku s kotoučem na stehnech|Weighted Bench Dip
curldb|Bicepsový zdvih s pomalým spouštěním|Tempo Dumbbell Curl
curlinc|Střídavý zdvih na šikmé lavici|Alternating Incline Dumbbell Curl
preacher|Biceps na lavici úzkým úchopem|Close-Grip Preacher Curl
preacherm|Stroj na biceps jednou rukou|Single-Arm Machine Curl
preacherdb|Kladivový zdvih s oporou lokte|Hammer Preacher Curl
squat|Dřep s pomalým spouštěním|Tempo Squat
squatf|Přední dřep s překříženýma rukama|Cross-Arm Front Squat
squatf|Přední dřep s pauzou|Paused Front Squat
goblet|Dřep s jednoručkou a podloženými patami|Heel-Elevated Goblet Squat
smithsq|Dřep na Smith machine s nohama vpředu|Feet-Forward Smith Machine Squat
legext|Předkopávání s pauzou nahoře|Paused Leg Extension
legcurl|Zakopávání v leže jednou nohou|Single-Leg Lying Leg Curl
legcurlsit|Zakopávání v sedě jednou nohou|Single-Leg Seated Leg Curl
calfsit|Lýtka v sedě jednou nohou|Single-Leg Seated Calf Raise
calfpress|Lýtka na leg pressu jednou nohou|Single-Leg Calf Press
thrust|Hip thrust s pauzou nahoře|Paused Hip Thrust
thrust|Hip thrust s gumou nad koleny|Banded Hip Thrust
bridge|Zvedání boků s gumou nad koleny|Banded Glute Bridge
abd|Odnožování v předklonu|Leaning-Forward Hip Abduction
rdldb|Rumunský mrtvý tah s oporou zadní nohy|Kickstand Romanian Deadlift
wallsit|Sed u zdi s kotoučem|Weighted Wall Sit
plank|Plank s kotoučem na zádech|Weighted Plank
situp|Sedy lehy s kotoučem|Weighted Sit-Up
crunchf|Zkracovačky s kotoučem|Weighted Crunch
hangknee|Přitahování kolen ve visu do stran|Oblique Hanging Knee Raise
legraise|Přednožování vleže se zvednutím boků|Leg Raise with Hip Lift
squatbw|Dřep bez zátěže s výdrží dole|Paused Bodyweight Squat
squatbw|Dřep bez zátěže s pomalým spouštěním|Tempo Bodyweight Squat
lungebw|Výpady v chůzi bez zátěže|Bodyweight Walking Lunge
lungebw|Statický výpad bez zátěže|Bodyweight Split Squat
calfbw|Lýtka na jedné noze bez zátěže|Single-Leg Bodyweight Calf Raise
bridge|Zvedání boků s výdrží nahoře|Glute Bridge Hold
bridge|Zvedání boků s patami u sebe|Frog Pump
pushup|Kliky s pauzou dole|Paused Push-Up
pushup|Kliky s pomalým spouštěním|Tempo Push-Up
pushup|Kliky s rukama u boků|Pseudo Planche Push-Up
pushupkn|Úzké kliky na kolenou|Close-Grip Knee Push-Up
pushupkn|Negativní kliky na kolenou|Negative Knee Push-Up
climb|Pomalý horolezec|Slow Mountain Climber
superman|Plavání na břiše|Swimmers
bicycle|Pomalé kolo s výdrží|Slow Bicycle Crunch
crunchf|Zkracovačky křížem|Cross-Body Crunch
pushup|Lučištnické kliky|Archer Push-Up
pushup|Kliky na jedné ruce|One-Arm Push-Up
legraise|Stěrače vleže|Lying Windshield Wipers
lungebw|Výpady s výskokem|Jumping Lunge
lungebw|Výpad křížem vzad|Curtsy Lunge
lungeside|Skoky ze strany na stranu|Skater Jump
wheel|Kolečko na břicho proti zdi|Ab Wheel to Wall
gcurl|Kladivový zdvih s gumou|Band Hammer Curl
gsquat|Dřep s gumou a tlakem nad hlavu|Band Thruster
bsquat|Dřep s batohem před tělem|Front-Loaded Backpack Squat
trxrow|Přítahy v popruzích jednou rukou|One-Arm TRX Row
chinup|Shyby s gumou jako dopomocí|Band-Assisted Pull-Up
swing|Švih s kettlebellem nad hlavu|American Kettlebell Swing
swing|Švihy s jednoručkou|Dumbbell Swing
kbclean|Přemístění kettlebellu s tlakem nad hlavu|Kettlebell Clean and Press
kbpress|Tlak s kettlebellem nad hlavu s pomocí nohou|Kettlebell Push Press
goodkb|Dřep s dvěma kettlebelly u ramen|Double Kettlebell Front Squat
deadkb|Mrtvý tah sumo s kettlebellem|Sumo Kettlebell Deadlift
rowkb|Střídavé přítahy dvou kettlebellů|Gorilla Row
lungeside|Kozácký dřep|Cossack Squat
clean|Přemístění činky z visu|Hang Clean
clean|Přemístění činky s tlakem nad hlavu|Clean and Press
snatch|Trh z visu|Hang Snatch
snatch|Silový trh|Power Snatch
jerk|Výraz do výpadu|Split Jerk
pushpress|Výraz z ramen|Push Jerk
dead|Mrtvý tah z vyvýšeného postoje|Deficit Deadlift
dead|Dřep s činkou za zády ze země|Barbell Hack Squat
squat|Dřep s bezpečnostní osou|Safety Bar Squat
morning|Předklon s osou na zádech v sedě|Seated Good Morning
pressbs|Tlak nad hlavu v sedě na zemi|Z Press
floorp|Tlaky s velkou činkou vleže na zemi|Barbell Floor Press
bench|Bench press s nohama ve vzduchu|Larsen Press
bench|Bench press na prkno|Board Press
farmer|Chůze s jednou činkou v ruce|Suitcase Carry
farmer|Držení těžkých činek na místě|Farmer Hold
sledpull|Tahání saní vpřed|Forward Sled Drag
bagcarry|Chůze s kotoučem v náručí|Plate Carry
muscleup|Vzepření na hrazdě s gumou|Band-Assisted Muscle-Up
muscleup|Vzepření na kruzích|Ring Muscle-Up
pullup|Lučištnické shyby|Archer Pull-Up
pullup|Výbušné shyby|Explosive Pull-Up
pullup|Shyby s přednosem|L-Sit Pull-Up
chinup|Shyb na jedné ruce|One-Arm Chin-Up
deadhang|Stahování lopatek ve visu|Scapular Pull-Up
hangleg|Stěrače ve visu|Hanging Windshield Wipers
dip|Kliky na bradlech na kruzích|Ring Dip
flever|Přední váha s pokrčenýma nohama|Tuck Front Lever
planche|Planche s pokrčenýma nohama|Tuck Planche
hands|Stojka u zdi|Wall Handstand Hold
hands|Volná stojka|Freestanding Handstand
hands|Volné kliky ve stojce|Freestanding Handstand Push-Up
hipflex|Natažení kyčle s nohou na lavici|Couch Stretch
pigeon|Sed 90/90 na kyčle|90/90 Hip Stretch
childp|Dětská pozice do strany|Side-Reaching Child's Pose
hamst|Předklon k jedné noze v sedě|Single-Leg Seated Forward Fold
thorac|Provlečení ruky pod tělem|Thread the Needle
legswing|Kývání nohou do stran|Lateral Leg Swings`.split('\n').map(x=>x.split('|'));
const names=l=>l.includes('chu')&&l.includes('chl')?['hrudník',...l.filter(x=>!/^ch/.test(x)).map(x=>N[x])]:l.map(x=>N[x]);
// Obrázek je uložený přímo u cviku v poli pic
const of=ex=>M[ex.pic]?ex.pic:null;
const draw=(k,t)=>(M[k].front?front:side)(M[k],t,U[k][0]);
// Výřez obrázku u každého pohybu, aby postava vyplnila místo.
const BOX={"vlcalf":[22,72,131,76],"vlcalfv":[22,72,131,76],"vlham":[22,72,132,76],"vlhamv":[22,72,132,76],"vlglute":[27,77,110,71],"vlglutev":[27,77,110,71],"vlquad":[27,90,153,58],"vlquadv":[27,90,153,58],"vlhip":[27,90,148,58],"vlhipv":[27,90,148,58],"vlside":[27,90,153,58],"vlsidev":[27,90,153,58],"vladd":[25,93,145,55],"vladdv":[25,93,145,55],"vltib":[23,80,122,68],"vltibv":[23,80,122,68],"vlback":[26,93,119,55],"vlbackv":[26,93,119,55],"vllat":[7,96,169,52],"vllatv":[7,96,169,52],"vlpec":[11,95,169,53],"vlpecv":[11,95,169,53],"vltri":[17,81,139,67],"vltriv":[17,81,139,67],"vlfa":[15,82,141,66],"vlfav":[15,82,141,66],"vlneck":[22,100,129,48],"vlneckv":[22,100,129,48],"vlfoot":[40,15,110,133],"vlfootv":[41,15,110,133],"vlext":[31,81,118,67],"vlopen":[26,66,121,82],"vlangel":[5,96,142,52],"vlchild":[16,79,140,69],"vlhipst":[27,65,129,83],"vlrot":[11,86,150,62],"vlcurl":[16,81,136,67],"vlbridge":[25,82,115,66],"vlsqz":[25,97,121,51],"vlplank":[29,82,134,66],"vltuck":[29,73,142,75],"vlpush":[31,63,131,85],"vldead":[12,63,146,85],"vlsquat":[34,-14,110,162],"vlwall":[44,-14,110,162],"vlswim":[19,93,167,55],
"burpee":[25,67,150,81],"bear":[25,84,150,64],"bearwalk":[25,85,150,63],"revplank":[25,79,150,69],"towelcurl":[22,100,153,51],"rdlbw":[10,18,165,130],"sidelegr":[24,90,151,67],"addlie":[24,103,151,53],"sphinx":[25,83,150,64],"divebomb":[25,69,150,79],"shtap":[25,76,150,72],"plankup":[25,83,150,65],"heeltap":[25,102,150,46],"shrimp":[25,15,120,134],"pogo":[38,2,104,146],"snowangel":[21,76,163,74],"tablerow":[25,53,150,95],
"getup":[22,-14,153,162],"kbclean":[25,17,150,131],"kbpress":[25,-14,150,162],"kbsnatch":[25,-14,150,162],"kbhalo":[25,-3,150,151],"kbwind":[25,-14,150,162],"jerk":[25,-6,150,154],"zercher":[25,17,150,131],"deadblk":[25,17,150,131],"boxsq":[25,17,150,131],"minesq":[25,17,172,131],"hipull":[25,12,150,136],"ohcarry":[25,-5,150,153],"rackcarry":[25,18,150,130],"bagcarry":[25,18,150,130],"yoke":[25,18,150,130],"sledpull":[25,32,160,116],"ropes":[25,33,169,115],"muscleup":[34,-72,132,216],"flever":[30,-14,150,161],"blever":[31,-13,155,160],"planche":[25,73,150,75],"hflag":[25,-14,150,162],"hipflex":[20,36,155,112],"pigeon":[25,56,150,92],"childp":[18,82,157,66],"cobra":[25,69,158,79],"catcow":[25,73,150,75],"downdog":[25,68,150,80],"hamst":[25,64,150,84],"butterf":[25,40,150,108],"quadst":[25,17,150,131],"calfst":[25,-13,150,161],"chestst":[25,-13,150,161],"shcross":[70,16,59,131],"tricst":[66,-2,64,149],"thorac":[25,50,150,98],"deepsq":[25,46,150,102],"legswing":[25,17,150,131],"armcirc":[38,16,124,131],"worldst":[25,51,150,97],"kneech":[25,88,150,60],"jumpjack":[59,-4,82,151],
"crunchpl":[16,36,130,111],"crunchplo":[42,28,116,120],
"crosshi":[0,-11,200,158],"crossmid":[0,-11,200,158],"crosslo":[0,-11,200,158],"gcurl":[72,17,46,131],"grow":[56,43,70,103],"gsit":[25,59,150,89],"gpull":[67,-14,101,162],"gface":[71,14,101,134],"gpress":[56,-3,88,150],"glat":[32,16,136,131],"gchest":[22,23,153,125],"gpushup":[25,83,150,65],"gpush":[68,-14,60,161],"gover":[36,-2,74,150],"gsquat":[45,17,65,131],"gdead":[44,17,79,131],"gkick":[25,54,150,94],"gside":[31,16,103,131],"wheelst":[12,62,163,86],"svih":[25,4,150,144],"bsquat":[25,17,150,131],"blunge":[25,18,150,130],"bpushup":[25,73,150,75],"brow":[56,43,70,103],"ballpush":[25,85,150,63],
"skullbh":[14,38,138,110],"pulldown":[53,-14,115,160],"highrow":[58,5,95,141],"row":[39,-14,153,160],"rowm":[59,32,88,114],"lowrow":[58,32,101,114],"bent":[59,39,71,107],"dead":[48,13,79,133],"backext":[46,28,110,118],"shrug":[69,5,42,141],"revfly":[32,-13,136,159],"facepull":[69,-14,123,160],"lat":[28,12,144,134],"latm":[48,24,104,122],"latms":[48,12,104,134],"latc":[0,-14,164,160],"upright":[31,12,138,134],"uprightc":[56,12,88,134],"press":[52,7,96,139],"pressm":[35,11,130,135],"pressb":[31,-14,138,160],"bench":[36,36,116,110],"benchdb":[36,47,116,99],"benchm":[9,45,143,101],"incline":[48,17,104,129],"inclinedb":[48,28,104,118],"smithinc":[41,-14,111,160],"smith":[24,-14,128,160],"decline":[39,40,117,106],"chest":[55,32,80,114],"chestup":[55,32,94,114],"chestdn":[55,17,98,129],"fly":[33,-13,134,159],"flym":[25,-5,150,151],"flydb":[29,16,142,130],"push":[64,-14,100,160],"pushsit":[55,-14,115,160],"over":[8,-14,102,160],"overdb":[51,13,75,133],"overbar":[49,-13,70,159],"dipm":[55,32,98,114],"dip":[51,12,72,134],"curl":[68,13,60,133],"curldb":[69,13,52,133],"curlsit":[55,32,71,114],"curlc":[69,-14,105,160],"curlcs":[59,-14,119,160],"preacher":[51,33,81,113],"preacherm":[51,33,72,113],"preacherdb":[51,33,74,113],"legpress":[7,19,150,127],"legpress1":[7,19,150,127],"squat":[49,13,62,133],"smithsq":[32,-14,96,160],"hack":[27,13,91,133],"legext":[43,29,99,117],"legext1":[43,29,99,117],"legcurl":[23,52,141,94],"legcurls":[43,14,82,132],"calf":[67,-4,52,150],"calfsit":[45,30,92,116],"bulg":[21,16,92,130],"bulgm":[21,-14,92,160],"add":[49,24,102,122],"abd":[42,24,116,122],"crunch":[43,7,83,139],"side":[53,24,94,122],"bents":[48,-14,96,160],"uprights":[31,-14,138,160],"bulgs":[21,-14,103,160],"pullover":[17,21,128,125],"highrow1":[0,-10,129,156],"lowrowh":[51,-5,114,151],"tbar":[23,21,134,125],"chesth":[21,-11,109,157],"push1":[64,-14,100,160],"curlback":[13,-14,111,160],"smithsh":[31,-14,138,160],
"pullup":[34,-14,132,161],"pullupas":[34,-14,132,161],"chinup":[63,-14,63,161],"rowdb":[42,56,112,92],"rowmine":[7,44,127,103],"pullst":[67,-14,117,162],"rowinv":[25,53,150,95],"rdl":[46,17,79,131],"rdldb":[46,17,79,131],"sumo":[33,16,134,131],"morning":[54,17,76,131],"superman":[19,96,165,52],"shrugdb":[68,9,39,139],"pushup":[25,83,150,65],"pushupkn":[25,80,150,68],"pushupin":[25,50,150,98],"pushupdec":[25,85,150,63],"dipchest":[34,20,87,126],"pulldb":[13,46,140,100],"crossone":[70,-11,130,158],"pressdb":[53,-3,94,150],"arnold":[65,8,70,139],"front":[72,17,66,131],"frontpl":[72,17,70,131],"frontc":[12,-11,125,159],"reardb":[30,42,140,105],"rearc":[0,-11,167,158],"landp":[72,-5,113,153],"hands":[25,-14,150,162],"skull":[25,39,128,107],"closeb":[40,40,113,106],"kick":[46,43,80,103],"pushrope":[68,-12,92,159],"dipb":[25,30,150,118],"overone":[57,-1,54,149],"hammer":[72,17,46,131],"curlrev":[72,17,52,131],"curlinc":[47,51,102,95],"curlcon":[40,48,85,98],"curlhigh":[0,-11,200,158],"squatf":[45,17,70,131],"goblet":[45,17,66,131],"squatbw":[25,17,150,131],"squatsumo":[53,16,94,131],"lunge":[25,18,150,130],"lungebar":[25,18,150,130],"stepup":[25,-10,150,158],"thrust":[25,63,150,85],"bridge":[25,102,150,46],"kickc":[32,-11,142,159],"legcurlsit":[42,33,98,113],"calfpress":[11,23,142,125],"calfdb":[71,0,44,145],"swing":[25,17,150,131],"rdlone":[9,17,166,131],"plank":[25,97,150,51],"situp":[25,67,150,81],"crunchf":[25,88,150,60],"legraise":[24,66,151,82],"hangleg":[46,-14,107,161],"hangknee":[46,-14,80,161],"wheel":[25,66,156,82],"crunchc":[25,-14,150,162],"climb":[25,83,150,65],"sidedb":[50,16,88,131],
"latone":[25,-14,150,162],"rowst":[59,-11,127,159],"trapbar":[25,17,150,131],"birddog":[15,82,160,66],"rowinc":[38,41,89,107],"revhyp":[30,67,136,79],"farmer":[25,18,150,130],"yraise":[48,2,104,145],"extrot":[0,-11,147,158],"pike":[25,68,150,80],"floorp":[25,81,150,67],"cablepress":[6,-11,169,159],"trxpush":[25,-14,150,162],"trxrow":[25,-14,150,162],"tricm":[50,37,73,109],"skullinc":[32,19,121,127],"pushcross":[0,-11,149,158],"spider":[38,41,102,107],"hammerx":[71,16,64,131],"sissy":[25,14,150,134],"wallsit":[25,-13,150,161],"beltsq":[45,3,89,143],"donkey":[25,54,150,94],"abdc":[0,-11,153,158],"addc":[63,-11,137,158],"legpressh":[30,43,109,103],"pistol":[25,17,150,131],"tib":[25,-13,150,161],"thruster":[25,-13,150,161],"clean":[25,17,150,131],"sidep":[25,63,150,85],"twist":[25,77,150,71],"vup":[8,63,167,85],"deadbug":[11,80,164,68],"bicycle":[25,88,150,60],"declsit":[33,19,119,127],"kneeup":[58,16,71,131],"tuck":[25,42,150,106],
"bandpull":[33,16,134,131],"nordic":[23,41,152,107],"ballcurl":[17,73,158,75],"bridge1":[24,76,151,72],"boxjump":[25,28,150,120],"bentdb":[56,43,70,103],"deaddb":[44,17,79,131],"shrugsm":[45,-14,94,162],"shrugc":[68,-11,104,159],"declinedb":[43,51,114,95],"benchdbn":[9,39,144,107],"pressbs":[33,0,134,147],"uprightdb":[53,16,94,131],"latsit":[29,28,142,119],"skulldb":[29,46,124,100],"kickcable":[49,-11,117,157],"preacherc":[50,-11,128,157],"lungebw":[25,18,150,130],"lungesm":[25,-14,150,162],"bulgbw":[20,20,93,127],"bulgbar":[20,20,93,127],"stepbw":[25,-10,150,158],"calfsm":[32,-14,94,162],"calfbw":[71,0,44,145],"rdlsm":[44,-14,96,162],"goodkb":[45,17,75,131],"rdlkb":[46,17,79,131],"renegade":[25,79,150,69],"deadhang":[70,-14,56,161],"svend":[67,17,74,131],"pushpress":[25,-13,150,161],"snatch":[25,-13,150,161],"ohsquat":[25,-13,150,161],"jumpsq":[25,-5,150,153],"ghr":[2,0,150,147],"sledpush":[20,50,155,98],"pullthru":[2,-11,173,159],"lungeside":[31,16,103,131],"wristc":[38,39,90,107],"chop":[25,-14,159,162],"hollow":[12,93,163,55],"lsit":[25,58,150,90],"dragon":[20,26,143,120],"toesbar":[46,-14,111,161],"revcrunch":[25,74,150,74],"flutter":[24,97,151,51],"rowkb":[42,56,112,92],"deadkb":[25,17,150,131],"deadsm":[44,-14,95,162],"closesm":[24,-14,129,162],"declinesm":[30,-14,127,162],"presssm":[33,-14,134,162],"overdbst":[57,-1,54,149],"overbarsit":[48,7,79,139],"pushdia":[25,83,150,65],"hammersit":[54,36,73,110],"hammerinc":[47,51,102,95],"squatdb":[45,17,64,131],"squatfdb":[45,17,66,131],"thrusterdb":[25,-6,150,154],"lungekb":[25,18,150,130]};
const box=k=>(BOX[k]||[0,-14,200,160]).join(' ');
// Kresba ve stejné poloze je pořád stejná, stačí ji složit jednou
const SVG=new Map(),svg=(k,t,cls='')=>{const i=k+'|'+t+'|'+cls;let x=SVG.get(i);if(!x){if(SVG.size>3000)SVG.clear();SVG.set(i,x=`<svg class="fig ${cls}" viewBox="${box(k)}" aria-hidden="true">${draw(k,t)}</svg>`)}return x};
// Partie podle prvního hlavního svalu; podle ní se obrázky řadí ve výběru
const PART={la:'Záda',rh:'Záda',tr:'Záda',lo:'Záda',dr:'Ramena',ds:'Ramena',df:'Ramena',chu:'Hrudník',chl:'Hrudník',te:'Triceps',bi:'Biceps',fa:'Biceps',ab:'Břicho',ob:'Břicho'};
// Protažení má vlastní skupinu, i když každý cvik protahuje sval z jiné partie
const PROT=new Set('hipflex pigeon childp cobra catcow downdog hamst butterf quadst calfst chestst shcross tricst thorac deepsq legswing armcirc worldst kneech jumpjack vlext vlopen vlangel vlchild vlhipst vlrot'.split(' ').concat(Object.keys(VALCE).flatMap(k=>[k,k+'v'])));
const part=k=>PROT.has(k)?'Protažení':PART[U[k][0][0]]||'Nohy';
// Poloha 0 až 1 v čase (ms), pořád dokola. Výdrž: pomalu do polohy, tam dlouho zůstat a zpátky.
const faze=(ms,vydrz)=>{const d=vydrz?6500:3400,p=ms%d/d,[a,b,c]=vydrz?[.06,.28,.8]:[.1,.45,.58],q=p<a?0:p<b?(p-a)/(b-a):p<c?1:1-(p-c)/(1-c);return q*q*(3-2*q)};
const PAUZA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg>',HRAJ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.500v11l8.500-5.500z" fill="currentColor"/></svg>';
return{M,V,U,N,faze,PAUZA,HRAJ,part,of,draw,svg,box,main:k=>names(U[k][0]),side:k=>names(U[k][1])};
})();
