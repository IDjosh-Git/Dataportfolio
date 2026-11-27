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
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  for width,height in [(1440,900),(390,844)]:
   page=await browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
   await page.set_content(html,wait_until='domcontentloaded',timeout=45000)
   await page.evaluate("() => {document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.querySelector('.site-load-indicator')?.remove()}")
   await page.locator('footer.public-footer').scroll_into_view_if_needed()
   await page.locator('.footer-contact-band').screenshot(path=str(root/f'V45_footer_contact_{width}.png'),timeout=30000)
   await page.evaluate('window.scrollTo(0,document.body.scrollHeight)')
   await page.screenshot(path=str(root/f'V45_footer_bottom_{width}.png'))
   data=await page.evaluate('''()=>{let b=document.querySelector('.footer-contact-band'),f=document.querySelector('.public-footer'),s=getComputedStyle(f,'::after');return{bannerBorder:getComputedStyle(b).borderColor,footerAfter:s.content,footerImage:getComputedStyle(f).backgroundImage,footerBorder:getComputedStyle(f).borderTopColor}}''')
   assert data['footerAfter']=='none',data
   print(width,data)
   await page.close()
  await browser.close()
asyncio.run(run())
