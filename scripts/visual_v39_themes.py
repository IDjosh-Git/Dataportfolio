import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
raw=(root/'public/owner.html').read_text()
css=(root/'public/portfolio-owner.css').read_text()
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',raw,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>', '',html,flags=re.I).replace('</head>','<style>'+css+'</style></head>',1)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  page=await browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  await page.set_content(html)
  await page.evaluate("document.documentElement.classList.remove('site-palette-pending');document.querySelector('.site-load-indicator')?.remove();document.querySelector('#adminPanel').classList.remove('hidden');document.querySelector('#authPanel').classList.add('hidden')")
  await page.add_script_tag(content=(root/'public/admin-navigation-2026.js').read_text())
  await page.add_script_tag(content=(root/'public/owner-palette.js').read_text())
  count=0
  for theme in ['light','dark']:
   for palette in ['wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome']:
    await page.evaluate('''([palette,theme])=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.palette=palette}''',[palette,theme])
    await page.locator('[data-palette-toggle]').click()
    dims=await page.evaluate('''() => {
      let m=document.querySelector('#ownerPaletteMenu'),p=m.getBoundingClientRect(),r=document.documentElement;
      let cs=getComputedStyle(m);return {scrollWidth:r.scrollWidth,innerWidth:innerWidth,x:p.x,right:p.right,y:p.y,bottom:p.bottom,display:cs.display,background:cs.backgroundColor,topId:document.elementFromPoint(p.x+40,p.y+70)?.closest('#ownerPaletteMenu')?.id||null};
    }''')
    assert dims['scrollWidth'] <=391, (palette,theme,dims)
    assert dims['x'] >=0 and dims['right'] <=391 and dims['y']>=0 and dims['bottom']<=845, (palette,theme,dims)
    assert dims['topId']=='ownerPaletteMenu',(palette,theme,'layer not topmost',dims)
    await page.locator('[data-palette-backdrop]').click(position={'x':4,'y':4})
    assert not await page.locator('#ownerPaletteMenu').is_visible()
    count+=1
  print('PASSED',count,'palette/mode mobile sheet combinations')
  await browser.close()
asyncio.run(main())
