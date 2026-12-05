import asyncio,re,json,os
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).parents[1]
raw=(root/'public/owner.html').read_text()
css=(root/'public/portfolio-owner.css').read_text()
# Render source markup and the actual bundled CSS without remote asset requests.
html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',raw,flags=re.I)
html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>', '',html,flags=re.I)
html=html.replace('</head>','<style>'+css+'</style></head>',1)
html=html.replace('<body class="owner-body">','<body class="owner-body">',1)
# Minimal adapter for the real owner navigation function (all other server business logic mocked).
nav_source=(root/'public/owner.html').read_text()
nav=re.search(r'function switchAdminTab\(tabName\) \{[\s\S]*?\n\}\n\nfunction clearProjectEditMode',nav_source).group(0).rsplit('function clearProjectEditMode',1)[0]
mock=r'''(() => {
  window.__profile={id:'main',name:'Idowu Joshua',professional_title:'Data Analyst | Power BI Developer',
    location:'Nigeria',short_bio:'I build semantic models and clear dashboards. My work spans DAX measure engineering and actionable reporting.',
    experience_start_date:'2025-09-30',experience_text:'2025 till date',
    site_copy:{},homepage_stats:[{label:'Published projects',value:'9'},{label:'Experience since',value:'2025'},{label:'Industry categories',value:'8'}],updated_at:'2026-11-15T00:00:00Z'};
  window.__projects=[{id:'one',title:'Project One',summary:'Published case study summary',is_published:true}];
  window.__sessionError=false;window.__failSave=false;
  window.PORTFOLIO_CONFIG={ownerEmail:'owner@example.test',url:'https://fake.supabase.test',key:'key'};
  function rows(table){return table==='portfolio_profile'?[window.__profile]:table==='portfolio_projects'?window.__projects:[]}
  window.supabaseClient={
    auth:{getUser:async()=>window.__sessionError?{data:{user:null},error:{message:'Signed out'}}:{data:{user:{email:'owner@example.test'}},error:null},onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},
    from(table){let patch=null;let selectColumns='*';const q={
      select(s){selectColumns=s;return q},eq(){return q},order(){return q},update(value){patch=value;return q},
      single(){if(window.__failSave && patch)return Promise.resolve({data:null,error:{message:'Simulated write failure'}});
        if(patch&&table==='portfolio_profile')Object.assign(window.__profile,patch);
        return Promise.resolve({data:rows(table)[0]||null,error:null});
      },then(resolve,reject){return Promise.resolve({data:rows(table),error:null}).then(resolve,reject)}
    };return q;}
  };
  window.fetch=async (url)=>({ok:false,status:403,json:async()=>[]});
  window.AdminWorkspace={withTimeout(request){return request}};
  window.PortfolioPublishing={notify(){}};
})();'''

async def add_js(page,name):
 await page.add_script_tag(content=(root/'public'/name).read_text())

