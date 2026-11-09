"""Rendered CSS regression matrix for the V17 ExamHeist reference palette.
Uses page HTML and bundled production CSS, with network scripts removed.
No authenticated routes, external assets or live deployment are accessed.
"""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
PAGES={
 'index.html':'portfolio-home.css','owner.html':'portfolio-owner.css',
 'case-study.html':'portfolio-case.css','questions.html':'portfolio-questions.css',
 'reset-password.html':'portfolio-reset.css'
}

def make_html(filename,bundle,mode):
 html=BeautifulSoup((ROOT/'public'/filename).read_text(),'html.parser')
 for el in html.select('script,link[rel="stylesheet"],link[rel="preconnect"],.site-load-indicator,iframe'):
  el.decompose()
 html.html['data-palette']='mint';html.html['data-theme']=mode
 html.html['class']=''
 if filename=='owner.html':
  auth=html.select_one('#authPanel')
  if auth: auth.decompose()
  admin=html.select_one('#adminPanel')
  if admin: admin['class']=[c for c in admin.get('class',[]) if c!='hidden']
 css=html.new_tag('style');css.string=(ROOT/'public'/bundle).read_text();html.head.append(css)
 return str(html)

with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 count=0
 for filename,bundle in PAGES.items():
  for mode in ('light','dark'):
   source=make_html(filename,bundle,mode)
   for width in (390,1360):
    page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='no-preference')
    page.set_content(source,timeout=30000)
    values=page.evaluate('''() => {
      const root=getComputedStyle(document.body);
      const btn=document.querySelector('.btn-primary');
      const nav=document.querySelector('.admin-navigation-rail,.nav-shell');
      const surface=document.querySelector('.profile-card,.admin-navigation-rail,.case-card,.qa-question');
      const style=e=>e?getComputedStyle(e):null;
      return {bg:root.backgroundColor,accent:root.getPropertyValue(document.body.classList.contains('owner-body')?'--admin-primary':'--site-accent-2').trim(),button:style(btn)?.backgroundColor,nav:style(nav)?.backgroundColor,card:style(surface)?.backgroundColor,width:document.documentElement.scrollWidth};
    }''')
    assert values['bg']==('rgb(250, 251, 252)' if mode=='light' else 'rgb(16, 27, 32)'),(filename,mode,width,values)
    assert values['accent'],(filename,mode,width,values)
    if filename=='index.html' and mode=='light':
     assert values['card']=='rgb(255, 255, 255)',values
     assert values['button']=='rgb(0, 166, 122)',values
     if width==390:page.screenshot(path='/mnt/data/Portfolio_V17_ExamHeist_Mobile_Preview.png',animations='disabled')
    if filename=='owner.html' and mode=='light':
     assert values['nav']=='rgb(255, 255, 255)',values
     if width==1360:page.screenshot(path='/mnt/data/Portfolio_V17_ExamHeist_Admin_Preview.png',animations='disabled')
    if filename=='index.html' and mode=='light' and width==1360:
     page.screenshot(path='/mnt/data/Portfolio_V17_ExamHeist_Home_Preview.png',animations='disabled')
    if values['width']>width+6:
     print('WARN overflow:',filename,mode,width,'scrollWidth=',values['width'])
    count+=1
    page.close()
 print('PASSED',count,'rendered reference-palette checks across five page types, two modes and two viewport widths')
 browser.close()
