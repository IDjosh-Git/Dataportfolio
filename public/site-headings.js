/* Shared homepage heading schema and safe, text-only public renderer. */
(() => {
  'use strict';
  const SCHEMA = [
    { id:'hero', name:'Homepage hero', hint:'The first heading visitors see. Leave the short introduction empty to use the Professional Bio excerpt from Profile.', fields:[
      {name:'label', label:'Small label', max:110, fallback:'PROFESSIONAL PORTFOLIO'},
      {name:'title', label:'Main headline', max:160, fallback:'Making data make sense.'},
      {name:'highlight', label:'Highlighted second line', max:160, fallback:'Building better decisions.'},
      {name:'subtitle', label:'Hero subheading / short introduction (optional override)', max:1200, fallback:''}
    ]},
    { id:'ai', name:'AI assistant', fields:[
      {name:'label', label:'Small label', max:110, fallback:'YOUR QUESTIONS, MY WORK'},
      {name:'title', label:'Heading', max:200, fallback:"Let's talk about what I build."},
      {name:'subtitle', label:'Subheading', max:800, fallback:'Not sure which dashboard, project or skill to explore? Ask the portfolio assistant about my work, experience, tools and how to get in touch.'}
    ]},
    { id:'about', name:'About Me', hint:'The heading and introduction are shared with the About Me tab. Your full biography is edited there.', fields:[
      {name:'label', label:'Small label', max:110, fallback:'ABOUT ME'},
      {name:'title', label:'Heading', max:200, fallback:'Modern analytics work with structure, clarity, and business value.'},
      {name:'subtitle', label:'Subheading / introduction', max:1400, fallback:'My work spans semantic model development, DAX measure engineering, advanced SVG-based visuals, dashboard design, and data storytelling across multiple industries and client engagements.'}
    ]},
    { id:'skills', name:'Skills', fields:[
      {name:'label', label:'Small label', max:110, fallback:'TOOLS & CAPABILITIES'},
      {name:'title', label:'Heading', max:200, fallback:'The skills behind the work.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'A good portfolio should show both technical depth and business usefulness. These are the core tools and strengths that shape my analytics work.'}
    ]},
    { id:'projects', name:'Featured projects', fields:[
      {name:'label', label:'Small label', max:110, fallback:'FEATURED PROJECTS'},
      {name:'title', label:'Heading', max:200, fallback:'Selected portfolio work across multiple industries.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'Explore selected dashboards, models, and analytical work. Search by project, tool, or industry to find what interests you.'}
    ]},
    { id:'why', name:'Why work with me', fields:[
      {name:'label', label:'Small label', max:110, fallback:'WHY WORK WITH ME'},
      {name:'title', label:'Heading', max:200, fallback:'What a strong portfolio should communicate.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'Beyond visuals, a portfolio should help people quickly understand capability, value, and working style. These are the qualities I aim to bring into every analytics project.'}
    ]},
    { id:'process', name:'Work process', fields:[
      {name:'label', label:'Small label', max:110, fallback:'WORK PROCESS'},
      {name:'title', label:'Heading', max:200, fallback:'How I approach analytics work.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'A good portfolio also shows process. This is the typical flow I follow when building dashboards, analysis reports, and business insight solutions.'}
    ]},
    { id:'youtube', name:'YouTube gallery', fields:[
      {name:'label', label:'Small label', max:110, fallback:'PORTFOLIO · YOUTUBE'},
      {name:'title', label:'Heading', max:200, fallback:'Watch. Learn. Build.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'Practical data analysis, Power BI and business intelligence lessons. Browse published videos or visit my channel.'}
    ]},
    { id:'profile', name:'Professional profile', fields:[
      {name:'label', label:'Small label', max:110, fallback:'PROFESSIONAL PROFILE'},
      {name:'title', label:'Heading', max:200, fallback:'Experience, education, certification, and industry exposure.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'This section gives recruiters, clients, and collaborators a quick summary of my background and domain experience.'}
    ]},
    { id:'contact', name:'Contact introduction', fields:[
      {name:'label', label:'Small label', max:110, fallback:'CONTACT'},
      {name:'title', label:'Heading', max:200, fallback:'Have a project in mind?'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'I am open to projects involving Power BI dashboard development, DAX measure engineering, semantic modeling, reporting improvement, and business-focused data storytelling.'}
    ]},
    { id:'contactForm', name:'Contact form introduction', fields:[
      {name:'label', label:'Small label', max:110, fallback:'SEND A MESSAGE'},
      {name:'title', label:'Heading', max:200, fallback:'Tell me about your project.'},
      {name:'subtitle', label:'Subheading', max:800, fallback:'Send a message without leaving this website. Share what you need help with, the timeline, and how I can reach you.'}
    ]}

    ,{ id:'branding', name:'Branding and navigation', hint:'Your display name and professional title are managed in Profile. These fields control the extra brand wording and homepage navigation button.', fields:[
      {name:'tagline', label:'Brand strapline', max:100, fallback:'Data Analysis Portfolio'},
      {name:'navButton', label:'Top-right contact button', max:60, fallback:"Let's Talk"},
      {name:'footerTagline', label:'Footer tagline', max:200, fallback:'Designed for clarity. Built around real data.'}
    ]},
    { id:'heroExtras', name:'Homepage buttons and metrics', hint:'Button destinations remain linked to their existing sections and résumé. The figures and profile details still come from your database.', fields:[
      {name:'workButton',label:'Projects button',max:80,fallback:'Explore my work ↗',target:'hero.workButton'},
      {name:'contactButton',label:'Contact button',max:80,fallback:'Contact Me',target:'hero.contactButton'},
      {name:'aiButton',label:'AI button',max:80,fallback:'✳ Ask my AI',target:'hero.aiButton'},
      {name:'resumeButton',label:'Resume button',max:80,fallback:'View Resume',target:'hero.resumeButton'},
      {name:'projectMetric',label:'Project counter label',max:90,fallback:'Published projects',target:'hero.projectMetric'},
      {name:'experienceMetric',label:'Experience label',max:90,fallback:'Experience',target:'hero.experienceMetric'},
      {name:'industryMetric',label:'Industry counter label',max:90,fallback:'Industries',target:'hero.industryMetric'},
      {name:'profilePill',label:'Profile summary badge',max:100,fallback:'Power BI • DAX • Storytelling',target:'hero.profilePill'},
      {name:'focusLabel',label:'Core-focus label',max:80,fallback:'Core Focus',target:'hero.focusLabel'},
      {name:'focusTitle',label:'Core-focus heading',max:240,fallback:'Semantic Models, Power BI Dashboards, Advanced DAX & Insight Communication',target:'hero.focusTitle'}
    ]},
    { id:'heroCards', name:'Homepage feature cards', hint:'The three short capability cards beneath your profile photo.', fields:[
      {name:'t1',label:'First card heading',max:100,fallback:'Dashboard Design',target:'hero.highlight1Title'},
      {name:'d1',label:'First card description',max:220,fallback:'Clean reports built for action.',target:'hero.highlight1Text'},
      {name:'t2',label:'Second card heading',max:100,fallback:'Semantic Models',target:'hero.highlight2Title'},
      {name:'d2',label:'Second card description',max:220,fallback:'Structured and reusable analytics.',target:'hero.highlight2Text'},
      {name:'t3',label:'Third card heading',max:100,fallback:'DAX Logic',target:'hero.highlight3Title'},
      {name:'d3',label:'Third card description',max:220,fallback:'Insightful KPIs and calculations.',target:'hero.highlight3Text'}
    ]},
    { id:'aiExtras', name:'AI assistant messages and button', hint:'Suggested questions also update the actual questions sent to the assistant when clicked.', fields:[
      {name:'q1',label:'Suggested question 1',max:160,fallback:'What projects have you built?',target:'ai.question1'},
      {name:'q2',label:'Suggested question 2',max:160,fallback:'Which Power BI skills do you use?',target:'ai.question2'},
      {name:'q3',label:'Suggested question 3',max:160,fallback:'How can I contact you?',target:'ai.question3'},
      {name:'start',label:'Start button',max:80,fallback:'Start a conversation ↗',target:'ai.startButton'},
      {name:'launcher',label:'Floating AI launcher',max:80,fallback:'Ask my AI',target:'ai.launcherLabel'},
      {name:'chatTitle',label:'Chat window heading',max:90,fallback:"Ask about this portfolio",target:'ai.chatTitle'}
    ]},
    { id:'aboutCards', name:'About Me card headings', hint:'The full text and individual service items are managed in About Me. You can change the public card titles here.', fields:[
      {name:'bio',label:'Full biography card',max:100,fallback:'Professional Bio',target:'about.bioHeading'},
      {name:'services',label:'Services card',max:100,fallback:'Services I Offer',target:'about.servicesHeading'},
      {name:'value',label:'Distinctive value card',max:100,fallback:'Why My Work Stands Out',target:'about.valueHeading'}
    ]},
    { id:'aboutDetails', name:'About Me detail headings', hint:'Text inside these cards is managed on your About Me tab; these are the public card headings.', fields:[
      {name:'journey',label:'Professional journey',max:100,fallback:'Professional Journey & Experience'},
      {name:'expertise',label:'Technical expertise',max:100,fallback:'Technical Expertise'},
      {name:'industries',label:'Industry experience',max:100,fallback:'Industries & Business Problems'},
      {name:'approach',label:'Approach',max:100,fallback:'How I Work'},
      {name:'impact',label:'Selected work',max:100,fallback:'Selected Work & Outcomes'},
      {name:'certifications',label:'Credentials',max:100,fallback:'Certifications & Credentials'},
      {name:'learning',label:'Learning',max:100,fallback:'Education & Continuous Learning'},
      {name:'teaching',label:'Teaching',max:100,fallback:'Teaching & Mentoring'},
      {name:'collaboration',label:'Collaboration',max:100,fallback:"Let's Work Together"}
    ]},
    { id:'whyCards', name:'Why work with me cards', fields:[
      {name:'t1',label:'Card 1 heading',max:100,fallback:'Business-Focused Thinking',target:'why.card1Title'},
      {name:'d1',label:'Card 1 text',max:450,fallback:'I focus on the questions decision-makers care about, not just the charts.',target:'why.card1Text'},
      {name:'t2',label:'Card 2 heading',max:100,fallback:'Clean Report Experience',target:'why.card2Title'},
      {name:'d2',label:'Card 2 text',max:450,fallback:'My reports are structured to be easy to navigate, clear to read, and polished in presentation.',target:'why.card2Text'},
      {name:'t3',label:'Card 3 heading',max:100,fallback:'Solid Technical Foundation',target:'why.card3Title'},
      {name:'d3',label:'Card 3 text',max:450,fallback:'I pay attention to model structure, DAX logic, visual consistency, and analytical quality.',target:'why.card3Text'}
    ]},
    { id:'processSteps', name:'Four work process steps', hint:'Edit all four step labels, headings, and descriptions.', fields:[
      {name:'l1',label:'Step 1 label',max:60,fallback:'Step 1',target:'process.step1Label'},
      {name:'t1',label:'Step 1 heading',max:130,fallback:'Understand the Business Need',target:'process.step1Title'},
      {name:'d1',label:'Step 1 description',max:450,fallback:'I first clarify the business problem, reporting goals, and the audience for the final report.',target:'process.step1Text'},
      {name:'l2',label:'Step 2 label',max:60,fallback:'Step 2',target:'process.step2Label'},
      {name:'t2',label:'Step 2 heading',max:130,fallback:'Prepare and Structure Data',target:'process.step2Title'},
      {name:'d2',label:'Step 2 description',max:450,fallback:'I clean, transform, and model the data so the reporting layer becomes reliable and scalable.',target:'process.step2Text'},
      {name:'l3',label:'Step 3 label',max:60,fallback:'Step 3',target:'process.step3Label'},
      {name:'t3',label:'Step 3 heading',max:130,fallback:'Build Measures & Insights',target:'process.step3Title'},
      {name:'d3',label:'Step 3 description',max:450,fallback:'I design DAX calculations and KPIs that reflect the business logic accurately.',target:'process.step3Text'},
      {name:'l4',label:'Step 4 label',max:60,fallback:'Step 4',target:'process.step4Label'},
      {name:'t4',label:'Step 4 heading',max:130,fallback:'Design for Clarity',target:'process.step4Title'},
      {name:'d4',label:'Step 4 description',max:450,fallback:'I shape the report experience to be attractive, intuitive, and useful for decision-making.',target:'process.step4Text'}
    ]},
    { id:'extras', name:'Gallery, profile, and contact details', fields:[
      {name:'youtubeLink',label:'YouTube channel button label',max:85,fallback:'Visit my channel ↗',target:'youtube.channelButton'},
      {name:'industryHeading',label:'Industry list heading',max:110,fallback:'Industry Experience',target:'profile.industriesHeading'},
      {name:'directLabel',label:'Direct contact heading',max:90,fallback:'Or connect directly',target:'contact.directLabel'},
      {name:'copyEmail',label:'Copy email button',max:60,fallback:'Copy email',target:'contact.copyButton'},
      {name:'contactNote',label:'Contact form note',max:320,fallback:'The form sends your message to my inbox when the email service is configured. No account required.',target:'contactForm.note'},
      {name:'contactAlt',label:'Alternative contact introduction',max:100,fallback:'Prefer your email app?',target:'contactForm.altIntro'}
    ]},
    { id:'navigation', name:'Navigation, footer and quick links', hint:'The primary, mobile and footer menus stay in sync automatically. Destinations are unchanged.', fields:[
      {name:'about',label:'About navigation',max:45,fallback:'About'},
      {name:'services',label:'Services navigation',max:45,fallback:'Services'},
      {name:'projects',label:'Projects navigation',max:45,fallback:'Projects'},
      {name:'youtube',label:'YouTube navigation',max:45,fallback:'YouTube'},
      {name:'ai',label:'AI chat navigation',max:45,fallback:'AI chat'},
      {name:'process',label:'Process navigation',max:45,fallback:'Process'},
      {name:'profile',label:'Profile navigation',max:45,fallback:'Profile'},
      {name:'contact',label:'Contact navigation',max:45,fallback:'Contact'},
      {name:'aiButton',label:'Navigation Ask AI button',max:55,fallback:'✳ Ask AI'},
      {name:'fullBio',label:'Read full biography link',max:95,fallback:'Read my full professional bio ↓'},
      {name:'backToTop',label:'Footer back to top',max:65,fallback:'↑ Back to top'}
    ]},
    { id:'quickCards', name:'Four specialist summary cards', hint:'The four small cards below the AI assistant and above About Me.', fields:[
      {name:'t1',label:'Card 1 heading',max:120,fallback:'Dashboard Development',target:'quick.card1Title'},
      {name:'d1',label:'Card 1 description',max:380,fallback:'Clean, polished, business-focused Power BI dashboards that are easy for decision-makers to use.',target:'quick.card1Text'},
      {name:'t2',label:'Card 2 heading',max:120,fallback:'DAX Engineering',target:'quick.card2Title'},
      {name:'d2',label:'Card 2 description',max:380,fallback:'Thoughtful measure design for KPIs, trends, variance analysis, and advanced SVG-based report elements.',target:'quick.card2Text'},
      {name:'t3',label:'Card 3 heading',max:120,fallback:'Semantic Modeling',target:'quick.card3Title'},
      {name:'d3',label:'Card 3 description',max:380,fallback:'Well-structured data models built to improve performance, clarity, and long-term reusability.',target:'quick.card3Text'},
      {name:'t4',label:'Card 4 heading',max:120,fallback:'Data Storytelling',target:'quick.card4Title'},
      {name:'d4',label:'Card 4 description',max:380,fallback:'Reports that do more than show numbers—they explain what is happening and what should happen next.',target:'quick.card4Text'}
    ]},
    { id:'projectTools', name:'Project search and filters', hint:'Only the visible wording changes. Project categories and filter behavior stay unchanged.', fields:[
      {name:'all',label:'All projects filter',max:45,fallback:'All'},
      {name:'dashboards',label:'Dashboards filter',max:45,fallback:'Dashboards'},
      {name:'analysis',label:'Analysis filter',max:45,fallback:'Analysis'},
      {name:'reports',label:'Reports filter',max:45,fallback:'Reports'},
      {name:'emptyTitle',label:'No-projects heading',max:100,fallback:'No projects found'},
      {name:'emptyText',label:'No-projects description',max:200,fallback:'Try a different term or category.'},
      {name:'reset',label:'Show all projects button',max:65,fallback:'Show all projects'}
    ]},
    { id:'seo', name:'Search engine appearance', hint:'Optional. Search engines may independently choose the title or snippet shown in results. These values update the website title and meta description.', fields:[
      {name:'title',label:'Browser tab and search title (optional)',max:160,fallback:'',optional:true},
      {name:'description',label:'Search result summary (optional)',max:350,fallback:'',optional:true}
    ]}
  ];
  window.SITE_HEADINGS_SCHEMA = SCHEMA;
  const originals = new WeakMap();
  document.querySelectorAll('[data-site-copy]').forEach(el => { originals.set(el, el.innerHTML); });
  window.applySiteHeadings = (profile) => {
    if (!profile || typeof profile !== 'object') return;
    const copy = profile.site_copy && typeof profile.site_copy === 'object' && !Array.isArray(profile.site_copy) ? profile.site_copy : {};
    for (const group of SCHEMA) for (const field of group.fields) {
      const key = field.target || `${group.id}.${field.name}`;
      const elements = document.querySelectorAll('[data-site-copy="' + key + '"]');
      if (!elements.length) continue;
      let value = typeof copy[key] === 'string' ? copy[key].trim() : '';
      if (key === 'hero.label' && !value) value = [profile.name, profile.professional_title].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()).join(' · ').toUpperCase();
      if (key === 'youtube.label' && !value) value = [profile.name, 'YOUTUBE'].filter(x=>typeof x==='string'&&x.trim()).join(' · ').toUpperCase();
      if (group.id === 'about' && field.name === 'title') value = (profile.about_title || '').trim();
      if (group.id === 'about' && field.name === 'subtitle') value = (profile.about_intro || '').trim();
      // The hero introduction belongs to Profile unless expressly overridden here.
      if (key === 'hero.subtitle') {
        // A broken legacy override must never render as an unfinished clause.
        // Keep the saved value untouched; show a complete profile-derived sentence.
        if (window.PortfolioHeroIntro?.isIncomplete(value)) {
          const hero = document.getElementById('heroBio');
          if (hero) hero.textContent = window.PortfolioHeroIntro.resolve('',profile.short_bio);
          continue;
        }
      }
      for (const element of elements) {
        if (!value || value === field.fallback) {
          if (group.id === 'about' && value) element.textContent = value;
          else if (originals.has(element)) element.innerHTML = originals.get(element); // Original trusted template only.
          else element.textContent = field.fallback; // E.g., About cards created after the script loads.
          if (/^ai\.question[123]$/.test(key)) element.dataset.aiPrompt = field.fallback.replace(/^↗\s*/u,'');
          continue;
        }
        element.textContent = /^ai\.question[123]$/.test(key) ? '↗ ' + value.replace(/^↗\s*/u,'') : value;
        if (/^ai\.question[123]$/.test(key)) element.dataset.aiPrompt = value.replace(/^↗\s*/u,'');
      }
    }
  };
  if (window.portfolioProfile) window.applySiteHeadings(window.portfolioProfile);
})();
