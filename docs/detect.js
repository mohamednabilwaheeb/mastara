/* اكتشاف الغرف والفتحات من خطوط الحوائط. كل الأبعاد هنا بالمتر */
(function(g){
const T=0.015;const H=Math.hypot;
function role(l){if(/(^|[-_ ])(COL|COLS|COLUMN|COLUMNS)([-_ 0-9]|$)|أعمدة|عمود|اعمدة/i.test(l)&&!/TEXT|DIM|HATCH|TONE|TAG|SCHED/i.test(l))return'col';return /(^|[-_ ])(WALL|WALLS|MUR|BLOCK)([-_ ]|$)|حائط|حوائط|جدار/i.test(l)&&!/CLA|TEXT|DIM|HATCH|PATT|TONE|FENCE|1ST|AX/i.test(l)?'wall':/(^|[-_ ])(WIN|WINDOW|WINDOWS|GLAZ|GLASS)([-_ 0-9]|$)|شباك|شبابيك/i.test(l)&&!/SYMB|TEXT|TAG|NO$/i.test(l)?'win':/(^|[-_ ])(DOOR|DOORS|DR)([-_ ]|$)|باب|أبواب/i.test(l)&&!/SYMB|TEXT|TAG|NO$/i.test(l)?'door':''}
function guessUnit(segs){let x0=1e18,x1=-1e18,y0=1e18,y1=-1e18;for(const s of segs){x0=Math.min(x0,s.a,s.c);x1=Math.max(x1,s.a,s.c);y0=Math.min(y0,s.b,s.d);y1=Math.max(y1,s.b,s.d)}const m=Math.max(x1-x0,y1-y0);return m>4000?0.001:m>400?0.01:1}
function dedupe(W){const S=new Set(),o=[];for(const s of W){const k1=[s.a,s.b,s.c,s.d].map(v=>Math.round(v*500)).join(),k2=[s.c,s.d,s.a,s.b].map(v=>Math.round(v*500)).join();if(S.has(k1)||S.has(k2))continue;S.add(k1);o.push(s)}return o}
/* دمج القطع المتراكبة أو المتصلة على نفس الخط */
function merge(W){const G={};const out=[];for(const s of W){const dx=s.c-s.a,dy=s.d-s.b,L=H(dx,dy);if(L<.004)continue;let ux=dx/L,uy=dy/L;if(ux<-1e-6||(Math.abs(ux)<=1e-6&&uy<0)){ux=-ux;uy=-uy}const ang=Math.round(Math.atan2(uy,ux)*300);const off=-uy*s.a+ux*s.b;(G[ang]=G[ang]||[]).push({ux,uy,off,p:Math.min(ux*s.a+uy*s.b,ux*s.c+uy*s.d),q:Math.max(ux*s.a+uy*s.b,ux*s.c+uy*s.d)})}
 for(const k in G){const A=G[k].sort((x,y)=>x.off-y.off);let i=0;while(i<A.length){let j=i;while(j+1<A.length&&A[j+1].off-A[i].off<.004)j++;const B=A.slice(i,j+1).sort((x,y)=>x.p-y.p);let c=null;for(const b of B){if(c&&b.p<=c.q+.003)c.q=Math.max(c.q,b.q);else{if(c)out.push(c);c={...b}}}if(c)out.push(c);i=j+1}}
 return out.map(b=>({a:b.ux*b.p-b.uy*b.off,b:b.uy*b.p+b.ux*b.off,c:b.ux*b.q-b.uy*b.off,d:b.uy*b.q+b.ux*b.off}))}
function openings(W,O){ // W: حوائط مدموجة
 const n=W.length,J=[];const dir=s=>{const L=H(s.c-s.a,s.d-s.b);return[(s.c-s.a)/L,(s.d-s.b)/L,L]};const D=W.map(dir);
 const legs=(x,y,i)=>{const r=[];for(let k=0;k<n;k++){if(k===i)continue;const s=W[k],d=D[k];if(Math.abs(d[0]*D[i][0]+d[1]*D[i][1])>.05)continue;
   if(H(s.a-x,s.b-y)<T)r.push([d[0],d[1],d[2]]);else if(H(s.c-x,s.d-y)<T)r.push([-d[0],-d[1],d[2]]);else{const t=(x-s.a)*d[0]+(y-s.b)*d[1],o=Math.abs(-(x-s.a)*d[1]+(y-s.b)*d[0]);if(o<T&&t>0&&t<d[2]){r.push([d[0],d[1],9,1])}}}return r};
 for(let i=0;i<n;i++){const s=W[i],L=D[i][2];if(L<.045||L>(O.jam||.52))continue;const A=legs(s.a,s.b,i),B=legs(s.c,s.d,i);
  for(const p of A){if(p[3]||p[2]<.045)continue;for(const q of B){if(q[3]||q[2]<.045)continue;if(p[0]*q[0]+p[1]*q[1]>.95){J.push({i,x:-p[0],y:-p[1],s,leg:Math.min(p[2],q[2])})}}}
 }
 const hit=(x,y,dx,dy,skip)=>{let best=1e9,bi=-1;for(let k=0;k<n;k++){if(k===skip)continue;const s=W[k],ex=s.c-s.a,ey=s.d-s.b,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)continue;const t=((s.a-x)*ey-(s.b-y)*ex)/den,u=((s.a-x)*dy-(s.b-y)*dx)/den;const L=H(ex,ey);if(t>.01&&t<best&&u*L>-T&&u*L<L+T){best=t;bi=k}}return[best,bi]};
 const out=[],seen=new Set();
 for(const j of J){const s=j.s;const mx=(s.a+s.c)/2,my=(s.b+s.d)/2;const m=hit(mx,my,j.x,j.y,j.i);if(m[1]<0)continue;const op=J.find(o=>o.i===m[1]&&o.x*j.x+o.y*j.y<-.9);
  if(m[0]>(op?O.max:O.maxWall)||m[0]<.3)continue;const k=[Math.min(j.i,m[1]),Math.max(j.i,m[1])].join();if(seen.has(k))continue;seen.add(k);
  if(!op&&j.leg<.12&&m[0]>1.3)continue;
  const L1=hit(s.a,s.b,j.x,j.y,j.i),L2=hit(s.c,s.d,j.x,j.y,j.i);
  const e1=Math.abs(L1[0]-m[0])<.45?L1[0]:null,e2=Math.abs(L2[0]-m[0])<.45?L2[0]:null;if(e1==null&&e2==null)continue;
  let lines=[];const d1=e1??m[0],d2=e2??m[0];
  if(e1!=null)lines.push([s.a,s.b,s.a+j.x*d1,s.b+j.y*d1]);if(e2!=null)lines.push([s.c,s.d,s.c+j.x*d2,s.d+j.y*d2]);
  out.push({pier:D[j.i][2]>.32&&(!op||D[op.i][2]>.32)||(D[j.i][2]>.32&&j.leg<.32&&(!op||op.leg<.2)),w:m[0],t:op?Math.min(D[j.i][2],D[op.i][2]):D[j.i][2],x:mx+j.x*m[0]/2,y:my+j.y*m[0]/2,ux:j.x,uy:j.y,lines})}
 // حذف أي وصلة بتعدي جوه وصلة أقصر منها
 out.sort((a,b)=>a.w-b.w);const keep=[];for(const o of out){if(keep.some(k=>H(k.x-o.x,k.y-o.y)<.12&&Math.abs(k.ux*o.ux+k.uy*o.uy)>.9))continue;keep.push(o)}
 return keep}
/* فتحات من غير خط قفل: طرف حيطة سايب، وقدامه شباك أو باب أو طرف سايب على نفس الخط */
function loose(W,X,fill,max,rx){const n=W.length,ends=[];const lines=X.flatMap(x=>x.lines);const touch=(x,y,k)=>W.some((s,i)=>i!==k&&sd(x,y,[s.a,s.b],[s.c,s.d])<T)||lines.some(l=>sd(x,y,[l[0],l[1]],[l[2],l[3]])<T);
 W.forEach((s,i)=>{const L=H(s.c-s.a,s.d-s.b);if(L<.04||L<.6&&Math.min(Math.abs(s.c-s.a),Math.abs(s.d-s.b))>L*.3&&W.some((w,j)=>{if(j===i)return false;const l=H(w.c-w.a,w.d-w.b);return l>.8&&Math.min(Math.abs(w.c-w.a),Math.abs(w.d-w.b))<l*.02&&(sd(s.a,s.b,[w.a,w.b],[w.c,w.d])<.05||sd(s.c,s.d,[w.a,w.b],[w.c,w.d])<.05)}))return;const ux=(s.c-s.a)/L,uy=(s.d-s.b)/L;if(!touch(s.a,s.b,i))ends.push([s.a,s.b,-ux,-uy,i]);if(!touch(s.c,s.d,i))ends.push([s.c,s.d,ux,uy,i])});
 const out=[];const cand=[];ends.forEach((e,i)=>{{const[x,y,,,k]=e;let b=null,bd=.13;for(let j=0;j<W.length;j++){if(j===k)continue;const s=W[j],dx=s.c-s.a,dy=s.d-s.b,L=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-s.a)*dx+(y-s.b)*dy)/L)),px=s.a+t*dx,py=s.b+t*dy,q=H(px-x,py-y);if(q>.012&&q<bd){bd=q;b=[x,y,px,py]}}if(b)out.push({add:1,lines:[b]})}const[x,y,ux,uy,k]=e;let bt=max,free=-1;for(let j=0;j<W.length;j++){if(j===k)continue;const s=W[j];const ex=s.c-s.a,ey=s.d-s.b,L=H(ex,ey),den=ux*ey-uy*ex;if(Math.abs(den)<.05*L){for(const[px,py]of[[s.a,s.b],[s.c,s.d]]){const t=(px-x)*ux+(py-y)*uy,o=Math.abs(-(px-x)*uy+(py-y)*ux);if(o<.03&&t>.25&&t<bt){bt=t;free=1}}continue}const t=((s.a-x)*ey-(s.b-y)*ex)/den,u=((s.a-x)*uy-(s.b-y)*ux)/den*L;if(t>.02&&t<bt&&u>-T&&u<L+T){bt=t;free=0}}
  if(bt>=max||bt<.25)return;const hasF=fill.some(q=>{const mx=(q.a+q.c)/2-x,my=(q.b+q.d)/2-y,u=mx*ux+my*uy,v=Math.abs(-mx*uy+my*ux);return u>.05&&u<bt-.05&&v<.3});if(!rx&&!hasF&&!(free===1&&bt<2.2))return;cand.push({x,y,ux,uy,w:bt,used:0,hf:hasF?1:0})});
 cand.forEach((c,i)=>{if(c.used)return;c.used=1;const L=[[c.x,c.y,c.x+c.ux*c.w,c.y+c.uy*c.w]];let t=.2,ox=0,oy=0;for(const d of cand){if(d===c)continue;const p=Math.abs(c.ux*d.ux+c.uy*d.uy)>.98;if(!p)continue;const mx=d.x+d.ux*d.w/2-c.x-c.ux*c.w/2,my=d.y+d.uy*d.w/2-c.y-c.uy*c.w/2;const u=Math.abs(mx*c.ux+my*c.uy),v=-mx*c.uy+my*c.ux;if(u>.35||Math.abs(v)>.42)continue;if(Math.abs(v)<.03){d.used=1;continue}if(d.used)continue;d.used=1;t=Math.abs(v);ox=-c.uy*v/2;oy=c.ux*v/2;L.push([d.x,d.y,d.x+d.ux*d.w,d.y+d.uy*d.w])}
  if(L.length<2){/* الوش التاني موجود كحيطة أو وصلة قريبة: نحدد السمك منه */}
  const X0=c.x+c.ux*c.w/2+ox,Y0=c.y+c.uy*c.w/2+oy;if(X.some(q=>H(q.x-X0,q.y-Y0)<.25))  {out.push({add:1,lines:L});return}out.push({w:c.w,t,x:X0,y:Y0,ux:c.ux,uy:c.uy,lines:L,hf:c.hf})});return out}
