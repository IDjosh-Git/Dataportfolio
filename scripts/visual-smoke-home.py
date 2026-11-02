from pathlib import Path
from playwright.sync_api import sync_playwright, Error
import re
root=Path(__file__).resolve().parent.parent
html=(root/'public/index.html').read_text()
css=(root/'public/portfolio-home.css').read_text()
# Local static design smoke test only: no remote APIs or external assets.
html=re.sub(r'<script\b[^>]*>.*?</script\s*>','',html,flags=re.I|re.S)
html=re.sub(r'<link\b(?=[^>]*href="https?://)[^>]*>','',html,flags=re.I)
html=re.sub(r'<link\b(?=[^>]*portfolio-home\.css)[^>]*>','',html,flags=re.I)
html=html.replace('<head>', '<head><style>'+css+'\n.reveal{opacity:1!important;transform:none!important;visibility:visible!important}</style>',1)
folder=root/'previews-home'
folder.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-web-security'])
    for width,height,theme,palette in [(1280,900,'dark','solara'),(390,844,'dark','solara'),(768,1000,'light','wine'),(1440,900,'light','agency')]:
      page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
      page.set_content(html,wait_until='domcontentloaded',timeout=30000)
      page.evaluate('''({theme,palette})=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.palette=palette;document.documentElement.classList.remove('site-palette-pending');}''', {'theme':theme,'palette':palette})
      page.wait_for_timeout(180)
      row=page.evaluate('''()=>({scroll:document.documentElement.scrollWidth,view:window.innerWidth,profile:(()=>{let r=document.querySelector('.profile-card-v4').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),imageFit:getComputedStyle(document.getElementById('publicProfileImage')).objectFit,stats:document.querySelectorAll('.home-stat').length})''')
      fname=folder/f'home_{width}_{theme}_{palette}.png'
      page.screenshot(path=str(fname),full_page=False)
      print(fname.name,row)
      page.close()
    browser.close()
