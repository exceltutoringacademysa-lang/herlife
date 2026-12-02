// Cache public application shell only; never cache private API responses.
const CACHE_NAME='herlife-static-v3';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 const root=new URL('./',self.registration.scope);
 const response=await fetch(root,{cache:'reload'});
 if(!response.ok)throw Error('Shell unavailable');
 const html=await response.clone().text();
 await cache.put(root,response);
 const assets=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>new URL(m[1],root)).filter(u=>u.origin===root.origin&&u.pathname.includes('/assets/'));
 await cache.addAll([...new Set(assets.map(u=>u.href))]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('herlife-static-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),root=new URL('./',self.registration.scope);
 if(req.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 if(req.mode==='navigate'){
 event.respondWith((async()=>{try{const res=await fetch(req,{cache:'no-cache'});if(!res.ok)throw Error('Navigation unavailable');const cache=await caches.open(CACHE_NAME);const html=await res.clone().text();const assets=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>new URL(m[1],root)).filter(u=>u.origin===root.origin&&u.pathname.startsWith(root.pathname+'assets/'));try{await cache.addAll([...new Set(assets.map(u=>u.href))]);await cache.put(root,res.clone());}catch{}return res;}catch{return (await caches.open(CACHE_NAME)).match(root).then(r=>r||Response.error());}})());return;
 }
 const relative=url.pathname.slice(root.pathname.length);
 if(!relative.startsWith('assets/')&&!['icon.svg','icon-maskable.svg','favicon.svg','manifest.webmanifest'].includes(relative))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok&&res.type==='basic')await cache.put(req,res.clone());return res;})());
});
