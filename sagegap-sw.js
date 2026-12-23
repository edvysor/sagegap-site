/* Homepage shell only. Other SageGap routes, API/form requests and the Ed Answer Key app are not intercepted. */
const CACHE='sagegap-home-shell-v2';
const allowed=new Set(['/','/index.html','/manifest.webmanifest','/favicon-512x512.png','/sagegap-app/icon-192.png','/sagegap-app/icon-maskable-512.png','/sagegap-app/icon-192-v2.png','/sagegap-app/icon-512-v2.png','/sagegap-app/icon-1024-v2.png','/sagegap-app/icon-maskable-512-v2.png','/sagegap-app/icon-maskable-1024-v2.png','/sagegap-app/icon-180-v2.png','/sagegap-app/install.css','/sagegap-app/install.js']);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sagegap-home-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!allowed.has(u.pathname))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const res=await fetch(r);
   if(res.ok&&res.type==='basic'&&!res.redirected)await c.put(r,res.clone());
   return res;
  }catch(err){
   const saved=await c.match(r);
   if(saved)return saved;
   if(r.mode==='navigate')return new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>SageGap</title><body style="font:18px system-ui;background:#fbfaf7;padding:32px"><h1>SageGap</h1><p>You are offline. Reconnect to continue.</p><button onclick="location.reload()">Try again</button></body>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
   return Response.error();
  }
 })());
});
