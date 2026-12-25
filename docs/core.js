/* نواة الحصر: تسطيح الرسم + اكتشاف الغرف + الفتحات */
(function(g){
const ln=s=>{s=String(s||'0');const i=s.lastIndexOf('$');return i>=0?s.slice(i+1):s};
const clean=t=>String(t==null?'':t).replace(/%%[uUoOkK]/g,'').replace(/%%[dD]/g,'°').replace(/\\P/g,' ').replace(/\\[A-Za-z][^;\\{}]*;/g,'').replace(/\\[LlOoKk]/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
function mul(a,b){return[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]}
const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const neg=e=>e.extrusionDirection&&e.extrusionDirection.z<-0.5;
const FL=[-1,0,0,1,0,0];
function flatten(db){
  const blocks={},off={};
  for(const b of db.tables.BLOCK_RECORD.entries)blocks[b.name]=b;
  for(const l of db.tables.LAYER.entries)if(l.off||l.frozen)off[l.name]=1;
  const ms=Object.values(blocks).find(b=>/^\*model_space$/i.test(b.name));
  const segs=[],texts=[],layers={},leads=[],ins=[],arcs=[],dims=[],fills=[];let n=0;
  const add=(L,p,q)=>{if(!isFinite(p[0]+p[1]+q[0]+q[1])||n>900000)return;if(Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])<1e-9)return;n++;segs.push(inh?{l:L,a:p[0],b:p[1],c:q[0],d:q[1],i:1}:{l:L,a:p[0],b:p[1],c:q[0],d:q[1]});layers[L]=(layers[L]||0)+1};
  const arc=(L,m,cx,cy,rx,s,e,ry,rot)=>{ry=ry==null?rx:ry;rot=rot||0;while(e<=s)e+=2*Math.PI;const k=Math.max(6,Math.ceil((e-s)/0.22));let pr=null;for(let i=0;i<=k;i++){const t=s+(e-s)*i/k,u=rx*Math.cos(t),v=ry*Math.sin(t);const p=ap(m,cx+u*Math.cos(rot)-v*Math.sin(rot),cy+u*Math.sin(rot)+v*Math.cos(rot));if(pr)add(L,pr,p);pr=p}};
  const note=(L,m,cx,cy,r,s,sw,n0)=>{const c=ap(m,cx,cy),p=ap(m,cx+r*Math.cos(s),cy+r*Math.sin(s)),q=ap(m,cx+r*Math.cos(s+sw),cy+r*Math.sin(s+sw));if(arcs.length<20000)arcs.push({l:L,x:c[0],y:c[1],r:Math.hypot(p[0]-c[0],p[1]-c[1]),p,q,w:Math.abs(sw),s:n0,e:segs.length});for(let i=n0;i<segs.length;i++)segs[i].v=1};
  const pl=(L,m,vs,closed)=>{const k=vs.length;const n0=segs.length;pl0(L,m,vs,closed,k);const cl=k>5&&vs.filter(v=>Math.abs(v.bulge||0)>.3).length>k*.6,bx=(closed&&k===4||k===5&&Math.hypot(vs[0].x-vs[4].x,vs[0].y-vs[4].y)<1e-6)&&!vs.some(v=>v.bulge);if(cl||bx)for(let i=n0;i<segs.length;i++)segs[i].i=segs[i].i||2};
  const pl0=(L,m,vs,closed,k)=>{for(let i=0;i<(closed?k:k-1);i++){const p=vs[i],q=vs[(i+1)%k];const b=p.bulge||0;
    if(Math.abs(b)<1e-6){add(L,ap(m,p.x,p.y),ap(m,q.x,q.y));continue}
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<1e-9)continue;const th=4*Math.atan(b),r=d/2/Math.sin(th/2),h=r*Math.cos(th/2);const cx=(p.x+q.x)/2-dy/d*h,cy=(p.y+q.y)/2+dx/d*h;const s=Math.atan2(p.y-cy,p.x-cx);const N=Math.max(4,Math.ceil(Math.abs(th)/0.25));let pr=p;const nb=segs.length;for(let j=1;j<=N;j++){const t=s+th*j/N;const c={x:cx+Math.abs(r)*Math.cos(t),y:cy+Math.abs(r)*Math.sin(t)};add(L,ap(m,pr.x,pr.y),ap(m,c.x,c.y));pr=c}note(L,m,cx,cy,Math.abs(r),r<0?s+Math.PI:s,th,nb)}};
  let inh=0;function walk(es,m,pL,dep){for(const e of es){if(e.isVisible===false||e.isVisible===0)continue;if(off[e.layer])continue;
    let L=ln(e.layer);inh=0;if((L==='0')&&pL){L=pL;inh=1}const mm=neg(e)?mul(m,FL):m;
    switch(e.type){
    case'LINE':add(L,ap(m,e.startPoint.x,e.startPoint.y),ap(m,e.endPoint.x,e.endPoint.y));break;
    case'LWPOLYLINE':pl(L,mm,e.vertices||[],!!((e.flag||0)&513&1)||!!((e.flag||0)&512));break;
    case'POLYLINE':case'POLYLINE2D':case'POLYLINE3D':case'POLYLINE_2D':pl(L,mm,(e.vertices||[]),!!((e.flag||0)&1));break;
    case'CIRCLE':{const n0=segs.length;arc(L,mm,e.center.x,e.center.y,e.radius,0,2*Math.PI);for(let i=n0;i<segs.length;i++)segs[i].v=1;break}
    case'ARC':{const n0=segs.length;arc(L,mm,e.center.x,e.center.y,e.radius,e.startAngle,e.endAngle);let w=e.endAngle-e.startAngle;while(w<=0)w+=2*Math.PI;note(L,mm,e.center.x,e.center.y,e.radius,e.startAngle,w,n0);break}
    case'MLINE':{const V=e.vertices||e.segments||[];for(let k=0;k<((V[0]||{}).lines||[]).length;k++){const Q=V.map(v=>{const o=((v.lines[k]||{}).parameters||(v.lines[k]||{}).segmentParams||[])[0]||0,p=v.vertex||v,d=v.miterDirection||v.miter||{x:0,y:0};return{x:p.x+d.x*o,y:p.y+d.y*o}});pl0(L,m,Q,!!((e.flag||e.flags||0)&2),Q.length)}break}
    case'SOLID':case'TRACE':{const c=[e.corner1,e.corner2,e.corner4,e.corner3].filter(Boolean);if(c.length>2&&fills.length<20000)fills.push({l:L,P:c.map(p=>ap(mm,p.x,p.y))});break}
    case'HATCH':{if(!(e.solidFill||/SOLID/i.test(e.patternName||e.hatchPatternName||'')||1))break;for(const b of e.boundaryPaths||[]){let Q=null;if(b.vertices)Q=b.vertices;else if(b.edges&&b.edges.every(g=>g.type===1||g.start&&g.end))Q=b.edges.map(g=>g.start);if(Q&&Q.length>2&&Q.length<400&&fills.length<20000)fills.push({l:L,n:e.patternName||e.hatchPatternName||'',P:Q.map(p=>ap(mm,p.x,p.y))})}break}
    case'DIMENSION':{const a=e.subDefinitionPoint1,b=e.subDefinitionPoint2;if(a&&b&&e.measurement>0&&dims.length<9000){dims.push({p:ap(m,a.x,a.y),q:ap(m,b.x,b.y),m:e.measurement*Math.hypot(m[0],m[1]),t:clean(e.text)})}break}
    case'ELLIPSE':{const a=e.majorAxisEndPoint;if(a){const r=Math.hypot(a.x,a.y);arc(L,m,e.center.x,e.center.y,r,e.startAngle||0,e.endAngle||2*Math.PI,r*(e.axisRatio||1),Math.atan2(a.y,a.x))}break}
    case'TEXT':case'ATTRIB':{const o=e.text&&typeof e.text==='object'?e.text:e;const t=clean(typeof e.text==='object'&&e.text?e.text.text:e.text);const p=(o.endPoint&&(o.halign||o.valign)&&(o.endPoint.x||o.endPoint.y))?o.endPoint:(o.startPoint||o.insertionPoint);if(t&&p){const q=ap(mm,p.x,p.y);texts.push({t,x:q[0],y:q[1],h:(o.textHeight||.1)*Math.hypot(m[0],m[1]),l:L,o:e.type==='ATTRIB'?e.ownerBlockRecordSoftId:null})}break}
    case'MTEXT':{const t=clean(e.text);const p=e.insertionPoint;if(t&&p){const q=ap(m,p.x,p.y);texts.push({t,x:q[0],y:q[1],h:(e.textHeight||.1)*Math.hypot(m[0],m[1]),l:L})}break}
    case'LEADER':{const v=(e.vertices||[]).map(p=>ap(m,p.x,p.y));if(v.length>1){leads.push([v[0],v[v.length-1]]);for(let i=1;i<v.length;i++)add(L,v[i-1],v[i])}break}
    case'INSERT':{if(dep>7)break;const b=blocks[e.name];const p=e.insertionPoint;const c=Math.cos(e.rotation||0),s=Math.sin(e.rotation||0),sx=e.xScale||1,sy=e.yScale||1;const bp=(b&&(b.basePoint||b.origin))||{x:0,y:0};
      const M=mul(mm,mul([c*sx,s*sx,-s*sy,c*sy,p.x,p.y],[1,0,0,1,-bp.x,-bp.y]));
      if(b&&b.entities&&ins.length<60000){const o=ap(M,bp.x,bp.y);ins.push({n:ln(e.name),l:L,x:o[0],y:o[1],d:dep,k:b.entities.length,s:segs.length});}const I=ins[ins.length-1];if(b&&b.entities)walk(b.entities.filter(x=>x.type!=='ATTDEF'),M,L,dep+1);if(I&&b&&b.entities)I.e=segs.length;
      if(e.attribs)walk(e.attribs,m,null,dep+1);break}
    }}}
  walk((ms.entities||[]).filter(e=>e.type!=='ATTRIB'),[1,0,0,1,0,0],null,0);
  /* عناوين الإطار من ورق الطباعة */
  const pt=[];{const N={s:segs.length,t:texts.length,a:arcs.length,d:dims.length,f:fills.length,i:ins.length,l:leads.length},n0=n,LY={...layers};for(const b of Object.values(blocks))if(/^\*paper_space/i.test(b.name)&&(b.entities||[]).length){try{walk(b.entities.filter(e=>/^(TEXT|MTEXT|INSERT|ATTRIB)$/.test(e.type)),[1,0,0,1,0,0],null,3)}catch{}for(const t of texts.splice(N.t))if(pt.length<900)pt.push({t:t.t,h:t.h,x:t.x,y:t.y});segs.length=N.s;arcs.length=N.a;dims.length=N.d;fills.length=N.f;ins.length=N.i;leads.length=N.l;n=n0}for(const k in layers)if(LY[k]==null)delete layers[k];else layers[k]=LY[k]}
  const h=db.header||{};return{pt,segs,texts,layers,leads,ins,arcs,dims,fills,hdr:{iu:+h.INSUNITS||0,lu:+h.LUNITS||0}};
}
g.Core={flatten,ln,clean};if(typeof module!=='undefined')module.exports=g.Core;
})(typeof window!=='undefined'?window:globalThis);
