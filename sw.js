const C='treehole-v269',M='treehole-media-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./apple-touch-icon.png','./gate-bg.webp?v269','./gate-title.webp','./bgm.js?v269','./radio-sleep.js?v269','./pet.js?v269','./cat.png','./cat-head.webp?v269','./qian.js?v269','./box.js?v269','./dream.js?v269','./peek.js?v269','./profile.js?v269','./wanqing.webp?v269'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==M).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* v268 自然声升128kbps新文件名(*128.mp3,避开已缓存64k版;旧缓存条目由18段上限淘汰)。v253 自然声放 Supabase 新加坡公开桶 sleep+本地缓存：原 GitHub Pages 境外托管、国内现拉会断。
   首次点播整段下载存入持久 media 缓存 M（强制更新/检查更新不清 M，跨版本保留），
   之后播放与 loop 循环全走本地、断网可听；同段并发请求共用一次下载。
   播放器发 Range 请求，按缓存整段切片回 206，URL 不变，电台/最近/上下首逻辑原样。 */
const sleepInflight={};
async function sleepFetch(req){
  const cache=await caches.open(M);
  const key=req.url.split('?')[0];
  let hit=await cache.match(key,{ignoreVary:true});
  if(!hit){
    if(!sleepInflight[key]){
      sleepInflight[key]=(async()=>{
        let r;
        try{r=await fetch(key);if(!r.ok)throw new Error('sleep fetch '+r.status)}
        catch(e){ /* v253 新加坡服务器拉不到时回退 GitHub Pages 原地址(80kbps旧文件仍在仓库) */
          const fn=key.split('/').pop().replace(/128\.mp3$/,'.mp3'); /* v268 回退GitHub Pages旧80k文件须去128后缀 */
          r=await fetch(new URL('./sleep/'+fn,self.location.href).href);
          if(!r.ok)throw e;
        }
        await cache.put(key,r.clone());
        const sk=(await cache.keys()).filter(k=>k.url.includes('/sleep/'));
        if(sk.length>18)await Promise.all(sk.slice(0,sk.length-18).map(k=>cache.delete(k)));
      })();
    }
    try{await sleepInflight[key]}finally{delete sleepInflight[key]}
    hit=await cache.match(key,{ignoreVary:true});
    if(!hit)throw new Error('sleep cache miss');
  }
  const range=req.headers.get('range');
  if(!range)return hit;
  const buf=await hit.arrayBuffer(),total=buf.byteLength;
  const m=/bytes=(\d*)-(\d*)/.exec(range);
  if(!m||total===0)return new Response(buf,{headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(total)}});
  let start,end;
  if(m[1]===''){const n=parseInt(m[2],10)||0;start=Math.max(0,total-n);end=total-1}
  else{start=parseInt(m[1],10);end=m[2]===''?total-1:Math.min(parseInt(m[2],10),total-1)}
  if(start>end||start>=total)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
  return new Response(buf.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/mpeg',
    'Content-Range':'bytes '+start+'-'+end+'/'+total,
    'Accept-Ranges':'bytes',
    'Content-Length':String(end-start+1),
    'Cache-Control':'public, max-age=31536000, immutable'
  }});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.pathname.includes('/sleep/')&&u.pathname.endsWith('.mp3')&&(u.origin===location.origin||u.pathname.includes('/storage/v1/object/public/sleep/'))){
    e.respondWith(sleepFetch(e.request).catch(()=>fetch(e.request)));
    return;
  }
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
        const keys=(await cache.keys()).filter(k=>!k.url.includes('/sleep/'));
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
