/* Safe, dependency-free formatting for owner-reviewed project narratives. */
(function(){
  function inline(parent,text){
    const pieces=String(text).split(/(\*\*[^*\n]+\*\*)/g);
    for(const part of pieces){if(part.startsWith('**')&&part.endsWith('**')&&part.length>4){const strong=document.createElement('strong');strong.textContent=part.slice(2,-2);parent.append(strong);}else parent.append(document.createTextNode(part));}
  }
  function render(target,value){
    if(!target)return;
    target.replaceChildren();
    const lines=String(value||'').replace(/\r\n?/g,'\n').split('\n');
    let paragraph=[],list=null;
    function flush(){if(paragraph.length){const p=document.createElement('p');inline(p,paragraph.join(' '));target.append(p);paragraph=[];}}
    for(const raw of lines){const line=raw.trim();if(!line){flush();list=null;continue;}
      const heading=line.match(/^(#{2,3})\s+(.+)$/);
      if(heading){flush();list=null;const h=document.createElement(heading[1].length===2?'h3':'h4');inline(h,heading[2]);target.append(h);continue;}
      const bullet=line.match(/^[-*]\s+(.+)$/);
      if(bullet){flush();if(!list){list=document.createElement('ul');target.append(list);}const li=document.createElement('li');inline(li,bullet[1]);list.append(li);continue;}
      list=null;paragraph.push(line);
    }
    flush();
  }
  window.ProjectNarrativeFormat={render};
})();
