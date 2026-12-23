/* Az app fájljait elteszi, hogy internet nélkül is induljon. A VALTOZAT-ot a proba/kiad.js írja át.
   A github.io címen más app is lehet: csak a saját ("futoedzo-") tárunkhoz nyúlunk. */
const VALTOZAT='f073a25f7d',T='futoedzo-'+VALTOZAT;const F=['./','stilus.css','tema.js','mag.js','tar.js','edzes.js','nezet.js','adatkezeles.html','manifest.webmanifest','ikonok/192.png','ikonok/180.png','betuk/archivo-latin-wdth-normal.woff2','betuk/archivo-latin-ext-wdth-normal.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(T).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('futoedzo-')&&x!=T).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('message',e=>{if(e.data=='frissits')skipWaiting()});
addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(registration.scope))return;e.respondWith(caches.open(T).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(v=>{if(v.ok)e.waitUntil(c.put(e.request,v.clone()));return v}))))});
