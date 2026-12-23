const C='treehole-v243',M='treehole-media-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./apple-touch-icon.png','./gate-bg.webp','./gate-title.webp','./bgm.js?v243','./radio-sleep.js?v243','./pet.js?v243','./cat.png','./cat-head.webp?v243','./qian.js?v243','./box.js?v243','./dream.js?v243','./peek.js?v243'])).then(()=>self.skipWaiting()))});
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
  if(e.request.url.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js')){e.respondWith(caches.open(C).then(async cache=>{const hit=await cache.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)cache.put(e.request,r.clone());return r}));return}
  if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('gate-bg.webp')||u.pathname.endsWith('gate-title.webp')||u.pathname.endsWith('cat.png')||u.pathname.endsWith('cat-head.webp')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  // 网络优先，但最多等 3 秒：国内网络慢/卡住时先用缓存打开，不再卡在进入动画；
  // 网络回来后仍更新缓存，下次打开就是新版。无缓存时继续等网络。
  const net=fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r});
  e.respondWith(Promise.race([
    net,
    new Promise(res=>setTimeout(()=>res(null),700)).then(async()=>{
      const hit=await caches.match(e.request);
      return hit||net;
    })
  ]).catch(()=>caches.match(e.request)));
});
