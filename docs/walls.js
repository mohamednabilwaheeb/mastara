/* الحائط كعنصر زي الريفيت: طول وسماكة وفتحات ووشين، وكل وش مربوط بالغرفة اللي قدامه */
(function(g){
const r2=v=>Math.round((v+1e-9)*100)/100,th=t=>t<.13?.10:t<.18?.15:t<.23?.20:t<.28?.25:.30;
/* من عينات الحوائط لقطع متصلة على محور واحد */
function lines(spn,solid,inCol){const L=[];for(const kk in spn){const A=spn[kk].sort((a,b)=>a[0]-b[0]),[f,t]=kk.split('|').map(Number);const s0=A[0],vx=s0[4],vy=s0[5];const off=A.reduce((s,a)=>s+(-a[1]*vy+a[2]*vx),0)/A.length;const S=[];for(const a of A){const c=a[3].slice(-1),p=S[S.length-1];const g=p?a[0]-.026-p[1]:9;if(p&&g<=.03&&p[2]===c){p[1]=a[0]+.025;continue}
   if(p&&g>.03&&g<1.4){const m=(p[1]+a[0]-.025)/2,x=m*vx-off*vy,y=m*vy+off*vx;if(inCol(x,y))S.push([p[1],a[0]-.025,'c']);else if(g<=.36&&solid(x,y))S.push([p[1],a[0]-.025,c])}S.push([a[0]-.025,a[0]+.025,c])}
  let q=L.find(z=>z.f===f&&Math.abs(z.t-t)<.03&&Math.abs(z.vx*vx+z.vy*vy)>.9998&&Math.abs(z.off-off)<.04);if(q)q.S.push(...S);else L.push({f,t,vx,vy,off,S})}
 for(const l of L){l.S.sort((a,b)=>a[0]-b[0]);l.S=l.S.map(s=>[+s[0].toFixed(3),+s[1].toFixed(3),s[2]])}return L}
function build(P,C){const D=P.det,p=P.par,W=[];const O=C.open;
 const home=new Map();for(const o of O){let b=null,bd=.3;for(const l of D.wl||[]){if(o.f!==l.f||Math.abs(o.ux*l.vx+o.uy*l.vy)<.995)continue;const s=o.x*l.vx+o.y*l.vy;if(!l.S.some(q=>s>q[0]-o.w0/2-.5&&s<q[1]+o.w0/2+.5))continue;const d=Math.abs(-o.x*l.vy+o.y*l.vx-l.off)+Math.abs(o.t-l.t)*.3;if(d<bd){bd=d;b=l}}if(b)home.set(o,b)}
 for(const l of D.wl||[]){const t=th(l.t);const I=l.S.map(s=>({a:s[0],b:s[1],c:s[2]}));for(const o of O){if(home.get(o)!==l)continue;const s=o.x*l.vx+o.y*l.vy;I.push({a:s-o.w0/2,b:s+o.w0/2,o})}
  I.sort((x,y)=>x.a-y.a);let cur=null;const push=()=>{if(cur&&cur.I.some(i=>!i.o)&&cur.b-cur.a>.12)W.push(cur)};for(const i of I){if(cur&&i.a-cur.b<.12){cur.I.push(i);cur.b=Math.max(cur.b,i.b)}else{push();cur={f:l.f,t,rt:l.t,vx:l.vx,vy:l.vy,off:l.off,a:i.a,b:i.b,I:[i]}}}push()}
 W.forEach((w,i)=>{w.id=i;w.L=w.b-w.a;w.ops=w.I.filter(q=>q.o).map(q=>q.o);w.parts=[]});
 /* كل ضلع في الغرفة يروح للحائط اللي وراه */
 const byF={};W.forEach(w=>(byF[w.f]=byF[w.f]||[]).push(w));const rest={};
 for(const x of C.rows){const r=x.r;let un=0;for(const Q of[r.P,...(r.H||[])])for(let i=0,j=Q.length-1;i<Q.length;j=i++){const p0=Q[j],p1=Q[i],len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);if(len<.02)continue;const ux=(p1[0]-p0[0])/len,uy=(p1[1]-p0[1])/len;let left=[[0,len]];const got=[];
   const cand=(byF[r.f]||[]).filter(w=>Math.abs(ux*w.vx+uy*w.vy)>.9995).map(w=>{const d=-p0[0]*w.vy+p0[1]*w.vx-w.off;return{w,d,e:Math.abs(Math.abs(d)-w.rt/2)}}).filter(c=>c.e<.07).sort((a,b)=>a.e-b.e);
   for(const{w,d}of cand){const s=p0[0]*w.vx+p0[1]*w.vy,k=ux*w.vx+uy*w.vy>0?1:-1;const nx=[];for(const[a,b]of left){let A=s+k*a,B=s+k*b;if(A>B)[A,B]=[B,A];const lo=Math.max(A,w.a-.02),hi=Math.min(B,w.b+.02);if(hi-lo<.03){nx.push([a,b]);continue}w.parts.push({x,sd:d>0?1:-1,a:lo,b:hi});got.push({w,k,s,sd:d>0?1:-1});const q1=k>0?lo-s:s-hi,q2=k>0?hi-s:s-lo;if(q1-a>.01)nx.push([a,q1]);if(b-q2>.01)nx.push([q2,b])}left=nx}
   /* طرف الوش اللي على عمود يفضل مع نفس الحائط */
   if(got.length&&left.length){for(const[a,b]of left){const z=got.map(q=>{const A=q.s+q.k*a,B=q.s+q.k*b,lo=Math.min(A,B),hi=Math.max(A,B);return{q,lo,hi,e:Math.max(q.w.a-hi,lo-q.w.b,0)}}).sort((m,n)=>m.e-n.e)[0];const pt=z.q.w.parts.find(t=>t.x===x&&t.sd===z.q.sd&&(Math.abs(t.b-z.lo)<.03||Math.abs(t.a-z.hi)<.03));if(pt){pt.a=Math.min(pt.a,z.lo);pt.b=Math.max(pt.b,z.hi)}else z.q.w.parts.push({x,sd:z.q.sd,a:z.lo,b:z.hi})}left=[]}
   un+=left.reduce((s,q)=>s+q[1]-q[0],0)}rest[r.id]=un}
 return{W,rest}}
/* كميات وش الغرفة على حائط */
function face(P,w,pt){const x=pt.x,c=x.c,p=P.par,len=pt.b-pt.a;const O=w.ops.filter(o=>o.r.includes(x.r.id)&&((s)=>s>pt.a-.02&&s<pt.b+.02)(o.x*w.vx+o.y*w.vy));const ded=h=>O.reduce((s,o)=>{const a=o.w*Math.max(0,Math.min(o.h,h-(o.si||0)));return s+(a>=p.min?a:0)},0);
 /* جزء السلم بارتفاعه */
 let hi=0;const auto=x.r.sz&&c.h2>x.hp&&Math.abs(c.l2-x.r.st)<.05;if(auto){const b=x.r.sz.box,n=Math.max(1,Math.round(len/.05));for(let i=0;i<n;i++){const s=pt.a+(i+.5)*len/n,d=w.off+pt.sd*w.rt/2,X=s*w.vx-d*w.vy,Y=s*w.vy+d*w.vx;if(X>b[0]-.12&&X<b[2]+.12&&Y>b[1]-.12&&Y<b[3]+.12)hi+=len/n}}else if(c.l2&&c.h2>x.hp)hi=len*Math.min(c.l2,x.per)/x.per;
 const gr=h=>(len-hi)*h+hi*Math.max(h,c.h2||0);const rev=O.reduce((s,o)=>s+((x.rvo||{})[o.id]||0),0);const q={len,hi};const fr=x.part?x.tp/x.per:c.on.wt?1:0;
 q.pl=c.on.pl?gr(x.hp)-ded(x.hp)+rev:0;q.wt=c.on.wt?(fr===1?len*x.ht-ded(x.ht):fr*len*x.ht):0;
 q.pt=c.on.pt?(fr===1?len*Math.max(0,x.hq-x.ht)-(ded(x.hq)-ded(x.ht)):fr?(1-fr)*len*x.hq+fr*len*Math.max(0,x.hq-x.ht)-ded(x.hq)+(p.ptr?rev:0):gr(x.hq)-ded(x.hq)+(p.ptr?rev:0)):0;
 q.sk=c.on.sk?Math.max(0,len-O.filter(o=>o.k!=='w').reduce((s,o)=>s+o.wg,0)-(p.stz&&x.r.sz&&auto?hi:0)):0;return q}
/* طوب الحائط، أو جزء منه */
function block(P,w,iv){const p=P.par;let q=0,L=0;const cut=(a,b)=>iv?iv.reduce((s,[u,v])=>s+Math.max(0,Math.min(b,v)-Math.max(a,u)),0):b-a;const cat=o=>{const n=w.I.filter(i=>i.c&&i.c!=='c').sort((A,B)=>Math.abs((A.a+A.b)/2-o)-Math.abs((B.a+B.b)/2-o))[0];return n?n.c:'e'};const H=c=>w.t>=.18&&c!=='i'?(p.beam||p.slab):p.slab;
 for(const i of w.I){const l=cut(i.a,i.b);if(l<=0||i.c==='c')continue;const h=H(i.o?cat((i.a+i.b)/2):i.c);L+=l;q+=l*h;if(i.o)q-=i.o.wg*(l/(i.b-i.a))*(i.o.h+(i.o.k==='w'?0:.10))}return{L,q:Math.max(0,q),h:H(cat((w.a+w.b)/2))}}
const add=(T,k,v)=>{if(v)T[k]=(T[k]||0)+v};
/* مجموع أي اختيار: الطوب المشترك بين غرفتين يتحسب مرة واحدة */
function total(P,WD,sel){const T={},iv={},full=new Set(),seen=new Set();for(const s of sel){if(s.t==='w'){const w=WD.W[s.id];full.add(w.id);w.parts.forEach((pt,i)=>{const k=w.id+':'+i;if(seen.has(k)||sel.some(z=>z.t==='r'&&z.id===pt.x.r.id))return;seen.add(k);const q=face(P,w,pt);for(const n of['pl','pt','wt','sk'])add(T,n,q[n])})}
  else if(s.t==='r'){const x=s.x;for(const n in x.q)add(T,n,x.q[n]);for(const w of WD.W)for(const pt of w.parts)if(pt.x.r.id===x.r.id)(iv[w.id]=iv[w.id]||[]).push([pt.a-w.t*0,pt.b])}
  else if(s.t==='o')add(T,s.o.k==='w'?'wn':s.o.k==='d'?'dr':'op',1)}
 const B=(w,I)=>{const b=block(P,w,I);add(T,'mas'+Math.round(w.t*100),b.q)};full.forEach(i=>B(WD.W[i]));for(const i in iv)if(!full.has(+i)){const S=iv[i].sort((a,b)=>a[0]-b[0]),M=[];for(const s of S){const l=M[M.length-1];if(l&&s[0]<=l[1])l[1]=Math.max(l[1],s[1]);else M.push(s.slice())}B(WD.W[i],M)}
 return T}
function at(WD,f,x,y){let b=null,bd=1e9;for(const w of WD.W){if(w.f!==f)continue;const s=x*w.vx+y*w.vy,d=Math.abs(-x*w.vy+y*w.vx-w.off)-w.rt/2,e=Math.max(w.a-s,s-w.b,0);const k=Math.max(0,d)+e;if(k<.12&&k-w.L*1e-4<bd){bd=k-w.L*1e-4;b=w}}return b}
g.Walls={lines,build,face,block,total,at};if(typeof module!=='undefined')module.exports=g.Walls})(typeof window!=='undefined'?window:globalThis);
