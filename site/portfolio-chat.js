(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const launcher=$('aiLauncher'),panel=$('aiWindow'),close=$('aiClose'),stream=$('aiStream'),input=$('aiInput'),form=$('aiForm'),send=$('aiSend'),mode=$('aiMode');
 if(!launcher||!panel||!stream||!input||!form)return;
 const history=[];
 let busy=false,enabled=false;
 const questions=['What does Idowu do?','Which Power BI projects has he published?','How would you build a sales dashboard?','How can I contact him?'];
 function bubble(message,who){const n=document.createElement('div');n.className='ai-message '+who;n.textContent=message;stream.appendChild(n);stream.scrollTop=stream.scrollHeight;return n;}
 function note(message){const n=document.createElement('div');n.className='ai-source';n.textContent=message;stream.appendChild(n);stream.scrollTop=stream.scrollHeight;}
 function open(){panel.hidden=false;document.body.classList.add('ai-chat-open');launcher.setAttribute('aria-expanded','true');input.focus({preventScroll:true});}
 function hide(){panel.hidden=true;document.body.classList.remove('ai-chat-open');launcher.setAttribute('aria-expanded','false');launcher.focus({preventScroll:true});}
 launcher.addEventListener('click',()=>panel.hidden?open():hide());close?.addEventListener('click',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)hide();});
 $('aiClear')?.addEventListener('click',()=>{history.length=0;stream.replaceChildren();bubble('Hello! Ask about Idowu’s portfolio, his published projects, Power BI, DAX, or how to get in touch.','bot');});
 function publicInfo(){
  const name=document.querySelector('[data-profile-name]')?.textContent?.trim()||'Idowu Joshua';
  const role=$('profileProfessionalTitle')?.textContent?.trim()||'Data Analyst and Power BI Developer';
  const bio=$('aboutBio')?.textContent?.trim()||$('heroBio')?.textContent?.trim()||'';
  const skills=[...document.querySelectorAll('#publicSkillsGrid .skill-card h3')].map(x=>x.textContent.trim()).filter(Boolean);
  const projects=[...document.querySelectorAll('#publicProjectsGrid .project')].map(x=>({title:x.querySelector('.project-body h3')?.textContent?.trim()||'',summary:x.querySelector('.project-body p')?.textContent?.trim()||'',tools:x.querySelector('.project-tools')?.textContent?.trim()||''})).filter(x=>x.title);
  const email=document.querySelector('[data-profile-link="email"]')?.getAttribute('href')?.replace(/^mailto:/,'')||'';
  const phone=document.querySelector('[data-profile-link="whatsapp"]')?.getAttribute('href')||'';
  return {name,role,bio,skills,projects,email,phone};
 }
 // Browser-only guide: useful answers about the public site, not a replacement for the model service.
 function guide(q){
  const p=publicInfo(),t=q.toLowerCase().replace(/\s+/g,' ').trim();
  const list=()=>p.projects.length?p.projects.slice(0,6).map(x=>'• '+x.title+(x.summary?' — '+x.summary.slice(0,170):'')).join('\n'):'Projects are listed in the Projects section; they may still be loading.';
  if(/^(hi|hello|hey|good morning|good afternoon|good evening)\b|who are you/.test(t))return `Hello! I’m ${p.name}’s portfolio guide. I can help you find his work, projects, tools, and contact details.`;
  if(/contact|email|reach|message|whatsapp|hire|collaborat|availab|price|cost|fee|quote|proposal/.test(t))return `You can contact ${p.name} using the message form below${p.email?', email '+p.email:''}${p.phone?', or the WhatsApp icon':''}. His rates and availability are not published; please describe your project in your enquiry.`;
  if(/\b(who is|who's|about|background|experience|introduc|what do you do|what does (he|idowu) do)\b/.test(t)&&!/dashboard|project/.test(t))return `${p.name} is a ${p.role}. ${p.bio.slice(0,650)||'His public portfolio focuses on Power BI reporting, analytical models, DAX, and turning data into business insights.'}${p.bio.length>650?'…':''}`;
  if(/\b(projects?|portfolio|built|created|case stud|examples? of|show me|published|previous work)\b/.test(t)){
   const stop=new Set(['which','what','does','work','project','projects','about','dashboard','show','examples','published','built','created','previous','there','have','been','your','idowu','please']);
   const terms=t.split(/[^a-z0-9]+/).filter(x=>x.length>3&&!stop.has(x));
   const ranked=p.projects.map(x=>({...x,score:terms.reduce((a,b)=>a+((x.title+' '+x.summary+' '+x.tools).toLowerCase().includes(b)?1:0),0)})).sort((a,b)=>b.score-a.score);
   const found=ranked[0]?.score?ranked.filter(x=>x.score).slice(0,5).map(x=>'• '+x.title+(x.summary?' — '+x.summary.slice(0,200):'')).join('\n'):list();
   return `Here are relevant projects from the public portfolio:\n${found}\nOpen the Projects section for details and links.`;
  }
  if(/\b(skills?|tools?|technolog|stack|speciali[sz]|services?|capabilit)\b/.test(t))return `${p.name}’s published skills include ${p.skills.join(', ')||'Power BI, DAX, Power Query, SQL, and data modelling'}. The project gallery shows how these tools are used. For a specific service or availability question, use the contact form.`;
  const explain=[
   {re:/\b(power bi|dashboard|report|kpi|data visuali[sz])\b/,text:'For a useful Power BI dashboard: define the business questions and KPI formulas, clean the source data with Power Query, build a star-schema model, write and validate DAX measures, then create clear visuals and test filters and refresh. Idowu’s published projects illustrate dashboard work; an enquiry can establish your exact requirements.'},
   {re:/\b(dax|measure|calculated column|time intelligence|previous month|yoy)\b/,text:'In Power BI, DAX measures calculate results in the current filter context. For example, Total Sales = SUM(Sales[Amount]). To compare periods, use a proper Date table and time-intelligence measures, then validate totals across filters and drilldowns. This is general guidance, not a claim about an unpublished project.'},
   {re:/\b(power query|etl|clean|transform|m language)\b/,text:'Power Query is for repeatable data preparation: connect to sources, set types, remove duplicates, handle missing values, merge or append data, and load clean tables into the model. Keep transformation steps readable and validate row counts before publishing.'},
   {re:/\b(sql|database|query|join)\b/,text:'A reliable SQL analysis starts with a clear question, correct joins and grain, filters, and grouped measures. Check duplicate keys and nulls before aggregating. For a reporting model, SQL often prepares source data while Power BI provides semantic measures and visuals.'},
   {re:/\b(excel|spreadsheet|pivot|formula)\b/,text:'For Excel analysis, first standardise the data and create an Excel Table. Use PivotTables or Power Pivot for summaries, appropriate formulas for KPIs, and clear charts. Power Query can automate repeatable cleaning and refresh.'},
   {re:/\b(semantic model|star schema|data model|relationship|many.to.many)\b/,text:'A Power BI semantic model typically separates fact tables (transactions or events) from dimension tables (dates, customers, products). Prefer clear one-to-many relationships and explicit measures; check grain and filter direction to avoid double-counting.'},
   {re:/\b(storytell|insight|executive|presentation)\b/,text:'Effective analytics storytelling connects the business question to a few reliable KPIs, explains what changed and why, and ends with an action or decision. Keep labels and comparisons clear and distinguish evidence from assumptions.'},
  ];
  const match=explain.find(x=>x.re.test(t));if(match)return match.text;
  if(p.projects.length){
   const candidates=p.projects.map(x=>({x,terms:x.title.toLowerCase().split(/[^a-z0-9]+/).filter(y=>y.length>4)}));
   const project=candidates.find(v=>v.terms.some(word=>t.includes(word)));
   if(project)return `${project.x.title}: ${project.x.summary||'This is a published portfolio project.'} ${project.x.tools?'Tools listed: '+project.x.tools+'.':''} See the Projects section for its full description and link.`;
  }
  return `I can look up ${p.name}’s published portfolio and explain common analytics topics such as Power BI, SQL, Excel and DAX. For an open-ended or highly specific question, the live AI service needs to be enabled on the hosting account. You can also describe your question through the contact form.`;
 }
 async function ask(question){
  if(busy)return;const q=String(question||'').trim().slice(0,500);if(!q)return;
  open();busy=true;send.disabled=true;input.disabled=true;input.value='';bubble(q,'user');
  const reply=bubble('Thinking…','bot');reply.classList.add('pending');
  try{
   if(!enabled)throw Error('Local guide');
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),29000);
   let response;try{response=await fetch('/api/portfolio-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history:history.slice(-8)}),signal:controller.signal});}finally{clearTimeout(timer);}
   const result=await response.json().catch(()=>({}));if(!response.ok||typeof result.answer!=='string'||!result.answer.trim())throw Error(result.code||'AI request failed');
   reply.textContent=result.answer;note('AI-generated answer · Public portfolio and general analytics');history.push({role:'user',content:q},{role:'assistant',content:result.answer});mode.textContent='Live AI assistant';
  }catch(err){
   const answer=guide(q);reply.textContent=answer;note('Built-in portfolio guide · Not a live AI-generated answer');history.push({role:'user',content:q},{role:'assistant',content:answer});
   if(enabled)mode.textContent='Portfolio guide active · Live AI request failed';
  }finally{reply.classList.remove('pending');busy=false;send.disabled=false;input.disabled=false;stream.scrollTop=stream.scrollHeight;input.focus({preventScroll:true});}
 }
 // The portfolio-page question box is a real, editable form (not a decorative chat mock-up).
 const inlineForm=$('aiInlineForm'),inlineInput=$('aiInlineInput'),inlineSend=$('aiInlineSend'),inlineStatus=$('aiInlineStatus');
 function submitInline(){
   if(!inlineInput || busy)return;
   const question=inlineInput.value.trim();
   if(!question)return;
   inlineInput.value='';
   ask(question);
 }
 inlineForm?.addEventListener('submit',event=>{event.preventDefault();submitInline();});
 inlineInput?.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submitInline();}
 });
 form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(input.value);}});
 document.querySelectorAll('[data-ai-prompt]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.aiPrompt)));
 $('aiOpenSection')?.addEventListener('click',open);
 document.querySelectorAll('[data-ai-open]').forEach(b=>b.addEventListener('click',open));
 $('aiSuggestionRow')?.replaceChildren(...questions.map(text=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>ask(text));return b;}));
 bubble('Welcome! Ask me about Idowu’s work, published projects, Power BI, DAX, or how to contact him.','bot');
 // Never block the visitor while checking whether a private AI endpoint is deployed.
 mode.textContent='Portfolio guide ready · Checking live AI';if(inlineStatus)inlineStatus.textContent='Checking live AI…';
 fetch('/api/portfolio-chat',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  enabled=Boolean(data?.aiEnabled);mode.textContent=enabled?'Live AI assistant':'Portfolio guide ready · Live AI needs API setup';if(inlineStatus)inlineStatus.textContent=enabled?'Live AI available':'Portfolio guide ready';
 }).catch(()=>{enabled=false;mode.textContent='Portfolio guide ready · AI backend not deployed';if(inlineStatus)inlineStatus.textContent='Portfolio guide ready';});
})();