function faces(L){ // خطوط -> وجوه مغلقة
 const n=L.length,cut=L.map(()=>[0,1]);
 for(let i=0;i<n;i++){const s=L[i],sx=s.c-s.a,sy=s.d-s.b,Ls=H(sx,sy);for(let j=i+1;j<n;j++){const t=L[j];
  if(Math.max(s.a,s.c)<Math.min(t.a,t.c)-T||Math.max(t.a,t.c)<Math.min(s.a,s.c)-T||Math.max(s.b,s.d)<Math.min(t.b,t.d)-T||Math.max(t.b,t.d)<Math.min(s.b,s.d)-T)continue;
  const tx=t.c-t.a,ty=t.d-t.b,Lt=H(tx,ty),den=sx*ty-sy*tx;
  if(Math.abs(den)>1e-7*Ls*Lt){const u=((t.a-s.a)*ty-(t.b-s.b)*tx)/den,v=((t.a-s.a)*sy-(t.b-s.b)*sx)/den;if(u*Ls>-T&&u*Ls<Ls+T&&v*Lt>-T&&v*Lt<Lt+T){cut[i].push(Math.min(1,Math.max(0,u)));cut[j].push(Math.min(1,Math.max(0,v)))}}
  else{for(const[x,y]of[[t.a,t.b],[t.c,t.d]]){const u=((x-s.a)*sx+(y-s.b)*sy)/Ls/Ls,o=Math.abs((x-s.a)*sy-(y-s.b)*sx)/Ls;if(o<T&&u>0&&u<1)cut[i].push(u)}for(const[x,y]of[[s.a,s.b],[s.c,s.d]]){const u=((x-t.a)*tx+(y-t.b)*ty)/Lt/Lt,o=Math.abs((x-t.a)*ty-(y-t.b)*tx)/Lt;if(o<T&&u>0&&u<1)cut[j].push(u)}}
 }}
 const N=[],grid={};const node=(x,y)=>{const cx=Math.floor(x/T),cy=Math.floor(y/T);let bi=-1,bd=T;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const k of grid[(cx+i)+'_'+(cy+j)]||[]){const d=H(N[k][0]-x,N[k][1]-y);if(d<bd){bd=d;bi=k}}if(bi>=0)return bi;N.push([x,y]);const k=cx+'_'+cy;(grid[k]=grid[k]||[]).push(N.length-1);return N.length-1};
 const E=new Map(),adj=[];for(let i=0;i<n;i++){const s=L[i],c=[...new Set(cut[i])].sort((a,b)=>a-b);let p=null;for(const u of c){const q=node(s.a+(s.c-s.a)*u,s.b+(s.d-s.b)*u);if(p!=null&&p!==q)E.set(p<q?p+'_'+q:q+'_'+p,[p,q]);p=q}}
 for(let i=0;i<N.length;i++)adj.push(new Set());for(const[p,q]of E.values()){adj[p].add(q);adj[q].add(p)}
 const st=[];adj.forEach((a,i)=>{if(a.size===1)st.push(i)});while(st.length){const i=st.pop();if(adj[i].size!==1)continue;const j=[...adj[i]][0];adj[i].clear();adj[j].delete(i);if(adj[j].size===1)st.push(j)}
 const ord=adj.map((a,i)=>[...a].sort((p,q)=>Math.atan2(N[p][1]-N[i][1],N[p][0]-N[i][0])-Math.atan2(N[q][1]-N[i][1],N[q][0]-N[i][0])));
 const vis=new Set(),F=[];for(let i=0;i<N.length;i++)for(const j of ord[i]){if(vis.has(i+'_'+j))continue;const P=[];let a=i,b=j,g=0;while(!vis.has(a+'_'+b)&&g++<20000){vis.add(a+'_'+b);P.push(N[a]);const o=ord[b],k=o.indexOf(a);const c=o[(k-1+o.length)%o.length];a=b;b=c}F.push(P)}
 return F}
