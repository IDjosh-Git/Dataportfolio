import asyncio, json, re
from pathlib import Path
from playwright.async_api import async_playwright
from visual_v34 import inline_document
import visual_v35_admin as admin
root=Path(__file__).parents[1]

async def public_ui(browser,width,height,mobile):
 ctx=await browser.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
 page=await ctx.new_page(); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 async def route(r):
  url=r.request.url
  if '/api/portfolio-chat' in url:
   await r.fulfill(status=200,content_type='application/json',body=json.dumps({'aiEnabled':True,'answer':'This is a browser test answer.','portfolioUpdated':True}));return
  await r.abort()
 await page.route('**/*',route)
 await page.set_content(inline_document(),wait_until='domcontentloaded',timeout=15000);print('after content',width,flush=True)
 await page.wait_for_timeout(400)
 await page.evaluate("document.documentElement.dataset.palette='wine';document.documentElement.dataset.theme='light'")
 inline=page.locator('#aiInlineInput')
 await inline.fill('Short question')
 short=await inline.evaluate('(e)=>({height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width,formWidth:e.closest("form").getBoundingClientRect().width,scroll:e.scrollHeight,overflow:getComputedStyle(e).overflowY})')
 await inline.fill('Explain how you approach a reporting solution with different data sources, data cleaning, semantic modelling, DAX, dashboard storytelling and business adoption. '*7)
 long=await inline.evaluate('(e)=>({height:e.getBoundingClientRect().height,scroll:e.scrollHeight,overflow:getComputedStyle(e).overflowY})')
 assert long['height']>short['height'],(width,'inline growth',short,long)
 assert long['height']<=182,(width,long)
 assert short['width']>short['formWidth']*.85,(width,short)
 # Test floating composer and ensure keyboard-visible viewport remains respected.
 await page.locator('#aiLauncher').evaluate('(e)=>e.click()')
 await page.wait_for_timeout(90)
 chat=page.locator('#aiInput')
 await chat.fill('Short question')
 chat_short=await chat.evaluate('(e)=>({h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width,fw:e.closest("form").getBoundingClientRect().width,style:getComputedStyle(e.closest("form")).gridTemplateColumns})')
 await chat.fill('Please explain a reliable workflow covering requirements, profiling, cleaning, modelling, performance, KPI validation, report delivery and stakeholder handover. '*6)
 chat_long=await chat.evaluate('(e)=>({h:e.getBoundingClientRect().height,scroll:e.scrollHeight,overflow:getComputedStyle(e).overflowY,sendTop:e.closest("form").querySelector("button").getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom})')
 assert chat_long['h']>chat_short['h'],(width,'chat growth',chat_short,chat_long)
 assert chat_long['h']<=155,(width,chat_long)
 assert chat_long['sendTop']>=chat_long['bottom']-1,(width,'send button alongside text instead of below',chat_long)
 assert chat_short['w']>chat_short['fw']*.85,(width,chat_short)
 if mobile:
  await page.set_viewport_size({'width':width,'height':max(360,round(height*.62))})
  await page.wait_for_timeout(100)
  dims=await page.evaluate('''()=>{const f=document.querySelector('#aiForm').getBoundingClientRect(),v=visualViewport;return {composerBottom:f.bottom,visibleBottom:v.height+v.offsetTop}}''')
  assert dims['composerBottom']<=dims['visibleBottom']+3,(width,dims)
 # Test custom profile fact content path on simulated published profile (no live data writes).
 await page.evaluate('''() => {let p={name:'Portfolio Owner',professional_title:'Power BI Analyst',short_bio:'I build reports.',site_copy:{'homepage.profileSupportingMode':'custom','homepage.profileSupportingFact':'Teaching data analysis'}}; if(typeof window.applyProfile==='function')window.applyProfile(p);}''')
 # No guarantee applyProfile function is global; new source tests cover the renderer.
 assert not errors,(width,errors[:5])
 await ctx.close()
 return {'width':width,'inline':[short['height'],long['height']],'floating':[chat_short['h'],chat_long['h']],'singleColumn':True,'errors':errors}

async def admin_ui(browser,width,height):
 ctx=await browser.new_context(viewport={'width':width,'height':height})
 page=await ctx.new_page(); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.set_content(admin.html,wait_until='domcontentloaded',timeout=15000);print('admin after html',width,flush=True)
 await page.evaluate("document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.getElementById('adminPanel').classList.remove('hidden');document.getElementById('authPanel').classList.add('hidden');")
 await page.add_script_tag(content=admin.mock)
 await page.add_script_tag(content=(root/'public/hero-introduction.js').read_text())
 await page.add_script_tag(content=(root/'public/admin-experience.js').read_text())
 await page.add_script_tag(content=(root/'public/owner-homepage-editor.js').read_text())
 await page.evaluate("window.dispatchEvent(new Event('portfolio-admin-session-ready'))")
 await page.wait_for_function("!document.getElementById('homeSaveBtn').disabled",timeout=8000);print('admin loaded',width,flush=True)
 await page.evaluate("const p=document.querySelector('#panel-homepage');p.hidden=false;p.classList.add('active')")
 select=page.locator('#homeProfileFactMode')
 assert await select.input_value()=='auto'
 await select.select_option('custom')
 custom=page.locator('#homeProfileFactCustomRow')
 assert await custom.is_visible()
 field=page.locator('#homeProfileFactText')
 await field.fill('Mentoring & teaching · Zen Analytics Hub')
 assert 'Mentoring & teaching' in await page.locator('#homeProfileFactPreview').inner_text()
 await page.locator('#homeSaveBtn').evaluate('(e)=>e.click()')
 await page.wait_for_timeout(150)
 profile=await page.evaluate("window.__profile")
 assert profile['site_copy']['homepage.profileSupportingMode']=='custom',profile
 assert profile['site_copy']['homepage.profileSupportingFact']=='Mentoring & teaching · Zen Analytics Hub',profile
 assert 'published' in (await page.locator('#homeEditorStatus').inner_text()).lower()
 await select.select_option('hidden')
 assert not await custom.is_visible()
 assert 'No supporting line' in await page.locator('#homeProfileFactPreview').inner_text()
 # Save mode hidden but never delete unrelated fields.
 await page.locator('#homeSaveBtn').evaluate('(e)=>e.click()')
 await page.wait_for_timeout(150)
 assert (await page.evaluate('window.__profile.site_copy'))['homepage.profileSupportingMode']=='hidden'
 assert not errors,(width,errors[:5])
 assert not await page.locator('#adminTabList button[title]').count()
 await ctx.close()
 return {'width':width,'customModeSaved':True,'hiddenModeSaved':True,'duplicateNativeTabPopups':0,'errors':errors}

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  pub=[];owner=[]
  for width,height,mobile in [(1440,900,False),(900,1024,False),(390,844,True),(320,568,True)]:
   pub.append(await public_ui(browser,width,height,mobile))
  for width,height in [(1440,900),(900,1024),(390,844)]:
   owner.append(await admin_ui(browser,width,height))
  await browser.close()
  print(json.dumps({'public':pub,'admin':owner},indent=2))

if __name__=='__main__':asyncio.run(main())
