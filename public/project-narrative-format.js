/* Shared plain-text narrative formatting for the server, Studio and public page. */
(function(){
  function toPlainText(value){
    const lines=String(value??'').replace(/\r\n?/g,'\n')
      .replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|h[1-6]|li|blockquote)>/gi,'\n\n')
      .replace(/<\/?(?:p|div|h[1-6]|li|ul|ol|blockquote|strong|b|em|i|u|pre|code)(?:\s[^>]*)?>/gi,'').split('\n');
    const result=[];
    for(let line of lines){
      line=line.trimEnd();
      if(/^\s*(?:`{3,}|~{3,})/.test(line))continue;
      if(/^\s*(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,}|={3,})\s*$/.test(line))continue;
      const block=/^\s{0,3}(?:#{1,6}\s+|(?:>\s*)+|[-*+•▪◦]\s+|\d{1,3}[.)]\s+)/.test(line);
      if(block){if(result.length&&result.at(-1)!=='')result.push('');line=line.replace(/^\s{0,3}(?:>\s*)+/,'').replace(/^\s{0,3}#{1,6}\s+(.+?)(?:\s+#+)?\s*$/,'$1').replace(/^\s*(?:[-*+•▪◦]\s+|\d{1,3}[.)]\s+)(?:\[[ xX]\]\s*)?/,'');}
      if(/^\s*\|.*\|\s*$/.test(line)){
        const cells=line.trim().slice(1,-1).split('|').map(cell=>cell.trim());
        if(cells.every(cell=>/^:?-{3,}:?$/.test(cell)))continue;
        line=cells.join('    ');
      }
      line=line.replace(/!\[([^\]]*)\]\([^\n)]*\)/g,'$1')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,label,url)=>label===url?url:label+' ('+url+')')
        .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g,(_,a,b)=>a??b)
        .replace(/~~([^~]+)~~/g,'$1').replace(/`([^`\n]+)`/g,'$1')
        .replace(/(^|[\s(])\*([^*\s](?:[^*]*[^*\s])?)\*(?=$|[\s).,!?:;])/g,'$1$2')
        .replace(/(^|[\s(])_([^_\s](?:[^_]*[^_\s])?)_(?=$|[\s).,!?:;])/g,'$1$2');
      result.push(line);if(block)result.push('');
    }
    return result.join('\n').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,'\n\n').trim();
  }
  function render(target,value){
    if(!target)return;target.replaceChildren();
    for(const block of toPlainText(value).split(/\n\s*\n/).filter(Boolean)){
      const paragraph=target.ownerDocument.createElement('p');paragraph.textContent=block;paragraph.style.whiteSpace='pre-line';target.append(paragraph);
    }
  }
  const api={render,toPlainText};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined'){
    window.ProjectNarrativeFormat=api;
    const bind=()=>{const field=document.getElementById('projectDescription');if(!field)return;
      field.value=toPlainText(field.value);
      field.addEventListener('blur',()=>{const clean=toPlainText(field.value);if(clean!==field.value){field.value=clean;field.dispatchEvent(new Event('input',{bubbles:true}));}});
      field.addEventListener('paste',event=>{const text=event.clipboardData?.getData('text/plain');if(text===undefined)return;event.preventDefault();field.setRangeText(toPlainText(text),field.selectionStart,field.selectionEnd,'end');field.dispatchEvent(new Event('input',{bubbles:true}));});
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
  }
})();
