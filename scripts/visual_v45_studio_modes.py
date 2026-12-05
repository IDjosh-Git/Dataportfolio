import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
h=(root/'public/owner.html').read_text()
h=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',h,flags=re.I)
h=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>','',h,flags=re.I)
h=h.replace('</head>','<style>'+(root/'public/portfolio-owner.css').read_text()+'</style></head>',1)
async def run():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  page=await browser.new_page(viewport={'width':390,'height':844})
  await page.set_content(h,wait_until='domcontentloaded',timeout=45000)
  await page.evaluate("() => {document.getElementById('adminPanel').classList.remove('hidden');document.getElementById('authPanel').classList.add('hidden');document.querySelector('.site-load-indicator')?.remove()}")
  await page.add_style_tag(content='body.owner-body{transition:none !important;}')
  for palette in ['wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome']:
   for mode in ['light','dark']:
    d=await page.evaluate('''([p,m])=>{document.documentElement.dataset.theme=m;document.documentElement.dataset.palette=p;const style=getComputedStyle(document.body);const form=document.querySelector('#homepageEditorForm input');return{color:style.backgroundColor,adminBg:style.getPropertyValue('--admin-bg').trim(),themeBg:style.getPropertyValue('--theme-bg').trim(),siteBg:style.getPropertyValue('--site-bg').trim(),ink:style.color,image:style.backgroundImage,overflow:document.documentElement.scrollWidth-innerWidth,formBorder:form?getComputedStyle(form).borderColor:null}}''',[palette,mode])
    assert d['image']=='none' and d['overflow']<4,(palette,mode,d)
    
    assert d['color']!='rgba(0, 0, 0, 0)',(palette,mode,d)
  print('PASS 18 Studio palette/mode checks, no background image, no mobile horizontal overflow')
  await browser.close()
asyncio.run(run())