const area=P=>{let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++)s+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return s/2};
const perim=P=>{let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++)s+=H(P[i][0]-P[j][0],P[i][1]-P[j][1]);return s};
const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
function simp(P){let Q=P.slice(),ch=true;while(ch){ch=false;for(let i=0;i<Q.length&&Q.length>3;i++){const a=Q[(i-1+Q.length)%Q.length],b=Q[i],c=Q[(i+1)%Q.length];const L=H(c[0]-a[0],c[1]-a[1]);const d1=H(b[0]-a[0],b[1]-a[1]),d2=H(b[0]-c[0],b[1]-c[1]);if(d1<.002||d2<.002||(L>1e-6&&Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/L<.002)){Q.splice(i,1);ch=true;i--}}}return Q}
const box=P=>{const x=P.map(p=>p[0]),y=P.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
const center=P=>{const b=box(P);const a=area(P);let cx=0,cy=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const f=P[j][0]*P[i][1]-P[i][0]*P[j][1];cx+=(P[j][0]+P[i][0])*f;cy+=(P[j][1]+P[i][1])*f}cx/=6*a;cy/=6*a;if(inside(P,cx,cy))return[cx,cy];
 let best=[cx,cy],bd=-1;for(let i=1;i<24;i++)for(let j=1;j<24;j++){const x=b[0]+(b[2]-b[0])*i/24,y=b[1]+(b[3]-b[1])*j/24;if(!inside(P,x,y))continue;let d=1e9;for(let k=0,m=P.length-1;k<P.length;m=k++)d=Math.min(d,sd(x,y,P[m],P[k]));if(d>bd){bd=d;best=[x,y]}}return best};
