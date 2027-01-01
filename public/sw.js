const PUBLIC_ROUTES = new Set(['/', '/index.html', '/profile.html', '/projects.html', '/certifications.html', '/contact.html', '/case-study.html', '/videos.html', '/questions.html']);
const STATIC_CACHE = 'portfolio-delivery-v1';
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Content-hashed static assets are immutable and safe for repeat visits.
  if (request.method === 'GET' && url.origin === self.location.origin && /^\/delivery\/[\w-]+-[a-f0-9]{16}\.(?:css|js|webp)$/.test(url.pathname) && !url.search) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const existing = await cache.match(request);
      if(existing)return existing;
      const response = await fetch(request);
      if(response.ok)await cache.put(request,response.clone());
      const entries=await cache.keys();
      if(entries.length>60)await Promise.all(entries.slice(0,entries.length-60).map(key=>cache.delete(key)));
      return response;
    })());
    return;
  }
  // Never cache or intercept private Studio, authentication, API, AI or third-party requests.
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin || !PUBLIC_ROUTES.has(url.pathname) || url.search) return;
  event.respondWith(fetch(request,{cache:'no-store'}).catch(() => new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b070a"><title>Portfolio offline</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b070a;color:#fff;font:16px system-ui,sans-serif}main{max-width:28rem;padding:2rem}small{color:#ffa35e;letter-spacing:.1em}a{color:#0b070a;background:#ffa35e;padding:.8rem 1rem;border-radius:.6rem;display:inline-block;text-decoration:none;font-weight:700}p{line-height:1.6;color:#d1c6c1}</style></head><body><main><small>DATA PORTFOLIO</small><h1>You are offline.</h1><p>Reconnect to view the latest projects, profile and certifications.</p><a href="/">Try again</a></main></body></html>',
    {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}}
  )));
});
