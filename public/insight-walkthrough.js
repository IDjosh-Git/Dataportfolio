(() => {
  const workflow = document.getElementById('heroInsightWorkflow');
  if (!workflow) return;
  const controls = [...workflow.querySelectorAll('[data-workflow-stage]')];
  const connectors = [...workflow.querySelectorAll('.workflow-ux-link')];
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let observed = false;
  let observer;

  function clear() {
    clearTimeout(timer);
    connectors.forEach(connector => connector.classList.remove('is-travelling'));
  }

  function select(index) {
    controls.forEach((control, position) => {
      const selected = position === index;
      control.setAttribute('aria-pressed', String(selected));
      control.closest('.workflow-ux-card').classList.toggle('is-active', selected);
    });
  }

  function advance(index) {
    select(index);
    if (index === controls.length - 1) return;
    timer = setTimeout(() => {
      if (preference.matches || document.hidden) return;
      const connector = connectors[index];
      connector.classList.add('is-travelling');
      timer = setTimeout(() => {
        connector.classList.remove('is-travelling');
        advance(index + 1);
      }, 560);
    }, 440);
  }

  controls.forEach((control, index) => {
    control.addEventListener('click', () => {
      observed = true;
      observer?.disconnect();
      clear();
      select(index);
    });
  });
  preference.addEventListener('change', () => {
    if (preference.matches) { clear(); select(-1); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clear(); select(-1); }
  });
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (observed || !entries.some(entry => entry.isIntersecting) || preference.matches || document.hidden) return;
      observed = true;
      observer.disconnect();
      advance(0);
    }, {threshold: .24});
    observer.observe(workflow);
  }
})();
