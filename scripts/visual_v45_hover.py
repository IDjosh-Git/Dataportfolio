import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
html=(root/'public/index.html').read_text()
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',html,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>','',html,flags=re.I)
html=html.replace('</head>','<style>'+(root/'public/portfolio-home.css').read_text()+'</style></head>',1)
async def run():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  page=await browser.new_page(viewport={'width':1440,'height':900})
  await page.set_content(html,wait_until='domcontentloaded',timeout=45000)
  await page.evaluate("() => {document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.querySelector('.site-load-indicator')?.remove()}")
  project=page.locator('#publicProjectsGrid > article.project').first
  print('count:',await page.locator('#publicProjectsGrid > article.project').count())
  if await project.count():
   before=await project.evaluate('(e)=>({shadow:getComputedStyle(e).boxShadow,transform:getComputedStyle(e).transform})')
   await project.hover(force=True)
   await page.wait_for_timeout(360)
   after=await project.evaluate('(e)=>({shadow:getComputedStyle(e).boxShadow,transform:getComputedStyle(e).transform})')
   print('before',before,'after',after)
   assert before['shadow']!=after['shadow'],(before,after)
   assert after['transform']!='none',after
  await browser.close()
asyncio.run(run())
