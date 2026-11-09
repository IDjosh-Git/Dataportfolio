"""Local Chromium checks; no external network, credentials or live site dependency."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re
R=Path(__file__).resolve().parent.parent
css=(R/'public/portfolio-home.css').read_text()
loader=re.search(r'(<div class="site-load-indicator" aria-hidden="true">[\s\S]*?</div>\n</div>)', (R/'public/index.html').read_text())
assert loader
# Use actual production CSS and markup in an offline browser to verify layout/animation.
html='''<!doctype html><html data-palette="mint" data-theme="dark"><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>BODY_STYLES</style></head><body>LOADER_MARKUP<main><h1>Portfolio</h1><p>Browser rendered test</p></main></body></html>'''.replace('BODY_STYLES',css).replace('LOADER_MARKUP',loader.group(1))
with sync_playwright() as pl:
 browser=pl.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for size in [(390,844),(1440,900)]:
  pg=browser.new_page(viewport={'width':size[0],'height':size[1]},reduced_motion='no-preference')
  pg.set_content(html,wait_until='domcontentloaded',timeout=15000)
  pg.wait_for_timeout(80)
  result=pg.evaluate('''() => {
   const cube=document.querySelector('.site-load-monogram');
   const indicator=document.querySelector('.site-load-indicator');
   const box=document.querySelector('.site-load-shell').getBoundingClientRect();
   return {perspective:getComputedStyle(document.querySelector('.site-load-emblem')).perspective,
           transformStyle:getComputedStyle(cube).transformStyle,
           animation:getComputedStyle(cube).animationName,
           pointerEvents:getComputedStyle(indicator).pointerEvents,
           rootPalette:getComputedStyle(document.body).getPropertyValue('--site-accent').trim(),
           bounds:{left:box.left,right:box.right,width:box.width},width:innerWidth};
   }''')
  assert result['perspective']!='none', result
  assert result['transformStyle']=='preserve-3d', result
  assert 'site-load-cube' in result['animation'],result
  assert result['pointerEvents']=='none',result
  assert result['rootPalette']=='#7cf3c6',result
  assert result['bounds']['left']>=0 and result['bounds']['right']<=size[0],result
  if size[0]==390: pg.screenshot(path='/mnt/data/Mint_Circuit_Loader_Preview.png')
  print('viewport',size,'PASSED',result)
  pg.close()
 reduced=browser.new_page(reduced_motion='reduce')
 reduced.set_content(html,timeout=15000)
 disp=reduced.evaluate("getComputedStyle(document.querySelector('.site-load-indicator')).display")
 assert disp=='none',disp
 print('reduced motion',disp)
 reduced.close()
 browser.close()
