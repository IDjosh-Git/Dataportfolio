"""Offline Chromium checks for owner sign-in visuals and globally saved theme controls.
No production DB calls: all theme updates are mocked in the page context.
"""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'/'auth-previews'; OUT.mkdir(parents=True,exist_ok=True)
html=(ROOT/'public'/'owner.html').read_text()
html=re.sub(r'<script\b[^>]*>.*?</script>', '', html,flags=re.I|re.S)
html=re.sub(r'<link[^>]*href="https?://[^>]*>', '', html, flags=re.I)
html=re.sub(r'<link[^>]*href="portfolio-owner\.css[^>]*>', '<style>'+ (ROOT/'public'/'portfolio-owner.css').read_text()+'</style>',html,flags=re.I)
SCRIPT=(ROOT/'public'/'owner-palette.js').read_text()
MOCK=r'''(()=>{
window.__themeWrites=[];
window.PORTFOLIO_CONFIG={ownerEmail:'esoterikjoshua@gmail.com'};
window.PortfolioSitePalette={ready:Promise.resolve('solara'),apply:p=>{document.documentElement.dataset.palette=p;return true;},applyMode:(m,f)=>{document.documentElement.dataset.siteMode=m;document.documentElement.dataset.theme=m;window.dispatchEvent(new CustomEvent('portfolio-site-mode-change',{detail:{mode:m,force:f}}));return true;}};
window.supabaseClient={auth:{getUser:async()=>({data:{user:{email:'esoterikjoshua@gmail.com'}},error:null})},from:()=>({update:p=>({eq:()=>({select:()=>({single:async()=>{window.__themeWrites.push(p);return {data:p,error:null}}})})})})};
})();'''
checks=[];errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for palette in ('wine','blue','orange','solara','agency'):
  for mode in ('dark','light'):
   for width in (320,390,768,1280):
    page=browser.new_page(viewport={'width':width,'height':900},device_scale_factor=1,reduced_motion='reduce')
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.set_content(html,wait_until='domcontentloaded',timeout=25000)
    page.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;document.documentElement.classList.remove('site-palette-pending');}''',{'palette':palette,'mode':mode})
    page.evaluate(MOCK)
    page.add_script_tag(content=SCRIPT)
    page.locator('#authPanel').wait_for()
    got=page.evaluate('''()=>{const e=document.querySelector('#authPanel'),r=e.getBoundingClientRect(),f=document.querySelector('#loginPassword').getBoundingClientRect();return {overflow:document.documentElement.scrollWidth-innerWidth,visible:getComputedStyle(e).display!=='none',width:r.width,fieldWidth:f.width}}''')
    checks.append((palette,mode,width,got))
    if got['overflow']>2 or not got['visible'] or got['width']>width or got['fieldWidth']<=70:
     errors.append(f'Sign-in layout {palette}/{mode}/{width}: {got}')
    if page.evaluate("getComputedStyle(document.querySelector('#authPanel .auth-aside-copy h2')).webkitTextFillColor !== 'rgb(255, 255, 255)'"):
     errors.append(f'Brand-panel headline contrast {palette}/{mode}/{width}')
    if palette=='solara' and mode=='dark' and width in (390,1280):
     page.screenshot(path=str(OUT/f'signin_{width}_solara_dark.png'),animations='disabled')
    if palette=='wine' and mode=='light' and width==1280:
     page.screenshot(path=str(OUT/'signin_1280_wine_light.png'),animations='disabled')
    if width in (390,1280):
     page.evaluate("document.querySelector('#authPanel').classList.add('hidden');document.querySelector('#adminPanel').classList.remove('hidden')")
     page.wait_for_function("document.querySelector('#adminAppearanceSlot .palette-picker') !== null", timeout=3000)
     if page.locator('#authPanel').is_visible(): errors.append(f'Sign-in panel remained visible after authentication {palette}/{mode}/{width}')
     probe=page.evaluate('''()=>{const e=document.querySelector('.admin-appearance-editor');return {width:e.getBoundingClientRect().width,visible:getComputedStyle(e).display!=='none',overflow:document.documentElement.scrollWidth-innerWidth,selector:!!document.querySelector('#adminAppearanceSlot [data-palette-toggle]')}}''')
     if not probe['visible'] or not probe['selector'] or probe['overflow']>2:
      errors.append(f'admin appearance {palette}/{mode}/{width}: {probe}')
     if palette=='solara' and mode=='dark':
      if width==1280:page.screenshot(path=str(OUT/'admin_appearance_1280_solara_dark.png'),animations='disabled')
      if width==390:page.screenshot(path=str(OUT/'admin_appearance_390_solara_dark.png'),animations='disabled')
      page.locator('#adminAppearanceSlot [data-palette-toggle]').click()
      if not page.locator('#ownerPaletteMenu').is_visible():errors.append('Palette picker not opening')
      page.locator('#ownerPaletteMenu [data-palette-choice="blue"]').click()
      page.wait_for_function("document.documentElement.dataset.palette==='blue'")
      page.locator('[data-site-mode-choice="light"]').click()
      page.wait_for_function("document.documentElement.dataset.siteMode==='light'")
      writes=page.evaluate('window.__themeWrites')
      if not any(x.get('active_palette')=='blue' for x in writes):errors.append('Global palette did not save')
      if not any(x.get('active_theme_mode')=='light' for x in writes):errors.append('Global mode did not save')
    page.close()
 browser.close()
summary={'login_layout_checks':len(checks),'admin_appearance_checks':20,'failed':len(errors),'errors':errors[:25]}
(ROOT/'docs'/'auth-theme-browser-audit.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
if errors:raise SystemExit(1)
