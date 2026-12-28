/* فريق مسطرة: كل مهندس يراجع تخصصه من بيانات المشروع، ومهندس المراجعة يعيد الحساب بطريقة تانية، والاعتماد لمهندس حقيقي.
   كله قواعد حساب بتشتغل جوه الجهاز. مفيش سيرفر ومفيش تخمين كميات. */
(function(g){
const r2=v=>Math.round((v+Number.EPSILON)*100)/100,sum=(A,f)=>A.reduce((s,x)=>s+(f(x)||0),0);
const area=Q=>{let s=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++)s+=Q[j][0]*Q[i][1]-Q[i][0]*Q[j][1];return Math.abs(s/2)};
const net=o=>area(o.P)-sum(o.H||[],area);
const inn=(Q,x,y)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const cnt=(n,a,b,c,d)=>n===1?a:n===2?b:n<11?n+' '+c:n+' '+d;
/* بصمة الكميات: لو اتغيرت بعد الاعتماد، الاعتماد يتلغى */
function sig(C){let h=5381;for(const c of C.boq.map(b=>b.id+':'+b.q.toFixed(2)+b.u).sort().join('|'))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)}
/* مقارنة رقمين: الفرق المسموح نسبة، وتحتها حد أدنى */
const cmp=(t,a,b,u,tol=.02,min=.5)=>{const d=Math.abs(a-b),p=Math.max(a,b)>0?d/Math.max(a,b):0;return{t,a:r2(a),b:r2(b),u,p,ok:d<=min||p<=tol,bad:d>min&&p>.05}};

