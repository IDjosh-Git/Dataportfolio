"""Offline owner appearance audit. Never contacts production Supabase."""
import json, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'public/owner.html').read_text()
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.I|re.S)
html=re.sub(r'<link[^>]*href="https?://[^>]*>','',html,flags=re.I)
css=(ROOT/'public/portfolio-owner.css').read_text()
html=re.sub(r'<link[^>]*href="portfolio-owner\.css[^>]*>',lambda _: '<style>'+css+'</style>',html,flags=re.I)
owner_js=(ROOT/'public/owner-palette.js').read_text()
mock_js=r'''(()=>{
window.PORTFOLIO_CONFIG={ownerEmail:'owner@test.invalid'};
window.__profile={active_palette:'solara',site_copy:{'hero.title':'Unrelated headline','about.title':'Still here'},updated_at:'2026-11-02T00:00:00.000Z'};
window.__writes=[];
window.__reject=false;
window.supabaseClient={
 auth:{getUser:async()=>({data:{user:{email:'owner@test.invalid'}},error:null})},
 from:table=>({
  select:fields=>({eq:(k,v)=>({single:async()=>({data:{...window.__profile},error:null})})}),
  update:patch=>{
   const filters={};
   const query={eq(k,v){filters[k]=v;return query},select(fields){return {single:async()=>{
    if(window.__reject)return {data:null,error:{message:'Simulated denied write'}};
    if(filters.updated_at && filters.updated_at!==window.__profile.updated_at)return {data:null,error:{message:'Concurrent edit'}};
    window.__profile={...window.__profile,...patch};window.__writes.push(patch);
    return {data:{...window.__profile},error:null};
   }}}};return query;
  }
 })
};
window.PortfolioSitePalette={ready:Promise.resolve('solara'),
 apply:p=>{document.documentElement.dataset.palette=p;window.dispatchEvent(new CustomEvent('portfolio-palette-change',{detail:{palette:p}}));return true},
 applyMode:(mode,force)=>{document.documentElement.dataset.siteMode=mode;document.documentElement.dataset.theme=mode;
 window.dispatchEvent(new CustomEvent('portfolio-site-mode-change',{detail:{mode,force}}));return true}
};
})();'''
failures=[]; layouts=0; interactions=0
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 for palette in ['wine','solara']:
  for theme in ['light','dark']:
   for width in [390,1280]:
    page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
    page.on('pageerror',lambda error: failures.append('JS: '+str(error)))
    page.set_content(html,wait_until='domcontentloaded',timeout=30000)
    page.evaluate('''x=>{document.documentElement.dataset.palette=x.palette;document.documentElement.dataset.theme=x.theme;
      document.querySelector('#authPanel').classList.add('hidden');document.querySelector('#adminPanel').classList.remove('hidden');
      document.documentElement.classList.remove('site-palette-pending');}''',{'palette':palette,'theme':theme})
    page.evaluate(mock_js)
    page.add_script_tag(content=owner_js)
    status=page.evaluate('''()=>({overflow:document.documentElement.scrollWidth-window.innerWidth,
      picker:!!document.querySelector('#adminAppearanceSlot [data-palette-toggle]'),
      floating:!!document.querySelector('body > .owner-theme-position'),
      switch:!!document.querySelector('body.owner-body [data-theme-switch]'),
      buttons:[...document.querySelectorAll('[data-site-mode-choice]')].length,
      visible:getComputedStyle(document.getElementById('adminAppearanceSlot')).display!=='none'})''')
    layouts+=1
    if status['overflow']>2 or not status['picker'] or status['floating'] or status['switch'] or status['buttons']!=2 or not status['visible']:
     failures.append(f'Layout {palette}/{theme}/{width}: {status}')
    if palette=='solara' and theme=='dark' and width==1280:
     page.locator('#adminAppearanceSlot [data-palette-toggle]').click()
     page.locator('#ownerPaletteMenu [data-palette-choice="blue"]').click()
     page.wait_for_function("document.documentElement.dataset.palette === 'blue'")
     interactions+=1
     page.locator('[data-site-mode-choice="light"]').click()
     page.wait_for_function("document.documentElement.dataset.siteMode === 'light'")
     saved=page.evaluate('''()=>({p:window.__profile,w:window.__writes})''')
     if saved['p']['site_copy'].get('appearance.mode')!='light' or saved['p']['site_copy'].get('hero.title')!='Unrelated headline' or saved['p']['site_copy'].get('about.title')!='Still here':failures.append('JSON merge did not preserve existing public edits')
     if len(saved['w'])!=2:failures.append(f'Expected 2 writes, got {saved["w"]}')
     interactions+=1
     page.evaluate('window.__reject=true')
     page.locator('[data-site-mode-choice="dark"]').click()
     page.wait_for_function("document.getElementById('adminAppearanceStatus').dataset.error === 'true'")
     saved_after=page.evaluate('''()=>window.__profile.site_copy['appearance.mode']''')
     if saved_after!='light':failures.append('Rejected update changed site mode')
     interactions+=1
    page.close()
 browser.close()
print(json.dumps({'layout_cases':layouts,'interactions':interactions,'errors':failures[:15]}))
if failures:raise SystemExit(1)
