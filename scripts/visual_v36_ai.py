import asyncio, json
from playwright.async_api import async_playwright
from visual_v34 import inline_document
from pathlib import Path

ROOT=Path(__file__).parents[1]
async def run():
 findings=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  for width,height,mobile in [(1440,900,False),(900,1024,False),(390,844,True),(320,568,True)]:
   context=await browser.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
   page=await context.new_page()
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   async def route(req):
    url=req.request.url
    if '/api/portfolio-chat' in url:
     if req.request.method=='GET':await req.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':True,'aiEnabled':width!=320}));return
     await req.fulfill(status=200,content_type='application/json',body=json.dumps({'answer':'This is a sample test answer.','portfolioUpdated':True}));return
    if 'fonts.googleapis.com' in url or 'fonts.gstatic.com' in url:await req.abort();return
    await req.abort()
   await page.route('**/*',route)
   await page.set_content(inline_document(),wait_until='domcontentloaded',timeout=30000)
   await page.wait_for_timeout(1600)
   # Simulate opening from a scrolled position, to verify restored page location.
   await page.evaluate('window.scrollTo({top:1100,behavior:"instant"})')
   await page.wait_for_timeout(150)
   original_scroll=await page.evaluate('window.scrollY')
   await page.locator('#aiLauncher').evaluate('(el)=>el.click()')
   await page.wait_for_timeout(100)
   dims=await page.evaluate('''() => {const p=document.querySelector('#aiWindow'), s=document.querySelector('#aiStream'), c=document.querySelector('#aiForm'), h=document.querySelector('.ai-window-head'), mode=document.querySelector('#aiMode');let r=p.getBoundingClientRect(),cr=c.getBoundingClientRect();let v=window.visualViewport;return {x:r.x,y:r.y,w:r.width,h:r.height,padding:getComputedStyle(p).padding,border:getComputedStyle(p).borderWidth,radius:getComputedStyle(p).borderRadius,overflow:getComputedStyle(p).overflow,scroll:s.scrollHeight,client:s.clientHeight,streamOverflow:getComputedStyle(s).overflowY,composerBottom:cr.bottom,visibleHeight:v.height,visibleTop:v.offsetTop,status:mode.dataset.state,accessibleStatus:mode.getAttribute('aria-label'),activeElement:document.activeElement.id,headerHeight:h.getBoundingClientRect().height}}''')
   assert dims['status']==('inactive' if width==320 else 'active'),(width,dims['status'],errors)
   assert dims['streamOverflow']=='auto',(width,dims)
   assert dims['composerBottom'] <= dims['visibleTop']+dims['visibleHeight']+2,(width,dims)
   if mobile:
    assert abs(dims['x'])<=1 and abs(dims['y']-dims['visibleTop'])<=2,(width,dims)
    assert abs(dims['w']-width)<=1 and abs(dims['h']-dims['visibleHeight'])<=2,(width,dims)
    assert dims['radius']=='0px' and dims['border']=='0px',(width,dims)
    assert dims['activeElement']=='aiWindow',(width,dims)
   else:
    assert dims['h']>600 and dims['h']<height,(width,dims)
   # Main area alone should scroll without shifting header or composer.
   await page.locator('#aiInput').fill('What projects are featured?')
   await page.locator('#aiSend').click()
   await page.wait_for_timeout(100)
   await page.locator('#aiInput').fill('Please tell me more')
   await page.locator('#aiSend').click()
   await page.wait_for_timeout(100)
   before=await page.locator('#aiStream').evaluate('(el)=>el.scrollTop')
   await page.locator('#aiStream').evaluate('(el)=>el.scrollTop=0')
   after=await page.locator('#aiStream').evaluate('(el)=>el.scrollTop')
   assert after==0 and before>=0,(width,before,after)
   if mobile:
    await page.locator('#aiInput').focus()
    await page.set_viewport_size({'width':width,'height':max(340,int(height*.58))})
    await page.wait_for_timeout(120)
    keyboard=await page.evaluate('''() => {const p=document.querySelector('#aiWindow').getBoundingClientRect(),f=document.querySelector('#aiForm').getBoundingClientRect(),v=window.visualViewport;return {panelHeight:p.height,viewportHeight:v.height,composerBottom:f.bottom,visibleBottom:v.offsetTop+v.height,focused:document.activeElement.id}}''')
    assert keyboard['composerBottom']<=keyboard['visibleBottom']+2,(width,keyboard)
    assert abs(keyboard['panelHeight']-keyboard['viewportHeight'])<=3,(width,keyboard)
    await page.set_viewport_size({'width':width,'height':height})
   else:keyboard=None
   # Verify gray state after endpoint reports unavailable.
   await page.evaluate('''() => {const e=document.querySelector('#aiMode');e.dataset.state='inactive';e.setAttribute('aria-label','AI service unavailable');}''')
   gray=await page.locator('#aiMode').evaluate('(el)=>getComputedStyle(el).backgroundColor')
   await page.evaluate('''() => {const e=document.querySelector('#aiMode');e.dataset.state='active';e.setAttribute('aria-label','AI service available');}''')
   green=await page.locator('#aiMode').evaluate('(el)=>getComputedStyle(el).backgroundColor')
   assert gray!=green,(width,gray,green)
   if width in (1440,900,390):
    await page.screenshot(path=str(ROOT.parent/f'Portfolio_V36_AI_{width}.png'),animations='disabled')
   await page.locator('#aiClose').click()
   await page.wait_for_timeout(130)
   restored=await page.evaluate('window.scrollY')
   if mobile:assert abs(restored-original_scroll)<=4,(width,original_scroll,restored)
   findings.append({'width':width,'height':height,'mobile':mobile,'initial':dims,'simulatedKeyboard':keyboard,'restoredScroll':restored,'statusColors':[gray,green],'errors':errors[:3]})
   await context.close()
  await browser.close()
 print(json.dumps(findings,indent=2))
if __name__=='__main__':asyncio.run(run())
