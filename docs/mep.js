/* حصر المواسير والكهرباء: أطوال من الطبقات، عدد من الرموز، وصواعد من كتابة اللوحة */
(function(g){
const r2=v=>Math.round((v+1e-9)*100)/100;
const SV=/(^|[-_ ])(E|EL|ELEC|P|PD|PW|PL|PLUMB|M|MH|HVAC|FP|FF|FA|TL|TH|TEL|COMM|DATA|CCTV|FIRE|SPR)([-_ ]|$)|SOCK|LTG|LIGHT|SWIT|POWR|CABL|WIR|TRAY|CONDUIT|DUCT|PIPE|DRAIN|SOIL|VENT|SPRINK|REFG|PLUMB|كهرب|مواسير|صرف|مياه|تكييف|انارة|إنارة/i;
const AR=/^(A|APG|S|I|ID|AR|ARCH|STR|L)[-_ ]|FURN|BORDER|AXIS|GRID|DIM|HATCH/i;
const NO=/TEXT|TXT|ANNO|ARROW|ARR?O|-T\d+$|SYMB|HATCH|NOTE|TAG|CLOUD|REV|TITLE|SLOP|XREF|LINE$/i;
const LN=/WIR|CABL|TRAY|CONDUIT|PIPE|DUCT|(^|-)(CW|HW|CWP|HWP|CWR|HWR|HWS|ACP|SP|WP|VP|RW|RWP|SS|WS|VS|GAS|SW|FP|FF)(-|$)|SOIL|WASTE|VENT|REFG|مواسير|سلك/i;
/* أسماء جاهزة، أول تطابق هو اللي يتاخد */
const NM=[[/TWIN SOCKET|DUPLEX|DOUBLE SOCKET/i,'بريزة مزدوجة'],[/SINGLE SOCKET|^SO\d+$|SOCKET/i,'بريزة'],[/PANELBOARD|DISTRIBUTION BOARD|(^|[^A-Z])DB([^A-Z]|$)/i,'لوحة توزيع كهرباء'],[/EXHAUST|^EXF/i,'مروحة شفط'],[/THERMOSTAT/i,'ثرموستات'],[/PUSH ?BUTTON/i,'زر جرس'],[/DOOR BELL/i,'جرس باب'],[/TWO WAY/i,'مفتاح طرف سلم'],[/(\d) ?GANGE?/i,'مفتاح إنارة $1 خط'],[/^SWI|SWITCH/i,'مفتاح إنارة'],[/LBS|ISOLATOR|DISCONNECT/i,'مفتاح قطع ثنائي'],[/^WH$|HEATER/i,'مخرج سخان'],[/EARTHING/i,'بئر تأريض'],[/MANHOLE|HANDHOLE/i,'غرفة تفتيش'],[/^J$|JUNCTION/i,'علبة تجميع'],[/SMOKE/i,'كاشف دخان'],[/HEAT DET/i,'كاشف حرارة'],[/SPRINK/i,'رشاش حريق'],[/^CO-?\d*$|CLEAN ?OUT/i,'فتحة تسليك'],[/FLOOR DRAIN|^FD/i,'صفاية أرضية'],[/SUPPLY.*(\d\.\d)M/i,'مخرج هواء تغذية $1 م'],[/RETURN.*(\d\.\d)M/i,'مخرج هواء راجع $1 م'],[/^CSU/i,'وحدة تكييف داخلية'],[/VALVE/i,'محبس'],[/LIGHTING OUTLET/i,'مخرج إنارة']];
const LNM=[[/SOCK.*WIR|POW.*WIR/i,'مواسير وأسلاك دوائر البرايز'],[/LTG.*WIR|LIGHT.*WIR/i,'مواسير وأسلاك دوائر الإنارة'],[/CABL|TRAY/i,'كابلات'],[/HW/i,'مواسير مياه ساخنة'],[/CW/i,'مواسير مياه باردة'],[/ACP|COND/i,'مواسير صرف التكييف'],[/REFG/i,'مواسير فريون'],[/RET.*DUCT|RETN/i,'دكت راجع'],[/DUCT/i,'دكت تغذية'],[/VENT|-VP$/i,'مواسير تهوية'],[/-SP$|SOIL|-SS$/i,'مواسير صرف صحي'],[/-WP$|WASTE|-WS$/i,'مواسير صرف مياه'],[/RW/i,'مواسير صرف مطر'],[/FP|FF|SPR/i,'مواسير حريق'],[/GAS/i,'مواسير غاز'],[/WIR/i,'مواسير وأسلاك']];
const SYS=[[/COND/i,'صرف تكييف'],[/\bCWR\b/i,'صاعد مياه باردة'],[/\bCW[PS]?\b|COLD/i,'مياه باردة'],[/\bHW[PSR]*\b|HOT/i,'مياه ساخنة'],[/\bR\.?W\.?[SP]?\b|RAIN/i,'صرف مطر'],[/\bV\.?[SP]\b|VENT/i,'تهوية'],[/\bS\.?[SP]\b|SOIL/i,'صرف صحي'],[/\bW\.?[SP]\b|WASTE/i,'صرف مياه'],[/SPR|FIRE|\bF\.?[PF]\b/i,'حريق'],[/REF/i,'فريون'],[/CONDUIT/i,'كهرباء'],[/GAS/i,'غاز']];
const pick=(T,s)=>{for(const[r,n]of T){const m=String(s).match(r);if(m)return n.replace('$1',m[1]||'')}return''};
const tidy=n=>n.replace(/-\d{4,}-.*$/,'').replace(/^Electrical Fixtures\s*-\s*/i,'').replace(/_+/g,' ').trim();
const anon=n=>/^\*|^A?\$?C[0-9A-F]{6,}$/i.test(n);
/* كتابة زي 32mm CWP PP-R AT H/L */
function tag(t){const m=t.match(/(?:^|[^\d.])(\d{2,3})\s*(?:mm|MM|مم)|(?:Ø|∅|⌀|%%c|DN)\s*(\d{2,3})/);if(!m)return null;const sy=pick(SYS,t);if(!sy)return null;const U=t.toUpperCase();const mt=(U.match(/PP-?R|UPVC|CPVC|HDPE|PEX|PVC|COPPER|G\.?I\b/)||[''])[0].replace('UPVC','uPVC');
 const low=/[LH]\/L/.test(U),v=/[FT]\/[AB]|FROM|\bTO (ABOVE|BELOW)|RISER|\bUP\b|\bDN\b|DOWN/.test(U)&&!/\bAT\b(?!\s*\d)/.test(U.replace(/TERMINATED AT/,''));const ends=(U.match(/[FT]\/[AB]/g)||[]).length;
 return{d:+(m[1]||m[2]),sy,mt,hl:/H\/L|HIGH LEVEL|CEILING/.test(U)?'h':/L\/L|LOW LEVEL|FLOOR/.test(U)?'l':'',v:v?(ends>=2||(ends===1&&!low)||(/F\/A.*TO L\/L|F\/B.*TO H\/L/.test(U))?1:.5):0}}
const pd=(x,y,s)=>{const dx=s.c-s.a,dy=s.d-s.b,L=dx*dx+dy*dy;let t=L?((x-s.a)*dx+(y-s.b)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-s.a-t*dx,y-s.b-t*dy)};
/* خطوط فوق بعض تتحسب مرة */
function merge(S){const G={};for(const s of S){const L=Math.hypot(s.c-s.a,s.d-s.b);if(L<.004)continue;let t=Math.atan2(s.d-s.b,s.c-s.a);if(t<-1e-6)t+=Math.PI;if(t>Math.PI-1e-3)t=0;t=Math.max(0,t);const k=Math.round(t*200),T=k/200,vx=Math.cos(T),vy=Math.sin(T),o=-vy*s.a+vx*s.b;const p=vx*s.a+vy*s.b,q=vx*s.c+vy*s.d;(G[k+'|'+Math.round(o/.015)]=G[k+'|'+Math.round(o/.015)]||[]).push([Math.min(p,q),Math.max(p,q),vx,vy,o])}
 const out=[];for(const k in G){const A=G[k].sort((a,b)=>a[0]-b[0]);let c=null;for(const z of A){if(c&&z[0]<=c[1]+.002){c[1]=Math.max(c[1],z[1])}else{if(c)out.push(c);c=z.slice()}}if(c)out.push(c)}
 return out.map(([p,q,vx,vy,o])=>({a:p*vx-o*vy,b:p*vy+o*vx,c:q*vx-o*vy,d:q*vy+o*vx}))}
const len=S=>S.reduce((t,s)=>t+Math.hypot(s.c-s.a,s.d-s.b),0);
function scan(fl,name,role,guess,want){const wallL=l=>role(l)==='wall';const W0=fl.segs.filter(s=>wallL(s.l));const u=guess(W0.length?W0:fl.segs);const R=v=>Math.round(v*100)/100;
 const S=fl.segs.map(s=>({l:s.l,a:s.a*u,b:s.b*u,c:s.c*u,d:s.d*u,i:s.i})),T=fl.texts.map(t=>({t:t.t,x:t.x*u,y:t.y*u,h:t.h*u,l:t.l}));const wl=S.filter(s=>wallL(s.l));
 /* حدود المبنى، عشان جدول الرموز ما يتعدش */
 let B=null;if(wl.length>20){const cut=(A,k)=>{const Z=A.map(s=>[Math.min(s[k],s[k+2]),Math.max(s[k],s[k+2]),s]).sort((a,b)=>a[0]-b[0]);const o=[];let c=null,m=-1e9;for(const z of Z){if(!c||z[0]>m+7){c=[];o.push(c);m=-1e9}c.push(z[2]);m=Math.max(m,z[1])}return o};const A=wl.map(s=>[s.a,s.b,s.c,s.d]);B=cut(A,0).flatMap(a=>cut(a,1)).filter(a=>a.length>=Math.max(8,wl.length*.03)).map(a=>[Math.min(...a.map(s=>Math.min(s[0],s[2])))-3,Math.min(...a.map(s=>Math.min(s[1],s[3])))-3,Math.max(...a.map(s=>Math.max(s[0],s[2])))+3,Math.max(...a.map(s=>Math.max(s[1],s[3])))+3]);if(!B.length)B=null}
 const svc=l=>!role(l)&&!AR.test(l)&&SV.test(l);let regs=B?B.length:1,use=null;
 if(B&&B.length>1){const Z=B.map((b,i)=>{const I=(x,y)=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3];return{i,b,w:b[2]-b[0],h:b[3]-b[1],wl:len(wl.filter(s=>I(s.a,s.b))),L:len(S.filter(s=>!s.i&&svc(s.l)&&LN.test(s.l)&&!NO.test(s.l)&&I(s.a,s.b)&&I(s.c,s.d))),t:T.filter(t=>I(t.x,t.y)&&tag(t.t)).length,n:(fl.ins||[]).filter(q=>svc(q.l)&&I(q.x*u,q.y*u)).length}});
  /* نسخ من نفس المسقط جوه لوحة واحدة: ناخد اللي عليها الشغل والمقاسات */
  const G=[];for(const z of Z){const g=G.find(g=>Math.abs(g[0].w-z.w)<z.w*.06&&Math.abs(g[0].h-z.h)<z.h*.06);g?g.push(z):G.push([z])}
  use=want||G.map(g=>{const m=Math.max(...g.map(z=>z.L));return g.filter(z=>z.L>=m*.6).sort((a,b)=>b.t-a.t||b.L-a.L||b.n-a.n)[0].i});B=use.map(i=>B[i])}
 const inB=(x,y)=>!B||B.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
 const inS=new Uint8Array(S.length),M={};let end=-1,out=0;
 for(const q of fl.ins||[]){if(q.s<end||!(q.e>q.s))continue;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=q.s;i<q.e;i++){const s=S[i];x0=Math.min(x0,s.a,s.c);x1=Math.max(x1,s.a,s.c);y0=Math.min(y0,s.b,s.d);y1=Math.max(y1,s.b,s.d)}
  const D=Math.max(x1-x0,y1-y0);if(D>4||D<.02)continue;end=q.e;const Q=(x0+x1)/2,Z=(y0+y1)/2;
  const wire=LN.test(q.l)&&!NO.test(q.l)&&q.e-q.s<=3&&anon(q.n);if(wire)continue;for(let i=q.s;i<q.e;i++)inS[i]=1;
  if(!inB(Q,Z)){out++;continue}const k=q.n+'|'+q.l,m=M[k]=M[k]||{n:q.n,l:q.l,P:[],g:null,D};if(m.P.some(p=>Math.hypot(p[0]-Q,p[1]-Z)<.04))continue;m.P.push([R(Q),R(Z)]);if(!m.g){const f=30/(D||1),v=[];for(let i=q.s;i<Math.min(q.e,q.s+90);i++){const s=S[i];v.push(((s.a-x0)*f).toFixed(1)+','+((y1-s.b)*f).toFixed(1)+' '+((s.c-x0)*f).toFixed(1)+','+((y1-s.d)*f).toFixed(1))}m.g=v.map(z=>'M'+z.replace(' ','L')).join('');m.w=R((x1-x0)*f);m.h=R((y1-y0)*f)}}
 const det=/[-_ ][5-9]0\d(\D|$)|DETAIL|تفاصيل/i.test(name),items=[];
 for(const m of Object.values(M)){const nm=pick(NM,tidy(m.n))||(anon(m.n)?'':pick(NM,m.l)&&'');const s=svc(m.l);const dull=/HOME ?RUN|FLOW|CUT$|DETAIL|ARROW|NORTH|LEVEL|TAG|RMSYM|STACK|RISER|DOWN/i.test(m.n+' '+m.l);if(m.n==='0'||!m.g)continue;const lt=!nm&&!anon(m.n)&&/LTG|LIGHT/i.test(m.l)&&!/WIR|SWIT/i.test(m.l)?'وحدة إنارة '+tidy(m.n):'';items.push({k:'n',l:m.l,b:tidy(m.n),nm:nm||lt||(anon(m.n)?'رمز من غير اسم':tidy(m.n)),q:m.P.length,on:s&&(nm||lt)&&!dull?1:0,o:s&&!dull?0:1,g:m.g,w:m.w,h:m.h,P:m.P})}
 /* الكتابات وأسهمها */
 const line=S.filter((s,i)=>!inS[i]&&!s.i&&!role(s.l));const tags=[];for(const t of T){const z=tag(t.t);if(!z)continue;let tip=null;const ld=line.filter(s=>Math.abs(s.b-s.d)<.02&&Math.abs(s.a-s.c)>.3&&t.y-s.b>-.05&&t.y-s.b<Math.max(.3,t.h*2.4)&&t.x>Math.min(s.a,s.c)-6*t.h&&t.x<Math.max(s.a,s.c)+1);ld.sort((a,b)=>Math.abs(t.y-a.b)-Math.abs(t.y-b.b));
  if(ld[0]){const h=ld[0];let best=0;for(const[x,y]of[[h.a,h.b],[h.c,h.d]])for(const s of line){if(s===h||Math.abs(s.b-s.d)<.02&&Math.abs(s.b-h.b)<.02)continue;const e=Math.hypot(s.a-x,s.b-y)<.06?[s.c,s.d]:Math.hypot(s.c-x,s.d-y)<.06?[s.a,s.b]:null;const L=e&&Math.hypot(e[0]-x,e[1]-y);if(e&&L>best&&s.l===h.l){best=L;tip=e}}}
  tags.push({...z,t:t.t,x:t.x,y:t.y,tip})}
 /* الصواعد: عدد لكل قطر */
 const V={};for(const t of tags)if(t.v&&(!t.tip||inB(...t.tip))){const k=t.d+'|'+t.sy+'|'+t.mt;const v=V[k]=V[k]||{d:t.d,sy:t.sy,mt:t.mt,n:0,P:[]};if(t.tip&&v.P.some(p=>Math.hypot(p[0]-t.tip[0],p[1]-t.tip[1])<.03))continue;v.n+=t.v;v.P.push(t.tip?[R(t.tip[0]),R(t.tip[1])]:[R(t.x),R(t.y)])}
 for(const v of Object.values(V))items.push({k:'v',nm:`مواسير ${v.sy.replace('صاعد ','')} ${v.mt} ${v.d} مم`.replace(/ +/g,' '),b:'صواعد مكتوبة على اللوحة',l:'',q:v.n,on:det?0:1,o:0,P:v.P});
 /* الأطوال */
 const by={};S.forEach((s,i)=>{if(!inS[i]&&(!s.i||s.i===2&&/DUCT/i.test(s.l))&&svc(s.l)&&inB((s.a+s.c)/2,(s.b+s.d)/2)&&(inB(s.a,s.b)||inB(s.c,s.d)))(by[s.l]=by[s.l]||[]).push(s)});
 for(const l in by){const A=merge(by[l]);const L=len(A);if(L<.3)continue;const good=LN.test(l)&&!NO.test(l);const base=pick(LNM,l)||l;const add=(nm,Z)=>{const q=len(Z),d=0;if(q>.05)items.push({k:'l',l,b:l,nm,q:r2(q),on:good?1:0,o:good?0:1,d:d||0,G:Z.length<900?Z.map(s=>[R(s.a),R(s.b),R(s.c),R(s.d)]).flat():null,dn:0,dh:0,x2:/DUCT/i.test(l)?1:0})};
  const kin=v=>{for(const w of ['تكييف','باردة','ساخنة','مطر','تهوية','صحي','صرف مياه','حريق','فريون','غاز'])if(v.includes(w))return w;return''},bk=kin(base);const H=tags.filter(t=>t.tip&&(!bk||kin(t.sy)===bk));if(!good||/WIR|CABL|DUCT/i.test(l)||!H.some(t=>A.some(s=>pd(t.tip[0],t.tip[1],s)<.25))){add(base,A);continue}
  /* كل خط متوصل ياخد قطر أقرب سهم عليه */
  const id=A.map((_,i)=>i),f=i=>id[i]===i?i:(id[i]=f(id[i]));for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(Math.min(pd(a.a,a.b,b),pd(a.c,a.d,b),pd(b.a,b.b,a),pd(b.c,b.d,a))<.12)id[f(i)]=f(j)}
  const K={},hl={};A.forEach((s,i)=>{let bt=null,bd=1e9;for(const t of H){let on=0;for(let j=0;j<A.length&&!on;j++)if(f(j)===f(i)&&pd(t.tip[0],t.tip[1],A[j])<.25)on=1;if(!on)continue;const dd=pd(t.tip[0],t.tip[1],s)+(t.v?.4:0);if(dd<bd){bd=dd;bt=t}}const k=bt?`مواسير ${bt.sy.replace('صاعد ','')} ${bt.mt} ${bt.d} مم`.replace(/ +/g,' '):base+' (قطر غير مكتوب)';(K[k]=K[k]||[]).push(s);if(bt&&bt.hl&&!bt.v)hl[k]=bt.hl});for(const k in K){const n0=items.length;add(k,K[k]);if(items.length>n0&&hl[k])items[n0].hl=hl[k]}}
 const same={};for(const x of items)if(x.k==='n'&&x.on)(same[x.nm]=same[x.nm]||new Set()).add(x.b);for(const x of items)if(x.k==='n'&&x.on&&same[x.nm].size>1&&x.b.length<9)x.nm+=' ('+x.b+')';
 items.sort((a,b)=>b.on-a.on||a.o-b.o||'vln'.indexOf(a.k)-'vln'.indexOf(b.k)||b.q-a.q);items.forEach((x,i)=>{if(x.o&&x.P)x.P=x.P.slice(0,60)});let ot=0;const keep=items.filter(x=>x.on||!x.o||++ot<=12);keep.forEach((x,i)=>{delete x.i});
 const bg=merge(wl.filter(s=>inB(s.a,s.b))).filter(s=>Math.hypot(s.a-s.c,s.b-s.d)>.2).slice(0,900).map(s=>[R(s.a),R(s.b),R(s.c),R(s.d)]).flat();
 return{n:String(name).replace(/\.(dwg|dxf)$/i,''),items:keep,bg,det:det?1:0,sc:score(keep),regs,use}}