/* X = {fn, lost, doubts, noName, M, SE, WD, strOk} من البرنامج */
function run(P,C,X){const fn=X.fn,E=[],mk=(id,n,role)=>{const e={id,n,role,did:[],chk:[],iss:[],off:''};E.push(e);return e};
 /* lv: 2 لازم تتحل أو تتراجع قبل الاعتماد، 1 تنبيه */
 const iss=(e,k,lv,t,go,gt)=>e.iss.push({id:e.id+'_'+k,lv,t,go,gt});
 const F=P.det.floors.map((_,i)=>i).filter(i=>C.rows.some(q=>q.r.f===i)),mep=P.mep&&P.mep.s&&P.mep.s.length?P.mep.s:[],has=re=>C.boq.some(b=>re.test(b.id)&&b.q>0);

 {const e=mk('pm','مدير المشروع','استلام اللوحات وتوزيع الشغل');
  e.did.push(cnt(F.length,'مسقط واحد','مسقطين','مساقط','مسقط')+': '+F.map(fn).join('، '),cnt(C.rows.length,'غرفة واحدة','غرفتين','غرف','غرفة')+'، و'+cnt(C.boq.length,'بند واحد','بندين','بنود','بند')+' في المقايسة');
  (X.doubts||[]).forEach((t,i)=>iss(e,'d'+String(t).replace(/<[^>]*>|[\d.,]/g,'').slice(0,40),2,t,'plans','المساقط اللي تتحسب'));
  const m=g.Ext&&P.nl?g.Ext.missing(P,C):null;if(m&&m.k.length)iss(e,'miss',1,`مكتوب في اللوح ومن غير كمية: ${m.k.map(z=>z.n).join('، ')}`,'miss','راجع الناقص');
  if(m&&m.rf.length)iss(e,'ref',1,`${cnt(m.rf.length,'لوحة واحدة','لوحتين','لوح','لوحة')} مشار ليها ومش موجودة في الملفات`,'miss','شوفها');
  const no=[];if(!has(/^c_/))no.push('الإنشائي');if(!mep.length)no.push('الكهرباء والمواسير');if(!(P.elev&&P.elev.s&&P.elev.s.length))no.push('الواجهات');
  if(no.length)iss(e,'none',1,`الحصر ده من غير ${no.join('، ومن غير ')}. لو مطلوبة، افتح لوحاتها.`)}

 {const e=mk('ar','مهندس المعماري','المباني والتشطيبات');const q=k=>sum(C.boq.filter(b=>k.test(b.id)),b=>b.q);
  for(const[t,k,u]of[['مباني',/^ma[so]\d/,'م²'],['لياسة',/^pl$/,'م²'],['دهان',/^pt$/,'م²'],['أرضيات',/^fl/,'م²'],['سيراميك حوائط',/^wt$/,'م²']]){const v=q(k);if(v>0)e.did.push(`${t} ${r2(v).toLocaleString('en-US')} ${u}`)}
  if(X.lost)iss(e,'lost',2,`${cnt(X.lost,'اسم غرفة واحد مكتوب','اسمين غرف مكتوبين','أسماء غرف مكتوبة','اسم غرفة مكتوب')} في الرسم ومساحته مش مقفولة، فكمياته مش في الحصر`,'lost','وريني مكانها');
  if(X.noName)iss(e,'name',2,`${cnt(X.noName,'غرفة واحدة','غرفتين','غرف','غرفة')} من غير اسم، فنوع التشطيب فيها تخمين`,'rev','سمّي الغرف');
  /* المساحة المبنية = غرف + حوائط + فتحات. الباقي مساحة محدش حسبها */
  for(const f of F){const O=P.det.outs.filter(o=>o.f===f),A=sum(O,net);if(A<8)continue;const R=C.rows.filter(z=>z.r.f===f&&O.some(o=>inn(o.P,(z.r.lab2||z.r.c)[0],(z.r.lab2||z.r.c)[1]))),W=sum(P.det.solids.filter(s=>s.f===f),net),op=sum(C.open.filter(o=>o.f===f),o=>(o.w0||o.wg)*o.t);const used=sum(R,z=>net(z.r))+W+op,k=cmp(`توازن المساحة، ${fn(f)}`,A,used,'م²',.03,2);k.an='حدود المبنى';k.bn='غرف وحوائط';e.chk.push(k);if(k.bad)iss(e,'bal'+f,2,A>used?`${fn(f)}: ${r2(A-used)} م² جوه حدود المبنى مش محسوبة غرف ولا حوائط`:`${fn(f)}: الغرف والحوائط أكبر من حدود المبنى بـ ${r2(used-A)} م²`,'floor|'+f,'افتح المسقط')}
  const df=C.rows.filter(z=>z.c.src==='افتراضي'&&z.c.k!=='ext'&&z.c.k!=='lift');if(df.length)iss(e,'ceil',2,`${cnt(df.length,'غرفة واحدة ارتفاعها','غرفتين ارتفاعهم','غرف ارتفاعها','غرفة ارتفاعها')} افتراضي ${P.par.ceil} م، مش من الرسم. ده بيأثر على اللياسة والدهان`,'rooms','راجع الارتفاعات');
  const od=C.open.filter(o=>!o.ed&&o.k!=='o');if(od.length)iss(e,'oph',1,`${cnt(od.length,'فتحة واحدة ارتفاعها','فتحتين ارتفاعهم','فتحات ارتفاعها','فتحة ارتفاعها')} من الإعدادات، مش من جدول الأبواب والشبابيك`,'sched','جدول الفتحات');
  const nd=C.rows.filter(z=>z.c.k!=='ext'&&z.c.k!=='lift'&&!z.os.some(o=>o.k!=='w')&&z.A>1);if(nd.length)iss(e,'door',1,`من غير باب ولا فتحة: ${nd.slice(0,5).map(z=>z.c.name).join('، ')}${nd.length>5?' وغيرهم':''}`,'room|'+nd[0].r.id,'افتح أول غرفة')}

 {const e=mk('st','مهندس الإنشائي','الخرسانة والأساسات');const L=C.boq.filter(b=>/^c_(?!bl|pe|bi)/.test(b.id)&&b.u==='م³');
  if(!has(/^c_/))e.off='مفيش لوحات إنشائية ولا كميات خرسانة في المشروع';
  else{for(const b of L)e.did.push(`${b.n.replace('خرسانة: ','')} ${b.q.toLocaleString('en-US')} م³`);
   iss(e,'rebar',1,'حديد التسليح مش محسوب. مسطرة بتحسب الخرسانة بس.');
   const co=(P.conc&&P.conc.co)||[],nc=sum(co,x=>+x.q);if(!nc)iss(e,'col',2,'مفيش أعمدة في حصر الخرسانة','conc','راجع الخرسانة');
   const be=(P.conc&&P.conc.be)||[],sl=(P.conc&&P.conc.sl)||[];if(!be.length||!sl.length)iss(e,'bs',2,`مفيش ${!be.length&&!sl.length?'كمرات ولا بلاطات':!be.length?'كمرات':'بلاطات'} في حصر الخرسانة`,'conc','راجع الخرسانة');
   {const Z=[];for(const d of(g.Conc?g.Conc.G:[])){const N=((P.conc&&P.conc[d.k])||[]).filter(x=>+x.q&&(!+x.l||d.k!=='sg'&&!+x.h||!d.a&&!+x.w)).map(x=>x.n||'من غير اسم');if(N.length)Z.push(`${d.n}: ${[...new Set(N)].slice(0,5).join('، ')}`)}if(Z.length)iss(e,'dim',2,`عناصر ناقصها مقاس، فكميتها صفر. ${Z.join('. ')}`,'conc','كمّل المقاسات')}
   if(!((P.conc&&P.conc.ft)||[]).length)iss(e,'ft',2,'مفيش قواعد في حصر الخرسانة. ممكن لوحتها ما اتقرتش','conc','راجع الخرسانة');
   if(P.str&&X.strOk===false)iss(e,'fit',1,'لوحات الإنشائي ما ركبتش على المعماري في المجسم. الكميات موجودة، والعناصر مش ظاهرة في الـ3D')}}

 {const e=mk('me','مهندس الكهرباء والميكانيكا','النقاط والمواسير');
  if(!mep.length)e.off='مفيش لوحات كهرباء أو مواسير في المشروع';
  else{const TN={e:'كهرباء',w:'مياه',d:'صرف',h:'تكييف',f:'حريق',t:'اتصالات'},by={};for(const z of X.SE){const o=by[z.tr]=by[z.tr]||{n:0,l:0};for(const l of z.L)z.k==='n'?o.n+=l.q:o.l+=l.q}
   for(const k in TN)if(by[k])e.did.push(`${TN[k]}: ${[by[k].n?Math.round(by[k].n)+' نقطة':'',by[k].l?r2(by[k].l).toLocaleString('en-US')+' م.ط':''].filter(Boolean).join(' و')}`);
   const nf=mep.filter(s=>s.f==null);if(nf.length)iss(e,'flr',2,`${cnt(nf.length,'لوحة خدمات واحدة','لوحتين خدمات','لوح خدمات','لوحة خدمات')} دورها مش معروف: ${nf.slice(0,4).map(s=>s.n).join('، ')}`,'mep','حدد الدور');
   /* الدور اللي ليه لوحة كهرباء، كل غرفة فيه المفروض فيها حاجة */
   const el=new Set(X.SE.filter(z=>z.tr==='e').map(z=>z.f)),got=new Set();for(const z of X.SE)if(z.tr==='e')for(const l of z.L)for(const id in l.rm)got.add(id);
   const no=C.rows.filter(z=>el.has(z.r.f)&&z.c.k!=='ext'&&z.c.k!=='lift'&&z.A>2&&!got.has(z.r.id));if(no.length)iss(e,'noel',1,`من غير أي نقطة كهرباء: ${no.slice(0,5).map(z=>z.c.name).join('، ')}${no.length>5?` و${no.length-5} غيرهم`:''}`,'room|'+no[0].r.id,'افتح أول غرفة');
   for(const[u,kn,t]of[['عدد','n','نقاط الخدمات'],['م.ط','l','أطوال الخدمات']]){const a=sum(C.boq.filter(b=>/^m_/.test(b.id)&&b.u===u),b=>b.q),b=sum(X.SE.filter(z=>z.u===u),z=>sum(z.L,l=>l.q));if(!a)continue;const k=cmp(t,a,b,u,.02,1);k.an='المقايسة';k.bn='المجسم';e.chk.push(k)}
   if(nf.length===0&&e.chk.some(k=>k.bad))iss(e,'m3',1,'فيه عناصر خدمات محسوبة ومش ظاهرة في المجسم','mep','راجع الخدمات')}}

 {const e=mk('bm','مهندس النمذجة','المجسم وملف الريفيت');const M=X.M,n=k=>M.items.filter(i=>i.k===k).length;
  e.did.push(cnt(M.st.length,'دور واحد','دورين','أدوار','دور')+' في المجسم',X.ifcW?`${X.ifcW} حائط منفصل بسماكته`:cnt(n('wall'),'كتلة حوائط','كتلتين حوائط','كتل حوائط','كتلة حوائط'));
  const st=new Set(M.items.filter(i=>i.k==='str').map(i=>i.id||i)).size;if(st)e.did.push(st+' عنصر خرسانة');
  const D=C.open.filter(o=>o.k==='d').length,W=C.open.filter(o=>o.k==='w').length;for(const[t,a,b]of[['أبواب',D,n('door')],['شبابيك',W,n('win')],['غرف',C.rows.filter(z=>z.c.k!=='ext').length,n('space')]]){const k=cmp(t,a,b,'عدد',0,0);k.an='الحصر';k.bn='المجسم';e.chk.push(k)}
  if(e.chk.some(k=>!k.ok))iss(e,'cnt',1,'عدد عناصر المجسم مختلف عن الحصر. الفتحات المفتوحة في لوحات الواجهات بتتشال من المجسم','v3','افتح الـ3D');
  if(X.ifcOld&&X.ifcOld.length)iss(e,'old',1,`${X.ifcOld.map(fn).join('، ')}: الحوائط هتطلع في الريفيت كتل، مش حوائط منفصلة، لأن شكلها مش مستقيم`);
  iss(e,'lvl',1,`ارتفاع الدور للدور ${P.par.fh} م من الإعدادات، لكل الأدوار. راجعه على القطاع`,'set','الإعدادات')}

 {const e=mk('qa','مهندس المراجعة','إعادة الحساب بطريقة تانية');const WD=X.WD,fc={};for(const w of WD.W)for(const pt of w.parts){const q=g.Walls.face(P,w,pt),o=fc[pt.x.r.id]=fc[pt.x.r.id]||{pl:0,pt:0,wt:0,sk:0};for(const k in o)o[k]+=q[k]}
  for(const[k,t,u]of[['pl','لياسة','م²'],['pt','دهان','م²'],['wt','سيراميك حوائط','م²'],['sk','وزرة','م.ط']]){const a=sum(C.rows,z=>z.q[k]),b=sum(C.rows,z=>(fc[z.r.id]||{})[k]);if(a>0||b>0)e.chk.push({...cmp(t,a,b,u),an:'من الغرف',bn:'من الحوائط'})}
  {const a=sum(C.mas,m=>m.q),b=sum(WD.W,w=>g.Walls.block(P,w).q);if(a>0)e.chk.push({...cmp('مباني',a,b,'م²'),an:'المقايسة',bn:'حائط حائط'})}
  {const z=C.rows.filter(z=>z.c.on.fl&&!z.r.sz),a=sum(z,x=>x.q.fl),b=sum(z,x=>net(x.r));if(a>0)e.chk.push({...cmp('أرضيات من غير السلم',a,b,'م²',.01),an:'المقايسة',bn:'حدود الغرف'})}
  {const a=C.total,b=sum(C.boq,x=>r2(r2(x.q*(1+x.waste/100))*x.price));if(a>0)e.chk.push({...cmp('إجمالي السعر',a,b,'',0,.05),an:'المقايسة',bn:'جمع من جديد'})}
  for(const k of e.chk)if(!k.ok)iss(e,'k'+k.t,k.bad?2:1,`${k.t}: الطريقتين مختلفتين ${(k.p*100).toFixed(1)}%`);
  /* أكتر الغرف اختلافًا، عشان المهندس يبدأ بيها */
  const R=C.rows.map(z=>{const a=z.q.pl,b=(fc[z.r.id]||{}).pl||0;return{z,a,b,d:Math.abs(a-b)}}).filter(o=>o.d>1&&o.d/Math.max(o.a,o.b)>.05).sort((a,b)=>b.d-a.d);
  e.did.push(cnt(e.chk.length,'بند واحد','بندين','بنود','بند')+' اتحسبوا مرتين، و'+e.chk.filter(k=>k.ok).length+' منهم متطابقين');
  if(R.length)iss(e,'rm',1,`راجع لياسة ${R.slice(0,4).map(o=>`${o.z.c.name}${o.z.r.no?' '+o.z.r.no:''} (${r2(o.a)} مقابل ${r2(o.b)} م²)`).join('، ')}${R.length>4?` و${R.length-4} غيرهم`:''}`,'room|'+R[0].z.r.id,'افتح أول غرفة');
  const z0=C.boq.filter(b=>!b.price).length;if(z0)iss(e,'price',1,z0===C.boq.length?'المقايسة من غير أسعار':`${cnt(z0,'بند واحد','بندين','بنود','بند')} من غير سعر`,'boq','الأسعار')}

 const T=P.team||{},ok=T.ok||{},s=sig(C);for(const e of E){for(const i of e.iss)i.done=ok[i.id]===i.t;e.open=e.iss.filter(i=>i.lv===2&&!i.done).length;e.warn=e.iss.filter(i=>i.lv===1&&!i.done).length;e.st=e.off?'off':e.open?'stop':e.warn?'warn':'ok'}
 const open=sum(E,e=>e.open);return{E,sig:s,open,warn:sum(E,e=>e.warn),appr:T.by?{by:T.by,role:T.role||'',at:T.at,note:T.note||'',ok:T.sig===s}:null}}
