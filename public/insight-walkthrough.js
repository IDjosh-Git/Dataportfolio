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
    const star = element(model, 'div', '');
    star.className = 'workflow-ux-star';
    const retail = project.id === retailId;
    const fact = dealDeck ? 'Order items' : retail ? 'Retail sales' : 'Fact table';
    const dimensions = dealDeck
      ? [['west', 'Customers'], ['east', 'Products']]
      : [['north', 'Date'], ['west', retail ? 'Stores' : 'Category'],
         ['east', retail ? 'Products' : 'Entity'], ['south', retail ? 'Customers' : 'Segment']];
    const center = element(star, 'span', fact);
    center.className = 'schema-fact';
    for (const [position, name] of dimensions) {
      const node = element(star, 'span', name);
      node.className = 'schema-' + position;
      const relation = element(star, 'i', '');
      relation.className = 'schema-wire schema-wire-' + position;
      relation.setAttribute('aria-hidden', 'true');
      if (dealDeck) relation.textContent = position === 'west' ? '1 — *' : '* — 1';
    }
    element(model, 'small', dealDeck ? 'Documented relationships' : 'Illustrative star schema');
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
  let timer;
  let inView = false;
  let paused = false;
  const canPlay = () => inView && !paused && !preference.matches && !document.hidden;

  function clear() {
    clearTimeout(timer);
    timer = undefined;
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
    if (!canPlay()) return;
    select(index);
    if (index === controls.length - 1) {
      timer = setTimeout(() => {
        select(-1);
        timer = setTimeout(() => advance(0), 1200);
      }, 1250);
      return;
    }
    timer = setTimeout(() => {
      if (!canPlay()) return;
      const connector = connectors[index];
      connector.classList.add('is-travelling');
      timer = setTimeout(() => {
        connector.classList.remove('is-travelling');
        advance(index + 1);
      }, 560);
    }, 440);
  }

  function sync() {
    if (!canPlay()) { clear(); select(-1); }
    else if (timer === undefined) timer = setTimeout(() => advance(0), 420);
  }
  controls.forEach((control, index) => {
    control.addEventListener('click', () => {
      if (paused && control.getAttribute('aria-pressed') === 'true') {
        paused = false;
        sync();
        return;
      }
      paused = true;
      clear();
      select(index);
    });
  });
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .15;
      if (!inView) paused = false;
      sync();
    }, {threshold: .15});
    observer.observe(workflow);
  }
})();
