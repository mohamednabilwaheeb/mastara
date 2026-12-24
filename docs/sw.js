// يشتغل بدون نت بعد أول فتحة: النت الأول، ولو مش متاح ناخد المحفوظ
const C='mastara-10',F=['./','index.html','core.js','stair.js','walls.js','detect.js','conc.js','mep.js','svc.js','str.js','calc.js','xlsx.js','model3.js','app.js','three.min.js','glue.js','libredwg.js','dwgwasm.js','fonts/ar400.woff2','fonts/ar700.woff2','fonts/la400.woff2','fonts/la700.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('mastara-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('.apk')||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
