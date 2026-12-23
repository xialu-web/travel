const CACHE='seoul-journal-v4';
const PRECACHE=['./','./index.html','./journal.css','./journal-core.js','./journal-ui.js','./manifest.webmanifest','./assets/seoul-cover.svg','./assets/seoul-icon.svg','./assets/seoul-icon-192.png','./assets/seoul-icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('seoul-journal-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET'||u.pathname.endsWith('/api/journal'))return;
 e.respondWith(fetch(e.request).then(res=>{
  if(res.ok&&res.type==='basic'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
  return res;
 }).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('./index.html'))));
});
