// Legt alle Dateien aufs Handy, damit das Spiel ohne Internet läuft. VERSION setzt bauen.js.
const VERSION='muerbow-2b46cfce37', DATEIEN=["./","index.html","bauwerke.js","flur.js","gemeinde.js","ereignisse.js","spiel.js","motive.js","haeuser.js","karte.js","ton.js","app.js","app.webmanifest","symbol-180.png","symbol-192.png","symbol-512.png","schrift/asap-latin-400-normal.woff2","schrift/asap-latin-600-normal.woff2","schrift/asap-latin-700-normal.woff2","schrift/oleo-script-latin-700-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(DATEIEN.map(d=>new Request(d,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('muerbow-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'))||fetch(e.request))); });
