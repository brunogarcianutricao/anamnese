const V='anamnese-v13';
const CORE=['./','./index.html','./manifest.webmanifest','./tbca.js','./plano.js','./icon-192.png','./icon-512.png','./apple-touch-icon.png',
 './idoso/','./idoso/index.html','./crianca/','./crianca/index.html','./adulto/','./adulto/index.html',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
// apaga só caches antigos deste app (anamnese-v*, e os das fichas separadas de antes)
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^anamnese-(v\d|crianca-|adulto-)/.test(k)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  // página: rede primeiro (pega atualizações), cache se offline
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(async()=>{
   const m=await caches.match(r,{ignoreSearch:true});if(m)return m;
   if(r.mode==='navigate'){const dir=u.pathname.endsWith('/')?u.pathname:u.pathname.replace(/[^/]*$/,'');return (await caches.match(dir+'index.html'))||(await caches.match(dir))||caches.match('./index.html')}
   return Response.error()}));
 }else if(/(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname)){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
 }
});
