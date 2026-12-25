/* حساب الكميات. كل بند له معادلة واضحة تتراجع بالإيد */
(function(g){
const AR=[[/MASTER BED/i,'غرفة نوم رئيسية'],[/BED ?ROOM/i,'غرفة نوم'],[/MAJLIS.*ENTR|ENTR.*MAJLIS/i,'مدخل المجلس'],[/MAJLIS/i,'مجلس'],[/FAMILY.*ENTR|ENTR.*FAMILY/i,'مدخل العائلة'],[/FAMILY HALL/i,'صالة العائلة'],[/DINING/i,'غرفة طعام'],[/LIVING/i,'صالة معيشة'],[/STAIR/i,'صالة السلم'],[/DRIVER.*(BATH|TOI)/i,'حمام السائق'],[/DRIVER/i,'غرفة السائق'],[/MAID.*(BATH|TOI)/i,'حمام الخادمة'],[/MAID/i,'غرفة الخادمة'],[/BATH/i,'حمام'],[/SHOWER/i,'حمام'],[/TOILET|\bWC\b/i,'دورة مياه'],[/WASH/i,'مغسلة'],[/LAUNDRY/i,'غرفة غسيل'],[/KITCHEN|PANTRY/i,'مطبخ'],[/CORRIDOR/i,'ممر'],[/LOBBY/i,'لوبي'],[/DRESS/i,'غرفة ملابس'],[/PORCH/i,'بورش'],[/TERRACE/i,'تراس'],[/BALCON/i,'بلكونة'],[/COURT/i,'حوش خلفي'],[/PARKING|GARAGE/i,'موقف سيارة'],[/LOGGIA/i,'لوجيا'],[/STORE/i,'مخزن'],[/ELEVATOR|\bLIFT\b/i,'مصعد'],[/STORAGE/i,'مخزن'],[/OFFICE/i,'مكتب'],[/HALL/i,'صالة'],[/ENTRANCE/i,'مدخل']];
const ar=n=>{for(const[a,b]of AR)if(a.test(n))return b;return n};
const kind=n=>/ELEVATOR(?! (LOBBY|HALL))|\bLIFT\b|SHAFT|مصعد|منور/i.test(n)?'lift':/BATH|SHOWER|TOILET|\bWC\b|WASH|حمام|دورة|مغسل/i.test(n)?'wet':/KITCHEN|PANTRY|LAUNDRY|مطبخ|غسيل/i.test(n)?'kit':/PORCH|COURT|TERRACE|PARKING|GARAGE|BALCON|LOGGIA|GARDEN|\bROOF\b|سطح|حوش|موقف|تراس|بلكون|بورش/i.test(n)?'ext':'dry';
const KIND={dry:'جافة',wet:'رطبة',kit:'مطبخ أو غسيل',ext:'خارجية',lift:'مصعد أو منور'};
const ON={dry:{pl:1,pt:1,fl:1,sk:1,cl:1},wet:{pl:1,wt:1,fl:1,wp:1,cl:1},kit:{pl:1,pt:1,fl:1,sk:1,wp:1,cl:1},ext:{fl:1},lift:{pl:1}};
const ITEMS=[['pl','لياسة حوائط','م²'],['pt','دهان حوائط','م²'],['wt','سيراميك حوائط','م²'],['fl','أرضيات','م²'],['sk','وزرة','م.ط'],['wp','عزل مائي','م²'],['cl','سقف مستعار','م²']];
const PAR={off:.10,offp:.10,up:0,hd:2.10,ho:2.10,hw:1.90,hws:.60,hwk:1.10,fr:.05,rt:.02,cn:.02,min:0,slab:3.40,beam:2.90,fh:3.70,sill:.90,ceil:2.80,lvw:'max',lvh:'max',hst:3.60,stz:1,mas:1,ptr:1,wrv:0,xrv:0};
/* أي منسوب نحسب عليه لما الغرفة فيها كذا منسوب: غرف النوم والمعيشة الأعلى دايما، والرطبة والصالات حسب الإعدادات */
function pickLv(L,k,n,p){const U=[...new Set(L)].sort((a,b)=>a-b);if(!U.length)return null;const m=k==='wet'?p.lvw:/BED ?ROOM|LIVING|غرفة نوم|معيشة/i.test(n)?'max':p.lvh;return m==='min'?U[0]:m==='mid'?U[(U.length-1)>>1]:U[U.length-1]}
const r2=v=>Math.round((v+1e-9)*100)/100;
/* إعداد غرفة: التلقائي + تعديل المستخدم */
function roomCfg(r,P){const s=(P.set||[]).find(q=>q.id===r.id)||{};const k=s.k||((r.well||!r.n&&/سطح/.test((P.fl||{})[r.f]||''))&&!s.name?'ext':!r.n&&!s.name&&r.A>60?'ext':kind(s.name||r.n));const lv=r.lv&&r.lv.length?pickLv(r.lv,k,s.name||r.n,P.par):null;
 return{name:s.name||ar(r.n)||(r.well?'منور':'')||'غرفة بدون اسم',k,on:{...ON[k],...(s.on||{})},ceil:s.ceil!=null?s.ceil:lv!=null?lv:P.par.ceil,src:s.ceil!=null?'يدوي':lv!=null?'من الرسم':'افتراضي',tile:s.tile!=null?s.tile:null,tp:s.tp!=null?s.tp:null,l2:s.l2!=null?s.l2:s.h2==null&&P.par.hst&&r.st?r2(r.st):0,h2:s.h2!=null?s.h2:s.l2==null&&P.par.hst&&r.st?P.par.hst:0,ca:s.ca!=null?s.ca:null,sd:s.sd!=null?s.sd:null,no:r.no}}
const kitchen=(o,P)=>P.det&&o.r.some(i=>{const r=i&&P.det.rooms.find(z=>z.id===i);return r&&/KITCHEN|مطبخ/i.test(((P.set||[]).find(q=>q.id===i)||{}).name||r.n)});
function openCfg(o,P){const s=(P.ops||[]).find(q=>Math.hypot(q.x-o.x,q.y-o.y)<.2)||{};const k=s.k||o.k;const p=P.par;return{...o,w0:o.w,k,sch:!!o.sch,si:k==='w'?(o.sch&&o.sch.si!=null?o.sch.si:0):0,wg:s.w!=null?s.w:o.sch?o.sch.w:r2(o.w),w:s.w!=null?s.w:o.sch?o.sch.w:k==='o'?r2(o.w):Math.max(.1,r2(o.w-(p.fr||0))),h:s.h!=null?s.h:o.sch?o.sch.h:k==='w'?(o.w<=.70&&p.hws?p.hws:p.hwk&&kitchen(o,P)?p.hwk:p.hw):k==='d'?p.hd:p.ho,own:s.own||(k==='o'&&o.r[0]&&o.r[1]&&P.det?((a,b)=>a&&b?(a.A<=b.A?a.id:b.id):o.own)(P.det.rooms.find(z=>z.id===o.r[0]),P.det.rooms.find(z=>z.id===o.r[1])):o.own),tag:s.tag||o.tag,ed:s.h!=null||s.w!=null||!!o.sch}}
function calc(P){const p=P.par,hid=f=>!!(P.hide&&P.hide[f]),R=P.det.rooms.filter(r=>!hid(r.f)),O=P.det.open.filter(o=>!hid(o.f)).map(o=>openCfg(o,P));const cf={};R.forEach(r=>cf[r.id]=roomCfg(r,P));
 /* آخر دور السلم بيوصله: سقفه كامل */
 const sf=[...new Set(R.filter(r=>r.sz).map(r=>r.f))],full=sf.filter(f=>R.some(r=>r.f===f&&r.sz&&!r.sz.half)),topS=sf.length>1&&full.length===1?full[0]:null;
 const rows=R.map(r=>{const c=cf[r.id],os=O.filter(o=>o.r.includes(r.id));const A=r2(r.A),per=r2(r.p);const hp=r2(c.ceil+p.off),hq=r2(c.ceil+(p.offp??p.off)),ht=c.tile!=null?c.tile:c.ceil;const tp=c.on.wt?(c.tp!=null?Math.min(c.tp,per):per):0,part=tp>0&&tp<per;const l2=c.h2>hp?Math.min(c.l2,per):0;const gr=h=>r2((per-l2)*h+l2*Math.max(h,c.h2));
  const ded=h=>r2(os.reduce((s,o)=>{const a=o.w*Math.max(0,Math.min(o.h,h-o.si));return s+(a>=p.min?a:0)},0));
  const own=o=>{if(cf[o.own]&&cf[o.own].on.pl)return o.own;return o.r.find(x=>x&&cf[x]&&cf[x].on.pl)||o.own};
  const extd=o=>o.k==='d'&&o.r.some(z=>!z||(cf[z]&&cf[z].k==='ext'));const rvo={};const rev=r2(os.filter(o=>(o.k!=='w'||p.wrv)&&(p.xrv||!extd(o))&&own(o)===r.id).reduce((s,o)=>s+(rvo[o.id]=(2*o.h+o.w)*(o.t+(p.rt||0))),0));
  const dw=r2(os.filter(o=>o.k!=='w').reduce((s,o)=>s+o.wg,0));const dp=ded(hp),dt=ded(ht),dq=ded(hq);
  const q={};q.pl=c.on.pl?Math.max(0,r2(gr(hp)-dp+rev)):0;
  const tiled=c.on.wt?Math.max(0,r2(part?tp*ht:per*ht-dt)):0;q.wt=tiled;
  q.pt=c.on.pt?Math.max(0,r2(part?(per-tp)*hq+tp*Math.max(0,hq-ht)-dq+(p.ptr?rev:0):c.on.wt?per*Math.max(0,hq-ht)-(dq-dt):gr(hq)-dq+(p.ptr?rev:0))):0;
  const sz=p.stz&&r.sz?r.sz:null,As=sz?r2(Math.max(0,A-sz.A)):A;q.fl=c.on.fl?As:0;q.sk=c.on.sk?Math.max(0,r2(per-dw-(c.sd!=null?c.sd:sz?sz.wall:0))):0;q.wp=c.on.wp?Math.max(0,r2(A+(per-dw)*p.up)):0;q.cl=c.on.cl?r2(c.ca!=null?c.ca:sz&&!(topS===r.f)?As-Math.max(0,per-sz.wall)*(p.cn||0):A-per*(p.cn||0)):0;
  return{r,c,A,per,hp,hq,ht,tp,part,gp:gr(hp),gq:gr(hq),dq,dp,dt,rev,rvo,dw,q,os}});
 /* المباني: الخارجي تحت الكمرة، والداخلي تحت البلاطة، والأسوار والمواقف بند لوحدها */
 const wet=i=>{const c=i&&cf[i];return c?(c.k==='ext'?1:2):0},side=o=>{const a=wet(o.r[0]),b=wet(o.r[1]);return a===2&&b===2?'i':a===2||b===2?'e':'o'},th=t=>t<.13?.10:t<.18?.15:t<.23?.20:t<.28?.25:.30;
 const F=P.det.floors.map((_,i)=>i).filter(i=>!hid(i));const mas=[];if(p.mas)F.forEach(f=>{const m=P.det.mas[f]||{},b={};for(const k in m){const c=/[ieo]$/.test(k)?k.slice(-1):'e',q=th(parseFloat(k)).toFixed(2)+c;b[q]=(b[q]||0)+m[k]}const on={};for(const o of O)if(o.f===f){const q=th(o.t).toFixed(2)+side(o);(on[q]=on[q]||[]).push(o)}
  for(const q in b){if(b[q]<1)continue;const t=parseFloat(q),s=q.slice(-1),L0=on[q]||[];const ded=L0.reduce((a,o)=>a+o.wg*(o.h+(o.k==='w'?0:.10)),0),op=L0.reduce((a,o)=>a+o.wg,0);const L=r2(b[q]+op),h=t>=.18&&s!=='i'?(p.beam||p.slab):p.slab;mas.push({f,t,s,L,h,ded:r2(ded),q:Math.max(0,r2(L*h-ded))})}});
 const boq=[];const add=(id,n,u,q,note)=>{if(q>0)boq.push({id,n,u,q:r2(q),note})};
 const T=[...new Set(mas.map(m=>m.t))].sort((a,b)=>b-a);for(const o of[0,1])for(const t of T)add((o?'mao':'mas')+Math.round(t*100),(o?'مباني أسوار ومواقف سماكة ':'مباني بلوك سماكة ')+Math.round(t*100)+' سم','م²',mas.filter(m=>m.t===t&&(m.s==='o')===!!o).reduce((s,m)=>s+m.q,0),o?'حوائط مش ملاصقة لغرفة. راجعها قبل التسعير':P.det.cols?'بعد خصم الأعمدة':'شامل الأعمدة، طبقتها مش متحددة');
 const S=(k,f)=>rows.filter(x=>!f||f(x)).reduce((s,x)=>s+x.q[k],0);
 add('pl','لياسة حوائط داخلية','م²',S('pl'),'حتى أعلى سقف مستعار + '+p.off+' م، شامل تأمين الأبواب');add('pt','دهان حوائط داخلية','م²',S('pt'));add('wt','سيراميك حوائط','م²',S('wt'));
 add('fld','أرضيات داخلية','م²',S('fl',x=>x.c.k==='dry'||x.c.k==='kit'));add('flw','أرضيات حمامات','م²',S('fl',x=>x.c.k==='wet'));add('fle','أرضيات خارجية','م²',S('fl',x=>x.c.k==='ext'));
 add('sk','وزرة','م.ط',S('sk'));add('wp','عزل مائي للمناطق الرطبة','م²',S('wp'),p.up?'شامل رفع '+p.up+' م على الحوائط':'أرضيات فقط');
 add('cld','سقف مستعار جبس بورد','م²',S('cl',x=>x.c.k!=='wet'),p.cn?'صافي بعد خصم '+p.cn*100+' سم من كل حائط':'');add('clw','سقف مستعار مقاوم للرطوبة','م²',S('cl',x=>x.c.k==='wet'));
 add('dr','أبواب','عدد',O.filter(o=>o.k==='d').length);add('wn','شبابيك','عدد',O.filter(o=>o.k==='w').length);
 if(g.Stair&&P.stair)for(const o of g.Stair.calc(P.stair))add(o.id,o.n,o.u,o.q,o.note);
 if(g.Conc&&P.conc)for(const o of g.Conc.calc(P.conc).out)add(o.id,o.n,o.u,o.q,o.note);
 if(g.Mep&&P.mep)for(const o of g.Mep.calc(P.mep))add(o.id,o.n,o.u,o.q,o.note);
 if(P.elev&&P.elev.q)for(const o of P.elev.q)add(o.id,o.n,o.u,o.q,o.note);
 if(g.Ext)for(const o of g.Ext.boq(P))add(o.id,o.n,o.u,o.q,o.note);
 boq.forEach(b=>{b.price=+(P.price||{})[b.id]||0;b.waste=+(P.waste||{})[b.id]||0;b.qt=r2(b.q*(1+b.waste/100));b.sum=r2(b.qt*b.price)});
 return{rows,open:O,mas,boq,total:r2(boq.reduce((s,b)=>s+b.sum,0))}}
/* جدول الأبواب والشبابيك: سطر لكل نوع، الرمز ثم العرض ثم الارتفاع. يقبل متر أو سم أو مم */
function sched(txt){const o={win:{},door:{}};let n=0;const bad=[];for(const l of String(txt).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').split(/\r?\n/)){if(!l.trim())continue;const m=l.match(/([DW])\s*[-_. ]?\s*([A-Z]{0,2}\d{1,4}[A-Z]?)(?![\d.])/i),v=m&&l.slice(m.index+m[0].length).match(/\d+(?:\.\d+)?/g);if(!m||!v||v.length<2){bad.push(l.trim());continue}const f=x=>{x=+x;return x>=300?x/1000:x>=20?x/100:x};const w=f(v[0]),h=f(v[1]);if(!(w>.2&&w<15&&h>.2&&h<8)){bad.push(l.trim());continue}o[m[1].toUpperCase()==='W'?'win':'door'][m[2].toUpperCase()]=[w,h];n++}return{o,n,bad}}
/* المقاس يتاخد من الجدول لو الرمز موجود والعرض قريب من المرسوم */
function useSched(open,S){let n=0;const off=[];for(const o of open){delete o.sch;const m=(o.tag||'').match(/^([DW])-?(.+)$/i),v=m&&((m[1].toUpperCase()==='W'?S.win:S.door)||{})[m[2].toUpperCase()];if(!v)continue;if(Math.abs(v[0]-o.w)>.2){off.push(o.tag);continue}o.sch={w:v[0],h:v[1],si:v[3]};n++}return{n,off}}
g.Calc={sched,useSched,pickLv,calc,ar,kind,KIND,ON,ITEMS,PAR,roomCfg,openCfg,r2};if(typeof module!=='undefined')module.exports=g.Calc;
})(typeof window!=='undefined'?window:globalThis);
