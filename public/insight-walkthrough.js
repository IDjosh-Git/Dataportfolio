(() => {
  const retailId = '0ec14a5b-562a-4677-adbf-6032ee1ec1e5';
  function compact(text, limit = 78) {
    text = String(text || '').trim();
    if (text.length <= limit) return text;
    const clipped = text.slice(0, limit - 1);
    return (clipped.slice(0, clipped.lastIndexOf(' ')) || clipped) + '…';
  }
  function element(parent, tag, text) {
    const child = document.createElement(tag);
    child.textContent = text;
    parent.append(child);
    return child;
  }
  function render({project, details, source, model, finding, dealDeck}) {
    const scope = [project.summary, details.source].filter(Boolean).join(' ');
    const counts = new Map();
    for (const [, amount, name] of scope.matchAll(/([\d,]+)\s+(stores|products|customers|vehicles|orders|transactions|bookings)\b/gi)) {
      if (!counts.has(name.toLowerCase())) counts.set(name.toLowerCase(), amount);
    }
    const body = source.tBodies[0];
    body.replaceChildren();
    const rows = [...counts].slice(0, 3);
    if (!rows.length) rows.push(['Published scope', compact(details.source) || 'Details unavailable']);
    const fiscalYear = scope.match(/\b(20\d{2}) fiscal year\b/i);
    if (fiscalYear) rows.push(['Fiscal year', fiscalYear[1]]);
    for (const [label, value] of rows) {
      const row = element(body, 'tr', '');
      element(row, 'th', label).scope = 'row';
      element(row, 'td', value);
    }
    model.replaceChildren();
    const analysis = [project.case_study?.approach, project.description].filter(Boolean).join(' ');
    const retailPages = [['Executive summary', /executive summar/i], ['Profitability', /profitability/i],
      ['Store performance', /store performance/i], ['Customer channels', /customer channel/i]];
    const labels = project.id === retailId
      ? retailPages.filter(([, check]) => check.test(analysis)).map(([label]) => label)
      : [];
    for (const label of labels.length ? labels : [compact(details.model, 94) || 'Details unavailable']) {
      element(model, 'span', label);
    }
    const evidence = String(details.finding || '');
    const sales = evidence.match(/\bnet sales (?:are recorded at|were|reached) ([$€£₦][\d,.]+)(?=\s|$)/i);
    const margin = evidence.match(/\bgross margin (?:of|was) ([\d.]+%)/i);
    finding.textContent = sales && margin
      ? sales[1] + ' net sales · ' + margin[1] + ' gross margin'
      : compact(evidence || (dealDeck ? '68% of sales came from the online store.' : ''), 108);
  }
  window.PortfolioInsightVisual = Object.freeze({render});
  const workflow = document.getElementById('heroInsightWorkflow');
  if (!workflow) return;
  const controls = [...workflow.querySelectorAll('[data-workflow-stage]')];
  const connectors = [...workflow.querySelectorAll('.workflow-ux-link')];
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = workflow.querySelector('[data-workflow-replay]');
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
    if (index === controls.length - 1) {
      timer = setTimeout(() => select(-1), 1250);
      return;
    }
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
  replay?.addEventListener('click', () => {
    observed = true;
    observer?.disconnect();
    clear();
    if (!preference.matches) advance(0);
  });
  preference.addEventListener('change', () => {
    if (preference.matches) { clear(); select(-1); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clear(); select(-1); }
  });
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (observed || !entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .15) || preference.matches || document.hidden) return;
      observed = true;
      observer.disconnect();
      timer = setTimeout(() => advance(0), 420);
    }, {threshold: .15});
    observer.observe(workflow);
  }
})();
