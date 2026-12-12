/* V57: Progressive enhancement for the existing admin-managed professional profile. */
(function () {
  'use strict';
  const keys = new Set();
  window.v57ProfileEnhancedKeys = keys;
  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }
  function section(container, heading, eyebrow) {
    const wrap = element('section', 'v57-profile-section');
    const header = element('div', 'v57-profile-section-heading');
    header.append(element('span', 'v57-profile-eyebrow', eyebrow), element('h3', '', heading));
    wrap.append(header); container.append(wrap); return wrap;
  }
  window.renderV57ProfessionalProfile = function (profile) {
    const root = document.getElementById('v57ProfileSections');
    if (!root) return;
    root.replaceChildren(); keys.clear();
    const details = profile && profile.about_sections && typeof profile.about_sections === 'object' ? profile.about_sections : {};
    const journey = typeof details.journey === 'string' ? details.journey.trim() : '';
    const roles = journey.split(/\n+/).map(line => line.split('|').map(v => v.trim())).filter(parts => parts.length >= 3 && parts[0] && parts[1] && parts[2]);
    if (roles.length && roles.length <= 25) {
      const wrap = section(root, 'Career experience', '01 / PROFESSIONAL JOURNEY');
      const timeline = element('ol', 'v57-career-timeline');
      roles.forEach(parts => {
        const item = element('li', 'v57-career-item');
        const meta = element('span', 'v57-career-dates', parts[2]);
        const title = element('h4', '', parts[0]);
        const company = element('strong', 'v57-career-organization', parts[1]);
        item.append(meta, title, company);
        if (parts[3]) item.append(element('p', '', parts.slice(3).join(' | ')));
        timeline.append(item);
      });
      wrap.append(timeline); keys.add('journey');
    }
    const impact = typeof details.impact === 'string' ? details.impact.trim() : '';
    const achievements = impact.split(/\n+/).map(line => line.trim()).filter(Boolean);
    if (achievements.length > 0 && achievements.length <= 30) {
      const wrap = section(root, 'Selected achievements', '02 / PROVEN CONTRIBUTIONS');
      const grid = element('div', 'v57-achievements-grid');
      achievements.forEach(line => {
        const [title, ...description] = line.split('|').map(part => part.trim());
        const card = element('article', 'v57-achievement-card');
        card.append(element('h4', '', title));
        if (description.length) card.append(element('p', '', description.join(' | ')));
        grid.append(card);
      });
      wrap.append(grid); keys.add('impact');
    }
    const cv = document.getElementById('v57ProfileCv');
    if (cv) {
      const raw = typeof profile.cv_url === 'string' ? profile.cv_url.trim() : '';
      let safe = false;
      try { const url = new URL(raw, window.location.href); safe = url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === window.location.origin); } catch (_) { /* invalid URL */ }
      cv.hidden = !safe;
      if (safe) cv.href = raw; else cv.removeAttribute('href');
    }
    root.hidden = !root.children.length;
  };
})();
