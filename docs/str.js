/* الخرسانة من لوحات الإنشائي: قواعد وميدات وأعمدة وكمرات وبلاطات، بمقاساتها المكتوبة على الرسم */
(function(g){
const r2=v=>Math.round((v+1e-9)*100)/100,r3=v=>Math.round(v*1e3)/1e3;
const COL=/COL(UMN)?S?(-|_|\d|$)|أعمدة|اعمدة/i,BM=/BEAM|(^|[-_])BM|GIRDER|كمر|ميد/i,FT=/FOOT|FTG|FOUND|FDN|قواعد/i,BAD=/DIM|TEXT|TXT|TABLE|REINF|RFT|STIRR|TONE|HATCH|SYMB|SEC\b|ELEV|DETAIL|AXIS|-AX-|ATT/i;
const SZ=/([A-Z]{1,3}\d{0,3}[A-Z]?)?\s*\(\s*(\d{2,4})\s*[xX×*]\s*(\d{2,4})\s*\)/i;
/* المنسوب مكتوب 13 950 أو 13.950 */
const lev=t=>{const m=String(t).match(/^\s*(?:T\.?O\.?C\.?\s*)?\(?\s*([+-]?\d{1,3})[ .,](\d{3})\s*\)?\s*(?:TOC)?\s*$/i);return m?+(m[1]+'.'+m[2]):null};
const mode=A=>{const m={};let b=null;for(const a of A){m[a]=(m[a]||0)+1;if(b==null||m[a]>m[b])b=a}return b==null?null:+b};
function table(T){const o={};for(const t of T){const c=t.t.trim();if(!/^(F|FT|FF|T|TB|GB|C|B)\d{1,2}[A-Z]?$/i.test(c))continue;const R=T.filter(q=>q!==t&&Math.abs(q.y-t.y)<t.h*.9&&q.x>t.x&&q.x<t.x+45*t.h).sort((a,b)=>a.x-b.x);if(!R.length)continue;const k=c.toUpperCase();
 if(/^F/i.test(k)){const v=[];for(const q of R){if(/^\d+(\.\d+)?$/.test(q.t.trim()))v.push(+q.t);else break}if(v.length>=3){const s=v[0]>20?.001:1;o[k]=o[k]||{l:v[0]*s,w:v[1]*s,h:v[2]*s,z:lev((R.find(q=>lev(q.t)!=null)||{}).t)}}}
 else{const m=R[0].t.match(/^\s*(\d{2,4})\s*[xX×*]\s*(\d{2,4})\s*$/);if(m)o[k]=o[k]||{b:+m[1]/1000,h:+m[2]/1000}}}return o}
/* أشكال مقفولة من خطوط متقابلة */
function loops(S){const K={},key=(x,y)=>Math.round(x*200)+','+Math.round(y*200);const seen=new Set();S=S.filter(s=>{const a=key(s.a,s.b),b=key(s.c,s.d);if(a===b)return 0;const k=a<b?a+b:b+a;if(seen.has(k))return 0;seen.add(k);return 1});S.forEach((s,i)=>{for(const k of[key(s.a,s.b),key(s.c,s.d)])(K[k]=K[k]||[]).push(i)});const used=new Set(),out=[];
 S.forEach((s,i)=>{if(used.has(i))return;const P=[[s.a,s.b]];let c=[s.c,s.d],e=i;used.add(i);for(let n=0;n<40;n++){if(key(...c)===key(...P[0])){out.push(P);return}P.push(c);const nx=(K[key(...c)]||[]).find(j=>!used.has(j));if(nx==null)return;used.add(nx);const q=S[nx];c=key(q.a,q.b)===key(...c)?[q.c,q.d]:[q.a,q.b]}});
 return out.filter(P=>P.length>=3)}
const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const box=P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
/* الشبكة: كل خلية 2.5 سم، عشان التقاطعات ما تتحسبش مرتين */
function grid(B){const c=.025,w=Math.ceil((B[2]-B[0])/c)+4,h=Math.ceil((B[3]-B[1])/c)+4;if(w*h>3e7||w<8||h<8)return null;const G=new Int32Array(w*h);const ix=x=>Math.floor((x-B[0])/c)+2,iy=y=>Math.floor((y-B[1])/c)+2;
 return{c,w,h,G,ix,iy,at:(x,y)=>{const i=ix(x),j=iy(y);return i<0||j<0||i>=w||j>=h?-1:j*w+i},poly(P,v,only){const b=box(P);for(let j=Math.max(0,iy(b[1]));j<=Math.min(h-1,iy(b[3]));j++)for(let i=Math.max(0,ix(b[0]));i<=Math.min(w-1,ix(b[2]));i++){const k=j*w+i;if(only!=null&&G[k]!==only)continue;if(inside(P,B[0]+(i-1.5)*c,B[1]+(j-1.5)*c))G[k]=v}},line(s,v){const n=Math.ceil(Math.hypot(s.c-s.a,s.d-s.b)/(c*.45))||1;for(let t=0;t<=n;t++){const k=this.at(s.a+(s.c-s.a)*t/n,s.b+(s.d-s.b)*t/n);if(k>=0&&!G[k])G[k]=v}}}}
function scan(fl,name,guess){const S0=fl.segs.filter(s=>!BAD.test(s.l));const isC=l=>COL.test(l)&&!BAD.test(l),isB=l=>BM.test(l)&&!BAD.test(l),isF=l=>FT.test(l)&&!BAD.test(l);
 const cs=S0.filter(s=>isC(s.l)),bs=S0.filter(s=>isB(s.l)),fs=S0.filter(s=>isF(s.l));const tab0=table(fl.texts);const nT=Object.keys(tab0).length;const strl=/(^|[-_ ])S-|STR|S-T|RC/i.test(Object.keys(fl.layers||{}).join(' '));
 const nil=nT>=2&&strl?{k:'tab',tab:tab0,n:name}:null;if(cs.length<8||!(bs.length+fs.length))return nil;
 /* وحدة الرسم من مقاس العمود */
 let u=1;{const L=loops(cs).map(P=>{const b=box(P);return Math.max(b[2]-b[0],b[3]-b[1])}).sort((a,b)=>a-b);const m=L[L.length>>1];if(!L.length)return nil;if(m>=2.5&&m<25)u=.1;else if(m>=25&&m<180)u=.01;else if(m>=180)u=.001}
 const sc=s=>({a:s.a*u,b:s.b*u,c:s.c*u,d:s.d*u,l:s.l}),T=fl.texts.map(t=>({t:t.t,x:t.x*u,y:t.y*u,h:t.h*u,l:t.l}));
 let cl=loops(cs.map(sc)).map(P=>({P,A:area(P),b:box(P)})).filter(c=>c.A>.02&&c.A<4&&Math.min(c.b[2]-c.b[0],c.b[3]-c.b[1])>=.14&&Math.max(c.b[2]-c.b[0],c.b[3]-c.b[1])<4);cl=cl.filter((c,i)=>!cl.some((q,j)=>(j<i||q.A>c.A+.001)&&j!==i&&inside(q.P,(c.b[0]+c.b[2])/2+1e-4,(c.b[1]+c.b[3])/2+1e-4)));if(cl.length<4)return nil;
 /* نطاق المسقط: حوالين الأعمدة، والتفاصيل برة */
 const mx=cl.map(c=>(c.b[0]+c.b[2])/2).sort((a,b)=>a-b),my=cl.map(c=>(c.b[1]+c.b[3])/2).sort((a,b)=>a-b);const B=[mx[0]-4,my[0]-4,mx[mx.length-1]+4,my[my.length-1]+4],inB=(x,y)=>x>B[0]&&x<B[2]&&y>B[1]&&y<B[3];
 const bl=bs.map(sc).filter(s=>inB(s.a,s.b)&&inB(s.c,s.d)),tx=T.filter(t=>inB(t.x,t.y));
 const Z=tx.map(t=>lev(t.t)).filter(v=>v!=null&&v>-20&&v<400);const kw=(cs[0].l+' '+[...new Set(cs.map(s=>s.l))].join(' ')).toUpperCase();
 const o={n:String(name).replace(/\.(dwg|dxf)$/i,''),tab:tab0,cols:cl.map(c=>({P:c.P.map(p=>[r3(p[0]),r3(p[1])]),A:c.A,l:r3(Math.max(c.b[2]-c.b[0],c.b[3]-c.b[1])),w:r3(Math.min(c.b[2]-c.b[0],c.b[3]-c.b[1]))})),z:mode(Z),lay:kw,B,ft:[],be:[],sl:[],sg:[]};
 const all=tx.map(t=>t.t).join(' | ');const fdn=fs.length>10||/\bF\d{1,2}\b/.test(all)&&/FOUND|TIE/i.test(all+kw+bs.map(s=>s.l)[0]);const sog=!fdn&&!tx.some(t=>SZ.test(t.t))&&/S\.?O\.?G|ON GRADE|TOP/i.test(fl.texts.map(t=>t.t).join(' '));o.k=fdn?'ft':sog?'sog':bs.length?'fr':'cols';
 /* القواعد: من الجدول، ومكانها من الرسم */
 if(fdn){const F=fs.map(sc),xs=F.filter(s=>Math.abs(s.a-s.c)<.004).map(s=>s.a),ys=F.filter(s=>Math.abs(s.b-s.d)<.004).map(s=>s.b);o.fl=tx.filter(t=>/^FT?\d{1,2}[A-Z]?$/i.test(t.t.trim())).map(t=>({n:t.t.trim().toUpperCase(),x:t.x,y:t.y,h:t.h}));o.fx=[...new Set(xs.map(r3))];o.fy=[...new Set(ys.map(r3))]}
 if(fdn&&o.fl.length<3)return nil;if(o.k==='cols')return o;
 const lb=tx.map(t=>{const m=t.t.match(SZ);if(m)return{n:(m[1]||'').toUpperCase(),b:+m[2]/1000,h:+m[3]/1000,x:t.x,y:t.y,th:t.h,len:t.t.length};const c=t.t.trim().toUpperCase();return/^(T|TB|GB|B|CB|CA)\d{1,2}$/.test(c)?{n:c,x:t.x,y:t.y,th:t.h,len:c.length}:null}).filter(Boolean);o.lb=lb;
 o.vo=S0.filter(s=>/VOID/i.test(s.l)).map(sc).filter(s=>inB(s.a,s.b)&&inB(s.c,s.d)&&Math.abs(s.a-s.c)>.3&&Math.abs(s.b-s.d)>.3);o.bl=bl;o.dash=S0.filter(s=>/DASH|STAIR|HID/i.test(s.l)).map(sc).filter(s=>inB(s.a,s.b)&&inB(s.c,s.d));o.tx=tx.filter(t=>/^\s*\d{3}\s*$|VOID|OPEN|STAIR|PIT/i.test(t.t));return o}
/* بعد ما كل اللوحات تتقري: الجداول بتتجمع، وبعدين القياس */
function solve(L,fh){const tab={};for(const s of L.slice().sort((a,b)=>Object.keys(b.tab||{}).length-Object.keys(a.tab||{}).length))for(const k in s.tab||{})tab[k]=tab[k]||s.tab[k];L=L.filter(s=>s.k!=='tab');for(const s of L)for(const l of s.lb||[])if(l.b)tab[l.n]=tab[l.n]||{b:l.b,h:l.h};
 for(const s of L){if(s.k==='ft'){for(const f of s.fl){const d=tab[f.n];let R=null;if(d){const cm=v=>Math.round(v*50),SX=new Set(s.fx.map(cm)),SY=new Set(s.fy.map(cm)),has=(S,v)=>S.has(cm(v))||S.has(cm(v)-1)||S.has(cm(v)+1)?1:0;const lx=f.x+f.h,ly=f.y+f.h/2;for(const[w,h]of d.l===d.w?[[d.l,d.w]]:[[d.l,d.w],[d.w,d.l]]){const cx=[...s.fx,...s.fx.map(v=>v-w)].filter(x=>lx>x-.7&&lx<x+w+.7),cy=[...s.fy,...s.fy.map(v=>v-h)].filter(y=>ly>y-.7&&ly<y+h+.7);for(const x of cx)for(const y of cy){const m=has(SX,x)+has(SX,x+w)+has(SY,y)+has(SY,y+h),c=s.cols.some(k=>inside([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],(k.P[0][0]+k.P[2][0])/2,(k.P[0][1]+k.P[2][1])/2));const e=m+(c?1.5:0)-Math.hypot(x+w/2-lx,y+h/2-ly)*.35-(s.ft.some(q=>q.P&&Math.abs(q.P[0][0]-x)<.3&&Math.abs(q.P[0][1]-y)<.3)?3:0);if(!R||e>R.e)R={e,m,x,y,w,h}}}}
    s.ft.push({n:f.n,l:d?d.l:0,w:d?d.w:0,h:d?d.h:0,P:R?[[R.x,R.y],[R.x+R.w,R.y],[R.x+R.w,R.y+R.h],[R.x,R.y+R.h]]:d?[[f.x-d.l/2,f.y-d.w/2],[f.x+d.l/2,f.y-d.w/2],[f.x+d.l/2,f.y+d.w/2],[f.x-d.l/2,f.y+d.w/2]]:null,ok:!!R&&R.m>=2})}s.zf=mode(s.fl.map(f=>(tab[f.n]||{}).z).filter(v=>v!=null))}
  if(!s.bl)continue;const G=grid([s.B[0]-.5,s.B[1]-.5,s.B[2]+.5,s.B[3]+.5]);if(!G)continue;const A2=G.c*G.c;s.cols.forEach(c=>G.poly(c.P,-1));
  for(const l of s.lb)if(!l.b){const d=tab[l.n];if(d){l.b=d.b;l.h=d.h}}
  if(s.k!=='sog'){/* كل خطين متوازيين المسافة بينهم عرض كمرة مكتوب */
   const wd=[...new Set(s.lb.filter(l=>l.b).map(l=>l.b))];const M=s.bl.map(q=>{let t=Math.atan2(q.d-q.b,q.c-q.a);if(t<-1e-4)t+=Math.PI;if(t>Math.PI-1e-3)t=0;const vx=Math.cos(t),vy=Math.sin(t),p=vx*q.a+vy*q.b,r=vx*q.c+vy*q.d;return{t,vx,vy,o:-vy*q.a+vx*q.b,p:Math.min(p,r),q:Math.max(p,r)}}).filter(m=>m.q-m.p>.08);const I=[];
   for(let i=0;i<M.length;i++)for(let j=0;j<M.length;j++){const a=M[i],b=M[j];if(i===j||Math.abs(a.t-b.t)>.02)continue;const mid=(Math.max(a.p,b.p)+Math.min(a.q,b.q))/2,px=mid*a.vx-a.o*a.vy,py=mid*a.vy+a.o*a.vx,d=-b.vy*px+b.vx*py;const w=b.o-d;const W=wd.filter(z=>Math.abs(z-w)<(z>=.35?.052:z>.22?.03:.012)).sort((x,y)=>Math.abs(x-w)-Math.abs(y-w))[0];if(W==null)continue;const p=Math.max(a.p,b.p),q=Math.min(a.q,b.q);if(q-p>.05)I.push({t:a.t,vx:a.vx,vy:a.vy,o:a.o+W/2,p,q,w:W})}
   const K={};for(const z of I){const k=z.w+'|'+Math.round(z.t*200)+'|'+Math.round(z.o/.02);(K[k]=K[k]||[]).push(z)}const R=[];for(const k in K){const A=K[k].sort((a,b)=>a.p-b.p);let c=null;for(const z of A){if(c&&z.p<=c.q+1.3&&(z.p<=c.q+.02||join(c,z,s)))c.q=Math.max(c.q,z.q);else{c={...z};R.push(c)}}}
   const dist=(l,z)=>{const x=l.x+l.len*l.th*.35,y=l.y+l.th/2,p=z.vx*x+z.vy*y,o=-z.vy*x+z.vx*y;return Math.abs(o-z.o)+Math.max(0,z.p-p,p-z.q)*1.5};
   const dh=w=>mode(s.lb.filter(l=>l.b===w).map(l=>l.h));for(const z of R){let b=null,bd=1.6;for(const l of s.lb)if(l.b===z.w){const d=dist(l,z);if(d<bd){bd=d;b=l}}z.n=b?b.n:'';z.h=b?b.h:dh(z.w);z.un=!b;z.P=[[z.p,z.o-z.w/2],[z.q,z.o-z.w/2],[z.q,z.o+z.w/2],[z.p,z.o+z.w/2]].map(([p,o])=>[r3(p*z.vx-o*z.vy),r3(p*z.vy+o*z.vx)])}
   R.sort((a,b)=>b.h-a.h||(b.q-b.p)-(a.q-a.p));R.forEach((z,i)=>G.poly(z.P,i+10,0));const n=new Float64Array(R.length);for(const v of G.G)if(v>=10)n[v-10]++;R.forEach((z,i)=>{z.A=n[i]*A2;z.L=z.A/z.w});s.be=R.filter(z=>z.L>.12).map(z=>({n:z.n,b:z.w,h:z.h,L:r3(z.L),P:z.P,un:z.un?1:0}))}
  if(s.k==='ft')continue;
  /* البلاطات: كل مساحة مقفولة جوه الحدود */
  const sog=s.k==='sog';for(const q of s.bl)G.line(q,1);
  /* كمرة مقطوعة بعلامة كسر أو ما وصلتش للعمود: بتتقفل للبلاطة بس */
  if(!sog)for(const z of s.be)for(const[a,b]of[[z.P[0],z.P[1]],[z.P[1],z.P[0]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.4)continue;const vx=(b[0]-a[0])/L,vy=(b[1]-a[1])/L,o=z.P[a===z.P[0]?3:2],mx=(b[0]+z.P[a===z.P[0]?2:3][0])/2,my=(b[1]+z.P[a===z.P[0]?2:3][1])/2;let h=0;for(let d=.05;d<=.8;d+=.02){const k=G.at(mx+vx*d,my+vy*d);if(k>=0&&G.G[k]!==0){h=d;break}}if(h>.05)G.line({a:mx,b:my,c:mx+vx*h,d:my+vy*h},1)}
  /* خط حدود فتحة أو سلم مقطوع سنتيمترات */
  if(!sog)for(const q of s.bl)for(const[x0,y0,x1,y1]of[[q.a,q.b,q.c,q.d],[q.c,q.d,q.a,q.b]]){const L=Math.hypot(x1-x0,y1-y0);if(L<.3)continue;const vx=(x1-x0)/L,vy=(y1-y0)/L;for(let d=.05;d<=.3;d+=.02){const k=G.at(x1+vx*d,y1+vy*d);if(k<0)break;if(G.G[k]!==0){if(d>.06)G.line({a:x1,b:y1,c:x1+vx*d,d:y1+vy*d},1);break}}}
  if(sog)for(const q of s.dash)G.line(q,1);const reg=new Int32Array(G.w*G.h),st=[];const rs=[];let id=0;for(let k0=0;k0<reg.length;k0++){if(reg[k0]||G.G[k0]!==0)continue;id++;let n=0,edge=0,sx=0,sy=0;st.push(k0);reg[k0]=id;const bb=[1e9,1e9,-1,-1];while(st.length){const k=st.pop(),x=k%G.w,y=(k-x)/G.w;n++;sx+=x;sy+=y;if(x<bb[0])bb[0]=x;if(y<bb[1])bb[1]=y;if(x>bb[2])bb[2]=x;if(y>bb[3])bb[3]=y;if(!x||!y||x===G.w-1||y===G.h-1){edge=1;continue}for(const m of[k-1,k+1,k-G.w,k+G.w])if(!reg[m]&&G.G[m]===0){reg[m]=id;st.push(m)}}rs[id]={id,n,edge,A:n*A2,bb}}
  const at=(x,y)=>{for(const[a,b]of[[0,0],[.1,.1],[.1,-.1],[-.1,.1],[-.1,-.1]]){const k=G.at(x+a,y+b);if(k>=0&&reg[k])return rs[reg[k]]}return null};
  for(const t of s.tx){const r=at(t.x+t.t.length*t.h*.35,t.y+t.h/2);if(!r||r.edge)continue;if(/VOID|OPEN|PIT/i.test(t.t))r.v=1;else if(/^\s*\d{3}\s*$/.test(t.t)&&+t.t>=80&&+t.t<=600)r.t=+t.t/1000}
  /* درج السلم: خطوط متوازية كتير بنفس الطول */
  for(const q of s.dash){const l=Math.hypot(q.c-q.a,q.d-q.b);if(l<.7||l>2.4)continue;const r=at((q.a+q.c)/2+.09,(q.b+q.d)/2+.09);if(r){r.dn=(r.dn||0)+1;r.dl=(r.dl||0)+l}}
  /* سلم مرسوم جوه بلاطة كبيرة: الدرج بس بيتخصم */
  let sd=0;for(const r of rs)if(r&&!r.edge&&r.dn>=2&&r.t&&r.A>30){const a=Math.min(r.A*.3,r.dl*.28);r.A-=a;sd+=a;r.dn=0}
  /* «VOID» وسمك مكتوبين في نفس المساحة: البلاطة تتحسب، والفتحة بس تتخصم من خطوط الإكس بتاعتها */
  for(const r of rs)if(r&&r.v&&r.t&&!r.edge){const bx=[];for(const q of s.vo||[]){const b=[Math.min(q.a,q.c),Math.min(q.b,q.d),Math.max(q.a,q.c),Math.max(q.b,q.d)];if(at((b[0]+b[2])/2,(b[1]+b[3])/2)!==r||bx.some(z=>b[0]<z[2]-.05&&b[2]>z[0]+.05&&b[1]<z[3]-.05&&b[3]>z[1]+.05))continue;bx.push(b)}if(!bx.length)continue;r.v=0;r.A=Math.max(0,r.A-bx.reduce((t,b)=>t+(b[2]-b[0])*(b[3]-b[1]),0))}
  const td=mode(rs.filter(r=>r&&r.t&&!r.edge).map(r=>r.t))||.2;let line=0;if(sog){/* الحدود الخارجية كلها، ناقص الفتحات والسلم */let A=0,n=0;for(let k=0;k<reg.length;k++)if(!(reg[k]&&rs[reg[k]].edge)){const r=rs[reg[k]];if(r&&(r.v||r.dn>=2))continue;n++}A=n*A2-sd;s.sl=[{A:r2(A),t:td,sg:1}];for(const r of rs)if(r&&!r.edge&&!r.v&&!(r.dn>=2)&&r.A>.3)s.sl.push({A:0,t:td,sg:1,R:rect(reg,r,G)})}
  else{const lab=rs.some(r=>r&&r.t&&!r.edge);for(const r of rs){if(!r||r.edge||r.v||r.A<.25)continue;/* مساحة كبيرة من غير سمك مكتوب وسط بلاطات مكتوبة: حوش جوه السور */if(lab&&!r.t&&r.A>12)continue;if(r.dn>=4){s.stw=(s.stw||0)+r.A;continue}s.sl.push({A:r2(r.A),t:r.t||td,un:r.t?0:1,R:rect(reg,r,G)})}}
  s.vd=r2(rs.filter(r=>r&&r.v).reduce((t,r)=>t+r.A,0))}
 /* ترتيب الأدوار والمناسيب */
 const rk=s=>{const m=s.lay.match(/GROUND|GF|1ST|FIRST|2ND|SECOND|3RD|ROOF/);return s.k==='ft'?-2:s.k==='sog'?-1:m?{GROUND:0,GF:0,'1ST':1,FIRST:1,'2ND':2,SECOND:2,'3RD':3,ROOF:9}[m[0]]:5};L.sort((a,b)=>rk(a)-rk(b)||String(a.n).localeCompare(b.n,'en',{numeric:true}));const fr=L.filter(s=>s.k==='fr'),ft=L.find(s=>s.k==='ft'),sg=L.find(s=>s.k==='sog');let z=ft&&ft.zf!=null?ft.zf:sg&&sg.z!=null?sg.z-1:null;const z0=sg&&sg.z!=null?sg.z:fr[0]&&fr[0].z!=null?fr[0].z-fh:null;
 fr.forEach((s,i)=>{const H=z!=null&&s.z!=null&&s.z>z&&s.z-z<9?s.z-z:fh;s.ch=r3(H);s.lv=i;if(s.z!=null)z=s.z});return{L,z0,tab}}
function join(c,z,s){/* الفاصل بين جزئين عمود أو كمرة قاطعة */const p=c.q,q=z.p,m=(p+q)/2,x=m*c.vx-c.o*c.vy,y=m*c.vy+c.o*c.vx;return s.cols.some(k=>inside(k.P,x,y))}
/* مستطيلات تغطي الشكل، للعرض بس */
function rect(reg,r,G){const out=[];const S=4;let open=[];for(let y=r.bb[1];y<=r.bb[3]+S;y+=S){const runs=[];if(y<=r.bb[3]){let a=-1;for(let x=r.bb[0];x<=r.bb[2]+S;x+=S){const v=x<=r.bb[2]&&reg[y*G.w+x]===r.id;if(v&&a<0)a=x;if(!v&&a>=0){runs.push([a,x]);a=-1}}}const nx=[];for(const o of open){const k=runs.findIndex(q=>Math.abs(q[0]-o[0])<=S&&Math.abs(q[1]-o[1])<=S);if(k>=0){runs.splice(k,1);nx.push(o)}else out.push([o[0],o[2],o[1],y])}for(const q of runs)nx.push([q[0],q[1],y]);open=nx}return out.slice(0,60).map(a=>a.map(v=>v)).map(a=>({i:a}))}
/* صفوف جدول الخرسانة */
function rows(R){const C={ft:[],tb:[],co:[],be:[],sl:[],sg:[]};const add=(k,key,o)=>{const a=C[k],x=a.find(z=>z.key===key);if(x){if(k==='ft'||k==='co')x.q+=1;else x.l=r2(x.l+o.l)}else a.push({key,src:1,q:1,...o})};
 for(const s of R.L){for(const f of s.ft)add('ft',f.n,{n:f.n,l:f.l,w:f.w,h:f.h});if(s.k==='ft')for(const b of s.be)add('tb',b.n+b.b+b.h,{n:b.n||'ميدة',l:b.L,w:b.b,h:b.h});if(s.k==='sog'){for(const a of s.sl)if(a.A)add('sg','sg',{n:'أرضية على التربة',l:a.A,h:a.t})}
  if(s.k==='fr'){for(const c of s.cols){const w=r3(c.A/c.l);add('co',s.n+c.l+w,{n:`عمود تحت ${s.n}`,l:c.l,w,h:s.ch})}const td=mode(s.sl.map(a=>a.t))||.2;for(const b of s.be)add('be',s.n+b.n+b.b+b.h,{n:`${b.n||'كمرة'} ${s.n}`,l:b.L,w:b.b,h:b.h,hs:td});for(const a of s.sl)add('sl',s.n+a.t,{n:`بلاطة ${s.n}`,l:a.A,h:a.t})}}
 for(const k in C)for(const x of C[k]){delete x.key;if(x.l)x.l=r2(x.l)}return C}
g.Str={scan,solve,rows,lev};if(typeof module!=='undefined')module.exports=g.Str})(typeof window!=='undefined'?window:globalThis);
