/* Shared, safe AI answer formatter for the public chat and Q&A page.
 * Parses a small Markdown subset using DOM nodes only: no innerHTML and no external dependencies.
 */
(() => {
  'use strict';
  const create = (tag, className) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  };
  const normalize = value => String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/<think\b[^>]*>[\s\S]*?<\/think\s*>/gi, '')
    .replace(/<\|(?:im_start|im_end|endoftext|eot_id|start_header_id|end_header_id)\|>/gi, '')
    .trim();

  // Do not interpret untrusted model output as HTML, including potential scripts.
  function inline(parent, source) {
    const text = String(source ?? '');
    const tokens = /(\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|`([^`\n]+)`|(?<!\w)\*([^*\n]+)\*(?!\w)|(?<!\w)_([^_\n]+)_(?!\w))/g;
    let previous = 0;
    for (const match of text.matchAll(tokens)) {
      const start = match.index;
      if (start > previous) parent.append(document.createTextNode(text.slice(previous, start)));
      if (match[2] && match[3]) {
        const link = create('a');
        link.textContent = match[2];
        link.href = match[3];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        parent.append(link);
      } else if (match[4] || match[5]) {
        const strong = create('strong');
        strong.textContent = match[4] || match[5];
        parent.append(strong);
      } else if (match[6] !== undefined) {
        const code = create('code');
        code.textContent = match[6];
        parent.append(code);
      } else if (match[7] || match[8]) {
        const em = create('em');
        em.textContent = match[7] || match[8];
        parent.append(em);
      }
      previous = start + match[0].length;
    }
    if (previous < text.length) parent.append(document.createTextNode(text.slice(previous)));
  }

  const bullet = /^\s*[-*+•]\s+(.+)$/;
  const ordered = /^\s*\d{1,3}[.)]\s+(.+)$/;
  const heading = /^\s*#{1,6}\s+(.+)$/;
  const fence = /^\s*```\s*([a-z0-9+#._-]*)\s*$/i;
  const lineBreak = /^\s*(?:---+|\*\s*\*\s*\*|___+)\s*$/;

  function render(target, answer) {
    if (!target || typeof target.replaceChildren !== 'function') return target;
    const lines = normalize(answer).split('\n');
    const fragment = document.createDocumentFragment();
    let paragraph = [], list = null, listType = null;
    const flushParagraph = () => {
      if (!paragraph.length) return;
      const p = create('p');
      // A line break within ordinary prose is soft; paragraph breaks are blank lines.
      inline(p, paragraph.join(' ').trim());
      fragment.append(p);
      paragraph = [];
    };
    const flushList = () => { list = null; listType = null; };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const codeMatch = trimmed.match(fence);
      if (codeMatch) {
        flushParagraph(); flushList();
        const codeLines = [];
        while (++i < lines.length && !fence.test(lines[i].trim())) codeLines.push(lines[i]);
        const pre = create('pre');
        const code = create('code');
        code.textContent = codeLines.join('\n').replace(/\n+$/, '');
        pre.append(code);fragment.append(pre);
        continue;
      }
      if (!trimmed) { flushParagraph(); flushList(); continue; }
      const matchHeading = line.match(heading);
      if (matchHeading) {
        flushParagraph(); flushList();
        const h = create('h4');
        inline(h, matchHeading[1]);fragment.append(h);
        continue;
      }
      if (lineBreak.test(line)) { flushParagraph(); flushList(); fragment.append(create('hr')); continue; }
      const matchBullet = line.match(bullet);
      const matchOrdered = line.match(ordered);
      if (matchBullet || matchOrdered) {
        flushParagraph();
        const type = matchOrdered ? 'ol' : 'ul';
        if (!list || listType !== type) {
          list = create(type); fragment.append(list); listType = type;
        }
        const li = create('li'); inline(li, (matchBullet || matchOrdered)[1]);list.append(li);
        continue;
      }
      // Avoid swallowing a line after a list into that list; start a fresh paragraph.
      flushList();
      paragraph.push(trimmed);
    }
    flushParagraph();
    if (!fragment.childNodes.length) {
      const p = create('p');p.textContent='No answer was returned.';fragment.append(p);
    }
    target.replaceChildren(fragment);
    target.classList.add('ai-rich');
    return target;
  }
  window.PortfolioAIFormatting = Object.freeze({render});
})();
