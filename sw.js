const CACHE='tea-timer-45277a1fdd75';
const local=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(local.map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=await caches.keys();
 await Promise.all(old.filter(k=>k!==CACHE&&(/^tea-v[1-4]$/.test(k)||k.startsWith('tea-timer-'))).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
 const key=new URL(request.url);key.search='';
 if(!local.some(path=>new URL(path,self.registration.scope).href===key.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request,{cache:'no-cache'});
   if(response.ok){
    const copy=response.clone();
    try{await cache.put(key.href,copy)}catch{}
    return response;
   }
   return await cache.match(key.href)||response;
  }catch{return await cache.match(key.href)||Response.error()}
 })());
});
