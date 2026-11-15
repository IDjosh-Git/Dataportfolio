import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
from visual_v34 import inline_document
root=Path(__file__).parents[1]
async def run():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  for width,height,mobile in [(1440,900,False),(900,1024,False),(390,844,True),(320,568,True)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
   page=await ctx.new_page(); errors=[]
   page.on('pageerror',lambda e: errors.append(str(e)))
   async def route(r):
    if '/api/portfolio-chat' in r.request.url:
     if r.request.method=='GET':await r.fulfill(status=200,content_type='application/json',body=json.dumps({'aiEnabled':True}));return
     await r.fulfill(status=200,content_type='application/json',body=json.dumps({'answer':'Test response','portfolioUpdated':True}));return
    await r.abort()
   await page.route('**/*',route)
   await page.set_content(inline_document(),wait_until='domcontentloaded',timeout=25000)
   await page.wait_for_timeout(350)
   await page.evaluate("document.documentElement.dataset.palette='wine';document.documentElement.dataset.theme='light'")
   inline=page.locator('#aiInlineInput')
   await inline.fill('Short question')
   short_inline=await page.evaluate("""() => {let i=document.querySelector('#aiInlineInput').getBoundingClientRect(),b=document.querySelector('#aiInlineSend').getBoundingClientRect(),r=document.querySelector('.ai-inline-composer-row').getBoundingClientRect();return {input:i.toJSON(),button:b.toJSON(),row:r.toJSON()};}""")
   await inline.fill('How do you prepare and validate analytics data, design semantic models, and publish a dashboard for stakeholders? '*5)
   long_inline=await page.evaluate("""() => {let i=document.querySelector('#aiInlineInput').getBoundingClientRect(),b=document.querySelector('#aiInlineSend').getBoundingClientRect(),r=document.querySelector('.ai-inline-composer-row').getBoundingClientRect();return {input:i.toJSON(),button:b.toJSON(),row:r.toJSON()};}""")
   assert long_inline['input']['height']>short_inline['input']['height'],(width,'inline input did not grow',short_inline,long_inline)
   assert abs(long_inline['input']['height']-long_inline['button']['height'])<=2,(width,'inline unequal heights',long_inline)
   assert short_inline['button']['x']>=short_inline['input']['right']-1,(width,'inline order',short_inline)
   assert long_inline['input']['right']<=width,(width,'inline overflow',long_inline)
   await page.locator('#aiLauncher').evaluate('(e)=>e.click()')
   await page.wait_for_timeout(100)
   assert await page.locator('#aiSuggestionRow').count()==0
   assert await page.locator('#aiChatAutocomplete').count()==0
   bubbles=await page.locator('#aiStream .ai-message.bot').all_text_contents()
   assert bubbles[0]=='Welcome! Ask about projects, skills, or how to get in touch.',bubbles
   chat=page.locator('#aiInput')
   await chat.fill('Short question')
   short_chat=await page.evaluate("""() => {let i=document.querySelector('#aiInput').getBoundingClientRect(),b=document.querySelector('#aiSend').getBoundingClientRect();return {input:i.toJSON(),button:b.toJSON(),columns:getComputedStyle(document.querySelector('#aiForm')).gridTemplateColumns};}""")
   await chat.fill('How do you prepare and validate analytics data, design semantic models, and publish a dashboard for stakeholders? '*5)
   long_chat=await page.evaluate("""() => {let i=document.querySelector('#aiInput').getBoundingClientRect(),b=document.querySelector('#aiSend').getBoundingClientRect();return {input:i.toJSON(),button:b.toJSON()};}""")
   assert long_chat['input']['height']>short_chat['input']['height'],(width,'chat input did not grow',short_chat,long_chat)
   assert abs(long_chat['input']['height']-long_chat['button']['height'])<=2,(width,'chat unequal heights',long_chat)
   assert short_chat['button']['x']>=short_chat['input']['right']-1,(width,'chat order',short_chat)
   if mobile:
    await page.set_viewport_size({'width':width,'height':max(340,round(height*.60))})
    await page.wait_for_timeout(110)
    position=await page.evaluate('''()=>{let p=document.querySelector('#aiForm').getBoundingClientRect(),v=window.visualViewport;return {bottom:p.bottom,visible:v.offsetTop+v.height}}''')
    assert position['bottom']<=position['visible']+3,(width,'keyboard simulated',position)
   await page.locator('#aiClear').click()
   bubbles=await page.locator('#aiStream .ai-message.bot').all_text_contents()
   assert bubbles==['Welcome! Ask about projects, skills, or how to get in touch.'],bubbles
   assert not errors,(width,errors[:3])
   results.append({'width':width,'inlineShort':round(short_inline['input']['height']),'inlineLong':round(long_inline['input']['height']),'chatShort':round(short_chat['input']['height']),'chatLong':round(long_chat['input']['height']),'sendRightOfInput':True,'matchingHeights':True,'suggestionsRemoved':True,'errors':errors})
   print('PASSED',width,flush=True)
   await ctx.close()
  await browser.close()
 print(json.dumps(results,indent=2))
if __name__=='__main__':asyncio.run(run())
