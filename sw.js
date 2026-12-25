// Nimmt Fotos entgegen, die über das Teilen-Menü kommen
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
 if(e.request.method!=='POST'||!new URL(e.request.url).pathname.endsWith('/teilen'))return;
 e.respondWith((async()=>{
  const f=(await e.request.formData()).get('foto');
  if(f&&f.size)await(await caches.open('geteilt')).put('foto',new Response(f));
  return Response.redirect('app.html?geteilt',303)})())});