/* هل دي لوحة خدمات أصلا */
const score=I=>I.reduce((t,x)=>t+(!x.on&&x.k!=='v'?0:x.k==='l'?Math.min(3,x.q/2):x.k==='v'?2:Math.min(2,x.q/3)),0);
/* رمز مرسوم في لوحتين لنفس الدور يتعد مرة */
function dups(s,L){const K=b=>{const o=new Set();for(let i=0;i<b.length;i+=4)o.add([b[i],b[i+1],b[i+2],b[i+3]].map(v=>v.toFixed(1)).join());return o};const A=K(s.bg);let n=0;if(A.size<20)return 0;for(const t of L){if(t===s||t.id===s.id)continue;const B=K(t.bg);let c=0;for(const k of A)if(B.has(k))c++;if(c<Math.min(A.size,B.size)*.8||c<Math.max(A.size,B.size)*.6)continue;for(const x of s.items)if(x.on&&x.k==='n'&&t.items.some(y=>y.on&&y.k==='n'&&y.b===x.b&&x.P.every(p=>y.P.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.2)))){x.on=0;x.o=0;x.dup=t.n;n++}}return n}
/* كمية البند بعد النزلات والمضاعفات */
const base=x=>{const X=x.X;if(!X||!X.length)return x.q;if(x.k==='l'&&x.G)return r2(x.q-X.reduce((t,i)=>t+Math.hypot(x.G[i*4]-x.G[i*4+2],x.G[i*4+1]-x.G[i*4+3]),0));return Math.max(0,x.q-X.length)};
const man=x=>+x.dn&&+x.dh;const qty=(x,H)=>x.k==='v'?r2(base(x)*H):x.k==='l'?r2(base(x)*(x.x2?.5:1)+(man(x)?x.dn*x.dh:x.ad||0)):base(x);
/* التخصص، ونوع الرمز، وارتفاعه من الأرض */
const TR={e:'كهرباء',w:'مياه',d:'صرف',h:'تكييف',f:'حريق',t:'اتصالات'};
function trade(x,s){const a=x.nm+' ',b=(x.l||'')+' '+(x.b||''),n=s?s.n:'';if(/حريق|دخان|حرارة|رشاش/.test(a)||/SPRINK|(^|[-_ ])F[PFA]-/i.test(b))return'f';if(/تكييف|فريون|دكت|هواء|ثرموستات|شفط/.test(a)&&!/صرف/.test(a)||/DUCT|REFG|(^| )MH?-/i.test(b)&&x.k!=='v')return'h';if(/صرف|تهوية|تسليك|صفاية|تفتيش/.test(a)||/(^| )PD-/.test(b))return'd';if(/مياه/.test(a)||/(^| )PW-/.test(b)&&!/سخان/.test(a))return'w';if(/^T[LH]?[-_ ]/i.test(b)||/^T[LH][-_ ]/i.test(n)&&!/بريزة|إنارة/.test(a))return't';return'e'}
const HZ={so:.4,sw:1.2,pn:1.6,ws:1.8};
const cls=x=>/بريزة/.test(x.nm)?'so':/مفتاح|ثرموستات|جرس/.test(x.nm)?'sw':/لوحة توزيع/.test(x.nm)?'pn':/سخان/.test(x.nm)?'ws':'';
const hz=(m,c)=>{const v=m.hz&&m.hz[c];return v!=null&&v!==''?+v:HZ[c]};
const wire=x=>x.k==='l'&&/WIR|CABL|CONDUIT|سلك|أسلاك|كابل|دوائر/i.test(x.l+x.nm);
/* طول النزلة: من السقف أو من الأرض، حسب اختيار المشروع */
const drop=(m,c)=>m.dm==='c'?Math.max(0,(+m.zc||3.4)-hz(m,c)):m.dm==='f'?hz(m,c)+.1:0;
const near=(p,x)=>{let d=1e9;const G=x.G||[],X=x.X;for(let i=0;i<G.length;i+=4){if(X&&X.includes(i/4))continue;const v=pd(p[0],p[1],{a:G[i],b:G[i+1],c:G[i+2],d:G[i+3]});if(v<d)d=v}return d};
function auto(m){for(const s of m.s||[]){for(const x of s.items)if(x.k==='l'){delete x.ad;delete x.an;delete x.dr}if(!m.dm||m.dm==='n')continue;const W=s.items.filter(x=>x.on&&wire(x)&&x.G&&!man(x));if(!W.length)continue;for(const y of s.items){const c=(y.on||y.dup)&&y.k==='n'&&cls(y);if(!c)continue;const h=drop(m,c);y.P.forEach((p,i)=>{if(y.X&&y.X.includes(i))return;let b=null,bd=.7;for(const x of W){const d=near(p,x);if(d<bd){bd=d;b=x}}if(b&&h>0){b.ad=(b.ad||0)+h;b.an=(b.an||0)+1;(b.dr=b.dr||[]).push([p[0],p[1],c])}})}for(const x of W)if(x.ad)x.ad=r2(x.ad)}}
function calc(m){const o={};if(!m)return[];auto(m);const H=+m.H||3.7;for(const s of m.s||[])for(const x of s.items){if(!x.on)continue;const u=x.k==='n'?'عدد':'م.ط',k=x.nm+'|'+u;const z=o[k]=o[k]||{id:'m_'+k,n:x.nm,u,q:0,v:0,vn:0,k:x.k,sh:new Set()};const q=qty(x,H);z.q+=q;z.sh.add(s.n);if(x.k==='v'){z.v+=q;z.vn+=base(x)}if(x.k==='l'&&!man(x)&&x.ad){z.dn=(z.dn||0)+x.an;z.dv=(z.dv||0)+x.ad}}
 return Object.values(o).sort((a,b)=>(a.u===b.u?0:a.u==='م.ط'?-1:1)||a.n.localeCompare(b.n,'ar')).map(z=>({id:z.id,n:z.n,u:z.u,q:r2(z.q),note:z.v?`منها صواعد ${r2(z.vn)} × الارتفاع = ${r2(z.v)} م`:z.dv?`منها ${z.dn} نزلة بطول ${r2(z.dv)} م`:''}))}
g.Mep={scan,dups,calc,qty,base,tag,trade,cls,hz,drop,wire,auto,man,TR,HZ};if(typeof module!=='undefined')module.exports=g.Mep})(typeof window!=='undefined'?window:globalThis);
