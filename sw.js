const C='treehole-v2',M='treehole-media-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./apple-touch-icon.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==M).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  // 照片缓存：签名链接的 token 每小时变，用不带 token 的路径做缓存键，图片只下载一次
  if(u.pathname.includes('/storage/v1/object/sign/')){
    const key=u.origin+u.pathname;
    e.respondWith(caches.open(M).then(async cache=>{
      const hit=await cache.match(key);
      if(hit)return hit;
      const r=await fetch(e.request);
      const type=r.headers.get('content-type')||'';
      if(r.ok&&type.startsWith('image/')){
        cache.put(key,r.clone());
        const keys=await cache.keys();
        if(keys.length>200)await Promise.all(keys.slice(0,keys.length-200).map(k=>cache.delete(k)));
      }
      return r;
    }).catch(()=>fetch(e.request)));
    return;
  }
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
});