function sd(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;const t=L?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L)):0;return H(x-a[0]-t*dx,y-a[1]-t*dy)}
const sdP=(P,x,y)=>{let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++)d=Math.min(d,sd(x,y,P[j],P[i]));return d};
const DIM=/^(\d+(?:\.\d+)?)\s*[xX×*]\s*(\d+(?:\.\d+)?)$/;
const BAD=/^TOPR?\b|^T\.?O\.?[PWSC]\b|THRESHOLD|SKIRTING TILES|LANDING TILES|^(SLOPE|UP|DN|DOWN|FFL|FGL|ACCESS|EDGE|LIMIT|PLOT|SET|EXPANSION|DETAIL|FLOWER|WPC|REFER|TYPE|SECTION|PLAN|ELEVATION|EXHAUST|HVAC|SCALE|W|D|S)\b/i;
/* طرقة صغيرة قدام أبواب مفتوحة بعرضها الكامل على الغرفة: جزء من الغرفة مش غرفة لوحدها */
function run(flat,o){let R=run0(flat,o);const g=[];for(let k=0;k<3;k++){const N=R.open.filter(q=>{if(q.tag||q.fr||q.k==='w'||!q.r[0]||!q.r[1])return false;const a=q.r.map(i=>R.rooms.find(r=>r.id===i)).sort((x,y)=>x.A-y.A)[0];if(a.A>1.7||a.n)return false;let lo=1e9,hi=-1e9;for(const p of a.P){const v=p[0]*q.ux+p[1]*q.uy;lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo<q.w+.03});if(!N.length)break;N.forEach(q=>g.push([q.x,q.y]));R=run0(flat,{...o,gone:(o.gone||[]).concat(g)})}return R}
/* الأسماء بتكشف الغلط: اسم مش جوه غرفة مقفولة، أو اسمين في غرفة واحدة. نقفل أقصر فتحات تفصلهم */
const SEED=/ROOM|HALL|BATH|TOILET|\bW\.? ?C\b|KITCHEN|MAJLIS|LOBBY|CORRIDOR|PASSAGE|LAUNDRY|LIVING|DINN?ING|ENTR|OFFICE|STORE|BED|DRESS|CLOSET|PANTRY|STUDY|UTILIT|FOYER|RECEPTION|CLASS|LIBRARY|PRAY|CLINIC|SHOP|SALON|LOUNGE|KIT\b|غرف|حمام|مطبخ|صال|مجلس|مدخل|ممر|مكتب|مصلى|مخزن|فصل|معمل|دورة|نوم|معيش|استقبال|محل/i,NOSEED=/PLAN|ELEVATION|SECTION|SCHEDULE|DOOR|WINDOW|LEVEL|DETAIL|SLAB|BLOCK|DRAIN|NOTE|TILE|FLOOR|DUCT|AREA|LINE|TANK|BASIN|RISER|WALL|SUPPLY|PARKING|BEDDING|SHELF|TABLE|BATH ?TUB/i;
function repair(flat,o,R,Z){const{W,X,br,u}=Z;if(W.length>2600)return null;const S=[];for(const t of flat.texts){const n=String(t.t).trim();if(n.length>34||!SEED.test(n)||NOSEED.test(n)||!/[A-Za-z\u0600-\u06ff]{3}/.test(n))continue;const x=t.x*u+Math.min(.35,(t.h||0)*u),y=t.y*u;if(S.some(q=>H(q.x-x,q.y-y)<(q.n===n?1.6:.9)))continue;S.push({n,x,y,ld:(flat.leads||[]).some(v=>v.some(p=>H(p[0]*u-x,p[1]*u-y)<1.1))})}
 const inr=q=>R.rooms.filter(z=>inside(z.P,q.x,q.y)).sort((a,b)=>a.A-b.A)[0];/* اسم مكتوب بره بسهم على غرفة موجودة: مش غرفة ضايعة */{const own=new Set();for(const q of S){const z=inr(q);if(z)own.add(z.id)}const S1=S.filter(q=>inr(q)||!R.rooms.some(z=>!own.has(z.id)&&(z.n&&z.n.toUpperCase().includes(q.n.toUpperCase())&&H(z.c[0]-q.x,z.c[1]-q.y)<9||q.ld&&z.A<40&&H(z.c[0]-q.x,z.c[1]-q.y)<4.5)));S.length=0;S.push(...S1)}if(S.length<2)return null;const cnt={};let lost=0;for(const q of S){const z=inr(q);if(z)cnt[z.id]=(cnt[z.id]||0)+1;else lost++}const mg=Object.values(cnt).reduce((a,n)=>a+n-1,0);if(!lost&&!mg)return null;
 const wb=box(W.flatMap(q=>[[q.a,q.b],[q.c,q.d]]));const near=q=>X.some(z=>H(z.x-q.x,z.y-q.y)<.3&&Math.abs(z.ux*q.ux+z.uy*q.uy)>.9);const C=[];for(const q of openings(W,{max:5,maxWall:3.2,jam:1.1}).concat(loose(W,X,Z.fill,5,1).filter(q=>!q.add))){if(q.w<.45||near(q)||C.some(z=>H(z.x-q.x,z.y-q.y)<.25&&Math.abs(z.ux*q.ux+z.uy*q.uy)>.9))continue;C.push(q)}if(!C.length||C.length>900)return null;
 const L=W.concat(br);for(const q of C)for(const l of q.lines)L.push({a:l[0],b:l[1],c:l[2],d:l[3]});const F=faces(L).filter(P=>area(P)>.02).map(P=>({P,b:box(P),A:area(P)})).sort((a,b)=>a.A-b.A);const at=(x,y)=>{for(let i=0;i<F.length;i++){const f=F[i];if(x>f.b[0]&&x<f.b[2]&&y>f.b[1]&&y<f.b[3]&&inside(f.P,x,y))return i}return-1};
 const N=F.length,p=[...Array(N+1).keys()],find=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};const seed=new Map(),out=new Uint8Array(N+1);out[N]=1;const sd0=new Array(N+1).fill(null);for(const q of S){const i=at(q.x,q.y);if(i>=0)(sd0[i]=sd0[i]||[]).push(q)}
 const E=[];C.forEach((q,k)=>{const nx=-q.uy,ny=q.ux,o1=[];for(const l of q.lines)o1.push((l[0]-q.x)*nx+(l[1]-q.y)*ny);const lo=Math.min(...o1),hi=Math.max(...o1);const n=Math.max(1,Math.round(q.w/.3));for(let i=0;i<n;i++){const t=(i+.5)/n*q.w-q.w/2;const P=[];for(const v of[...o1].sort((a,b)=>a-b)){for(const e of[-.03,.03]){const j=at(q.x+q.ux*t+nx*(v+e),q.y+q.uy*t+ny*(v+e));P.push(j<0?N:j)}}for(let z=1;z<P.length;z++)if(P[z]!==P[z-1])E.push([P[z-1],P[z],k])}});
 const cost=q=>q.w-(q.hf?1.2:0);const O=C.map((q,k)=>k).sort((a,b)=>cost(C[b])-cost(C[a])),by=C.map(()=>[]);for(const e of E)by[e[2]].push(e);const lim=C.map(q=>q.w>(q.hf?5:3.4));
 for(const k of O)for(const[a,b]of by[k]){const x=find(a),y=find(b);if(x===y)continue;const sa=sd0[x],sb=sd0[y];if(!lim[k]&&(sa&&sb||sa&&out[y]||sb&&out[x]))continue;p[x]=y;if(sa)sd0[y]=(sb||[]).concat(sa);if(out[x])out[y]=1}
 /* غرفة جديدة مقفولة أغلبها بخطوط وهمية أو كبيرة أوي: ده حوش مش غرفة */const ar=new Float64Array(N+1),gp=new Float64Array(N+1);for(let i=0;i<N;i++)ar[find(i)]+=F[i].A;C.forEach((q,k)=>{const Q=new Set();for(const[a,b]of by[k]){const x=find(a),y=find(b);if(x!==y){Q.add(x);Q.add(y)}}for(const x of Q)gp[x]+=q.w});const lostC=new Set();for(const q of S)if(!inr(q)){const i=at(q.x,q.y);if(i>=0)lostC.add(find(i))}const nope=new Set([...lostC].filter(x=>ar[x]>(130)||ar[x]<1||gp[x]>4*Math.sqrt(ar[x])*.5));
 const okc=x=>sd0[x]&&!nope.has(x);const K=C.filter((q,k)=>by[k].some(([a,b])=>{const x=find(a),y=find(b);return x!==y&&(okc(x)||okc(y))}));if(!K.length)return null;return{K,lost,mg,S}}
