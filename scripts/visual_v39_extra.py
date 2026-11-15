import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
raw=(root/'public/owner.html').read_text()
css=(root/'public/portfolio-owner.css').read_text()
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',raw,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>', '',html,flags=re.I).replace('</head>','<style>'+css+'</style></head>',1)
async def run():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu','--no-zygote'])
  page=await b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  await page.set_content(html)
  await page.evaluate("document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.documentElement.classList.remove('site-palette-pending');document.querySelector('.site-load-indicator')?.remove();document.querySelector('#adminPanel').classList.remove('hidden');document.querySelector('#authPanel').classList.add('hidden')")
  await page.add_script_tag(content=(root/'public/admin-navigation-2026.js').read_text())
  await page.add_script_tag(content=(root/'public/owner-palette.js').read_text())
  await page.locator('#adminMobileNavToggle').click()
  await page.screenshot(path='/mnt/data/Portfolio_V39_Studio_Mobile_Navigation.png')
  await page.locator('#adminMobileNavClose').click()
  await page.locator('[data-palette-toggle]').click()
  await page.screenshot(path='/mnt/data/Portfolio_V39_Studio_Mobile_Theme.png')
  await page.keyboard.press('Escape')
  await page.evaluate('window.scrollTo({top:900,behavior:"instant"})')
  await page.wait_for_timeout(60)
  print('sticky-nav',await page.locator('#adminMobileNavToggle').evaluate('(e)=>({top:e.getBoundingClientRect().top,position:getComputedStyle(e).position,scroll:window.scrollY})'))
  # Initial form editing should not create unsolicited popovers.
  await page.evaluate('''() => {window.__adminToastTimer = undefined;}''')
  print('toast initial',await page.locator('#adminToast').is_visible())
  await b.close()
asyncio.run(run())
