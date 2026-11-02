"""Offline Chromium regression for immediate toggle paint, delayed publish and rollback."""
from pathlib import Path
import re, json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'public/owner.html').read_text()
html=re.sub(r'<script\b[^>]*>.*?</script>', '', html,flags=re.I|re.S)
html=re.sub(r'<link[^>]*href="https?://[^>]*>', '',html,flags=re.I)
css=(ROOT/'public/portfolio-owner.css').read_text()
html=re.sub(r'<link[^>]*href="portfolio-owner\.css[^>]*>', lambda _: '<style>'+css+'</style>',html,flags=re.I)
js=(ROOT/'public/owner-palette.js').read_text()
mock=r'''(()=>{
window.PORTFOLIO_CONFIG={ownerEmail:'owner@example.invalid'};
window.__profile={active_palette:'solara',site_copy:{'appearance.mode':'dark','hero.title':'Keep me'},updated_at:'2026-11-02T02:00:00.000Z'};
window.__writes=[];
window.__reject=false;
window.supabaseClient={
 auth:{getUser:async()=>({data:{user:{email:'owner@example.invalid'}},error:null})},
 from:table=>({
  select:fields=>({eq:(key,value)=>({single:async()=>({data:{...window.__profile},error:null})})}),
  update:patch=>{let filters={};const builder={eq(k,v){filters[k]=v;return builder},select(fields){return {single:async()=>{
    // Deliberately slow server. UI must respond before this finishes.
    await new Promise(resolve=>setTimeout(resolve,650));
    if(window.__reject)return {data:null,error:{message:'Simulated server rejection'}};
    if(filters.updated_at && filters.updated_at!==window.__profile.updated_at)return {data:null,error:{message:'Concurrent edit'}};
    window.__profile={...window.__profile,...patch};window.__writes.push(patch);
    return {data:{...window.__profile},error:null};
   }}}};return builder;}
 })
};
window.PortfolioSitePalette={ready:Promise.resolve('solara'),apply:p=>{document.documentElement.dataset.palette=p;return true},
 applyMode:(mode,force)=>{document.documentElement.dataset.siteMode=mode;document.documentElement.dataset.theme=mode;
 window.dispatchEvent(new CustomEvent('portfolio-site-mode-change',{detail:{mode,force}}));return true;}};
})();'''
fail=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':850},reduced_motion='reduce')
 page.on('pageerror',lambda e:fail.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded')
 page.evaluate('''()=>{document.documentElement.dataset.theme='dark';document.documentElement.dataset.siteMode='dark';
 document.documentElement.dataset.palette='solara';document.querySelector('#authPanel').classList.add('hidden');
 document.querySelector('#adminPanel').classList.remove('hidden');}''')
 page.evaluate(mock);page.add_script_tag(content=js)
 # The click executes synchronously; no waiting for the simulated 650ms database write.
 instant=page.evaluate('''()=>{document.querySelector('[data-site-mode-choice="light"]').click();
 const b=document.querySelector('[data-site-mode-choice="light"]');
 return {mode:document.querySelector('.admin-default-modes').dataset.mode,active:b.dataset.active,pressed:b.getAttribute('aria-pressed'),saved:window.__writes.length,busy:document.querySelector('.admin-default-modes').getAttribute('aria-busy')};}''')
 if instant!={'mode':'light','active':'true','pressed':'true','saved':0,'busy':'true'}:fail.append('Instant selection failed: '+str(instant))
 try:
  page.wait_for_function("window.__profile.site_copy['appearance.mode'] === 'light' && document.querySelector('.admin-default-modes').getAttribute('aria-busy') === 'false'",timeout=6000)
 except Exception as e:
  print('INITIAL DEBUG',page.evaluate('''()=>({mode:document.querySelector('.admin-default-modes').dataset.mode,profile:window.__profile, status:document.getElementById('adminAppearanceStatus').textContent, err:document.getElementById('adminAppearanceStatus').dataset.error, writes:window.__writes,busy:document.querySelector('.admin-default-modes').getAttribute('aria-busy')})'''))
  raise
 # Rapid back-and-forth: the newer intent must be shown immediately and win on server.
 page.evaluate('''()=>{document.querySelector('[data-site-mode-choice="dark"]').click();
 document.querySelector('[data-site-mode-choice="light"]').click();
 document.querySelector('[data-site-mode-choice="dark"]').click();}''')
 mid=page.evaluate('''()=>({mode:document.querySelector('.admin-default-modes').dataset.mode,
 active:document.querySelector('[data-site-mode-choice="dark"]').dataset.active,
 saved:window.__profile.site_copy['appearance.mode']})''')
 if mid['mode']!='dark' or mid['active']!='true' or mid['saved']!='light':fail.append('Rapid choice did not paint immediately: '+str(mid))
 try:
  page.wait_for_function("window.__profile.site_copy['appearance.mode'] === 'dark' && document.querySelector('.admin-default-modes').getAttribute('aria-busy') === 'false'",timeout=6000)
 except Exception as e:
  print('DEBUG',page.evaluate('''()=>({mode:document.querySelector('.admin-default-modes').dataset.mode,profile:window.__profile, status:document.getElementById('adminAppearanceStatus').textContent, err:document.getElementById('adminAppearanceStatus').dataset.error, writes:window.__writes,busy:document.querySelector('.admin-default-modes').getAttribute('aria-busy')})'''))
  raise
 persisted=page.evaluate("window.__profile.site_copy['hero.title']")
 if persisted!='Keep me':fail.append('Other site_copy key was overwritten')
 page.evaluate('window.__reject=true')
 page.evaluate("document.querySelector('[data-site-mode-choice=light]').click()")
 failed_immediate=page.evaluate("document.querySelector('.admin-default-modes').dataset.mode")
 page.wait_for_function("document.getElementById('adminAppearanceStatus').dataset.error === 'true'",timeout=6000)
 rollback=page.evaluate('''()=>({mode:document.querySelector('.admin-default-modes').dataset.mode,
 active:document.querySelector('[data-site-mode-choice="dark"]').dataset.active,
 pressed:document.querySelector('[data-site-mode-choice="dark"]').getAttribute('aria-pressed'),
 saved:window.__profile.site_copy['appearance.mode'],busy:document.querySelector('.admin-default-modes').getAttribute('aria-busy')})''')
 if failed_immediate!='light' or rollback!={'mode':'dark','active':'true','pressed':'true','saved':'dark','busy':'false'}:fail.append('Rollback failed: '+str(rollback))
 page.close();browser.close()
print(json.dumps({'immediate':instant,'rapid':mid,'rollback':rollback,'errors':fail}))
if fail: raise SystemExit(1)