const bad=(R,S)=>{const c={};let l=0;for(const q of S){const z=R.rooms.filter(z=>inside(z.P,q.x,q.y)).sort((a,b)=>a.A-b.A)[0];if(z)c[z.id]=(c[z.id]||0)+1;else l++}return l*1.2+Object.values(c).reduce((a,n)=>a+n-1,0)};
function run0(flat,o){let R=run00(flat,o);if(o.fix)return R;const FX=[];try{for(let k=0;k<3;k++){const q=repair(flat,o,R,R.Z);if(!q)break;const A=run00(flat,{...o,fix:FX.concat(q.K)}),b0=bad(R,q.S),b1=bad(A,q.S);if(!(b1<b0-.5&&A.rooms.length>=R.rooms.length))break;FX.push(...q.K);A.fixed=FX.length;R=A}}catch(e){console.warn('repair',e);R.err=String(e&&e.stack)}delete R.Z;return R}
function run00(flat,o){const has=flat.segs.some(s=>o.roles[s.l]==='col');const a=run1(flat,o,0);if(!has)return a;const b=run1(flat,o,1);return b.rooms.length>a.rooms.length?b:a}
function run1(flat,o,cw){
 o=Object.assign({max:4,maxWall:1.6,minA:.7},o);const u=o.unit||guessUnit(flat.segs.filter(s=>(o.roles[s.l]||'')==='wall'));
 const sc=s=>({a:s.a*u,b:s.b*u,c:s.c*u,d:s.d*u,l:s.l});
 const by={wall:[],win:[],door:[],col:[],shut:[]};for(const s of flat.segs){const r=o.roles[s.l];if(r==='shut'||by[r])by[r].push(sc(s))}
 const W=merge(dedupe(cw?by.wall.concat(by.col):by.wall));const CO=by.col.length?faces(merge(dedupe(by.col))).filter(P=>{const a=area(P);return a>.02&&a<3}).map(P=>[P,box(P)]):[];const inCol=(x,y)=>CO.some(([P,b])=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&inside(P,x,y));const gone=o.gone||[];
 const has=(x,A)=>A.some(s=>{const mx=(s.a+s.c)/2-x.x,my=(s.b+s.d)/2-x.y,u=mx*x.ux+my*x.uy,v=-mx*x.uy+my*x.ux;return Math.abs(u)<x.w/2+.05&&Math.abs(v)<x.t/2+.12});
 /* حلق باب واضح على الناحيتين */
 const framed=x=>{let l=0,r=0;for(const s of by.door){const mx=(s.a+s.c)/2-x.x,my=(s.b+s.d)/2-x.y,p=mx*x.ux+my*x.uy,v=-mx*x.uy+my*x.ux;if(Math.abs(v)>x.t/2+.05)continue;if(Math.abs(p+x.w/2)<.13)l++;if(Math.abs(p-x.w/2)<.13)r++}return x.w<2.8&&l>1&&r>1};
 const X=openings(W,o).filter(x=>!gone.some(q=>H(q[0]-x.x,q[1]-x.y)<.25)&&!(x.pier&&!has(x,by.win)&&(x.w>1.2&&!framed(x)||!has(x,by.door))));const fill=by.win.concat(by.door).filter(q=>H(q.a-q.c,q.b-q.d)>.03);const LO=loose(W,X,fill,o.max+.5);const extra=[];for(const q of LO){if(q.add)extra.push(...q.lines);else if(!gone.some(z=>H(z[0]-q.x,z[1]-q.y)<.25))X.push(q)}/* شباك حوافه ناقصة خالص: نقفل على خط الشباك نفسه */
 const WL=merge(dedupe(by.win)).map(q=>({...q,L:H(q.a-q.c,q.b-q.d),x:(q.a+q.c)/2,y:(q.b+q.d)/2})).filter(q=>q.L>.45&&q.L<o.max+.5).sort((p,q)=>q.L-p.L);const wd=[];
 for(const q of WL){const ux=(q.c-q.a)/q.L,uy=(q.d-q.b)/q.L;if(X.some(x=>Math.abs(x.ux*ux+x.uy*uy)>.98&&Math.abs((q.x-x.x)*ux+(q.y-x.y)*uy)<(x.w+q.L)/2-.1&&Math.abs(-(q.x-x.x)*uy+(q.y-x.y)*ux)<.35))continue;
  const z=wd.find(p=>Math.abs(p.ux*ux+p.uy*uy)>.98&&Math.abs((q.x-p.x)*ux+(q.y-p.y)*uy)<(p.w+q.L)/2-.05&&Math.abs(-(q.x-p.x)*uy+(q.y-p.y)*ux)<.35);if(z)continue;
  const nw=W.filter(s=>{const l=H(s.a-s.c,s.b-s.d);return Math.min(H(s.a-q.a,s.b-q.b),H(s.c-q.a,s.d-q.b),H(s.a-q.c,s.b-q.d),H(s.c-q.c,s.d-q.d))<.3&&l>.03}).length;if(nw<2)continue;
  const e=.16;wd.push({w:q.L,t:.2,x:q.x,y:q.y,ux,uy,lines:[[q.a-ux*e,q.b-uy*e,q.c+ux*e,q.d+uy*e]]})}
 /* خطوط قفل أبواب جاهزة من الرسم */
 for(const q of by.shut){const L=H(q.c-q.a,q.d-q.b),ux=(q.c-q.a)/L,uy=(q.d-q.b)/L,x=(q.a+q.c)/2,y=(q.b+q.d)/2;if(X.concat(wd).some(z=>Math.abs(z.ux*ux+z.uy*uy)>.9&&Math.abs((x-z.x)*ux+(y-z.y)*uy)<z.w/2+.1&&Math.abs(-(x-z.x)*uy+(y-z.y)*ux)<.3))continue;wd.push({w:L-.24,t:.2,x,y,ux,uy,lines:[[q.a,q.b,q.c,q.d]],dr:L<1.6||by.door.some(z=>H((z.a+z.c)/2-x,(z.b+z.d)/2-y)<L/2)?1:0})}
 for(const q of wd)if(!gone.some(z=>H(z[0]-q.x,z[1]-q.y)<.25))X.push(q);for(const q of o.fix||[])if(!gone.some(z=>H(z[0]-q.x,z[1]-q.y)<.25))X.push({...q,lines:q.lines.map(l=>[...l])});
 /* باب جرار جوه حيطتين متجاورتين: فتحة واحدة بالسمك الكلي */
 for(let i=0;i<X.length;i++)for(let j=X.length-1;j>i;j--){const p=X[i],q=X[j];if(Math.abs(p.ux*q.ux+p.uy*q.uy)<.98||Math.abs(p.w-q.w)>.12)continue;const dx=q.x-p.x,dy=q.y-p.y,u=Math.abs(dx*p.ux+dy*p.uy),v=-dx*p.uy+dy*p.ux;if(u>.1||Math.abs(v)>.3)continue;const lo=Math.min(-p.t/2,v-q.t/2),hi=Math.max(p.t/2,v+q.t/2);if(hi-lo>.42)continue;const m=(lo+hi)/2;p.lines=p.lines.concat(q.lines);p.x+=-p.uy*m;p.y+=p.ux*m;p.t=hi-lo;X.splice(j,1)}
 const br=extra.map(l=>({a:l[0],b:l[1],c:l[2],d:l[3]}));for(const x of X)for(const l of x.lines)br.push({a:l[0],b:l[1],c:l[2],d:l[3]});for(const m of o.manual||[])br.push({a:m[0],b:m[1],c:m[2],d:m[3]});
 const F=faces(W.concat(br)).map(simp);const pos=[],holes=[];for(const P of F){const a=area(P);if(a>.0005)pos.push(P);else if(a<-.0005)holes.push(P)}
 const texts=flat.texts.map(t=>({...t,x:t.x*u,y:t.y*u}));
 const rooms=[];
 for(const P of pos){const A=area(P),p=perim(P);if(A<o.minA||2*A/p<.33)continue;
  if(X.some(x=>inside(P,x.x,x.y)&&A<x.w*(x.t+.35)))continue;
  rooms.push({P,H:[]})}
 // كل جزيرة (عمود/كتلة) تتبع أصغر غرفة شايلاها
 for(const h of holes){const p=h[0];let b=null,ba=1e9;for(const r of rooms){if(r.P.some(q=>H(q[0]-p[0],q[1]-p[1])<T))continue;const ra=area(r.P);if(ra<ba&&ra>-area(h)&&inside(r.P,p[0],p[1])){b=r;ba=ra}}if(b)b.H.push(h)}
 for(let i=rooms.length-1;i>=0;i--){const r=rooms[i];if(!r.H.length)continue;const A=area(r.P)+r.H.reduce((s,h)=>s+area(h),0),p=perim(r.P)+r.H.reduce((s,h)=>s+perim(h),0);if(A<o.minA||2*A/p<.33)rooms.splice(i,1)}
 // تسمية الغرف
 const grp={};texts.forEach(t=>{if(t.o)(grp[t.o]=grp[t.o]||[]).push(t)});const labs=[];
 for(const k in grp){const G=grp[k],d=G.find(t=>DIM.test(t.t)),nm=G.filter(t=>t!==d&&/[A-Za-z\u0600-\u06ff]{3,}/.test(t.t)&&!BAD.test(t.t));if(nm.length&&(d||nm.length))labs.push({n:nm.map(t=>t.t).join(' '),d:d?d.t.match(DIM).slice(1).map(Number):null,x:nm[0].x,y:nm[0].y,s:d?3:1})}
 for(const t of texts)if(!t.o&&t.t.length<28&&/[A-Za-z\u0600-\u06ff]{3,}/.test(t.t)&&!BAD.test(t.t)&&!DIM.test(t.t))labs.push({n:t.t,d:null,x:t.x,y:t.y,s:1});
 const nos=texts.filter(t=>/^[A-Z]{0,2}\d{2,4}[A-Z]?$/i.test(t.t)&&/ROOM/i.test(t.l));
 const ROOMW=/ROOM|HALL|BATH|TOILET|WC|KITCHEN|MAJLIS|LOBBY|CORRIDOR|STAIR|LAUNDRY|TERRACE|BALCONY|LIVING|DINING|ENTRANCE|PORCH|COURT|PARKING|WASH|OFFICE|STORE|BED|DRESS|غرف|حمام|مطبخ|صال|مجلس|مدخل|ممر|سلم|درج/i;
 rooms.forEach(r=>{const L=labs.filter(l=>inside(r.P,l.x,l.y)).map(l=>({...l,s:l.s+(ROOMW.test(l.n)?2:0)})).sort((a,b)=>b.s-a.s);/* مطبخ مفتوح على صالة كبيرة: الغرفة صالة */if(L.length>1&&area(r.P)>26&&/KITCHEN|PANTRY|WASH|DRESS|LOBBY|مطبخ|مغسل|لوبي/i.test(L[0].n)){const k=L.findIndex(l=>l.s===L[0].s&&/HALL|LIVING|MAJLIS|LOUNGE|DINING|BEDROOM|صال|معيش|مجلس|نوم/i.test(l.n));if(k>0)L.unshift(L.splice(k,1)[0])}if(L[0]&&L[0].s>=1){r.n=L[0].n;r.d=L[0].d;r.lab=L[0];if(r.d&&area(r.P)>Math.max(60,5*r.d[0]*r.d[1])){r.n='';r.d=null}}const q=nos.filter(t=>inside(r.P,t.x,t.y))[0];if(q){r.no=q.t;q.used=1}});
 const fit=(r,d)=>{const b=box(r.P),w=b[2]-b[0],h=b[3]-b[1];return Math.min(Math.abs(w-d[0])+Math.abs(h-d[1]),Math.abs(w-d[1])+Math.abs(h-d[0]))};
 const free=labs.filter(l=>l.d&&!rooms.some(r=>r.lab&&r.lab.x===l.x&&r.lab.y===l.y));
 const C=[];for(const l of free)for(const r of rooms)if(!r.n){const f=fit(r,l.d),c=center(r.P);const d=H(c[0]-l.x,c[1]-l.y);if(f<.6&&d<9)C.push([f*3+d*.25,l,r])}
 C.sort((a,b)=>a[0]-b[0]);const ul=new Set();for(const[,l,r]of C){if(r.n||ul.has(l))continue;ul.add(l);r.n=l.n;r.d=l.d;const q=nos.filter(t=>!t.used).map(t=>[H(t.x-l.x,t.y-l.y),t]).sort((a,b)=>a[0]-b[0])[0];if(q&&q[0]<1.2){r.no=q[1].t;q[1].used=1}}
 const out=rooms.map((r,i)=>{const hA=r.H.reduce((s,h)=>s-area(h),0),hP=r.H.reduce((s,h)=>s+perim(h),0);return{id:'r'+(i+1),P:r.P,H:r.H,A:area(r.P)-hA,p:perim(r.P)+hP,n:r.n||'',no:r.no||'',d:r.d||null,c:center(r.P)}});
 /* شبكة مربعات متساوية من غير أبواب ولا أسماء: برجولة أو شبكة، مش غرف */
 {const M={};for(const r of out){if(r.n||r.no||r.A>5)continue;const b=box(r.P),w=b[2]-b[0],h=b[3]-b[1];if(X.some(q=>q.x>b[0]-q.t-.1&&q.x<b[2]+q.t+.1&&q.y>b[1]-q.t-.1&&q.y<b[3]+q.t+.1&&sdP(r.P,q.x,q.y)<q.t/2+.12))continue;let k=Object.keys(M).find(k=>Math.abs(M[k].w-w)<.06&&Math.abs(M[k].h-h)<.06);if(!k){k=r.id;M[k]={w,h,L:[]}}M[k].L.push(r)}const K=Object.values(M).filter(m=>m.L.length>=6);for(const m of K){const z=box(m.L.flatMap(r=>r.P));for(let i=out.length-1;i>=0;i--){const r=out[i];if(m.L.includes(r)||!r.n&&!r.no&&r.A<m.w*m.h*1.1&&r.c[0]>z[0]-m.w&&r.c[0]<z[2]+m.w&&r.c[1]>z[1]-m.h&&r.c[1]<z[3]+m.h)out.splice(i,1)}}}
 /* مكان السلم جوه الغرفة */
 const SR=flat.segs.filter(q=>/STAIR/i.test(q.l)).map(sc);if(g.Stair)for(const r of out){const I=SR.filter(q=>inside(r.P,(q.a+q.c)/2,(q.b+q.d)/2));if(I.length<6)continue;const F=g.Stair.flights(I);if(F.reduce((s,f)=>s+f.n,0)<6)continue;const z=g.Stair.zone(r.P,F,{box,inside});if(z&&z.A>1.5&&z.A<r.A){r.sz=z;r.st=z.wall}}
 /* اسم غرفة مكتوب بس مش جوه أي غرفة مقفولة */
 const wb=box(W.flatMap(q=>[[q.a,q.b],[q.c,q.d]]));const lost=labs.filter(l=>l.n.length<30&&ROOMW.test(l.n)&&!/^STAIR( ?NO.*)?$|^CMU|DRAIN|DETAIL|DOOR|PORCH|COURT|PARKING|TERRACE|BALCON|LOGGIA|GARDEN|FLOOR PLAN|TILE|FENCE|حوش|موقف|تراس|بورش/i.test(l.n)&&l.x>wb[0]&&l.x<wb[2]&&l.y>wb[1]&&l.y<wb[3]&&!ul.has(l)&&!pos.some(P=>area(P)<400&&inside(P,l.x,l.y))&&!out.some(r=>r.n===l.n&&H(r.c[0]-l.x,r.c[1]-l.y)<5)).map(l=>({n:l.n,x:l.x,y:l.y}));
 /* بير المصعد: مكتوب جنبه ELEVATOR، والغرفة نفسها من غير اسم */
 for(const t of texts.filter(t=>/ELEVATOR|\bLIFT\b|مصعد/i.test(t.t))){const c=out.filter(r=>!r.n&&!r.no&&r.A>1.4&&r.A<6&&H(r.c[0]-t.x,r.c[1]-t.y)<2.4).sort((p,q)=>p.A-q.A)[0];if(c&&!out.some(r=>r.n==='ELEVATOR'&&H(r.c[0]-c.c[0],r.c[1]-c.c[1])<4))c.n='ELEVATOR'}
 // الفتحات: النوع والغرفتين
 const mid=s=>[(s.a+s.c)/2,(s.b+s.d)/2];const near=(o,s,pad)=>{const[x,y]=mid(s);const u=(x-o.x)*o.ux+(y-o.y)*o.uy,v=-(x-o.x)*o.uy+(y-o.y)*o.ux;return Math.abs(u)<o.w/2+.05&&Math.abs(v)<o.t/2+pad};
 const tags=[];for(const k in grp){const G=grp[k];const c=G.find(t=>/^[DW]$/i.test(t.t)),q=G.find(t=>/\d/.test(t.t));if(c&&q)tags.push({k:c.t.toUpperCase(),n:c.t.toUpperCase()+'-'+q.t,x:c.x,y:(c.y+q.y)/2})}
 for(const t of texts)if(!t.o){const m=t.t.match(/^([DW])[-. ]?(\d{1,4}[A-Z]?)$/i);if(m)tags.push({k:m[1].toUpperCase(),n:t.t,x:t.x,y:t.y})}
 const O=X.map((x,i)=>{const nx=-x.uy,ny=x.ux,r=[];for(const s of[1,-1]){let f=null;for(const e of[.12,.3,.5]){f=out.find(q=>inside(q.P,x.x+nx*s*(x.t/2+e),x.y+ny*s*(x.t/2+e))&&!q.H.some(h=>inside(h,x.x+nx*s*(x.t/2+e),x.y+ny*s*(x.t/2+e))));if(f)break}r.push(f?f.id:null)}
  const win=by.win.filter(s=>near(x,s,.12)).length,dr=by.door.filter(s=>near(x,s,.12)).length;let k=win>dr?'w':dr||x.dr?'d':'o',leaf=null;
  if(k==='d'){const L=by.door.filter(s=>{const[a,b]=mid(s);return H(a-x.x,b-x.y)<x.w+.2});const c=[0,0];for(const s of L){const[a,b]=mid(s);for(let q=0;q<2;q++)if(r[q]){const f=out.find(z=>z.id===r[q]);if(inside(f.P,a,b))c[q]+=H(s.a-s.c,s.b-s.d)}}leaf=c[0]>=c[1]?r[0]||r[1]:r[1]||r[0]}
  return{fr:framed(x),id:'o'+(i+1),w:x.w,t:x.t,x:x.x,y:x.y,ux:x.ux,uy:x.uy,k,r,own:leaf||r[0]||r[1],tag:''}});
 const Q=[];for(const t of tags)for(const x of O){const lim=x.w/2+1.3,d=H(t.x-x.x,t.y-x.y);if(d<lim)Q.push([d+((x.k==='w')===(t.k==='W')?0:.8)+(x.k==='o'?.6:0),t,x])}
 Q.sort((a,b)=>a[0]-b[0]);const ut=new Set();for(const[,t,x]of Q){if(x.tag||ut.has(t))continue;ut.add(t);x.tag=t.n;if(x.k!=='o')x.k=t.k==='W'?'w':'d';else if(t.k==='D')x.k='d'}
 for(const r of out){const q=O.filter(o=>o.r.includes(r.id));if(!r.n&&r.A<12&&q.length&&q.every(o=>o.k==='w'))r.well=1}
 // الأدوار: تجميع المساقط المنفصلة
 const B=W.map(s=>[Math.min(s.a,s.c),Math.min(s.b,s.d),Math.max(s.a,s.c),Math.max(s.b,s.d)]);const f=B.map((_,i)=>i),find=i=>f[i]===i?i:(f[i]=find(f[i]));for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a[0]-1.7<b[2]&&b[0]-1.7<a[2]&&a[1]-1.7<b[3]&&b[1]-1.7<a[3])f[find(i)]=find(j)}
 for(const J of o.join||[]){let k=-1;B.forEach((b,i)=>{const x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;if(x<J[0]||x>J[2]||y<J[1]||y>J[3])return;if(k<0)k=i;else f[find(i)]=find(k)})}
 const fl={};B.forEach((b,i)=>{const k=find(i),z=fl[k]||(fl[k]=b.slice());z[0]=Math.min(z[0],b[0]);z[1]=Math.min(z[1],b[1]);z[2]=Math.max(z[2],b[2]);z[3]=Math.max(z[3],b[3])});
 const FL=Object.values(fl).sort((a,b)=>b[3]-a[3]||a[0]-b[0]);out.forEach(r=>{r.f=FL.findIndex(z=>r.c[0]>=z[0]&&r.c[0]<=z[2]&&r.c[1]>=z[1]&&r.c[1]<=z[3])});
 // مباني: أطوال الحوائط حسب السماكة
 const FB=pos.map(P=>({P,A:area(P),p:perim(P),net:area(P),pt:perim(P),b:box(P),hs:[]}));
 for(const h of holes){const q=h[0],ha=-area(h);let b=null;for(const f of FB)if(f.A>ha+.0005&&(!b||f.A<b.A)&&inside(f.P,q[0],q[1])&&!f.P.some(z=>H(z[0]-q[0],z[1]-q[1])<T))b=f;if(b){b.net-=ha;b.pt+=perim(h);b.hs.push(h);(b.ha=b.ha||[]).push(ha)}}
 FB.forEach(f=>f.thin=f.A>.004&&2*f.net/f.pt<.42&&!X.some(x=>Math.abs(f.A-x.w*x.t)<.04&&inside(f.P,x.x,x.y)));
 const HB=FB.filter(g=>g.thin&&g.hs.length);for(const f of FB)if(f.thin&&HB.some(g=>g!==f&&g.hs.some((h,q)=>Math.abs(g.ha[q]-f.A)<.003&&(h.ct=h.ct||center(h.slice().reverse()))&&inside(f.P,...h.ct))))f.cav=1;
 const SO=FB.filter(f=>f.thin&&!f.cav);const FA=FB.slice().sort((a,b)=>a.A-b.A),FG=new Map(),big=[];FA.forEach((f,i)=>{f.ix=i;const x0=Math.floor(f.b[0]),x1=Math.floor(f.b[2]),y0=Math.floor(f.b[1]),y1=Math.floor(f.b[3]);if((x1-x0+1)*(y1-y0+1)>400){big.push(f);return}for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+'_'+y;(FG.get(k)||FG.set(k,[]).get(k)).push(f)}});const none=[];const solid=(x,y)=>{const L1=FG.get(Math.floor(x)+'_'+Math.floor(y))||none;let b=null;for(const f of L1)if(x>f.b[0]&&x<f.b[2]&&y>f.b[1]&&y<f.b[3]&&inside(f.P,x,y)){b=f;break}for(const f of big){if(b&&f.ix>b.ix)break;if(x>f.b[0]&&x<f.b[2]&&y>f.b[1]&&y<f.b[3]&&inside(f.P,x,y)){b=f;break}}return b&&b.thin&&!b.cav};
 const RB=out.map(r=>[box(r.P),r.P,/PORCH|COURT|TERRACE|PARKING|GARAGE|BALCON|LOGGIA|GARDEN|حوش|موقف|تراس|بلكون|بورش/i.test(r.n)||(!r.n&&r.A>60)?1:2]);const rin=(x,y)=>{for(const[b,P,v]of RB)if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&inside(P,x,y))return v;return 0};
 const spn={};const mas=FL.map(()=>({}));const di=W.map(s=>{const L=H(s.c-s.a,s.d-s.b);return[(s.c-s.a)/L,(s.d-s.b)/L,L]});
 /* الموازي والقريب بس */const PR=W.map((s,i)=>{const[ux,uy]=di[i],r=[];for(let j=0;j<W.length;j++){if(j===i||Math.abs(ux*di[j][1]-uy*di[j][0])>.02)continue;const t=W[j],v1=(t.a-s.a)*-uy+(t.b-s.b)*ux,v2=(t.c-s.a)*-uy+(t.d-s.b)*ux;if(Math.min(v1,v2)>.6+di[i][2]*.021||Math.max(v1,v2)<-.6-di[i][2]*.021)continue;const u1=(t.a-s.a)*ux+(t.b-s.b)*uy,u2=(t.c-s.a)*ux+(t.d-s.b)*uy;if(Math.max(u1,u2)<-.1||Math.min(u1,u2)>di[i][2]+.1)continue;r.push(j)}return r});
 for(let i=0;i<W.length;i++)for(let q=.025;q<di[i][2];q+=.05){const s=W[i],[ux,uy]=di[i],x=s.a+ux*q,y=s.b+uy*q;for(const sg of[1,-1]){let bd=.45,bj=-1;for(const j of PR[i]){const t=W[j],v=((t.a-x)*-uy+(t.b-y)*ux)*sg;if(v<.05||v>=bd)continue;const w=(x-t.a)*di[j][0]+(y-t.b)*di[j][1];if(w<-.001||w>di[j][2]+.001)continue;bd=v;bj=j}
   if(bj<0||bj<i)continue;const mx=x-uy*sg*bd/2,my=y+ux*sg*bd/2;if(!solid(mx,my)||inCol(mx,my))continue;const f=FL.findIndex(z=>mx>=z[0]-.01&&mx<=z[2]+.01&&my>=z[1]-.01&&my<=z[3]+.01);if(f<0)continue;const e=bd/2+.12,r1=rin(mx-uy*e,my+ux*e),r2=rin(mx+uy*e,my-ux*e);const k=(Math.round(bd*20)/20).toFixed(2)+(r1===2&&r2===2?'i':r1===2||r2===2?'e':'o');const dl=Math.min(.05,di[i][2]-q+.025);mas[f][k]=(mas[f][k]||0)+dl;const an=Math.abs(ux)>Math.abs(uy)?(ux<0?-1:1):(uy<0?-1:1),vx=ux*an,vy=uy*an,kk=[f,k.slice(0,4),Math.round(vx*50),Math.round((-mx*vy+my*vx)*20)].join('|');(spn[kk]=spn[kk]||[]).push([mx*vx+my*vy,mx,my,k,vx,vy])}}
 // تقاطعات الحوائط: وش الحيطة بيتقطع عند الحيطة العمودية، والبلوك مكمل
 for(const kk in spn){const A=spn[kk].sort((a,b)=>a[0]-b[0]),f=+kk.split('|')[0];for(let i=1;i<A.length;i++){const g=A[i][0]-A[i-1][0]-.05;if(g<.06||g>.36)continue;const x=(A[i][1]+A[i-1][1])/2,y=(A[i][2]+A[i-1][2])/2;if(solid(x,y)&&!inCol(x,y))mas[f][A[i][3]]=(mas[f][A[i][3]]||0)+g}}
 // مناسيب الأسقف المستعارة: +2.80 F.C.L
 const LP=[];const LV=texts.map(t=>{const m=t.t.match(/^\+?\s*(\d(?:\.\d+)?)\s*(?:m\s*)?(F\.?\s?C\.?\s?L|C\.?\s?L|CEILING)/i);return m&&{v:+m[1],x:t.x,y:t.y,h:t.h*u}}).filter(Boolean);
 if(LV.length){const put=(x,y,v)=>{LP.push([x,y,v]);const r=out.find(r=>inside(r.P,x,y));if(r)(r.lv=r.lv||[]).push(v)};const used=new Set();
  for(const[a,b]of flat.leads||[]){const A=[a[0]*u,a[1]*u],B=[b[0]*u,b[1]*u];let bs=null,bd=.75;for(const l of LV){const dx=Math.max(l.x-B[0],0,B[0]-l.x-.95),dy=Math.abs(l.y-B[1]+.02);const d=H(dx,dy*1.6);if(d<bd){bd=d;bs=l}}if(bs){used.add(bs);put(A[0],A[1],bs.v)}}
  for(const l of LV)if(!used.has(l))put(l.x,l.y,l.v)}
 O.forEach(o=>o.f=FL.findIndex(z=>o.x>=z[0]-.3&&o.x<=z[2]+.3&&o.y>=z[1]-.3&&o.y<=z[3]+.3));
 if(g.Stair)g.Stair.complete(out,{inside});
 const solids=SO.map(f=>({P:f.P,H:f.hs,f:FL.findIndex(z=>f.b[0]>=z[0]-.3&&f.b[2]<=z[2]+.3&&f.b[1]>=z[1]-.3&&f.b[3]<=z[3]+.3)})).filter(s=>s.f>=0);const outs=holes.filter(h=>-area(h)>4&&!FB.some(f=>f.A>-area(h)+.01&&inside(f.P,h[0][0],h[0][1])&&!f.P.some(z=>H(z[0]-h[0][0],z[1]-h[0][1])<T))).map(h=>({P:h.slice().reverse(),f:FL.findIndex(z=>{const b=box(h);return b[0]>=z[0]-.3&&b[2]<=z[2]+.3&&b[1]>=z[1]-.3&&b[3]<=z[3]+.3})})).filter(s=>s.f>=0);
 const cs=CO.map(([P,b])=>[Math.max(b[2]-b[0],b[3]-b[1]),Math.min(b[2]-b[0],b[3]-b[1]),(b[0]+b[2])/2,(b[1]+b[3])/2]).filter(c=>c[1]>=.14&&c[0]<=1.6).map(c=>[Math.round(c[0]*20)/20,Math.round(c[1]*20)/20,FL.findIndex(z=>c[2]>=z[0]-.3&&c[2]<=z[2]+.3&&c[3]>=z[1]-.3&&c[3]<=z[3]+.3)]);
 return{wl:g.Walls?g.Walls.lines(spn,solid,inCol):[],cs,lost,lvp:LP,solids,outs,Z:{W,X,br,u,fill},cols:CO.length,u,W,by,X,rooms:out,open:O,floors:FL,mas}}
g.Det={merge,dedupe,openings,ROOMRE:null,run,role,guessUnit,area,perim,inside,center,box,sd};if(typeof module!=='undefined')module.exports=g.Det;
})(typeof window!=='undefined'?window:globalThis);
