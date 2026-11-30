const CACHE='donut-king-v7';
const ASSETS=['./','index.html','music.mp3','manifest.webmanifest','icon-192.png','icon-512.png',
'chars/courier.webp',
'chars/critic_angry.webp',
'chars/critic_happy.webp',
'chars/critic_neutral.webp',
'chars/grandma_angry.webp',
'chars/grandma_happy.webp',
'chars/grandma_neutral.webp',
'chars/kid_angry.webp',
'chars/kid_happy.webp',
'chars/kid_neutral.webp',
'chars/rabbi_angry.webp',
'chars/rabbi_happy.webp',
'chars/rabbi_neutral.webp',
'chars/soldier_angry.webp',
'chars/soldier_happy.webp',
'chars/soldier_neutral.webp',
'chars/street_angry.webp',
'chars/street_happy.webp',
'chars/street_neutral.webp',
'chars/tourist_angry.webp',
'chars/tourist_happy.webp',
'chars/tourist_neutral.webp',
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const url=new URL(r.url);
  // the page itself: network first so updates arrive, cache as fallback for offline
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
  // everything else (images, music, Google fonts): cache first
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
});
