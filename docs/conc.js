/* الأساسات والخرسانة. كل بند جدول: الاسم، العدد، الطول، العرض، الارتفاع أو السمك */
(function(g){
const r2=v=>Math.round((v+1e-9)*100)/100,N=v=>+v||0;
const G=[
 {k:'ft',n:'القواعد المنفصلة',u:'م³',c:['العدد','الطول','العرض','الارتفاع'],ph:'F1'},
 {k:'tb',n:'الميدات',u:'م³',c:['العدد','الطول','العرض','الارتفاع','طول على التربة'],ph:'T1',o:{w:.2,h:.5}},
 {k:'co',n:'الأعمدة',u:'م³',c:['العدد','الطول','العرض','الارتفاع'],ph:'C1',o:{w:.2}},
 {k:'be',n:'الكمرات',u:'م³',c:['العدد','الطول','العرض','الارتفاع'],ph:'B1',o:{w:.2,h:.7}},
 {k:'sl',n:'البلاطات',u:'م³',c:['العدد','المساحة','','السمك'],ph:'بلاطة الأول',a:1,o:{h:.2}},
 {k:'st',n:'السلالم',u:'م³',c:['العدد','الطول المائل','العرض','السمك'],ph:'قلبة',o:{w:1.2,h:.27}},
 {k:'sg',n:'بلاطة أرضية على التربة',u:'م²',c:['العدد','المساحة','','السمك'],ph:'أرضية المبنى',a:1,o:{h:.15}}];
const row=(d,x)=>d.k==='sg'?N(x.q)*N(x.l):d.a?N(x.q)*N(x.l)*N(x.h):N(x.q)*N(x.l)*N(x.w)*N(x.h);
function calc(C){C=C||{};const T={},p=C.ex!=null?C.ex:.1,ex=2*p;for(const d of G)T[d.k]=(C[d.k]||[]).reduce((s,x)=>s+row(d,x),0);
 const f=C.ft||[],t=C.tb||[];const blf=f.reduce((s,x)=>s+(N(x.l)&&N(x.w)?N(x.q)*(N(x.l)+ex)*(N(x.w)+ex):0),0),blt=t.reduce((s,x)=>s+(N(x.w)?N(x.q)*(x.g!=null&&x.g!==''?N(x.g):N(x.l))*(N(x.w)+ex):0),0);
 const bit=f.reduce((s,x)=>s+N(x.q)*((N(x.l)&&N(x.w)?(N(x.l)+ex)*(N(x.w)+ex):0)+N(x.l)*N(x.w)+2*(N(x.l)+N(x.w))*N(x.h)),0);
 const out=[];const add=(id,n,u,q,note)=>{if(q>0)out.push({id,n,u,q:r2(q),note})};
 add('c_bl','فرشة نظافة تحت القواعد والميدات','م²',blf+blt,'بزيادة '+Math.round(p*100)+' سم من كل ناحية');
 for(const d of G)add('c_'+d.k,'خرسانة: '+d.n,d.u,T[d.k]);
 add('c_pe','بولي إيثيلين تحت الأرضية','م²',T.sg);add('c_bi','عزل بيتومين للقواعد','م²',bit,'أعلى القاعدة وجوانبها وفرشتها، من غير خصم الميدات');
 return{T,out}}
/* لصق من الإكسل: اسم ثم أرقام */
function paste(d,txt){const A=[];let bad=0;for(const l of String(txt).replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/٫/g,'.').split(/\r?\n/)){if(!l.trim())continue;const c=l.includes('\t')?l.split('\t').map(x=>x.trim()).filter(x=>x!==''):l.trim().split(/\s+/);const nm=[];while(c.length&&!/^\d+(\.\d+)?$/.test(c[0]))nm.push(c.shift());const v=c.filter(x=>/^\d+(\.\d+)?$/.test(x)).map(Number);const need=d.a?3:4;if(v.length<need){bad++;continue}A.push(d.a?{n:nm.join(' '),q:v[0],l:v[1],h:v[2]}:{n:nm.join(' '),q:v[0],l:v[1],w:v[2],h:v[3],...(d.k==='tb'&&v[4]!=null?{g:v[4]}:{})})}return{A,bad}}
/* مساعدة من المسقط: أعمدة بمقاساتها، ومساحة الدور شاملة حوائطه */
function cols(det,f){const m={};for(const c of det.cs||[])if(c[2]===f){const k=c[0].toFixed(2)+'x'+c[1].toFixed(2);(m[k]=m[k]||{l:c[0],w:c[1],q:0}).q++}return Object.values(m).sort((a,b)=>b.q-a.q)}
function area(C,f){const s=C.rows.filter(r=>r.r.f===f&&r.c.k!=='ext').reduce((s,r)=>s+r.A,0);return r2(s+C.mas.filter(m=>m.f===f&&m.s!=='o').reduce((s,m)=>s+m.L*m.t,0))}
g.Conc={G,calc,row,paste,cols,area};if(typeof module!=='undefined')module.exports=g.Conc})(typeof window!=='undefined'?window:globalThis);
