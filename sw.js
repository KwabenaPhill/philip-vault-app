const CACHE='philip-vault-v28.0';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png?v=26','./icons/icon-512.png?v=26','./icons/icon-maskable-512.png?v=26','./icons/c-clip.webp','./icons/c-bars.webp','./fonts/figtree-latin-wght-normal.woff2'];
const MINE=k=>k.indexOf('philip-vault-')===0;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>MINE(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const keep=(q,r)=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c)).catch(()=>{});}return r;};
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url);if(u.origin!==self.location.origin||/version\.json$/.test(u.pathname))return; // the version check always asks the internet
  // pictures and letters: straight from the phone
  if(/\/(icons|fonts)\//.test(u.pathname)){e.respondWith(caches.open(CACHE).then(c=>c.match(q)).then(m=>m||fetch(q).then(r=>keep(q,r))));return;}
  // the app itself: the newest one, or the saved one when the internet is slow or off
  const saved=()=>caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(m=>m||c.match('./index.html')));
  e.respondWith(new Promise(ok=>{let done=0;const f=r=>{if(!done&&r){done=1;ok(r);}};
    const t=setTimeout(()=>saved().then(f),3500);
    fetch(q.mode==='navigate'?new Request(q.url,{cache:'no-cache',credentials:'same-origin'}):q).then(r=>{clearTimeout(t);keep(q,r);f(r);}).catch(()=>{clearTimeout(t);saved().then(m=>f(m||Response.error()));});}));
});
