const C="tc-pwa-v5",F=["./","index.html","manifest.json","icono-iphone.png","icono-192.png","icono-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("tc-pwa-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const q=e.request;
  /* lo externo (nube, noticias, asistente) va directo: un fallo de red tiene que verse como fallo */
  if(q.method!=="GET"||new URL(q.url).origin!==location.origin)return;
  const nav=q.mode==="navigate";
  const saved=()=>caches.match(q).then(m=>m||(nav?caches.match("index.html"):undefined));
  const net=fetch(q,{cache:"reload"}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(q,c)))}return r});
  /* con mala cobertura, a los 4 s abre la copia guardada */
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(saved).then(m=>m||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(m=>m||Response.error())));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./")))});
