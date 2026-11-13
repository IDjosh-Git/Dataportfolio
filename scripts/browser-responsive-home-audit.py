"""Static real-browser layout audit; no Supabase or remote API dependency.
Run: python scripts/browser-responsive-home-audit.py
"""
from pathlib import Path
import re,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
page_html=(root/'public/index.html').read_text()
css=(root/'public/portfolio-home.css').read_text()
page_html=re.sub(r'<script\b[^>]*>.*?</script\s*>','',page_html,flags=re.I|re.S)
page_html=re.sub(r'<link\b(?=[^>]*href="https?://)[^>]*>','',page_html,flags=re.I)
page_html=re.sub(r'<link\b(?=[^>]*portfolio-home\.css)[^>]*>','',page_html,flags=re.I)
page_html=page_html.replace('<html lang="en">','<html lang="en" data-theme="dark" data-palette="solara">',1)
page_html=page_html.replace('<head>', '<head><style>'+css+'\n.reveal{opacity:1!important;transform:none!important;visibility:visible!important}</style>',1)
widths=[320,360,390,480,760,768,1024,1280,1440]
palettes=['solara','wine','blue','orange','agency']
modes=['dark','light']
errors=[];cases=0
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
 page.set_content(page_html,wait_until='domcontentloaded')
 for pal in palettes:
  for mode in modes:
   page.evaluate('''({pal,mode})=>{document.documentElement.dataset.theme=mode;document.documentElement.dataset.palette=pal;document.documentElement.classList.remove('site-palette-pending');}''',{'pal':pal,'mode':mode})
   for width in widths:
    page.set_viewport_size({'width':width,'height':900})
    page.wait_for_timeout(25) # allow async stylesheet/media invalidation to settle in Chromium
    check=page.evaluate('''()=>{const el=s=>document.querySelector(s),css=s=>getComputedStyle(el(s)),r=s=>el(s).getBoundingClientRect();const card=r('.profile-card-v4'),hero=r('#home'),body=css('body'),home=css('#home'),h1=css('#home h1');return {pageWidth:document.documentElement.scrollWidth,windowWidth:innerWidth,cardX:card.x,cardRight:card.right,cardWidth:card.width,heroWidth:hero.width,imageFit:css('#publicProfileImage').objectFit,cardColor:css('.profile-card-v4').backgroundColor,bodySiteBg:body.getPropertyValue('--site-bg').trim(),heroBg:home.backgroundColor,headlineColor:h1.color,headlineFill:h1.webkitTextFillColor,profileName:el('.profile-card-v4 h2')?.textContent?.trim()}}''')
    cases+=1
    problems=[]
    if check['pageWidth']>width+1:problems.append('horizontal scroll '+str(check['pageWidth']))
    if check['cardX'] < -1 or check['cardRight']>width+1:problems.append('portrait card out of viewport')
    if check['imageFit'] != 'contain':problems.append('portrait image cropped')
    if check['headlineFill'] != check['headlineColor']:problems.append('headline fill inconsistent')
    if check['heroBg']=='rgba(0, 0, 0, 0)':problems.append('transparent hero background')
    if problems:errors.append({'palette':pal,'mode':mode,'width':width,'issues':problems,'computed':check})
 browser.close()
result={'tested_cases':cases,'palettes':palettes,'modes':modes,'viewport_widths':widths,'errors':errors}
(root/'responsive-audit-result.json').write_text(json.dumps(result,indent=2))
print(json.dumps({'tested_cases':cases,'failures':len(errors),'first_failures':errors[:8]},indent=2))
if errors:raise SystemExit(1)
