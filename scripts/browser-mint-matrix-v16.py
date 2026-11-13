"""Offline Chromium smoke matrix using production CSS and actual loader markup."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parent.parent
pages={'index.html':'portfolio-home.css','owner.html':'portfolio-owner.css','case-study.html':'portfolio-case.css','questions.html':'portfolio-questions.css','reset-password.html':'portfolio-reset.css'}

def loader_html(filename):
 h=(R/'public'/filename).read_text()
 ix=h.index('<div class="site-load-indicator"')
 end=h.index('</div>\n</div>',ix)+len('</div>\n</div>')
 return h[ix:end]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 total=0
 for filename,bundle in pages.items():
  css=(R/'public'/bundle).read_text()
  for theme in ['dark','light']:
   for width in [360,1280]:
    page=browser.new_page(viewport={'width':width,'height':800},reduced_motion='no-preference')
    body='owner-body' if filename=='owner.html' else ''
    html=f'<!doctype html><html data-palette="mint" data-theme="{theme}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body class="{body}">{loader_html(filename)}<main><h1>Preview</h1></main></body></html>'
    page.set_content(html,timeout=15000)
    r=page.evaluate('''() => { const shell=document.querySelector('.site-load-shell').getBoundingClientRect(), ind=document.querySelector('.site-load-indicator'),cube=document.querySelector('.site-load-monogram');return {width:shell.width,left:shell.left,right:shell.right,display:getComputedStyle(ind).display,pointer:getComputedStyle(ind).pointerEvents,animation:getComputedStyle(cube).animationName,accent:getComputedStyle(document.body).getPropertyValue(document.body.classList.contains('owner-body')?'--admin-accent':'--site-accent').trim()};}''')
    assert r['width']<=211 and r['left']>=0 and r['right']<=width,(filename,theme,width,r)
    assert r['pointer']=='none' and r['display']!='none',(filename,theme,width,r)
    assert 'site-load-cube' in r['animation'],(filename,theme,width,r)
    assert r['accent'],(filename,theme,width,r)
    total+=1
    page.close()
 print(f'PASSED {total} CSS/render checks across 5 pages, 2 modes, 2 viewport widths')
 browser.close()
