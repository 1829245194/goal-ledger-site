const BASE='/goal-ledger-site/',PREFIX='goal-ledger-_goal_ledger_site_-',CACHE=PREFIX+'81-543fa99222a763',CORE=["/goal-ledger-site/","/goal-ledger-site/index.html","/goal-ledger-site/icon.svg","/goal-ledger-site/icon-192.png","/goal-ledger-site/icon-512.png","/goal-ledger-site/manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(CORE.map(async path=>{
  const r=await fetch(path,{cache:'reload'});
  if(!r.ok)throw Error('Missing asset');
  if((path===BASE||path===BASE+'index.html')&&!(await r.clone().text()).includes('name="app-release" content="8.1" data-shell="v8-personal"'))throw Error('Inconsistent deployment');
  await cache.put(path,r)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASE))return;
 if(e.request.mode==='navigate'){
  const key=BASE+'index.html';
  e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(async()=> (await caches.open(CACHE)).match(key,{ignoreVary:true})));return
 }
 if(CORE.includes(u.pathname))e.respondWith((async()=>{
  const c=await caches.open(CACHE),hit=await c.match(u.pathname,{ignoreVary:true});
  if(hit)return hit;
  const r=await fetch(e.request);
  if(r.ok)try{await c.put(u.pathname,r.clone())}catch{}
  return r
 })())
})
