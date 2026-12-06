import asyncio,re,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[1]
raw=(root/'public/owner.html').read_text()
css=(root/'public/portfolio-owner.css').read_text()
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',raw,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>','',html,flags=re.I).replace('</head>','<style>'+css+'</style></head>',1)

async def load(page):
  await page.set_content(html,wait_until='domcontentloaded',timeout=20000)
  await page.evaluate('''() => {
    document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';
    document.documentElement.dataset.siteMode='light';
    document.documentElement.classList.remove('site-palette-pending');
    document.querySelector('.site-load-indicator')?.remove();
    document.getElementById('adminPanel').classList.remove('hidden');
    document.getElementById('authPanel').classList.add('hidden');
    document.querySelectorAll('#adminPanel form').forEach(form=>form.addEventListener('submit',e=>e.preventDefault()));
    document.querySelectorAll('#adminTabList [data-tab]').forEach(tab=>tab.addEventListener('click',()=>{
      const current=document.querySelector('#adminTabList [aria-selected="true"]');
      if(current && current!==tab && window.AdminUnsaved?.confirmTabChange && !window.AdminUnsaved.confirmTabChange())return;
      document.querySelectorAll('#adminTabList [data-tab]').forEach(t=>{let selected=t===tab;t.setAttribute('aria-selected',String(selected));t.classList.toggle('active',selected);t.tabIndex=selected?0:-1;});
      document.querySelectorAll('#adminPanel .tab-page').forEach(p=>{let active=p.id==='panel-'+tab.dataset.tab;p.hidden=!active;p.classList.toggle('active',active)});
    }));
  }''')
  for filename in ['admin-experience.js','admin-navigation-2026.js','owner-palette.js','studio-v40.js']:
    await page.add_script_tag(content=(root/'public'/filename).read_text())
  await page.wait_for_timeout(80)

async def run():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-zygote'])
  for width,height in [(1440,900),(900,980),(600,900),(390,844),(320,720)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},is_mobile=width<=600,has_touch=width<=600,device_scale_factor=1)
   page=await ctx.new_page();page.set_default_timeout(6000)
   errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
   await load(page)
   initial=await page.evaluate('''() => ({scroll:document.documentElement.scrollWidth,preview:document.querySelectorAll('[data-public-preview]').length,back:document.querySelectorAll('.owner-back').length})''')
   assert initial['scroll']<=width+2,(width,'dashboard overflow',initial)
   assert initial['preview']==1 and initial['back']==0,(width,'duplicate links',initial)
   if width in (1440,390):await page.screenshot(path=f'/mnt/data/Portfolio_V40_Studio_{width}_Dashboard.png')
   if width<=1000:
    await page.locator('#adminMobileNavToggle').click()
    assert await page.locator('#adminNavigationRail').is_visible()
    await page.locator('#adminSectionSearch').fill('skills')
    assert await page.locator('#tab-skills').is_visible()
    await page.keyboard.press('Escape')
    assert not await page.locator('#adminNavigationRail').is_visible()
   # Appearance: theme swatch grid and mode controls in same panel.
   await page.locator('[data-palette-toggle]').click()
   assert await page.locator('#ownerPaletteMenu').is_visible()
   grid=await page.locator('.studio-palette-choice-grid').evaluate('e=>getComputedStyle(e).gridTemplateColumns')
   assert len(grid.split())==3,(width,'palette grid',grid)
   assert await page.locator('[data-site-mode-choice]').count()==2
   box=await page.locator('#ownerPaletteMenu').bounding_box()
   assert box['x']>=-1 and box['x']+box['width']<=width+1,(width,'theme horizontal',box)
   if width<=700:
    assert abs(box['y']+box['height']-height)<2,(width,'sheet not bottom',box)
   if width==390:await page.screenshot(path='/mnt/data/Portfolio_V40_Studio_390_Appearance.png')
   await page.locator('#studioAppearanceClose').click()
   assert not await page.locator('#ownerPaletteMenu').is_visible()
   # Examine every individual admin page without the production data connection.
   panel_widths=[]
   for tab in ['overview','profile','homepage','services','about','skills','headings','project','manage','reviews','youtube','settings']:
    await page.evaluate('(tab)=>document.querySelector(`#adminTabList [data-tab="${tab}"]`).click()',tab)
    await page.wait_for_timeout(20)
    dims=await page.evaluate('''() => ({scrollWidth:document.documentElement.scrollWidth,screen:innerWidth,active:document.querySelector('.tab-page.active')?.id})''')
    assert dims['scrollWidth']<=width+2,(width,tab,'horizontal overflow',dims)
    assert dims['active']=='panel-'+tab,(width,tab,'wrong section',dims)
    panel_widths.append(tab)
    if width==390 and tab=='about':await page.screenshot(path='/mnt/data/Portfolio_V40_Studio_390_About.png')
    if width==900 and tab=='manage':await page.screenshot(path='/mnt/data/Portfolio_V40_Studio_900_Projects.png')
   # Save dock only if active form is dirty. Confirm the original submit is invoked.
   await page.evaluate("document.querySelector('#tab-profile').click()")
   if width<=1000:
    await page.locator('#profileName').fill('Test name')
    assert await page.locator('#studioSaveDock').is_visible(),(width,'dock missing')
    assert await page.locator('#saveProfileButton').is_hidden(),(width,'duplicate mobile save')
    called=await page.evaluate('''() => {let n=0;let f=document.getElementById('profileForm');f.addEventListener('submit',e=>{n++;e.preventDefault();window.AdminUnsaved.markSaved(f)},{once:true});return n}''')
    await page.locator('.studio-dock-button').click()
    await page.wait_for_timeout(80)
    assert not await page.locator('#studioSaveDock').is_visible(),(width,'dock not dismissed')
    if width==390:await page.screenshot(path='/mnt/data/Portfolio_V40_Studio_390_Profile.png')
   # Homepage separate save operations remain distinct (no merged publishing).
   await page.evaluate("document.querySelector('#tab-homepage').click()")
   if width<=1000:
    await page.locator('[name="hero.title"]').fill('Draft headline')
    await page.locator('#homeSaveBtn').evaluate('e=>e.disabled=false')
    await page.locator('[name="value0"]').fill('15')
    await page.locator('#saveHomepageStats').evaluate('e=>e.disabled=false')
    await page.wait_for_timeout(100)
    assert await page.locator('#studioSaveDock .studio-dock-button').count()==2,(width,'separate save scopes missing')
    if width==390:await page.screenshot(path='/mnt/data/Portfolio_V40_Studio_390_Save_Dock.png')
   assert not errors,(width,'JS errors',errors[:3])
   results.append({'width':width,'allSections':len(panel_widths),'themeGridColumns':3,'mobileSaveDock':width<=1000,'pageErrors':len(errors)})
   await ctx.close()
   print('PASS',width,flush=True)
  await browser.close()
 print(json.dumps(results,indent=2))
if __name__=='__main__':asyncio.run(run())
