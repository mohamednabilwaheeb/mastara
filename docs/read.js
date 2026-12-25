/* القراءة التقيلة: نفس الكود بيشتغل في مسار منفصل ورا الصفحة، أو في الصفحة لو المسار مش متاح */
(function(g){
const{Core,Det,Stair,Und,Mep,Str,Elev,Ext}=g;
/* كود لوحة خدمات زي E-T13-201، مش أي اسم أوله حرف P */const SV=/^(E|M|P|F|T)[A-Z]?[-_ ](?=[A-Z]{0,3}[-_ ]?\d)/i;const GR={wall:'wall',win:'win',door:'door',col:'col',shut:'shut',stair:'stair'};
const DG=[['ar','معماري',/(^|\/)A[-_ ]|(^|\/)ARC/i],['id','ديكور وأسقف',/(^|\/)ID[-_ ]|INTERIOR|CEILING/i],['st','إنشائي',/(^|\/)S[-_ ](?=[A-Z]{0,3}[-_ ]?\d)|(^|\/)STR/i],['e','كهرباء',/(^|\/)E[-_ ](?=[A-Z]{0,3}[-_ ]?\d)|(^|\/)ELEC/i],['p','مياه وصرف',/(^|\/)P[DWL]?[-_ ](?=[A-Z]{0,3}[-_ ]?\d)|PLUMB|DRAIN|WATER/i],['h','تكييف',/(^|\/)MH?[-_ ](?=[A-Z]{0,3}[-_ ]?\d)|HVAC/i],['f','حريق',/(^|\/)F[PFA][-_ ](?=[A-Z]{0,3}[-_ ]?\d)|FIRE/i],['t','اتصالات',/(^|\/)T[LHE]?[-_ ](?=[A-Z]{0,3}[-_ ]?\d)|COMM|DATA|CCTV/i]];
const dgOf=f=>{const p=(f.path||f.webkitRelativePath||'').replace(/\\/g,'/'),n=f.name;for(const id of[1,0,2,3,4,5,6,7])if(DG[id][2].test(n))return DG[id][0];for(const d of DG)if(d[2].test(p))return d[0];return'x'};
const thin=(fl,roles)=>({segs:fl.segs.filter(q=>roles[q.l]),texts:fl.texts,layers:fl.layers,leads:fl.leads});
const KN={elev:'واجهة',sect:'قطاع',det:'تفاصيل',site:'موقع عام',found:'أساسات'};
/* مسقط من غير أسماء غرف: الشكل نفسه لازم يكون بيت. غرف كتير بمساحات معقولة، ومساحة كلية معقولة */
const house=(rm,o)=>{const g0=rm.filter(r=>r.A>=1.4&&r.A<=90),big=rm.filter(r=>r.A>=6&&r.A<=90),T=rm.reduce((s,r)=>s+r.A,0);return g0.length>=4&&big.length>=2&&g0.length>=rm.length*.6&&T>28&&T<4000&&o>=2};
/* العنوان المكتوب في الإطار أقوى من شكل الرسم */
function classify(fl,name){const T=Und.title(fl),bad=T&&KN[T.k];if(fl.pdf&&fl.texts.filter(t=>/[A-Za-z\u0600-\u06ff]{3}/.test(t.t)).length<6)return{k:'no',why:'الكتابة في الـPDF ده مرسومة خطوط، فمش هعرف نوع اللوحة ولا أسماء الغرف. افتح نسخة الـDWG'};if(fl.pdf&&bad)return{k:'no',why:`${bad} («${T.t}»)`};let c=classify0(fl,name,T);if(c.k==='no'&&!fl.pdf&&!bad&&!SV.test(name)){const q=bare(fl);if(q)c=q}if(c.k==='plan'){const nb=!(T&&T.k==='plan')&&!/PLANS?\b|FLOOR|LAYOUT|مسقط|الدور|معماري/i.test(name)&&name.match(/\bSLD\b|SINGLE.?LINE|SCHEDULE|DETAIL|SECTION|ELEVATION|\bBEAMS?\b|\bCOLUMNS?\b|FOOTING|FOUNDATION|REINF|قطاع|واجه|تفاصيل|كمرات|أعمدة|قواعد|تسليح/i);if(nb)return{k:'no',why:`اسم الملف بيقول «${nb[0]}»، فما اتحسبش مسقط`};if(bad)return{k:'no',why:`${bad} («${T.t}»)، مش مسقط`};const nf=(Und.FN.filter(q=>q[0].test(name))),nn=[...new Set(nf.map(q=>q[1]))];if(T||nn.length===1)c.ti={...(T||{t:name,k:'plan',f:'',n:0}),...(nn.length===1&&!(T&&T.n>1)?{f:nn[0]}:{})}}return c}
function bare(fl){const ro={};for(const l in fl.layers)ro[l]=Det.role(l);const rmo=rm=>rm.map(r=>({no:r.no,n:r.n,A:r.A,p:r.p}));let a=null;const L=Und.layered(fl,ro);if(L){const rm=L.R.rooms,op=L.R.open.length;if(house(rm,op))a={k:'plan',bare:1,fl:thin(fl,ro),roles:ro,n:rm.length,rm:rmo(rm),op}}
 const B=Und.read(fl);if(B.j&&B.p>=0){const rm=B.K.flatMap(z=>z.R.rooms),op=B.w.shuts+B.w.wins;if(house(rm,op)&&(!a||rm.length>a.n))return{k:'plan',bare:1,geo:B,fl:B.F,roles:GR,n:rm.length,rm:rmo(rm),op}}return a}
function classify0(fl,name,T){if(fl.pdf){const B=Und.read(fl);const rm=B.j?B.K.flatMap(z=>z.R.rooms):[];return B.j&&(B.j.nR>=2||rm.length>3&&B.w.shuts>2)?{k:'plan',geo:B,fl:B.F,roles:GR,n:rm.length,rm:rm.map(r=>({no:r.no,n:r.n,A:r.A,p:r.p})),op:B.w.shuts+B.w.wins}:{k:'no',why:'صفحة PDF مفيهاش مسقط واضح. الواجهات والخدمات والإنشائي بتتقري من DWG بس'}}const s0=/STAIR|801|سلم/i.test(name)?Stair.detail(fl,Det.guessUnit(fl.segs)):null;const er=!(s0&&s0.n>=8&&s0.ch>0)&&!SV.test(name)&&Elev.scan(fl,name,Det.role);if(er&&!(T&&/sect|det/.test(T.k))&&er.E.some(e=>e.ob.length>2||e.fd.length>3))return{k:'elev',er};const sr=Str.scan(fl,name,Det.guessUnit);if(sr&&!(T&&T.k==='ceil')&&(sr.k!=='tab'||!SV.test(name)))return{k:'str',sr};const ms=Mep.scan(fl,name,Det.role,Det.guessUnit);const sv='ephft'.includes(dgOf({name}));const mp=ms.sc>=4||sv&&(ms.sc>.3||ms.items.some(x=>x.on));if(mp){/* مسقط معماري مرسوم عليه الخدمات */if(!sv&&!T){const ro={};for(const l in fl.layers)ro[l]=Det.role(l);const B=Und.best(fl,ro);if(B&&!B.lay&&B.j.nR>=4&&B.j.inn>=B.j.names*.5){const rm=B.K.flatMap(z=>z.R.rooms);return{k:'plan',geo:B,fl:B.F,roles:GR,n:rm.length,rm:rm.map(r=>({no:r.no,n:r.n,A:r.A,p:r.p})),op:B.w.shuts+B.w.wins,ms}}}return{k:'mep',ms}}if(sv)return{k:'no',why:'لوحة خدمات من غير خطوط ولا رموز معروفة'};const roles={};for(const l in fl.layers)roles[l]=Det.role(l);const fcl=fl.texts.filter(t=>/^\+?\s*\d(\.\d+)?\s*(m\s*)?(F\.?\s?C\.?\s?L|C\.?\s?L|CEILING)/i.test(t.t)).length;if(fcl>=4&&!(T&&T.k==='plan'))return{k:'ceil',fl:thin(fl,roles),roles};
 const W=fl.segs.filter(s=>roles[s.l]==='wall');const u=Det.guessUnit(W.length?W:fl.segs);const d=Stair.detail(fl,u);const pt=T&&T.k==='plan'&&T.n<2&&!/STAIR|801|سلم/i.test(name);if(!pt&&d.n>=8&&(d.ch>0||/STAIR|801|سلم/i.test(name)))return{k:'stair',d};const geo=()=>{const B=Und.best(fl,roles);if(!B||B.lay||!(B.j.nR>=2||B.w.shuts>2&&B.K.some(z=>z.R.rooms.length>3)))return null;const rm=B.K.flatMap(z=>z.R.rooms);return{k:'plan',geo:B,fl:B.F,roles:GR,n:rm.length,rm:rm.map(r=>({no:r.no,n:r.n,A:r.A,p:r.p})),op:B.w.shuts+B.w.wins}};if(!W.length)return geo()||{k:'no',why:'ما لقيتش فيها مسقط بغرف مقفولة'};
 const R=Det.run(fl,{roles});const N=R.rooms.filter(r=>r.n||r.no);if(N.length>=3||T&&T.k==='plan'&&N.length&&W.length>30){/* الطبقات معروفة، بس لازم المقاسات تكون منطقية */const q=!(T&&T.k==='plan')&&geo();if(q)return q;return{k:'plan',fl:thin(fl,roles),roles,n:R.rooms.length,rm:R.rooms.map(r=>({no:r.no,n:r.n,A:r.A,p:r.p})),op:R.open.length}};if(fcl>=4)return{k:'ceil',fl:thin(fl,roles),roles};if(d.ri&&d.ch>1)return{k:'stair',d};const q=geo();if(q)return q;return{k:'no',why:'واجهة أو قطاع أو تفاصيل، مفيهاش غرف مسماة'}}

let eng=null;
async function engine(o){if(eng)return eng;o.msg('بحمّل محرك قراءة الأوتوكاد (أول مرة بس)…');for(const s of['glue.js','libredwg.js',...(g.DWG_WASM?[]:['dwgwasm.js'])])await o.load(s);
 const b=atob(g.DWG_WASM),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);g.DWG_WASM=null;
 const w=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const L=g['libredwg-web'];return eng={L,l:L.LibreDwg.createByWasmInstance(await g.createModule({wasmBinary:new Uint8Array(w)}))}}
/* الخطوط بتتنقل كأرقام مضغوطة، لأن نقلها عنصر عنصر بيوقف الصفحة */
function enc(fl){const S=fl.segs,n=S.length,N=[],ix={},xy=new Float64Array(n*4),ly=new Uint16Array(n),fg=new Uint8Array(n);for(let i=0;i<n;i++){const s=S[i];let k=ix[s.l];if(k==null){k=ix[s.l]=N.length;N.push(s.l)}ly[i]=k;fg[i]=(s.i?1:0)|(s.v?2:0);xy[i*4]=s.a;xy[i*4+1]=s.b;xy[i*4+2]=s.c;xy[i*4+3]=s.d}return{...fl,segs:null,pk:{N,xy,ly,fg}}}
function dec(f){if(!f||!f.pk)return f;const{N,xy,ly,fg}=f.pk,n=ly.length,S=new Array(n);for(let i=0;i<n;i++){const s=S[i]={l:N[ly[i]],a:xy[i*4],b:xy[i*4+1],c:xy[i*4+2],d:xy[i*4+3]};if(fg[i]&1)s.i=1;if(fg[i]&2)s.v=1}const r={...f,segs:S};delete r.pk;return r}
const bufs=f=>f&&f.pk?[f.pk.xy.buffer,f.pk.ly.buffer,f.pk.fg.buffer]:[];
async function open(f,o){if(f.fl){const fl=dec(f.fl);if(fl.segs.length<60)throw new Error(fl.img?'صورة اسكانر، مفيهاش خطوط تتقاس':'الصفحة مفيهاش رسم');return fl}
 const buf=f.buf;const h=new TextDecoder().decode(new Uint8Array(buf,0,Math.min(6,buf.byteLength)));const isD=/^AC\d/.test(h);if(!isD&&!/\.dxf$/i.test(f.name))throw new Error('الملف ده مش DWG ولا DXF');const e=await engine(o);o.msg('بقرا «'+f.name+'»…');await o.wait();
 /* الـDXF بيتقرا بقارئين، واللي يطلّع رسم أكتر بيتاخد */
 let mine=null;if(!isD&&g.Dxf)try{const q=Dxf.read(buf);if(q)mine=Core.flatten(q)}catch(x){console.warn(x)}
 let D=null;try{const d=e.l.dwg_read_data(buf,isD?0:1);if(d){D=e.l.convert(d);try{e.l.dwg_free(d)}catch{}}}catch(x){if(!mine||mine.segs.length<20)throw x}await o.wait();
 const lib=D?Core.flatten(D):null;if(mine&&mine.segs.length>19&&(!lib||mine.segs.length>lib.segs.length*1.15||mine.texts.length>lib.texts.length*1.5+3))return mine;if(!lib)throw new Error('الملف ما اتقراش. جرّب تحفظه من الأوتوكاد بصيغة 2013 أو DXF');return lib}
const note=(fl,f)=>{try{return Ext.notes(fl,f.name,!'ephft'.includes(dgOf(f)))}catch(e){console.warn(e);return null}};
/* اللي الشاشة محتاجاه بس من نتيجة الفهم */
const lite=B=>({u:B.u,cal:B.cal,free:B.free,joins:B.joins,w:{shuts:B.w.shuts,wins:B.w.wins},K:B.K.map(z=>({f:z.f,b:z.b,n:z.R.rooms.length}))});
let raw=null;const some=B=>B&&B.j&&B.K.some(z=>z.R.rooms.length>1);
const ops={
 /* تجهيز القارئ قبل أول لوحة */
 async warm(q,o){if(eng)return 1;if(q&&q.w)g.DWG_WASM=q.w;await engine(o);return 1},
 /* لوحة لوحدها */
 async draw(f,o){const fl=await open(f,o),nt=note(fl,f);o.msg('بفهم الرسم…');await o.wait();const roles={};for(const l in fl.layers)roles[l]=Det.role(l);const B=fl.pdf?Und.read(fl):Und.best(fl,roles);if(fl.pdf&&!some(B))throw new Error('ما لقيتش في الـPDF ده مسقط بغرف مقفولة');raw=null;if(B&&!B.lay){raw=fl;return{nt,pdf:fl.pdf?1:0,geo:lite(B),fl:enc(B.F)}}
  const q={segs:fl.segs,texts:fl.texts,layers:fl.layers,leads:fl.leads};return{nt,roles,fl:enc(q)}},
 /* نفس اللوحة بمقاس تاني */
 async again(f,o){if(!raw)return null;const B=Und.read(raw,{u:f.u});return B.j&&B.K.some(z=>z.R.rooms.length)?{geo:lite(B),fl:enc(B.F)}:null},
 /* لوحة من فولدر */
 async sort(f,o){const fl=await open(f,o),nt=note(fl,f);await o.wait();const c=classify(fl,f.name);let ex=[];if(c.k==='plan'&&!c.geo)try{ex=Ext.pergola(fl,f.name,Det.guessUnit(fl.segs.filter(s=>c.roles[s.l]==='wall')))}catch(e){console.warn(e)}const r={...c,ex};if(c.geo)r.geo=lite(c.geo);if(c.fl)r.fl=enc(c.fl);return{nt,c:r}},
 async read(f,o){const fl=await open(f,o);return{nt:note(fl,f),fl:enc(fl)}},
 async str(f,o){const fl=await open(f,o);return{nt:note(fl,f),sr:Str.scan(fl,f.name,Det.guessUnit),fl:enc(fl)}},
 async elev(f,o){const fl=await open(f,o);return{nt:note(fl,f),r:Elev.scan(fl,f.name,Det.role)}},
 async det(f){return Det.run(dec(f.fl),f.o)}};
g.Rd={GR,DG,dgOf,thin,classify,enc,dec,bufs,ops};
})(typeof window!=='undefined'?window:globalThis);
