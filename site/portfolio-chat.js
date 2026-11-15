(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const launcher=$('aiLauncher'),panel=$('aiWindow'),close=$('aiClose'),stream=$('aiStream'),input=$('aiInput'),form=$('aiForm'),send=$('aiSend'),mode=$('aiMode');
 if(!launcher||!panel||!stream||!input||!form)return;

 // Keep both entry fields one-column and grow only as text requires.
 // Cap their height to preserve the visible conversation when the keyboard opens.
 function autoSizeQuestion(field){
  if(!field)return;
  field.style.height='auto';
  const limit=field.id==='aiInput'
   ? Math.min(154,Math.max(60,Math.round((window.visualViewport?.height||innerHeight)*.25)))
   : 180;
  const natural=Math.max(field.id==='aiInput'?46:52,field.scrollHeight);
  field.style.height=Math.min(limit,natural)+'px';
  field.style.overflowY=natural>limit?'auto':'hidden';
 }
 function installAutoSizing(field){
  if(!field)return;
  field.addEventListener('input',()=>autoSizeQuestion(field));
  autoSizeQuestion(field);
 }

 const history=[];
 let busy=false,enabled=false;
 const smallScreen=()=>window.matchMedia('(max-width: 760px)').matches;
 let savedScrollY=0;
 function setAvailability(state,description){
  enabled=state==='active';
  if(!mode)return;
  const label=description||(enabled?'AI service available':'AI service unavailable; portfolio guide available');
  mode.dataset.state=state;
  mode.setAttribute('aria-label',label);
  mode.title=label;
  const accessibleText=mode.querySelector('.sr-only');
  if(accessibleText)accessibleText.textContent=label;
 }
 function syncVisibleViewport(){
  if(panel.hidden||!smallScreen()){
   panel.style.removeProperty('--ai-visible-height');
   panel.style.removeProperty('--ai-visible-top');
   return;
  }
  // The visual viewport shrinks when a virtual keyboard opens. Match the
  // panel to that viewport so the fixed composer never sits underneath it.
  const viewport=window.visualViewport;
  const visibleHeight=Math.max(180,Math.round(viewport?.height||window.innerHeight));
  const visibleTop=Math.round(viewport?.offsetTop||0);
  panel.style.setProperty('--ai-visible-height',visibleHeight+'px');
  panel.style.setProperty('--ai-visible-top',visibleTop+'px');
 }


 const QUESTION_LIBRARY=[
  {category:'About',popular:true,text:'What does the portfolio owner do?'},
  {category:'About',popular:true,text:'Tell me about the portfolio owner’s professional background.'},
  {category:'About',text:'What professional title is listed on the portfolio?'},
  {category:'About',text:'What industries has the portfolio owner worked across?'},
  {category:'About',text:'What certifications are listed on the portfolio?'},
  {category:'About',text:'What education is listed on the portfolio?'},
  {category:'About',text:'What makes the portfolio owner’s analytics approach different?'},
  {category:'About',text:'What are the portfolio owner’s strongest analytics capabilities?'},

  {category:'Projects',popular:true,text:'Which Power BI projects has the portfolio owner published?'},
  {category:'Projects',popular:true,text:'Show me projects that demonstrate dashboard design.'},
  {category:'Projects',text:'Which project demonstrates sales analysis?'},
  {category:'Projects',text:'Which project demonstrates logistics or operations analytics?'},
  {category:'Projects',text:'Which projects use DAX and semantic modeling?'},
  {category:'Projects',text:'What business problems do the published projects solve?'},
  {category:'Projects',text:'Summarize the most relevant projects for an executive audience.'},
  {category:'Projects',text:'Which project should I review if I need a similar dashboard?'},

  {category:'Power BI',popular:true,text:'How would you approach building a Power BI dashboard from scratch?'},
  {category:'Power BI',popular:true,text:'How do you design a strong Power BI semantic model?'},
  {category:'Power BI',text:'What is the difference between a DAX measure and a calculated column?'},
  {category:'Power BI',text:'How do you create reliable KPIs in Power BI?'},
  {category:'Power BI',text:'How do you improve a slow Power BI report?'},
  {category:'Power BI',text:'How should a star schema be structured in Power BI?'},
  {category:'Power BI',text:'How do you handle time intelligence in DAX?'},
  {category:'Power BI',text:'How do you validate DAX measures before publishing a report?'},
  {category:'Power BI',text:'How do you design a Power BI dashboard for executives?'},
  {category:'Power BI',text:'How do you make a Power BI report easier to navigate?'},

  {category:'Data prep',popular:true,text:'How do you clean messy data with Power Query?'},
  {category:'Data prep',text:'How do you combine many Excel files with Power Query?'},
  {category:'Data prep',text:'How do you handle duplicates and missing values before reporting?'},
  {category:'Data prep',text:'How would SQL fit into a Power BI reporting solution?'},
  {category:'Data prep',text:'When should I use Excel instead of Power BI?'},
  {category:'Data prep',text:'How do you decide the grain of a fact table?'},
  {category:'Data prep',text:'How do you avoid many-to-many relationship problems?'},
  {category:'Data prep',text:'How do you prepare a date table for reporting?'},
  {category:'Data prep',text:'What checks should be done before loading data into a dashboard?'},
  {category:'Data prep',text:'How do you make data-cleaning steps repeatable?'},

  {category:'Analytics',popular:true,text:'How do you turn dashboard numbers into business insights?'},
  {category:'Analytics',text:'How do you gather requirements for an analytics project?'},
  {category:'Analytics',text:'How do you choose the right KPIs for a dashboard?'},
  {category:'Analytics',text:'How do you validate that dashboard numbers are correct?'},
  {category:'Analytics',text:'What makes an executive dashboard effective?'},
  {category:'Analytics',text:'How do you tell a clear story with data?'},
  {category:'Analytics',text:'How do you balance visual design and analytical accuracy?'},
  {category:'Analytics',text:'What should be included in a good dashboard handover?'},

  {category:'Services',popular:true,text:'What services can I hire the portfolio owner for?'},
  {category:'Services',popular:true,text:'Can the portfolio owner redesign or improve an existing Power BI dashboard?'},
  {category:'Services',text:'Can the portfolio owner help improve DAX measures and model performance?'},
  {category:'Services',text:'Can the portfolio owner build a dashboard from Excel or SQL data?'},
  {category:'Services',text:'Can the portfolio owner create executive and operational reporting?'},
  {category:'Services',text:'What should I prepare before requesting a dashboard project?'},
  {category:'Services',text:'How can I request a project quote?'},
  {category:'Services',popular:true,text:'How can I contact the portfolio owner?'},

  {category:'Learning',popular:true,text:'What can I learn from the portfolio owner’s YouTube section?'},
  {category:'Learning',text:'What should a beginner learn first in Power BI?'},
  {category:'Learning',text:'What should I learn after basic Power BI?'},
  {category:'Learning',text:'How can I practice DAX effectively?'},
  {category:'Learning',text:'What is a good learning path for data analysis?'},
  {category:'Learning',text:'How can I practice dashboard design with portfolio projects?'},
  {category:'Learning',text:'What topics should I study to become better at data storytelling?'},
  {category:'Learning',text:'Where can I see the portfolio owner’s tutorials and video content?'}
 ];

 const quickQuestions=QUESTION_LIBRARY.filter(q=>q.popular).slice(0,12).map(q=>q.text);

 function bubble(message,who){
  const n=document.createElement('div');
  n.className='ai-message '+who;
  n.textContent=message;
  stream.appendChild(n);
  stream.scrollTop=stream.scrollHeight;
  return n;
 }
 function note(message){
  const n=document.createElement('div');
  n.className='ai-source';
  n.textContent=message;
  stream.appendChild(n);
  stream.scrollTop=stream.scrollHeight;
 }
 function open(){
  if(!panel.hidden)return;
  savedScrollY=window.scrollY;
  panel.hidden=false;
  if(smallScreen())document.body.style.setProperty('--ai-page-scroll',-savedScrollY+'px');
  document.body.classList.add('ai-chat-open');
  panel.setAttribute('aria-modal',String(smallScreen()));
  launcher.setAttribute('aria-expanded','true');
  syncVisibleViewport();
  // Opening a mobile chat should not unexpectedly summon the keyboard.
  (smallScreen()?panel:input).focus({preventScroll:true});
 }
 function hide(){
  if(panel.hidden)return;
  input.blur();
  panel.hidden=true;
  document.body.classList.remove('ai-chat-open');
  document.body.style.removeProperty('--ai-page-scroll');
  launcher.setAttribute('aria-expanded','false');
  syncVisibleViewport();
  if(smallScreen())window.scrollTo({top:savedScrollY,behavior:'instant'});
  launcher.focus({preventScroll:true});
 }
 window.visualViewport?.addEventListener('resize',syncVisibleViewport);
 window.visualViewport?.addEventListener('scroll',syncVisibleViewport);
 window.addEventListener('resize',syncVisibleViewport);

 launcher.addEventListener('click',()=>panel.hidden?open():hide());
 close?.addEventListener('click',hide);
 document.addEventListener('keydown',e=>{
  if(panel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();hide();return;}
  if(e.key==='Tab'&&smallScreen()){
   const controls=[...panel.querySelectorAll('button:not([disabled]),textarea:not([disabled]),a[href]')]
    .filter(el=>!el.hidden&&el.getClientRects().length>0);
   if(!controls.length){e.preventDefault();panel.focus({preventScroll:true});return;}
   const first=controls[0],last=controls[controls.length-1];
   if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){
    e.preventDefault();last.focus({preventScroll:true});
   }else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===panel)){
    e.preventDefault();first.focus({preventScroll:true});
   }
  }
 });
 $('aiClear')?.addEventListener('click',()=>{
  history.length=0;
  const suggestionRow=$('aiSuggestionRow');
  stream.replaceChildren();
  bubble('Hello! I’m the portfolio assistant. Ask me about the portfolio owner’s background, published projects, services, Power BI, DAX, SQL, Excel, data modelling, dashboard design, or how to get in touch.','bot');
  if(suggestionRow)stream.appendChild(suggestionRow);
 });

 const clean=v=>String(v||'').replace(/\s+/g,' ').trim();
 const listText=selector=>[...document.querySelectorAll(selector)].map(x=>clean(x.textContent)).filter(Boolean);
 const href=selector=>document.querySelector(selector)?.getAttribute('href')||'';
 const bullets=(items,limit=8)=>items.slice(0,limit).map(x=>'• '+x).join('\n');

 function publicInfo(){
  const name=clean(window.portfolioProfile?.name)||clean(document.querySelector('[data-profile-name]')?.textContent)||'Portfolio owner';
  const role=clean(window.portfolioProfile?.professional_title)||clean($('profileProfessionalTitle')?.textContent)||'Not specified in public profile';
  const location=clean($('profileLocation')?.textContent)||'';
  const bio=clean($('aboutBio')?.textContent)||clean($('heroBio')?.textContent)||'';
  const skills=[...document.querySelectorAll('#publicSkillsGrid .skill-card')].map(card=>({
    name:clean(card.querySelector('h3')?.textContent),
    description:clean(card.querySelector('p')?.textContent)
  })).filter(x=>x.name);
  const services=listText('#publicAboutServices li');
  const industries=listText('#publicIndustryTags span');
  const projects=[...document.querySelectorAll('#publicProjectsGrid .project')].map(card=>({
    title:clean(card.querySelector('.project-body h3')?.textContent)||clean(card.dataset.staticTitle),
    summary:clean(card.querySelector('.project-body p')?.textContent),
    tools:clean(card.querySelector('.project-tools')?.textContent),
    category:clean(card.querySelector('.chip')?.textContent)||clean(card.dataset.category)
  })).filter(x=>x.title);
  const detailed=[...document.querySelectorAll('#publicAboutDetails .about-detail-card')].map(card=>({
    title:clean(card.querySelector('h3')?.textContent),
    text:clean(card.querySelector('p')?.textContent)
  })).filter(x=>x.title&&x.text);
  return {
    name,role,location,bio,skills,services,industries,projects,detailed,
    value:clean($('publicAboutValue')?.textContent),
    certification:clean($('profileCertification')?.textContent),
    education:clean($('profileEducation')?.textContent),
    experience:clean($('profileExperience')?.textContent),
    email:href('[data-profile-link="email"]').replace(/^mailto:/,'').split('?')[0],
    whatsapp:href('[data-profile-link="whatsapp"]'),
    linkedin:href('[data-profile-link="linkedin"]'),
    github:href('[data-profile-link="github"]'),
    resume:href('[data-profile-link="resume"]'),
    youtube:href('[data-youtube-channel]')
  };
 }

 function projectList(p,limit=7){
  if(!p.projects.length)return 'The Projects section is still loading, so I cannot reliably list the current published projects yet.';
  return bullets(p.projects.slice(0,limit).map(x=>`${x.title}${x.category?' — '+x.category:''}${x.summary?'\n  '+x.summary:''}`),limit);
 }
 function findProject(p,t){
  const stop=new Set(['which','what','does','work','project','projects','about','dashboard','show','examples','published','built','created','previous','there','have','been','your','idowu','please','tell','using','used','with','that','this','would','could']);
  const terms=t.split(/[^a-z0-9]+/).filter(x=>x.length>3&&!stop.has(x));
  return p.projects.map(x=>({x,score:terms.reduce((a,b)=>a+(((x.title+' '+x.summary+' '+x.tools+' '+x.category).toLowerCase().includes(b))?1:0),0)})).sort((a,b)=>b.score-a.score);
 }

 // Detailed browser-side knowledge base. This remains useful even when the live AI endpoint is unavailable.
 function guide(q){
  const p=publicInfo(),t=q.toLowerCase().replace(/\s+/g,' ').trim();
  const curated=window.PortfolioQA?.matchAnswer(q,p);
  if(curated)return curated;
  const skillNames=p.skills.map(x=>x.name);
  const serviceLine=p.services.length?bullets(p.services,10):'• Power BI dashboard development\n• DAX and semantic-model support\n• Executive and operational reporting\n• Data storytelling and analytics support';

  if(/^(hi|hello|hey|good morning|good afternoon|good evening)\b|who are you/.test(t)){
   return `Hello! I’m ${p.name}’s portfolio assistant. I can help you understand his professional background, published work, services, tools, and contact options.\n\nYou can also ask me practical analytics questions—for example how to structure a Power BI model, improve DAX performance, clean data with Power Query, design executive dashboards, or plan an analytics project.`;
  }

  if(/contact|email|reach|message|whatsapp|how can i.*(talk|speak)|get in touch/.test(t)){
   return `You can contact ${p.name} directly through the portfolio’s Contact section.${p.email?`\n\n• Email: ${p.email}`:''}${p.whatsapp?'\n• WhatsApp: available through the WhatsApp button on the site':''}${p.linkedin?'\n• LinkedIn: available through the LinkedIn profile button':''}${p.resume?'\n• Résumé: available through the résumé link':''}\n\nFor a project enquiry, it helps to include the business problem, current data source, desired dashboard or report, expected users, and any deadline. That gives enough context for a useful first discussion.`;
  }

  if(/price|pricing|cost|fee|rate|quote|budget/.test(t)){
   return `The public portfolio does not publish fixed pricing or rates for ${p.name}. A sensible project quote usually depends on scope: number of data sources, data quality, modelling complexity, DAX requirements, number of report pages, refresh setup, security, and delivery timeline.\n\nFor a faster estimate, send a short brief containing:\n• What you want the report to answer\n• Your data source(s) and approximate size\n• The KPIs you need\n• Any sample dashboard or preferred style\n• Your target delivery date\n\nUse the Contact section to request a quote based on the actual work required.`;
  }

  if(/hire|freelance|available|availability|collaborat|work with|engage.*idowu|service/.test(t)&&!/power query|sql|excel|dax/.test(t)){
   return `${p.name}’s public portfolio presents the following service areas:\n${serviceLine}\n\nThe portfolio does not publish a live availability calendar, so availability for a specific engagement should be confirmed directly. If you already have an existing report, you can describe what is not working—performance, modelling, DAX, layout, refresh, or usability—and use the Contact section to discuss the scope.`;
  }

  if(/certif|credential|qualification/.test(t)){
   return p.certification
    ? `The certification currently shown on the public portfolio is: ${p.certification}.\n\nFor the most reliable interpretation, treat the portfolio entry as the source of record. If you need certificate numbers, dates, verification links, or additional credentials that are not displayed publicly, those details would need to be confirmed directly with ${p.name}.`
    : `The public portfolio does not currently expose a detailed certification entry that I can verify. Check the Professional Profile section or contact ${p.name} if you need a specific credential confirmed.`;
  }

  if(/education|degree|school|university|academic/.test(t)){
   return p.education
    ? `The education entry currently displayed on the portfolio is: ${p.education}.\n\nThat is the public information I can verify from this page. If you need dates, course details, transcripts, or other academic information that is not shown, it is better to request it directly rather than infer it.`
    : `The public portfolio does not currently expose a detailed education entry that I can verify. The Professional Profile section is the best place to check for the latest public information.`;
  }

  if(/industr(y|ies)|sector|domain|business area/.test(t)){
   return p.industries.length
    ? `${p.name}’s public portfolio lists experience or project exposure across these areas:\n${bullets(p.industries,14)}\n\nThe important point is that the portfolio is organised around business problems rather than one narrow sector: reporting, KPI design, operational monitoring, performance analysis, and decision support can be adapted to different domains. Specific client details should only be assumed where they are explicitly shown in a published project.`
    : `Industry tags are not currently available in the page data I can verify. I can still explain how analytics approaches change across industries if you tell me the type of business you have in mind.`;
  }

  if(/^(who is|who's)|about idowu|background|experience|introduc|what does idowu do|what do you do|professional profile/.test(t)&&!/dashboard|project/.test(t)){
   const details=[p.location&&`Location: ${p.location}`,p.experience&&`Experience shown: ${p.experience}`].filter(Boolean);
   return `${p.name} is presented on this portfolio as a ${p.role}.${details.length?' '+details.join(' · ')+'.':''}\n\n${p.bio||'His portfolio focuses on Power BI reporting, analytical modelling, DAX, data preparation, and communicating business insights.'}\n\nCore capabilities visible on the site include ${skillNames.length?skillNames.slice(0,10).join(', '):'Power BI, DAX, Power Query, semantic modelling, and data storytelling'}. The published project gallery is the strongest place to see how those capabilities are applied in practice.`;
  }

  if(/what makes|stand out|different|why.*idowu|approach/.test(t)&&!/power bi|dashboard|analytics project/.test(t)){
   return `${p.value||`${p.name}’s portfolio emphasises structure, analytical accuracy, clear presentation, and business usefulness.`}\n\nA practical way to read that approach is:\n• Start from the business question rather than the visual\n• Prepare and model the data so calculations are reliable\n• Build measures that reflect the agreed business logic\n• Design the report for the people who will actually use it\n• Present insights in a way that supports a decision or action\n\nThose points describe the working style communicated by the public portfolio; they are not a substitute for discussing the requirements of a specific engagement.`;
  }

  if(/projects?|portfolio|built|created|case stud|examples? of|show me|published|previous work/.test(t)){
   if(p.projects.length){
    const ranked=findProject(p,t);
    const relevant=ranked[0]?.score?ranked.filter(x=>x.score).slice(0,6).map(r=>r.x):p.projects.slice(0,7);
    return `Here are ${ranked[0]?.score?'the most relevant':'some of the published'} projects I can verify from the portfolio:\n\n${bullets(relevant.map(x=>`${x.title}${x.category?' — '+x.category:''}\n  ${x.summary||'Published portfolio project.'}${x.tools?'\n  Tools: '+x.tools:''}`),7)}\n\nOpen the Projects section for the current project cards and any available external links. If you tell me the type of dashboard you need—sales, operations, logistics, finance, healthcare, or something else—I can narrow the examples further.`;
   }
   return projectList(p);
  }

  if(/skills?|tools?|technolog|stack|speciali[sz]|capabilit/.test(t)){
   const detailed=p.skills.length?p.skills.map(x=>`${x.name}${x.description?' — '+x.description:''}`):[];
   return `${p.name}’s public portfolio currently highlights these capabilities:\n\n${detailed.length?bullets(detailed,14):'• Power BI\n• DAX\n• Power Query\n• Semantic modelling\n• Excel\n• Data storytelling'}\n\nThe important distinction is that tools are only part of the work. A strong analytics solution also requires understanding the business question, setting the right data grain, validating calculations, designing useful KPIs, and presenting the result clearly to the intended audience.`;
  }

  if(/youtube|video|tutorial|lesson|channel/.test(t)){
   return `The YouTube section is intended for practical learning content around data analysis, Power BI, business intelligence, and related reporting skills. Videos published through the portfolio appear in the YouTube carousel, where you can filter or search by topic and play them directly.\n\n${p.youtube?'The portfolio also exposes a direct link to the YouTube channel for the full video library.':'If the direct channel button is not visible yet, the portfolio may still be loading the channel link from its public data source.'}\n\nIf you tell me what you are learning—Power BI, DAX, Power Query, Excel, SQL, modelling, or dashboard design—I can also suggest a focused learning sequence.`;
  }

  if(/beginner.*power bi|learn power bi|learning path.*power bi|what.*learn.*first.*power bi/.test(t)){
   return `A practical Power BI learning path is:\n\n• Data basics — understand rows, columns, data types, keys, and table grain.\n• Power Query — import, clean, reshape, merge, append, and validate source data.\n• Data modelling — build a star schema with fact and dimension tables and clean one-to-many relationships.\n• DAX — start with measures, filter context, CALCULATE, iterators, and time intelligence.\n• Visual design — choose visuals based on the business question, not decoration.\n• Publishing — learn refresh, workspaces, permissions, and basic performance checks.\n• Portfolio practice — build complete projects that explain the problem, model, measures, dashboard, and insights.\n\nThat sequence gives you both technical foundations and a way to demonstrate real business thinking.`;
  }

  if(/learning path|become.*data analyst|learn data analysis|what should i learn/.test(t)){
   return `For a broad data-analysis path, build the skills in layers rather than learning tools in isolation:\n\n1. Excel and data fundamentals — cleaning, formulas, tables, pivots, basic statistics.\n2. SQL — filtering, joins, aggregation, CTEs, window functions, and data-quality checks.\n3. Power BI — Power Query, data modelling, DAX, visual design, publishing, and refresh.\n4. Analytical thinking — define KPIs, compare periods, segment results, investigate variance, and communicate recommendations.\n5. Portfolio projects — use realistic datasets and write the business story behind each dashboard.\n6. Optional automation/programming — Python or other tools once the reporting foundations are strong.\n\nThe strongest portfolio pieces show not only charts, but also how you converted a messy business question into a trustworthy analytical solution.`;
  }

  const explain=[
   {re:/slow.*power bi|power bi.*slow|performance|optimis|optimiz/,text:`To improve a slow Power BI report, work from the model outward:\n\n• Reduce unnecessary columns and high-cardinality fields before they enter the model.\n• Use a clean star schema and avoid ambiguous or unnecessary bidirectional relationships.\n• Prefer measures over calculated columns when the calculation belongs at query time.\n• Review expensive DAX patterns, especially iterators over large tables and repeated calculations.\n• Keep visuals purposeful; every visual can generate queries.\n• Use Performance Analyzer and DAX Studio where appropriate to identify the actual bottleneck.\n• Review refresh strategy separately from report-rendering performance.\n\nThe goal is not simply a smaller file—it is a model that answers the required questions with less work at query time.`},
   {re:/measure.*calculated column|calculated column.*measure/,text:`A DAX measure and a calculated column solve different problems.\n\n• Calculated column: computed row by row when data is loaded/refreshed and stored in the model. Use it when you need a persistent row-level attribute for grouping, relationships, sorting, or categorisation.\n• Measure: calculated at query time based on the current filter context. Use it for KPIs, totals, ratios, variances, averages, time intelligence, and most report calculations.\n\nAs a rule, if the result should change when a user filters the report, it probably belongs in a measure. Overusing calculated columns can increase model size and reduce flexibility.`},
   {re:/\b(dax|measure|filter context|calculate|time intelligence|yoy|year over year|previous month)\b/,text:`Good DAX starts with a clear measure design rather than a long formula. A practical approach is:\n\n• Define the business metric precisely—numerator, denominator, date logic, and exclusions.\n• Build small base measures first, such as Total Sales, Total Cost, or Order Count.\n• Reuse those measures inside higher-level calculations instead of repeating expressions.\n• Understand filter context and how CALCULATE changes it.\n• Use a proper Date table for period comparisons and time intelligence.\n• Test totals, slicers, drill-downs, blanks, and edge cases before publishing.\n\nFor example, a margin percentage should usually be DIVIDE([Gross Profit],[Revenue]) rather than an average of row-level percentages, because the business grain matters.`},
   {re:/star schema|semantic model|data model|relationship|many.to.many|many to many|fact table|dimension table/,text:`A strong reporting model usually starts with a star schema.\n\n• Fact tables hold measurable events such as sales, transactions, orders, or hours at a clearly defined grain.\n• Dimension tables hold descriptive attributes such as Date, Customer, Product, Employee, or Location.\n• Relationships normally run one-to-many from dimensions to facts.\n• Keep filter direction simple unless there is a specific reason to do otherwise.\n• Avoid joining facts directly to facts when a shared dimension or bridge can model the business relationship more safely.\n• Validate keys and grain before writing DAX—many “DAX problems” are actually model problems.\n\nA clean semantic model makes measures easier to write, improves usability, and reduces the risk of double-counting.`},
   {re:/power query|etl|clean.*data|transform|m language|combine.*excel|append|merge/,text:`Power Query is best used to make data preparation repeatable. A good workflow is:\n\n• Connect to the original source rather than manually copying data.\n• Set data types deliberately and standardise inconsistent text, dates, and categories.\n• Remove or flag duplicates based on a real business key, not just entire-row duplication.\n• Handle blanks according to meaning—missing, not applicable, zero, and unknown are not the same thing.\n• Merge tables when you need columns from another source; append when you need to stack rows with the same structure.\n• Keep transformations readable, and validate row counts before and after important steps.\n• For monthly files, use a folder-based pattern so new files can be included automatically on refresh.\n\nThe goal is a clean, documented transformation pipeline that produces the same reliable output every time.`},
   {re:/\bsql\b|database|query|join|cte|window function/,text:`SQL is often the best place to shape and validate data before it reaches a reporting layer. For analytics work:\n\n• Start by identifying the required grain of the result.\n• Join tables using validated keys and check whether each join is one-to-one, one-to-many, or many-to-many.\n• Profile nulls and duplicates before aggregation so totals are not inflated.\n• Use GROUP BY for business summaries, CTEs to make logic readable, and window functions for ranking, running totals, or comparisons.\n• Push heavy filtering and aggregation to the database when that is more efficient than importing unnecessary detail.\n• Reconcile SQL totals against known control totals before building visuals.\n\nIn a Power BI solution, SQL can prepare reliable source data while the semantic model and DAX provide business-facing calculations and interactivity.`},
   {re:/\bexcel\b|spreadsheet|pivot|formula|power pivot/,text:`Excel is still an excellent analysis tool when the dataset and collaboration needs fit it. A strong Excel workflow is:\n\n• Convert raw ranges to Excel Tables so formulas and references expand reliably.\n• Clean repeatable data with Power Query instead of repeating manual steps every month.\n• Use PivotTables or Power Pivot for structured summaries rather than hard-coded report layouts.\n• Separate inputs, calculations, and outputs so the workbook is easier to audit.\n• Use validation and reconciliation checks to catch missing or inconsistent data.\n\nChoose Power BI when you need richer interactive dashboards, a reusable semantic model, controlled distribution, scheduled refresh, or a larger reporting audience. Excel remains very effective for flexible analysis and operational workbooks.`},
   {re:/kpi|key performance indicator|choose.*metric|metric design/,text:`A good KPI is tied to a decision, not just a number that is easy to calculate. For each KPI, define:\n\n• Business question — what decision will this support?\n• Formula — exactly how is it calculated?\n• Grain — customer, order, month, branch, product, or another level?\n• Time basis — daily, monthly, YTD, rolling period, or point-in-time?\n• Target or benchmark — what makes the result good, bad, or unusual?\n• Ownership — who is responsible for acting on it?\n\nThen design the dashboard so users can see the current result, comparison, trend, and important drivers without hunting through many visuals.`},
   {re:/executive dashboard|dashboard.*executive|leadership dashboard/,text:`An executive dashboard should be selective. Senior users usually need a small number of trusted metrics, clear movement, and an explanation of what deserves attention.\n\nA useful structure is:\n• Top row: core KPIs with target or prior-period comparison.\n• Middle: trend and major drivers of change.\n• Exceptions: risks, underperformance, unusual movement, or bottlenecks.\n• Detail path: optional drill-through for users who need evidence behind the summary.\n\nAvoid turning the page into a wall of charts. The dashboard should answer “What happened?”, “Why does it matter?”, and “Where should I look next?” as quickly as possible.`},
   {re:/storytell|business insight|turn.*numbers|insights?|recommendation/,text:`Data storytelling connects evidence to a business decision. A useful pattern is:\n\n1. State what changed.\n2. Quantify the size of the change.\n3. Identify the main drivers or segments contributing to it.\n4. Add the relevant context—target, prior period, budget, benchmark, or expected range.\n5. Separate evidence from assumptions.\n6. End with the decision, investigation, or action the audience should consider.\n\nThe dashboard provides the evidence; the narrative helps the user understand why that evidence matters.`},
   {re:/requirement|discovery|gather.*need|analytics project.*start/,text:`A good analytics project begins with discovery, not with choosing chart types. I would clarify:\n\n• Who will use the report and what decisions they make.\n• The business questions and KPI definitions.\n• Source systems, data owners, refresh frequency, and access constraints.\n• Required level of detail and historical period.\n• Existing reports or manual processes that need to be replaced.\n• Delivery priorities, deadline, and acceptance criteria.\n\nAfter that, document the agreed scope, build a small validated model or prototype, reconcile the numbers with stakeholders, and only then expand the visual design.`},
   {re:/validate|reconcile|accuracy|correct.*number|data quality|quality check/,text:`Dashboard validation should be designed into the project rather than left until the end. Useful checks include:\n\n• Row-count checks from source to transformed tables.\n• Duplicate-key and null-key checks.\n• Reconciliation of totals against a trusted source or existing report.\n• Spot checks at transaction level for a small sample.\n• Tests across filters, dates, drill-downs, and totals.\n• Edge cases such as zero values, blanks, refunds, cancellations, or missing dates.\n• Stakeholder sign-off on KPI definitions.\n\nA visually polished report is not ready until the numbers can be explained and reproduced.`},
   {re:/mobile|phone|responsive.*power bi|mobile layout/,text:`For mobile reporting, prioritise the most important information rather than shrinking the desktop page. Use a dedicated mobile layout where possible, keep the KPI hierarchy clear, minimise wide tables, avoid tiny slicers, and make touch targets large enough to use comfortably.\n\nThe mobile page should support a small number of high-value actions: check current performance, identify an exception, and open the detail needed to investigate it. Complex exploratory analysis is usually better on a larger screen.`},
   {re:/handover|documentation|deliverable|project handover/,text:`A good analytics handover should make the solution maintainable after delivery. Depending on the project, that can include:\n\n• Data-source and refresh notes\n• Table/relationship overview and model grain\n• KPI and DAX definitions\n• Assumptions and known limitations\n• Instructions for updating source files or credentials\n• Workspace, permissions, and refresh responsibilities\n• Short user guide or walkthrough for report consumers\n\nThe objective is that another capable person can understand how the report works without reverse-engineering everything from scratch.`}
  ];
  const match=explain.find(x=>x.re.test(t));
  if(match)return match.text;

  if(p.projects.length){
   const ranked=findProject(p,t);
   if(ranked[0]?.score>=1){
    const x=ranked[0].x;
    return `${x.title}\n\n${x.summary||'This is a published portfolio project.'}${x.category?'\n\nCategory: '+x.category:''}${x.tools?'\nTools shown: '+x.tools:''}\n\nThat summary is based on the public project card. If you tell me what aspect interests you—business problem, data model, DAX, visual design, or how to build something similar—I can explain that part in more detail.`;
   }
  }

  return `I can help with two kinds of questions:\n\n• Portfolio questions — ${p.name}’s background, skills, services, published projects, industries, and contact details.\n• Analytics questions — Power BI, DAX, Power Query, Excel, SQL, semantic modelling, KPI design, dashboard performance, data quality, executive reporting, and data storytelling.\n\nTry asking a specific question such as “How would you structure a sales dashboard?”, “Which project uses logistics data?”, or “How do I improve a slow Power BI report?”`;
 }

 async function ask(question){
  if(busy)return;
  const q=String(question||'').trim();
  if(!q){
   note('Please enter a question before sending.');
   if(inlineStatus)inlineStatus.textContent='Enter a question before sending.';
   return;
  }
  if(q.length>800){
   note('Keep the question within 800 characters.');
   return;
  }
  open();busy=true;send.disabled=true;input.disabled=true;input.value='';autoSizeQuestion(input);bubble(q,'user');
  if(inlineStatus)inlineStatus.textContent='Generating an answer…';
  // Availability dot continues to show the last known service status.
  const reply=bubble('Thinking through that…','bot');reply.classList.add('pending');
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),31000);
  try{
   const result=await window.PortfolioAI.ask(q,history,controller.signal);
   window.PortfolioAIFormatting.render(reply,result.answer);
   note(result.portfolioUpdated?'Live AI answer · Grounded in published portfolio records':'Live AI answer · Public portfolio records temporarily unavailable; personal details may need confirmation');
   history.push({role:'user',content:q},{role:'assistant',content:result.answer});
   if(history.length>12)history.splice(0,history.length-12);
   setAvailability('active','AI service available');
   if(inlineStatus)inlineStatus.textContent='Answer received';
  }catch(err){
   // Preserve the useful local knowledge base without presenting it as an AI response.
   const answer=guide(q);
   window.PortfolioAIFormatting.render(reply,answer);
   note('Portfolio knowledge-base answer · Free AI unavailable: '+(err?.message||'Please retry.'));
   setAvailability('inactive','AI service unavailable; portfolio guide available');
   if(inlineStatus)inlineStatus.textContent='Live AI unavailable; a knowledge-base answer is shown.';
   if(!['not_configured','rate_limited','free_quota_exhausted','free_tier_unavailable','empty_question','too_long'].includes(err?.code)){
    const retry=document.createElement('button');retry.type='button';retry.className='ai-retry-button';
    retry.textContent='Retry with AI';retry.addEventListener('click',()=>{retry.remove();ask(q);});
    reply.append(document.createElement('br'),retry);
   }
   // Do not send a fabricated local answer as if it were a prior AI turn.
  }finally{
   clearTimeout(timer);reply.classList.remove('pending');busy=false;send.disabled=false;
   input.disabled=false;stream.scrollTop=stream.scrollHeight;input.focus({preventScroll:true});
  }
 }

 function attachAutocomplete(field, list){
  if(!field||!list)return;
  let active=-1,results=[];
  field.setAttribute('aria-autocomplete','list');
  field.setAttribute('aria-controls',list.id);
  const close=()=>{list.hidden=true;list.replaceChildren();field.removeAttribute('aria-activedescendant');active=-1;};
  const match=query=>{
   const words=query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
   if(!words.length)return [];
   return QUESTION_LIBRARY.map((item,i)=>({...item,i})).filter(item=>words.every(w=>(item.text+' '+item.category).toLocaleLowerCase().includes(w))).sort((a,b)=>(Number(b.popular)-Number(a.popular))||(a.text.length-b.text.length)).slice(0,5);
  };
  function highlight(){
   [...list.children].forEach((el,i)=>{el.setAttribute('aria-selected',String(i===active));if(i===active)field.setAttribute('aria-activedescendant',el.id);});
   if(active<0)field.removeAttribute('aria-activedescendant');
  }
  function draw(){
   results=match(field.value);active=-1;
   if(!results.length){close();return;}
   list.replaceChildren(...results.map((item,i)=>{
    const b=document.createElement('button');b.type='button';b.className='ai-auto-option';b.id=list.id+'-option-'+i;b.setAttribute('role','option');b.setAttribute('aria-selected','false');
    const icon=document.createElement('span');icon.className='ai-auto-icon';icon.setAttribute('aria-hidden','true');icon.textContent='↗';
    const content=document.createElement('span');content.className='ai-auto-text';content.textContent=item.text;
    const category=document.createElement('small');category.textContent=item.category;
    b.append(icon,content,category);
    b.addEventListener('mousedown',e=>e.preventDefault());
    b.addEventListener('click',()=>{field.value=item.text;field.dispatchEvent(new Event('input',{bubbles:true}));close();field.focus();});
    return b;
   }));list.hidden=false;
  }
  field.addEventListener('input',draw);
  field.addEventListener('keydown',e=>{
   if(list.hidden)return;
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;highlight();}
   else if(e.key==='Escape'){e.preventDefault();close();}
   else if(e.key==='Tab'){close();}
   else if(e.key==='Enter'&&active>=0){e.preventDefault();field.value=results[active].text;field.dispatchEvent(new Event('input',{bubbles:true}));close();}
  });
  field.addEventListener('blur',()=>setTimeout(()=>{if(!list.contains(document.activeElement))close();},130));
  return close;
 }

 // The large page composer and floating chat window both use the same answer engine.
 const inlineForm=$('aiInlineForm'),inlineInput=$('aiInlineInput'),inlineStatus=$('aiInlineStatus');
 function submitInline(){
   if(!inlineInput||busy)return;
   const question=inlineInput.value.trim();
   if(!question){if(inlineStatus)inlineStatus.textContent='Enter a question before sending.';inlineInput.focus();return;}
   inlineInput.value='';
   autoSizeQuestion(inlineInput);
   ask(question);
 }
 inlineForm?.addEventListener('submit',event=>{event.preventDefault();submitInline();});
 inlineInput?.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submitInline();}
 });
 form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(input.value);}});
 document.querySelectorAll('[data-ai-prompt]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.aiPrompt)));
 $('aiOpenSection')?.addEventListener('click',open);
 document.querySelectorAll('[data-ai-open]').forEach(b=>b.addEventListener('click',open));
 $('aiSuggestionRow')?.replaceChildren(...quickQuestions.map(text=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;b.title=text;b.addEventListener('click',()=>ask(text));return b;
 }));
 installAutoSizing(input);
 installAutoSizing(inlineInput);
 window.visualViewport?.addEventListener('resize',()=>autoSizeQuestion(input));
 attachAutocomplete(inlineInput,$('aiInlineAutocomplete'));
 attachAutocomplete(input,$('aiChatAutocomplete'));

 bubble('Welcome! Ask me about the portfolio owner’s work, projects, services, Power BI, DAX, SQL, Excel, data modelling, dashboard design, or how to contact the portfolio owner. I can also explain how I would approach common analytics problems step by step.','bot');
 // Sample questions travel with the conversation instead of consuming a fixed panel row.
 const suggestionRow=$('aiSuggestionRow');
 if(suggestionRow)stream.appendChild(suggestionRow);

 // Never block the visitor while checking whether a private AI endpoint is deployed.
 setAvailability('checking','Checking AI availability');
 if(inlineStatus)inlineStatus.textContent='Checking free AI…';
 window.PortfolioAI.status().then(data=>{
  const available=Boolean(data?.aiEnabled);
  setAvailability(available?'active':'inactive',available?'AI service configured':'AI service not configured; portfolio guide available');
  if(inlineStatus)inlineStatus.textContent=available?'Free AI configured':'Portfolio guide available · Free AI not configured';
 }).catch(()=>{
  setAvailability('inactive','AI status unavailable; portfolio guide available');
  if(inlineStatus)inlineStatus.textContent='Portfolio guide available · AI status unavailable';
 });
})();
