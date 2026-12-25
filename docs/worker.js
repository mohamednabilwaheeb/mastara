/* مسار منفصل للقراءة، عشان الصفحة تفضل بترد وهو شغال */
self.window=self;self.document={baseURI:/^blob/.test(self.location.href)?'https://mastara.invalid/':self.location.href};
importScripts('core.js','dxf.js','stair.js','walls.js','detect.js','und.js','mep.js','svc.js','str.js','elev.js','ext.js','read.js');
const o={msg:t=>postMessage({m:t}),wait:async()=>{},load:async s=>importScripts(s)};
onmessage=async e=>{const{id,op,a}=e.data;try{const r=await Rd.ops[op](a,o);const T=[];for(const x of[r,r&&r.c])if(x&&x.fl)T.push(...Rd.bufs(x.fl));postMessage({id,r},T)}catch(x){postMessage({id,e:String(x&&x.message||x)})}};
postMessage({ready:1});
