const CACHE="casebook-v1",FILES=["./","index.html","pptxgen.bundle.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
// Serve the saved copy at once; fetch a newer one for next time when online.
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const fresh=fetch(e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(e.request,r.clone());return r});
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});
