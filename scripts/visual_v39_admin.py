import asyncio,re,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
raw=(root/'public/owner.html').read_text()
css=(root/'public/portfolio-owner.css').read_text()
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',raw,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>', '',html,flags=re.I)
html=html.replace('</head>','<style>'+css+'</style></head>',1)
async def run():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  for width,height in [(1440,900),(900,1024),(600,900),(390,844),(320,700)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},is_mobile=width<700,has_touch=width<700,device_scale_factor=1)
   page=await ctx.new_page();page.set_default_timeout(5000)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   await page.set_content(html,wait_until='domcontentloaded',timeout=20000)
   await page.evaluate('''() => {document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.documentElement.classList.remove('site-palette-pending');document.querySelector('.site-load-indicator')?.remove();document.getElementById('adminPanel').classList.remove('hidden');document.getElementById('authPanel').classList.add('hidden');}''')
   await page.add_script_tag(content=(root/'public/admin-navigation-2026.js').read_text())
   await page.add_script_tag(content=(root/'public/owner-palette.js').read_text())
   await page.wait_for_timeout(120)
   dims=await page.evaluate('''() => {let p=document.querySelector('#adminPanel'),n=document.querySelector('#adminMobileNavToggle'),a=document.querySelector('.admin-appearance-editor');return {scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,menuToggle:getComputedStyle(n).display,theme:a.getBoundingClientRect().toJSON(),nav:n.getBoundingClientRect().toJSON(),htmlScroll:getComputedStyle(document.documentElement).scrollBehavior}}''')
   assert dims['scrollWidth']<=width+3,(width,'overflow',dims)
   if width <=1000:
    await page.locator('#adminMobileNavToggle').click()
    assert await page.locator('#adminNavigationRail').evaluate('(e)=>e.classList.contains("is-open")'),(width,'open')
    nav=await page.evaluate('''() => {const e=document.querySelector('#adminNavigationRail'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,position:getComputedStyle(e).position,bodyLocked:document.body.classList.contains('admin-drawer-open'),search:document.activeElement.id}}''')
    assert nav['position']=='fixed' and nav['left']==0 and nav['right']<=width-25 and nav['bodyLocked'],(width,nav)
    await page.locator('#adminSectionSearch').fill('projects')
    assert await page.locator('#tab-project').is_visible()
    await page.keyboard.press('Escape')
    assert not await page.locator('#adminNavigationRail').evaluate('(e)=>e.classList.contains("is-open")')
    assert not await page.locator('#adminMobileNavBackdrop').is_visible()
   if width <=700:
    await page.locator('[data-palette-toggle]').click()
    menu=await page.locator('#ownerPaletteMenu').bounding_box()
    assert await page.locator('[data-palette-backdrop]').is_visible(),(width,'palette backdrop')
    assert menu['x']>=0 and menu['x']+menu['width']<=width+1 and menu['y']>=0 and menu['y']+menu['height']<=height+1,(width,'palette placement',menu)
    assert await page.evaluate("document.body.classList.contains('admin-palette-open')")
    await page.locator('[data-palette-backdrop]').click(position={'x':4,'y':4})
    assert not await page.locator('#ownerPaletteMenu').is_visible()
    # Check drawer remains one scroll container when expanded.
    await page.locator('#adminMobileNavToggle').click()
    assert await page.locator('#adminNavScroll').evaluate('(e)=>getComputedStyle(e).overflowY')=='auto'
    await page.locator('#adminMobileNavClose').click()
    # KPI compact grid should use two columns on standard phones.
    grid=await page.locator('.studio-kpi-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns')
    if width>=355:assert len(grid.split())==2,(width,'kpi grid',grid)
   elif width<=1000:nav='tablet drawer passed'
   else:nav='desktop sidebar'
   assert not errors,(width,errors[:3])
   if width in (390,900):await page.screenshot(path=f'/mnt/data/Portfolio_V39_Studio_{width}.png',full_page=False)
   results.append({'width':width,'scrollWidth':dims['scrollWidth'],'nav':nav,'themeMenu':menu if width<=700 else 'desktop dropdown','fastScrolling':dims['htmlScroll'],'errors':errors})
   print('PASS',width,flush=True)
   await ctx.close()
  await browser.close()
 print(json.dumps(results,indent=2))
if __name__=='__main__':asyncio.run(run())
