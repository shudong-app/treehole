const C='treehole-v270',M='treehole-media-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./apple-touch-icon.png','./gate-bg.webp?v270','./gate-title.webp','./bgm.js?v270','./radio-sleep.js?v270','./pet.js?v270','./cat.png','./cat-head.webp?v270','./qian.js?v270','./box.js?v270','./dream.js?v270','./peek.js?v270','./profile.js?v270','./wanqing.webp?v270'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(Promise.all([caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==M).map(k=>caches.delete(k)))),caches.open(M).then(async c=>{const ks=await c.keys();await Promise.all(ks.filter(k=>/\/sleep\/[a-z]+128\.mp3$/.test(k.url)).map(k=>c.delete(k)))})]).then(()=>self.clients.claim()))}); /* v270 清v269被旧文件污染的*128缓存 */
/* v270 自然声最优:128kbps/120秒/*128b.mp3新文件名(避开v269 *128文件未补传、回退旧文件污染缓存)。
   未缓存:Range请求直接透传新加坡服务器流式先播(不等整段),同时后台整段下载存入持久media缓存M;
   已缓存:本地整段切片回206,loop/断网可听。回退GitHub Pages旧80k只流式播、不入缓存,防再次污染新文件名。
   activate时清掉被污染的*128.mp3旧缓存条目。 */
const sleepInflight={};
function sleepCacheFill(key){
  if(sleepInflight[key])return sleepInflight[key];
  sleepInflight[key]=(async()=>{
    const r=await fetch(key);
    if(!r.ok)throw new Error('sleep fill '+r.status);
    const cache=await caches.open(M);
    await cache.put(key,r);
    const sk=(await cache.keys()).filter(k=>k.url.includes('/sleep/'));
    if(sk.length>18)await Promise.all(sk.slice(0,sk.length-18).map(k=>cache.delete(k)));
  })().catch(()=>{}).finally(()=>{delete sleepInflight[key]});
  return sleepInflight[key];
}
async function sleepFetch(req,ev){
  const cache=await caches.open(M);
  const key=req.url.split('?')[0];
  const hit=await cache.match(key,{ignoreVary:true});
  if(!hit){
    const fill=sleepCacheFill(key);
    if(ev&&ev.waitUntil)ev.waitUntil(fill);
    let r=null;
    try{r=await fetch(req)}catch(e){}
    if(r&&(r.ok||r.status===206))return r;
    const fn=key.split('/').pop().replace(/128b?\.mp3$/,'.mp3');
    const fb=new URL('./sleep/'+fn,self.location.href).href;
    const range=req.headers.get('range');
    return fetch(fb,range?{headers:{Range:range}}:undefined);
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
    e.respondWith(sleepFetch(e.request,e).catch(()=>fetch(e.request)));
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
