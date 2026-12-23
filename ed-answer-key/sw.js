/* Scope is exclusively /ed-answer-key/. Network-first keeps new episodes fresh. */
const CACHE='eak-app-static-v2';
self.addEventListener('install',event=>{event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('eak-app-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const rel=u.pathname.slice(scope.pathname.length);
 if(!(r.mode==='navigate'||['index.html','conversations.json','install-app.js','install-app.css','manifest.webmanifest'].includes(rel)||rel.startsWith('assets/')))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try {
    const response=await fetch(r);
    if(response.ok&&response.type==='basic'&&!response.redirected) await cache.put(r,response.clone());
    return response;
  } catch (_) {
    const saved=await cache.match(r);
    if(saved)return saved;
    if(r.mode==='navigate')return new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Ed Answer Key</title><body style="font:18px system-ui;padding:32px;background:#fffaf5"><h1>The Ed Answer Key</h1><p>You are offline. Reconnect to listen and find conversations.</p><button onclick="location.reload()">Try again</button></body>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
    return Response.error();
  }
 })());
});