const state=R=>R.appr&&R.appr.ok?`اعتمده ${R.appr.by}${R.appr.role?'، '+R.appr.role:''}، بتاريخ ${R.appr.at}`:R.appr?'الاعتماد اتلغى، لأن الكميات اتغيرت بعده':'مسودة، لسه ما اعتمدهاش مهندس';
/* ورقة المراجعة في Excel */
function sheet(R,nm){const rows=[];for(const e of R.E){if(e.off){rows.push([e.n,'الحالة',e.off,'','','','']);continue}for(const k of e.chk)rows.push([e.n,'مقارنة',`${k.t}: ${k.an} مقابل ${k.bn}`,k.a,k.b,{v:k.p,s:'pct'},k.ok?'مطابق':'مختلف']);for(const i of e.iss)rows.push([e.n,i.lv===2?'لازم تتراجع':'تنبيه',i.t.replace(/<[^>]*>|[\u2066-\u2069]/g,''),'','','',i.done?'راجعها المهندس':'مفتوحة'])}
 return{name:'مراجعة الفريق',title:'مراجعة فريق مسطرة',sub:nm+' — '+state(R),cols:[{h:'م',w:6},{h:'المهندس',w:26},{h:'النوع',w:16},{h:'التفاصيل',w:80},{h:'الأول',w:13},{h:'التاني',w:13},{h:'الفرق',w:10},{h:'النتيجة',w:20}],rows:rows.map((r,i)=>[{v:i+1,s:'int'},...r]),wrap:1}}
g.Team={run,sig,state,sheet,cnt};if(typeof module!=='undefined')module.exports=g.Team})(typeof window!=='undefined'?window:globalThis);
