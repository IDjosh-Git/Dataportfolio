"""Offline Chromium verification. Does not contact the live profile/database."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
variants=[('light','#ffffff','#171717','#e5e5e5','#171717','#ffffff'),('dark','#000000','#f5f5f5','#373737','#f5f5f5','#0a0a0a')]
fixtures={'public':'''<body><main><header class="site-header"><span>Portfolio</span></header><section class="hero"><h1>Professional portfolio</h1><p>Content from your admin dashboard.</p></section><article class="project-card"><h2>Recent project</h2><p>A case study with a description.</p></article><a class="btn-primary">View project</a><div class="ai-window"><div class="ai-message assistant">Hello, how can I help?</div></div></main></body>''',
 'admin':'''<body class="owner-body"><main id="adminPanel"><header class="admin-top"><h1>Portfolio Studio</h1></header><article class="studio-card"><h2>Current profile</h2><p>Published from Supabase</p></article><div class="owner-form"><input value="Example"/></div><button class="btn-primary">Save changes</button><button class="palette-choice">Monochrome</button></main></body>'''}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for mode,bg,ink,line,accent,onaccent in variants:
  for kind,html in fixtures.items():
   for width in (375,1280):
    page=browser.new_page(viewport={'width':width,'height':850})
    page.emulate_media(reduced_motion='reduce')
    page.set_content(html)
    page.evaluate('m=>{document.documentElement.dataset.palette="monochrome";document.documentElement.dataset.theme=m}',mode)
    path=root/'public'/('portfolio-owner.css' if kind=='admin' else 'portfolio-home.css')
    page.add_style_tag(content=path.read_text())
    data=page.evaluate('''kind=>{
      const css=s=>getComputedStyle(document.querySelector(s));
      const body=css('body'), button=css('.btn-primary'), card=css(kind==='public'?'.project-card':'.studio-card');
      return {bg:body.backgroundColor,ink:body.color,cardBg:card.backgroundColor,cardBorder:card.borderTopColor,buttonBg:button.backgroundColor,buttonInk:button.color, scrollWidth:document.documentElement.scrollWidth, clientWidth:document.documentElement.clientWidth};
    }''',kind)
    def rgb(x):return 'rgb('+', '.join(str(int(x[i:i+2],16)) for i in (1,3,5))+')'
    assert data['bg']==rgb(bg),(kind,mode,width,'bg',data)
    assert data['ink']==rgb(ink),(kind,mode,width,'ink',data)
    assert data['cardBorder']==rgb(line),(kind,mode,width,'card border',data)
    assert data['buttonBg']==rgb(accent),(kind,mode,width,'btn',data)
    assert data['buttonInk']==rgb(onaccent),(kind,mode,width,'btn text',data)
    assert data['scrollWidth']<=data['clientWidth']+1,(kind,mode,width,'overflow',data)
    print('PASS',kind,mode,width,data)
    page.close()
 browser.close()
