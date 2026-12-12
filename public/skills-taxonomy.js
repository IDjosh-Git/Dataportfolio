/* One category vocabulary for the public portfolio and owner editor. */
(function () {
  'use strict';
  const categories = Object.freeze({
    'Business intelligence & reporting': { tone: 'bi', icon: '◫', description: 'Turning performance data into clear, confident decisions.' },
    'Data preparation & engineering': { tone: 'engineering', icon: '⌘', description: 'Creating dependable foundations for analytical work.' },
    'Analytics & modeling': { tone: 'modeling', icon: '∑', description: 'Turning questions into models, insights and measures.' },
    'Professional & domain capabilities': { tone: 'professional', icon: '✦', description: 'Connecting technical work to practical outcomes.' },
    'Frontend': { tone: 'frontend', icon: '◇', description: 'Crafting accessible, responsive user experiences.' },
    'Backend': { tone: 'backend', icon: '⬡', description: 'Building reliable services and data-driven systems.' },
    'Tools': { tone: 'tools', icon: '✳', description: 'The everyday tools behind efficient delivery.' }
  });
  function infer(name) {
    const value = String(name || '').toLowerCase();
    if (/power bi|tableau|looker|dashboard|visual|storytelling|report/.test(value)) return 'Business intelligence & reporting';
    if (/sql|python|spark|hive|dremio|pipeline|etl|power query|data clean|data engineer|data integration/.test(value)) return 'Data preparation & engineering';
    if (/dax|model|tmdl|statistic|forecast|excel|analysis|analytics|kpi|measure/.test(value)) return 'Analytics & modeling';
    return 'Professional & domain capabilities';
  }
  function info(category) {
    const label = String(category || '').trim();
    if (categories[label]) return categories[label];
    // Persisted custom category labels stay intact, with deterministic colours.
    let hash = 0;
    for (const character of label) hash = ((hash * 31) + character.charCodeAt(0)) >>> 0;
    return { tone: ['bi','engineering','modeling','professional','frontend','backend','tools'][hash % 7], icon: '✳', description: 'Specialist skills and practical capabilities.' };
  }
  const icons = Object.freeze({ chart: '▥', database: '⛁', code: '⌘', layout: '▦', terminal: '▣', sparkles: '✦', grid: '▦', cpu: '◇', tool: '✳', brain: '◈', reports: '◫', data: '▧' });
  const icon = key => icons[String(key || '').trim().toLowerCase()] || '';
  window.PortfolioSkills = Object.freeze({ categories, infer, info, icon });
})();
