/* Smaller sticky header on scroll without affecting the owner's dashboard. */
(() => {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 48);
  window.addEventListener('scroll', update, { passive:true });
  update();
})();
