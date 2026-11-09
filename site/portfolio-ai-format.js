/* Accessible, safe answer formatter shared by floating AI and full Q&A.
   Handles common model output formats without displaying Markdown punctuation.
   All content is untrusted: createElement/textContent only, never model HTML. */
(() => {
  'use strict';
  const create = (tag, className) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  };
  const normalize = value => {
    let text = typeof value === 'string' ? value : String(value ?? '');
    // Providers occasionally return a JSON-escaped string instead of paragraphs.
    if (!text.includes('\n') && (text.match(/\\n/g) || []).length >= 2) text=text.replace(/\\r\\n|\\n/g,'\n');
    return text
      .replace(/\r\n?/g, '\n')
      .replace(/<think\b[^>]*>[\s\S]*?<\/think\s*>/gi, '')
      .replace(/<think\b[^>]*>[\s\S]*$/gi, '')
      .replace(/<\|(?:im_start|im_end|endoftext|eot_id|start_header_id|end_header_id|fim_prefix|fim_suffix|final|analysis)\|>/gi, '')
      .replace(/\[(?:im_start|im_end|eot_id)\]/gi, '')
      .replace(/^\s*(?:assistant|final answer)\s*:\s*/i, '')
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<\/?(?:p|h[1-6]|ul|ol|li|strong|b|em|i)(?:\s+[^>]*)?>/gi, '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[\t ]+$/gm, '')
      .trim();
  };
  // Remove orphan formatting markers from plain fragments; keep arithmetic and code intact.
  const cleanPlain = t => String(t)
    .replace(/\\([*`_#])/g,'$1')
    .replace(/\*\*|__(?=\s|$)/g,'')
    .replace(/`(?=\s|$)/g,'')
    .replace(/^\s*#{1,6}(?=\S)/, '')
    .replace(/^\s*[*_]{1,2}(?=\w)/,'');

  function inline(parent, source) {
    const text = String(source ?? '');
    const tokens = /(\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|`([^`\n]+)`|(?<!\w)\*([^*\n]+)\*(?!\w)|(?<!\w)_([^_\n]+)_(?!\w))/g;
    let previous = 0;
    for (const match of text.matchAll(tokens)) {
      if (match.index > previous) parent.append(document.createTextNode(cleanPlain(text.slice(previous,match.index))));
      let child;
      if (match[2] && match[3]) {
        child = create('a'); child.textContent=match[2];child.href=match[3];child.target='_blank';child.rel='noopener noreferrer';
      } else if (match[4] || match[5]) {
        child = create('strong');child.textContent=match[4]||match[5];
      } else if (match[6] !== undefined) {
        child = create('code');child.textContent=match[6];
      } else {
        child=create('em');child.textContent=match[7]||match[8]||'';
      }
      parent.append(child);
      previous=match.index+match[0].length;
    }
    if (previous < text.length) parent.append(document.createTextNode(cleanPlain(text.slice(previous))));
  }
  const bullet = /^\s*(?:[-*+•●▪◦]\s+|[•●▪◦](?=\S))(.+)$/;
  const ordered = /^\s*(?:\d{1,3}[.)]|[a-zA-Z][)])\s+(.+)$/;
  const heading = /^\s*#{1,6}\s*(\S.*)$/;
  const fence = /^\s*```\s*([a-z0-9+#._-]*)\s*$/i;
  const divider = /^\s*(?:---+|\*\s*\*\s*\*|___+)\s*$/;
  const tableDivider = /^\s*\|?\s*:?-{3,}:?(?:\s*\|\s*:?-{3,}:?)+\s*\|?\s*$/;
  function cells(line) {
    const cleaned = line.trim().replace(/^\|/,'').replace(/\|$/,'');
    return cleaned.split(/(?<!\\)\|/).map(x=>x.replace(/\\\|/g,'|').trim());
  }
  function render(target, answer) {
    if (!target || typeof target.replaceChildren !== 'function') return target;
    const lines = normalize(answer).split('\n');
    const fragment=document.createDocumentFragment();
    let para=[], list=null, listType=null;
    const flushPara=()=>{if(!para.length)return;const p=create('p');inline(p,para.join(' ').trim());fragment.append(p);para=[];};
    const flushList=()=>{list=null;listType=null;};
    for(let i=0;i<lines.length;i++) {
      const line=lines[i], t=line.trim();
      if (!t) {flushPara();flushList();continue;}
      const codeMatch=t.match(fence);
      if(codeMatch){
        flushPara();flushList();
        const codeLines=[];
        while(++i<lines.length&&!fence.test(lines[i].trim()))codeLines.push(lines[i]);
        const pre=create('pre');const code=create('code');code.textContent=codeLines.join('\n').replace(/\n+$/,'');pre.append(code);fragment.append(pre);continue;
      }
      if (i+1<lines.length && t.includes('|') && tableDivider.test(lines[i+1])) {
        flushPara();flushList();
        const headers=cells(t).slice(0,8);
        if (headers.length>=2) {
          const wrapper=create('div','ai-answer-table-wrap'),table=create('table'),thead=create('thead'),tr=create('tr');
          headers.forEach(h=>{const th=create('th');inline(th,h);tr.append(th);});thead.append(tr);table.append(thead);
          const body=create('tbody');i++;
          let rows=0;
          while(i+1<lines.length && lines[i+1].includes('|') && lines[i+1].trim() && rows<25){
            const vals=cells(lines[++i]);const row=create('tr');
            for(let col=0;col<headers.length;col++){const td=create('td');inline(td,vals[col]||'');row.append(td);}
            body.append(row);rows++;
          }
          table.append(body);wrapper.append(table);fragment.append(wrapper);continue;
        }
      }
      if(divider.test(t)){flushPara();flushList();fragment.append(create('hr'));continue;}
      const h=t.match(heading);
      if(h){flushPara();flushList();const el=create('h4');inline(el,h[1]);fragment.append(el);continue;}
      const item=t.match(bullet)||t.match(ordered);
      if(item){
        flushPara();const nextType=t.match(ordered)?'ol':'ul';
        if(!list||listType!==nextType){list=create(nextType);fragment.append(list);listType=nextType;}
        const li=create('li');inline(li,item[1]);list.append(li);continue;
      }
      if(/^>\s?\S/.test(t)) {
        flushPara();flushList();const quote=create('blockquote');inline(quote,t.replace(/^>\s?/,''));fragment.append(quote);continue;
      }
      // Model may continue a list item on the next indented line.
      if(list && /^\s{2,}\S/.test(line) && list.lastElementChild) {
        const space=document.createTextNode(' ');list.lastElementChild.append(space);inline(list.lastElementChild,t);continue;
      }
      flushList();para.push(t);
    }
    flushPara();
    if(!fragment.childNodes.length){const p=create('p');p.textContent='No answer was returned.';fragment.append(p);}
    target.replaceChildren(fragment);target.classList.add('ai-rich');
    return target;
  }
  window.PortfolioAIFormatting=Object.freeze({render,normalize});
})();
