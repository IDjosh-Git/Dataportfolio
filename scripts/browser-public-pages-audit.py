"""Offline Chromium audit for public sections and standalone Q&A. Uses inline production bundles and synthetic content only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
r=Path(__file__).resolve().parent.parent
preview=r/'previews-public';preview.mkdir(exist_ok=True)
palettes=['wine','blue','orange','solara','agency']; modes=['dark','light']; widths=[320,360,390,768,1024,1280,1440]
selectors=['#about','#ai','#contact','.contact-email-card','.contact-panel','.public-footer','.footer-admin-card']
def fixture(page,bundle):
 html=(r/'public'/page).read_text()
 html=re.sub(r'<script\b[^>]*>[\s\S]*?</script\s*>','',html,flags=re.I)
 html=re.sub(r'<link\b[^>]*>','',html,flags=re.I)
 html=html.replace('<html lang="en">','<html lang="en" data-theme="dark" data-palette="solara">',1)
 css=(r/'public'/bundle).read_text()
 html=html.replace('<head>','<head><style>'+css+'\n.reveal{opacity:1!important;visibility:visible!important;transform:none!important}</style>',1)
 return html
errors=[];cases=0
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for page,bundle in [('index.html','portfolio-home.css'),('questions.html','portfolio-questions.css')]:
  tab=b.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
  tab.set_content(fixture(page,bundle),wait_until='domcontentloaded')
  for palette in palettes:
   for mode in modes:
    tab.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;document.documentElement.classList.remove('site-palette-pending')}''',{'palette':palette,'mode':mode})
    for width in widths:
     tab.set_viewport_size({'width':width,'height':900})
     tab.wait_for_timeout(12)
     data=tab.evaluate('''(selectors)=>{
      const visible=(node)=>Boolean(node&&getComputedStyle(node).display!=='none'&&!node.hidden);
      const b=document.body; const html=document.documentElement;
      const res={viewport:innerWidth,scrollWidth:html.scrollWidth,bodyWidth:b.scrollWidth,items:{}};
      for(const s of selectors){const el=document.querySelector(s);if(!visible(el))continue;const r=el.getBoundingClientRect();const st=getComputedStyle(el);res.items[s]={left:r.left,right:r.right,width:r.width,background:st.backgroundImage,color:st.color}};
      return res;
     }''',selectors if page=='index.html' else ['.qa-hero','.qa-ai-card','#qaAIForm','.qa-end'])
     cases+=1
     issues=[]
     if data['scrollWidth']>width+1 or data['bodyWidth']>width+1: issues.append('horizontal overflow')
     for s,item in data['items'].items():
      if item['left']< -2 or item['right'] >width+2: issues.append('out of viewport: '+s)
      if s in ['.contact-email-card','.footer-admin-card','.qa-ai-card'] and 'gradient' not in item['background']: issues.append('theme gradient missing: '+s)
     if issues: errors.append({'page':page,'palette':palette,'mode':mode,'width':width,'issues':issues,'details':data})
  for palette,mode,width,label in [('solara','dark',1280,'solara_dark_desktop'),('wine','light',768,'wine_light_tablet'),('agency','dark',390,'agency_dark_mobile')]:
   tab.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;}''',{'palette':palette,'mode':mode})
   tab.set_viewport_size({'width':width,'height':900})
   tab.wait_for_timeout(50)
   if page=='index.html':
    for section in ['#about','#ai','#contact','.public-footer']:
     name=section.replace('#','').replace('.','')
     el=tab.locator(section).first
     el.screenshot(path=str(preview/f'{name}_{label}.png'),animations='disabled',timeout=15000)
   else:
    tab.locator('.qa-ai-card').screenshot(path=str(preview/f'qa_ai_{label}.png'),animations='disabled',timeout=15000)
  tab.close()
 b.close()
result={'cases':cases,'viewport_widths':widths,'palette_modes':len(palettes)*len(modes),'routes':2,'failures':len(errors),'first_errors':errors[:20]}
(r/'docs/public-responsive-audit.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
if errors:raise SystemExit(1)
