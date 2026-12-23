(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  // Keep the browser's native installation affordance; no disruptive prompt.
  const register = () => navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(error => console.warn('Portfolio app registration:', error));
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, {once: true});
})();