async def run():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True, executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
  for width,height in [(1440,900),(900,1000),(390,844)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height})
   page=await ctx.new_page();page.set_default_timeout(4000)
   js_errors=[];page.on('pageerror',lambda e:js_errors.append(str(e)))
   await page.set_content(html,wait_until='domcontentloaded',timeout=30000)
   await page.evaluate("""() => {document.documentElement.dataset.theme='light';document.documentElement.dataset.palette='wine';document.documentElement.classList.remove('site-palette-pending');document.querySelector('.site-load-indicator')?.remove();document.getElementById('adminPanel').classList.remove('hidden');document.getElementById('authPanel').classList.add('hidden');}""")
   await page.add_script_tag(content=mock)
   await add_js(page,'hero-introduction.js')
   await add_js(page,'admin-experience.js')
   await page.add_script_tag(content=nav+'\ndocument.getElementById("adminTabList").addEventListener("click",e=>{const tab=e.target.closest("[data-tab]");if(tab)switchAdminTab(tab.dataset.tab)})')
   await add_js(page,'admin-navigation-2026.js')
   await add_js(page,'owner-homepage-editor.js')
   await add_js(page,'owner-homepage-stats.js')
   await add_js(page,'admin-public-health.js')
   await page.evaluate("window.dispatchEvent(new Event('portfolio-admin-session-ready'))")
   await page.wait_for_function("document.querySelector('#homeSaveBtn').disabled===false",timeout=7000)
   if width <=1000:await page.locator('#adminMobileNavToggle').click()
   await page.locator('#adminSectionSearch').fill('skills')
   assert await page.locator('#tab-skills').evaluate('(e)=>!e.classList.contains("admin-filtered-out")')
   assert await page.locator('#tab-profile').evaluate('(e)=>e.classList.contains("admin-filtered-out")')
   await page.locator('#adminSectionSearch').press('Enter')
   assert await page.locator('#tab-skills').get_attribute('aria-selected')=='true'
   if width <=1000:await page.locator('#adminMobileNavToggle').click()
   await page.locator('#tab-homepage').click()
   await page.wait_for_timeout(90)
   source=await page.locator('#homeIntroSource').inner_text()
   text=await page.locator('#homeIntroEffectiveText').inner_text()
   intro=page.locator('[name="hero.subtitle"]')
   assert 'derived from Public Profile' in source,(width,source)
   assert 'My work spans DAX' in text,(width,text)
   assert await intro.input_value()==''
   await page.locator('#homeIntroCopy').click()
   assert await intro.input_value()==text
   assert await page.evaluate("window.AdminUnsaved.hasUnsaved()")
   assert 'Unsaved' in await page.locator('#homeDirtyBadge').inner_text()
   # Enter changes and reject internal navigation; draft must remain intact.
   page.once('dialog',lambda d:asyncio.create_task(d.dismiss()))
   if width <=1000:await page.locator('#adminMobileNavToggle').click()
   await page.locator('#tab-profile').click()
   assert await page.locator('#tab-homepage').get_attribute('aria-selected')=='true',(width,'dismissed internal nav')
   # Fail a save: user must still be warned about unsaved changes.
   await page.evaluate('window.__failSave=true')
   await page.locator('#homeSaveBtn').click()
   await page.wait_for_timeout(90)
   assert await page.evaluate('window.AdminUnsaved.hasUnsaved()')
   assert 'Simulated write failure' in await page.locator('#homeEditorStatus').inner_text()
   await page.evaluate('window.__failSave=false')
   await page.locator('#homeSaveBtn').click()
   await page.wait_for_timeout(100)
   print('SAVE STATUS',width,repr(await page.locator('#homeEditorStatus').inner_text()),flush=True);assert 'published' in (await page.locator('#homeEditorStatus').inner_text()).lower()
   assert not await page.evaluate('window.AdminUnsaved.isDirty(document.getElementById("homepageEditorForm"))')
   # Separate stats field and separate save.
   stats=page.locator('[name="label0"]')
   await stats.fill('Selected published work')
   assert await page.evaluate('window.AdminUnsaved.isDirty(document.getElementById("homepageStatsForm"))')
   assert 'Unsaved stats' in await page.locator('#statsDirtyBadge').inner_text()
   await page.locator('#saveHomepageStats').click()
   await page.wait_for_timeout(100)
   assert not await page.evaluate('window.AdminUnsaved.isDirty(document.getElementById("homepageStatsForm"))')
   # Audit owner signed out vs public visitor permission error.
   await page.evaluate('window.__sessionError=true')
   if width <=1000:await page.locator('#adminMobileNavToggle').click()
   await page.locator('#tab-overview').click()
   await page.locator('#publicSyncCheck').click()
   assert 'Owner session' in await page.locator('#publicSyncStatus').inner_text()
   await page.evaluate('window.__sessionError=false')
   await page.locator('#publicSyncCheck').click()
   await page.wait_for_timeout(100)
   assert 'visitors' in (await page.locator('#publicSyncStatus').inner_text()).lower()
   assert await page.locator('.publish-health-line').count()==4
   assert 'public visitor access may be blocked' in (await page.locator('.publish-health-line').first.inner_text()).lower()
   dimensions=await page.evaluate("""() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,railScroll:getComputedStyle(document.querySelector('.admin-nav-scroll')).overflowY,navCount:document.querySelectorAll('#adminTabList button').length,style:getComputedStyle(document.querySelector('#adminNavigationRail')).display,auth:document.querySelector('#authPanel').className})""")
   assert dimensions['scrollWidth'] <= width+3,(width,dimensions)
   assert dimensions['railScroll']=='auto',dimensions
   assert dimensions['navCount']>=10
   assert not js_errors,(width,js_errors)
   results.append({'width':width,'effectiveIntro':text,'blankMeansFallback':True,'saveFailurePreservesDraft':True,'saveSuccessClearsDirty':True,'statsSaveSeparate':True,'authAndPublicFailureDistinguished':True,'railScroll':dimensions['railScroll'],'errors':js_errors})
   await ctx.close()
  await browser.close()
 print(json.dumps(results,indent=2))

if __name__=='__main__':asyncio.run(run())
