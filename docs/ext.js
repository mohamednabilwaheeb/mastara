/* العناصر الإضافية: برجولة من الرسم، وكشف بكل عنصر مكتوب في اللوح وما دخلش الحصر */
(function(g){
const r2=v=>Math.round((v+1e-9)*100)/100,r3=v=>Math.round(v*1e3)/1e3;
const PG=/PERGOLA|TRELLIS|برجول|بيرجول/i,LIM=/LIMIT|ABOVE|BELOW|فوق|تحت|حدود/i;
const nm=s=>String(s).replace(/\s+/g,' ').trim();
/* آخر السهم اللي طالع من الكتابة */
function tips(t,S){const len=t.t.length*t.h*.75,H=S.filter(s=>Math.abs(s.b-s.d)<.02&&Math.abs(s.a-s.c)>.3&&t.y-s.b>-.06&&t.y-s.b<Math.max(.5,t.h*3)&&Math.max(s.a,s.c)>t.x-6&&Math.min(s.a,s.c)<t.x+len+6);const gap=s=>Math.max(0,t.x-Math.max(s.a,s.c),Math.min(s.a,s.c)-t.x-len);H.sort((a,b)=>gap(a)-gap(b)||Math.abs(t.y-a.b)-Math.abs(t.y-b.b));const o=[];for(const h of H.slice(0,3))for(const[x,y]of[[h.a,h.b],[h.c,h.d]])for(const s of S){if(s===h||Math.abs(s.b-s.d)<.02)continue;if(Math.hypot(s.a-x,s.b-y)<.06)o.push([s.c,s.d]);else if(Math.hypot(s.c-x,s.d-y)<.06)o.push([s.a,s.b])}for(const h of H.slice(0,2))o.push([h.a,h.b],[h.c,h.d]);o.push([t.x+len/2,t.y]);return o}
/* شرايح البرجولة: أزواج خطوط متوازية بنفس الطول والمسافة */
function slats(p,S){let best=null;for(const v of[1,0]){const L=S.filter(s=>v?Math.abs(s.a-s.c)<.006:Math.abs(s.b-s.d)<.006).map(s=>({l:s.l,o:v?s.a:s.b,p:Math.min(v?s.b:s.a,v?s.d:s.c),q:Math.max(v?s.b:s.a,v?s.d:s.c)})).filter(s=>s.q-s.p>.8);const po=v?p[0]:p[1],pp=v?p[1]:p[0];const Z=[];for(const a of L){let b=null;for(const z of L)if(z.l===a.l&&z.o-a.o>.025&&z.o-a.o<.31&&Math.abs(z.p-a.p)<.06&&Math.abs(z.q-a.q)<.06&&(!b||z.o<b.o))b=z;if(b)Z.push({l:a.l,o:a.o,w:b.o-a.o,p:a.p,q:a.q})}
  const n0=Z.filter(z=>pp>z.p-.3&&pp<z.q+.3&&Math.abs(z.o-po)<1.6).sort((a,b)=>Math.abs(a.o-po)-Math.abs(b.o-po))[0];if(!n0)continue;const len=n0.q-n0.p;const G=[n0];const us=new Set(G);for(let i=0;i<G.length;i++)for(const z of Z){if(us.has(z)||z.l!==n0.l||Math.abs(z.q-z.p-len)>len*.08||Math.abs(z.w-n0.w)>.03)continue;const c=G[i],same=Math.abs(z.p-c.p)<.4&&Math.abs(z.o-c.o)<2.2,nxt=Math.abs(z.o-c.o)<.06&&(Math.abs(z.p-c.q)<.7||Math.abs(c.p-z.q)<.7);if(same||nxt){us.add(z);G.push(z)}}
  /* نفس الشريحة مرسومة مرتين */const U=[];for(const z of G)if(!U.some(q=>Math.abs(q.o-z.o)<.04&&Math.abs(q.p-z.p)<.1))U.push(z);if(U.length>=4&&(!best||U.length>best.U.length))best={v,U,w:n0.w}}
 if(!best)return null;const{v,U,w}=best,A=[];const bays=[];for(const z of U){let b=bays.find(b=>Math.abs(b.p-z.p)<.4);if(!b){b={p:z.p,q:z.q,o0:z.o,o1:z.o+z.w};bays.push(b)}b.o0=Math.min(b.o0,z.o);b.o1=Math.max(b.o1,z.o+z.w)}bays.sort((a,b)=>a.p-b.p);
 /* الكمر الطولي وحدود البرجولة من نفس الطبقة */const E=S.filter(s=>s.l===U[0].l&&(v?Math.abs(s.a-s.c)<.006:Math.abs(s.b-s.d)<.006)).map(s=>({o:v?s.a:s.b,p:Math.min(v?s.b:s.a,v?s.d:s.c),q:Math.max(v?s.b:s.a,v?s.d:s.c)}));let o0=Math.min(...bays.map(b=>b.o0)),o1=Math.max(...bays.map(b=>b.o1));const p0=bays[0].p,p1=bays[bays.length-1].q;const len=bays[0].q-bays[0].p,cov=e=>Math.min(e.q,p1)-Math.max(e.p,p0);for(const e of E){if(cov(e)<len*.8)continue;if(e.o>o1&&e.o<o1+1.3)o1=Math.max(o1,e.o);if(e.o<o0&&e.o>o0-1.3)o0=Math.min(o0,e.o)}
 const X=S.filter(s=>s.l===U[0].l&&(v?Math.abs(s.b-s.d)<.006:Math.abs(s.a-s.c)<.006)).map(s=>({o:v?s.b:s.a,L:Math.abs(v?s.a-s.c:s.b-s.d)})).filter(e=>e.L>(o1-o0)*.5).map(e=>e.o);const lo=Math.min(p0-.02,...X.filter(x=>x<p0&&x>p0-.45)),hi=Math.max(p1+.02,...X.filter(x=>x>p1&&x<p1+.45));const cross=[];for(let i=0;i<=bays.length;i++){const a=i?bays[i-1].q:Math.min(lo,p0-.1),b=i<bays.length?bays[i].p:Math.max(hi,p1+.1);cross.push([a,b])}
 const R=(a,b,c,d)=>v?[[a,c],[b,c],[b,d],[a,d]]:[[c,a],[d,a],[d,b],[c,b]];for(const z of U)A.push(R(z.o,z.o+z.w,z.p,z.q));for(const[a,b]of cross)A.push(R(o0,o1,a,b));for(const b of bays){A.push(R(o1-w,o1,b.p,b.q));if(Math.min(...U.map(z=>z.o))-o0>w*1.5)A.push(R(o0,o0+w,b.p,b.q))}
 const y0=cross[0][0],y1=cross[cross.length-1][1];const sec=U.reduce((t,z)=>t+z.q-z.p,0)+cross.length*(o1-o0)+(A.length-U.length-cross.length)*len;return{A,L:r2(sec),n:U.length,bays:bays.length,w:r3(w),b:v?[o0,y0,o1,y1]:[y0,o0,y1,o1],a:r2((o1-o0)*(y1-y0))}}
const mat=t=>/ALUM|المنيوم|ألومنيوم/i.test(t)?'ألومنيوم':/WPC/i.test(t)?'WPC':/WOOD|TIMBER|خشب/i.test(t)?'خشب':/STEEL|حديد/i.test(t)?'حديد':'';
const LVL=/(T\.?O\.?P\w*|T\.?O\.?C|F\.?F\.?L|F\.?C\.?L)\.?\s*[+]?\s*(\d{1,3})[ .,](\d{3})\b/i;
function pergola(fl,name,u){const S=fl.segs.filter(s=>!/HATCH|ATT/.test(s.l)).map(s=>({l:s.l,a:s.a*u,b:s.b*u,c:s.c*u,d:s.d*u})),T=fl.texts.map(t=>({t:nm(t.t),x:t.x*u,y:t.y*u,h:t.h*u}));const out=[];for(const t of T){if(!PG.test(t.t)||LIM.test(t.t)&&!/^(?!.*(LIMIT|ABOVE|BELOW))/i.test(t.t))continue;let r=null;for(const p of tips(t,S)){r=slats(p,S);if(r)break}if(!r)continue;if(out.some(o=>Math.abs(o.b[0]-r.b[0])<.5&&Math.abs(o.b[1]-r.b[1])<.5))continue;/* المنسوب المكتوب قريب منها، بالنسبة لأرضية الدور */const LV=T.map(q=>{const m=q.t.match(LVL);return m?{k:m[1].replace(/\./g,'').toUpperCase(),v:+(m[2]+'.'+m[3]),x:q.x,y:q.y}:null}).filter(Boolean),ff=LV.find(q=>q.k==='FFL'),cx=(r.b[0]+r.b[2])/2,cy=(r.b[1]+r.b[3])/2;const tp=LV.filter(q=>/^TO/.test(q.k)&&(!ff||Math.abs(q.v-ff.v)<1.6)).map(q=>({...q,d:Math.max(0,r.b[0]-q.x,q.x-r.b[2])+Math.max(0,r.b[1]-q.y,q.y-r.b[3])})).sort((a,b)=>a.d-b.d)[0];out.push({k:'perg',t:t.t,sh:String(name).replace(/\.\w+$/,''),mt:mat(t.t),...r,z:tp&&ff&&tp.d<4?r3(tp.v-ff.v):null})}return out}
/* ---- كشف العناصر المكتوبة ---- */
/* المفتاح، الاسم، التعرف، الوحدة، وهل اتحسب */
const has=(C,re)=>C.boq.some(b=>re.test(b.id)&&b.q>0),hn=(C,re)=>C.boq.some(b=>re.test(b.n)&&b.q>0);
const EL=[
 ['perg','برجولة',PG,'م²',(P,C)=>has(C,/^x_perg/)],
 ['ladder','سلم بحاري / سلم معدني',/SHIP ?LADDER|CAT ?LADDER|STEEL LADDER|سلم بحار|سلم حديد/i,'عدد',()=>0],
 ['roof','طبقات عزل السطح',/ROOFING LAYER|ROOF INSULAT|ROOF WATERPROOF|عزل السطح|عزل الاسطح/i,'م²',()=>0],
 ['drain','جرجوري / صرف سطح',/ROOF ?DRAIN|SCUPPER|RAIN ?WATER OUTLET|جرجور|مزراب/i,'عدد',(P,C)=>hn(C,/جرجوري|صرف سطح/)],
 ['joint','فاصل تمدد',/EXPANSION JOINT|فاصل تمدد/i,'م.ط',()=>0],
 ['step','درج خارجي رخام أو جرانيت',/(GRANITE|MARBLE|STONE).{0,12}STEP|درج خارجي/i,'م.ط',()=>0],
 ['thr','عتبات أبواب',/THRESHOLD|عتب[ةه]/i,'عدد',()=>0],
 ['hatch','فتحة صيانة / غطاء',/ACCESS HATCH|ACCESS PANEL|ACCESS DOOR|فتحة صيان/i,'عدد',()=>0],
 ['tank','خزان مياه',/WATER TANK|SEPTIC|خزان|بيار[ةه]/i,'عدد',()=>0],
 ['elev','مصعد',/ELEVATOR(?! DETAIL| THRESH)|\bLIFT\b|مصعد/i,'عدد',()=>0],
 ['rail','درابزين حديد',/HAND ?RAIL|BALUST|RAILING|درابزين/i,'م.ط',(P,C)=>has(C,/^e_rail/)],
 ['screen','سواتر حديد',/STEEL SCREEN|METAL SCREEN|LOUV(ER|RE)|ساتر/i,'م²',(P,C)=>has(C,/^e_screen/)],
 ['grc','GRC ومشربيات',/\bG\.?F?\.?R\.?[CP]\b|MASHRAB|مشرب/i,'م²',(P,C)=>has(C,/^e_(grc|motif)/)],
 ['stone','تكسية حجر',/(TRAVE?RT\w+|STONE|MARBLE) CLADD|STONE CLAD|تكسي.{0,6}حجر/i,'م²',(P,C)=>has(C,/^e_stone/)],
 ['xp','لياسة ودهان خارجي',/EXTERN\w* .{0,14}PAINT|EXTERIOR PAINT|دهان خارج/i,'م²',(P,C)=>has(C,/^e_paint/)],
 ['gate','بوابة / باب جراج',/GARAGE DOOR|SLIDING GATE|\bGATE\b|ROLLING SHUTTER|بواب[ةه]|باب جراج/i,'عدد',()=>0],
 ['fence','سور',/BOUNDARY WALL|FENCE|(^| )سور/i,'م.ط',(P,C)=>has(C,/^mao/)],
 ['sky','سكاي لايت',/SKY ?LIGHT|سكاي/i,'م²',()=>0],
 ['canopy','مظلة',/CANOPY|SUN ?SHAD|مظل[ةه]/i,'م²',()=>0],
 ['pool','مسبح',/SWIMMING|\bPOOL\b|JACUZZI|مسبح/i,'عدد',()=>0],
 ['cab','مطبخ وخزائن',/(KITCHEN|WALL|BASE) CABINET|WARDROBE|COUNTER ?TOP|KITCHEN UNIT|خزائن|دولاب/i,'م.ط',()=>0],
 ['pave','بلاط خارجي وإنترلوك',/INTERLOCK|PAVER|PAVING|انترلوك/i,'م²',()=>0],
 ['curt','كرتن وول',/CURTAIN WALL|STRUCTURAL GLAZ|كرتن/i,'م²',()=>0],
 ['glass','قواطع زجاج',/GLASS PARTITION|SHOWER (SCREEN|ENCLOS|GLASS)|قاطوع زجاج/i,'م²',()=>0],
 ['pump','مضخات',/BOOSTER|\bPUMPS?\b|مضخ/i,'عدد',()=>0],
 ['solar','سخان أو ألواح شمسية',/SOLAR|شمسي/i,'عدد',()=>0],
 ['dish','أطباق استقبال',/SATELLITE|طبق استقبال/i,'عدد',()=>0]];
const SKIP=/^[\d\s.,x×*()+\-/%:°"']+$|^[A-Z]{0,3}-?\d+[A-Z]?$|^(W|D|F)\d*$|REFER TO|SEE (DWG|DETAIL)|^(TYP|N\.?T\.?S|SCALE|NORTH|LEGEND|KEY PLAN|GENERAL NOTES?|NOTES?)\b|SECTION|ELEVATION|^PLAN|DRAWING|REVISION|CLIENT|CONSULT|PROJECT|DATE|SHEET|CHECKED|APPROVED|LIMIT OF|SET ?BACK|SLOPE|OPENING|PLUMBING CAVITY|^(FFL|TOC|TOPR?|FGL|SSL|NGL|FCL|FPL|C\.?L)\b|SHAFT|LEVEL\b/i;
/* كل الكتابات في لوحة: عناصر معروفة، وملاحظات من غير تصنيف */
function notes(fl,name,raw){const o={k:{},r:{},f:[],mt:[]},sh=String(name).replace(/\.\w+$/,'');const A=fl.texts.map(t=>({...t,t:nm(t.t)})).filter(t=>t.t.length>3);const seg=raw?fl.segs.filter(s=>/TEXT|ANNO|NOTE|LEAD/i.test(s.l)&&Math.abs(s.b-s.d)<1e-6*Math.max(1,Math.abs(s.a-s.c))):[];for(const t of A){if(/^[A-Z]{1,3}-[A-Z0-9]{2,4}-\d{3}[A-Z]?$/.test(t.t)&&!o.f.includes(t.t)&&t.t!==sh)o.f.push(t.t);if(PG.test(t.t)&&!o.mt.includes(mat(t.t))&&mat(t.t))o.mt.push(mat(t.t));let hit=0;for(const e of EL)if(e[2].test(t.t)){hit=1;if(e[0]==='perg'&&/LIMIT|ABOVE|BELOW/i.test(t.t))continue;const z=o.k[e[0]]=o.k[e[0]]||{n:0,t:t.t,s:sh};z.n++}if(hit||!raw||SKIP.test(t.t)||t.t.length<7||!/[A-Za-z\u0600-\u06ff]{4}/.test(t.t))continue;/* ملاحظة بسهم، مش اسم غرفة */const len=t.t.length*t.h*.75;const ld=seg.some(s=>t.y-s.b>-t.h*.4&&t.y-s.b<t.h*3&&Math.max(s.a,s.c)>t.x-t.h*2&&Math.min(s.a,s.c)<t.x+len+t.h*2&&Math.abs(s.a-s.c)>t.h*2);if(ld)o.r[t.t]=(o.r[t.t]||0)+1}o.s=sh;return o}
function gather(L){const K={},R={},F={},M={};const have=L.map(o=>o.s.toUpperCase());for(const o of L){for(const n of o.f||[])if(!have.some(h=>h.includes(n)))(F[n]=F[n]||[]).push(o.s);for(const m of o.mt||[])(M[m]=M[m]||[]).push(o.s)}for(const o of L){for(const k in o.k){const z=K[k]=K[k]||{n:0,t:o.k[k].t,s:[]};z.n+=o.k[k].n;if(!z.s.includes(o.s))z.s.push(o.s)}for(const t in o.r){const z=R[t]=R[t]||{s:[]};if(!z.s.includes(o.s))z.s.push(o.s)}}return{rf:Object.keys(F).sort().map(n=>({n,s:F[n]})),mt:Object.keys(M).map(m=>({m,s:M[m]})),k:K,r:Object.entries(R).slice(0,60).map(([t,z])=>({t,s:z.s.slice(0,4)}))}}
/* الناقص دلوقتي */
function missing(P,C){if(!P.nl)return{k:[],r:[],rf:[],mt:[]};const N=gather(P.nl);const M=P.extra||{};return{rf:N.rf,mt:N.mt,k:EL.filter(e=>N.k[e[0]]&&!e[4](P,C)&&!(M[e[0]]&&(M[e[0]].q>0||M[e[0]].x))).map(e=>({...N.k[e[0]],id:e[0],n:e[1],u:e[3]})),r:(N.r||[]).filter(z=>!(M['r:'+z.t]&&(M['r:'+z.t].x||M['r:'+z.t].q>0)))}}
function boq(P){const o=[];const E=P.ext||[];if(E.length){const m={};for(const e of E){const k=e.mt||'';m[k]=m[k]||{q:0,n:0,s:0};m[k].q+=e.a;m[k].n++;m[k].s+=e.n}for(const k in m)o.push({id:'x_perg'+(k?'_'+k:''),n:'برجولة'+(k?' '+k:''),u:'م²',q:r2(m[k].q),note:`عددها ${m[k].n}، فيها ${m[k].s} شريحة`})}for(const k in P.extra||{}){const x=P.extra[k];if(x.q>0){const e=EL.find(e=>e[0]===k);o.push({id:'y_'+k,n:e?e[1]:k.slice(2),u:x.u||e&&e[3]||'عدد',q:x.q,note:'كمية مكتوبة بإيدك'})}}return o}
/* مجسمات في إحداثيات المبنى */
function items(P,M){const A=[];for(const e of P.ext||[]){const s=M.st.find(s=>s.f===e.f),F=P.det.floors[e.f];if(!s||!F)continue;const ap=e.z==null,z=ap?-.1:e.z,h=.2;for(const Q of e.A)A.push({k:'pg',st:s,H:[],P:Q.map(p=>[r3(p[0]+F[0]+s.ox),r3(p[1]+F[3]+s.oy)]),z:z-h,h,nm:'برجولة'+(e.mt?' '+e.mt:''),t:e.t,e,id:'pg'+e.sh,ap})}return A}
g.Ext={pergola,notes,gather,missing,boq,items,EL};if(typeof module!=='undefined')module.exports=g.Ext})(typeof window!=='undefined'?window:globalThis);
