/* Keep the mobile assistant visible without changing its fixed viewport position. */
(() => {
  'use strict';
  const contact = document.getElementById('contact');
  if (!contact || !('IntersectionObserver' in window)) return;
  const launcher = document.getElementById('aiLauncher');
  const mobile = window.matchMedia('(max-width: 760px)');
  let contactVisible = false;
  const update = () => {
    const inline = mobile.matches && contactVisible;
    document.body.classList.toggle('v47-contact-ai-inline', inline);
    if (!launcher) return;
    if (inline) {
      launcher.style.setProperty('opacity', '1', 'important');
      launcher.style.setProperty('visibility', 'visible', 'important');
      launcher.style.setProperty('pointer-events', 'auto', 'important');
    } else {
      for (const property of ['opacity', 'visibility', 'pointer-events']) {
        launcher.style.removeProperty(property);
      }
    }
  };
  const observer = new IntersectionObserver((entries) => {
    contactVisible = entries.some((entry) => entry.isIntersecting);
    update();
  }, {threshold: 0, rootMargin: '0px 0px -8px 0px'});
  observer.observe(contact);
  if (mobile.addEventListener) mobile.addEventListener('change', update);
  else if (mobile.addListener) mobile.addListener(update);
})();