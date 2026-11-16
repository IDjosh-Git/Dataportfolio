/* On narrow screens, keep the launcher from covering contact cards or form fields.
   The contact section offers its own in-flow AI action; footer docking still wins. */
(() => {
  'use strict';
  const contact = document.getElementById('contact');
  if (!contact || !('IntersectionObserver' in window)) return;
  const mobile = window.matchMedia('(max-width: 760px)');
  let contactVisible = false;
  const update = () => document.body.classList.toggle('v47-contact-ai-inline', mobile.matches && contactVisible);
  const observer = new IntersectionObserver((entries) => {
    contactVisible = entries.some((entry) => entry.isIntersecting);
    update();
  }, {threshold: 0, rootMargin: '0px 0px -8px 0px'});
  observer.observe(contact);
  if (mobile.addEventListener) mobile.addEventListener('change', update);
  else if (mobile.addListener) mobile.addListener(update);
})();
