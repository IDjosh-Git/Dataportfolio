const PUBLIC_ROUTES = new Set(['/', '/index.html', '/profile.html', '/projects.html', '/certifications.html', '/contact.html']);
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Never cache or intercept private Studio, authentication, API, AI or third-party requests.
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin || !PUBLIC_ROUTES.has(url.pathname) || url.search) return;
  event.respondWith(fetch(request).catch(() => new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b070a"><title>Portfolio offline</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b070a;color:#fff;font:16px system-ui,sans-serif}main{max-width:28rem;padding:2rem}small{color:#ffa35e;letter-spacing:.1em}a{color:#0b070a;background:#ffa35e;padding:.8rem 1rem;border-radius:.6rem;display:inline-block;text-decoration:none;font-weight:700}p{line-height:1.6;color:#d1c6c1}</style></head><body><main><small>DATA PORTFOLIO</small><h1>You are offline.</h1><p>Reconnect to view the latest projects, profile and certifications.</p><a href="/">Try again</a></main></body></html>',
    {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}}
  )));
});
