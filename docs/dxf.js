/* قارئ DXF نصي: بديل لما قارئ الأوتوكاد ما يعرفش يفتح الملف. بيطلع نفس شكل البيانات */
(function(g){
function parse(txt){const L=txt.split(/\r\n|\r|\n/),n=L.length;const T=[];for(let i=0;i+1<n;i+=2){const c=parseInt(L[i],10);if(Number.isNaN(c)){i--;continue}T.push([c,L[i+1]])}
 const db={header:{},tables:{BLOCK_RECORD:{entries:[]},LAYER:{entries:[]}}};let i=0;const R=Math.PI/180;
 const ent=()=>{/* T[i] = 0,TYPE */const type=T[i][1].trim();i++;const C=[];while(i<T.length&&T[i][0]!==0){C.push(T[i]);i++}return{type,C}};
 const f=(C,c)=>{const q=C.find(z=>z[0]===c);return q?parseFloat(q[1]):undefined},s=(C,c)=>{const q=C.find(z=>z[0]===c);return q?q[1].trim():undefined},pt=(C,c)=>{const x=f(C,c),y=f(C,c+10);return x==null?null:{x,y:y||0,z:f(C,c+20)||0}};
 const base=(e,C)=>{e.layer=s(C,8)||'0';const v=f(C,60);if(v)e.isVisible=false;const z=f(C,230);if(z!=null)e.extrusionDirection={x:f(C,210)||0,y:f(C,220)||0,z};e.paper=f(C,67)===1;return e};
 const verts=C=>{const V=[];let q=null;for(const[c,v]of C){if(c===10){q={x:parseFloat(v),y:0,bulge:0};V.push(q)}else if(c===20&&q)q.y=parseFloat(v);else if(c===42&&q)q.bulge=parseFloat(v)}return V};
 function read(end){const out=[];while(i<T.length){const t=T[i][1].trim();if(T[i][0]===0&&end.includes(t))break;const{type,C}=ent();const e=base({type},C);
  switch(type){case'LINE':e.startPoint=pt(C,10);e.endPoint=pt(C,11);if(!e.startPoint||!e.endPoint)continue;break;
  case'LWPOLYLINE':e.vertices=verts(C);e.flag=(f(C,70)||0)&1;break;
  case'POLYLINE':{const fl=f(C,70)||0;e.vertices=[];while(i<T.length&&T[i][0]===0&&T[i][1].trim()==='VERTEX'){const q=ent().C;const p=pt(q,10);if(p&&!((f(q,70)||0)&16))e.vertices.push({x:p.x,y:p.y,bulge:f(q,42)||0})}if(i<T.length&&T[i][1].trim()==='SEQEND')ent();if(fl&(16|64))continue;e.type='POLYLINE_2D';e.flag=fl&1;break}
  case'CIRCLE':case'ARC':e.center=pt(C,10);e.radius=f(C,40);if(!e.center||!e.radius)continue;e.startAngle=(f(C,50)||0)*R;e.endAngle=(f(C,51)||0)*R;break;
  case'ELLIPSE':e.center=pt(C,10);e.majorAxisEndPoint=pt(C,11);e.axisRatio=f(C,40);e.startAngle=f(C,41)||0;e.endAngle=f(C,42)||2*Math.PI;break;
  case'TEXT':case'ATTRIB':case'ATTDEF':e.text=s(C,1)||'';e.startPoint=pt(C,10);e.endPoint=pt(C,11);e.halign=f(C,72)||0;e.valign=f(C,73)||f(C,74)||0;e.textHeight=f(C,40);break;
  case'MTEXT':e.text=C.filter(q=>q[0]===3||q[0]===1).map(q=>q[1]).join('');e.insertionPoint=pt(C,10);e.textHeight=f(C,40);break;
  case'SOLID':case'TRACE':e.corner1=pt(C,10);e.corner2=pt(C,11);e.corner3=pt(C,12);e.corner4=pt(C,13);break;
  case'DIMENSION':e.subDefinitionPoint1=pt(C,13);e.subDefinitionPoint2=pt(C,14);e.measurement=f(C,42);if(!(e.measurement>0)&&e.subDefinitionPoint1&&e.subDefinitionPoint2)e.measurement=Math.hypot(e.subDefinitionPoint1.x-e.subDefinitionPoint2.x,e.subDefinitionPoint1.y-e.subDefinitionPoint2.y);e.text=s(C,1)||'';break;
  case'LEADER':e.vertices=verts(C);break;
  case'INSERT':{e.name=s(C,2);e.insertionPoint=pt(C,10)||{x:0,y:0};e.xScale=f(C,41)||1;e.yScale=f(C,42)||1;e.rotation=(f(C,50)||0)*R;e.attribs=[];while(i<T.length&&T[i][0]===0&&T[i][1].trim()==='ATTRIB'){const q=ent();const a=base({type:'ATTRIB'},q.C);a.text=s(q.C,1)||'';a.startPoint=pt(q.C,10);a.endPoint=pt(q.C,11);a.halign=f(q.C,72)||0;a.valign=f(q.C,74)||0;a.textHeight=f(q.C,40);a.ownerBlockRecordSoftId='i'+i;a.own=e;e.attribs.push(a)}if(i<T.length&&T[i][0]===0&&T[i][1].trim()==='SEQEND')ent();for(const a of e.attribs){a.ownerBlockRecordSoftId='i'+out.length+'_'+e.name;delete a.own}break}
  default:if(!/^(HATCH|MLINE|SPLINE|POINT)$/.test(type))continue}out.push(e)}return out}
 const ms={name:'*MODEL_SPACE',entities:[]},ps={name:'*PAPER_SPACE',entities:[]};
 while(i<T.length){if(T[i][0]!==0){i++;continue}const t=T[i][1].trim();if(t!=='SECTION'){i++;continue}i++;const nm=T[i]&&T[i][0]===2?T[i][1].trim():'';i++;
  if(nm==='HEADER'){while(i<T.length&&T[i][0]!==0){if(T[i][0]===9){const k=T[i][1].trim().slice(1);if(T[i+1]&&T[i+1][0]!==9)db.header[k]=parseFloat(T[i+1][1])}i++}}
  else if(nm==='TABLES'){while(i<T.length&&!(T[i][0]===0&&T[i][1].trim()==='ENDSEC')){if(T[i][0]===0&&T[i][1].trim()==='LAYER'){const{C}=ent();const c=f(C,62),q=f(C,70)||0;db.tables.LAYER.entries.push({name:s(C,2),off:c<0,frozen:!!(q&1)})}else i++}}
  else if(nm==='BLOCKS'){while(i<T.length&&!(T[i][0]===0&&T[i][1].trim()==='ENDSEC')){if(T[i][0]===0&&T[i][1].trim()==='BLOCK'){const{C}=ent();const b={name:s(C,2),basePoint:pt(C,10)||{x:0,y:0},entities:read(['ENDBLK','ENDSEC'])};if(/^\*model_space$/i.test(b.name))ms.entities.push(...b.entities);else if(/^\*paper_space/i.test(b.name))ps.entities.push(...b.entities);else db.tables.BLOCK_RECORD.entries.push(b)}else i++}}
  else if(nm==='ENTITIES'){for(const e of read(['ENDSEC']))(e.paper?ps:ms).entities.push(e)}}
 db.tables.BLOCK_RECORD.entries.push(ms,ps);return db}
function decode(buf){const u=new Uint8Array(buf);let t=new TextDecoder('utf-8').decode(u);if(t.slice(0,22).startsWith('AutoCAD Binary DXF'))return null;const m=t.slice(0,4000).match(/\$DWGCODEPAGE\s+3\s+ANSI_(\d+)/i),v=t.match(/\$ACADVER\s+1\s+AC(\d+)/);if(m&&v&&+v[1]<1021)try{t=new TextDecoder('windows-'+m[1]).decode(u)}catch{}return t.replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16)))}
g.Dxf={parse,decode,read(buf){const t=decode(buf);return t&&parse(t)}};if(typeof module!=='undefined')module.exports=g.Dxf;
})(typeof window!=='undefined'?window:globalThis);
