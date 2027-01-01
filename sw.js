// Cache a single copy of each app-shell resource for offline use.
const CACHE='port-arthur-v59';
const ASSETS=['./','./index.html','./manifest.webmanifest','./favicon.png','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const ROOT=new URL('./',self.location.href);
const SHELL=new URL('./index.html',ROOT).href;
const known=new Set(ASSETS.map(p=>new URL(p,ROOT).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('port-arthur-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const request=e.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin||!known.has(url.pathname))return;
 const key=request.mode==='navigate'||url.pathname===ROOT.pathname?SHELL:new URL(url.pathname,ROOT).href;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const r=await fetch(request);
   if(r.ok)try{await cache.put(key,r.clone())}catch{}
   return r;
  }catch{
   return await cache.match(key)||Response.error();
  }
 })());
});
