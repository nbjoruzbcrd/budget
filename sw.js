const V='tqz-shell-v4',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method==='POST')return;if(u.pathname.endsWith('app.enc')||u.pathname.endsWith('lic.json'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&e.request.method==='GET'){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):new Response('',{status:404})))))});

/* קבלת קבצים מ"שתף" באנדרואיד: נשמרים ב-IndexedDB ואז הדף נפתח עם ?shared (התוכנה קולטת אותם). */
function shareSave(list){return new Promise((res,rej)=>{const r=indexedDB.open('tqz-share',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{autoIncrement:true});r.onerror=()=>rej(r.error);r.onsuccess=()=>{const t=r.result.transaction('f','readwrite'),st=t.objectStore('f');list.forEach(x=>st.add(x));t.oncomplete=()=>res();t.onerror=()=>rej(t.error)}})}
async function shareHandle(req){
 try{const fd=await req.formData(),out=[];
  for(const f of fd.getAll('files')){if(f&&typeof f!=='string'&&f.size>0&&f.size<=20e6)out.push({name:f.name,type:f.type,buf:await f.arrayBuffer(),t:Date.now()})}
  if(out.length)await shareSave(out)}catch(e){}
 return Response.redirect('./?shared=1',303)}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share-target')){e.respondWith(shareHandle(e.request))}});
