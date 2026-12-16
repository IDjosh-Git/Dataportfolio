import asyncio,json,os,re
from pathlib import Path
from playwright.async_api import async_playwright

root=Path(__file__).parents[1]
projects=json.loads((root/'public/projects-fallback.json').read_text())
for p in projects:p['is_published']=True
bio='I design practical dashboards and reporting experiences that support clear business decisions. My work spans semantic model development, DAX measure engineering, advanced SVG-based visuals, dashboard design, and data storytelling across multiple industries and client engagements.'
profile={'id':'main','name':'Portfolio Owner','professional_title':'Power BI & Data Analyst','location':'Nigeria','short_bio':bio,'experience_start_date':'2025-09-30','experience_text':'2025 till date','site_copy':{},'homepage_stats':[{'label':'Published projects','value':str(len(projects))},{'label':'Experience since','value':'2025'},{'label':'Industry categories','value':'8'}],'skills':[],'industries':[],'email':'portfolio@example.com'}
def inline_document():
  html=(root/'public/index.html').read_text()
  css=(root/'public/portfolio-home.css').read_text().replace('</style>','<\\/style>')
  html=re.sub(r'<link\b[^>]*href="portfolio-home\.css\?[^"]*"\s*/?>',lambda m:'<style>'+css+'</style>',html)
  def embed(m):
    path=m.group(2).split('?')[0]
    file=root/'public'/path
    if not file.exists(): return m.group(0)
    code=file.read_text().replace('</script','<\\/script')
    return '<script>'+code+'</script>'
  html=re.sub(r'<script\b([^>]*)\bsrc="([^"]+)"([^>]*)>\s*</script>',embed,html)
  # The document is rendered in an about:blank browsing context because this
  # test environment blocks all direct page navigations.
  html=html.replace('<head>','<head><base href="https://portfolio.test/">',1)
  html=re.sub(r'<link[^>]*href="https://fonts[^>]+>', '',html)
  return html

async def test():
  async with async_playwright() as p:
    browser=await p.chromium.launch(headless=True, executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
    findings=[]
    async def setup(page):
      async def handle(route):
        url=route.request.url
        if '/rest/v1/portfolio_profile' in url:
          await route.fulfill(status=200,content_type='application/json',body=json.dumps([profile]));return
        if '/rest/v1/portfolio_projects' in url:
          await route.fulfill(status=200,content_type='application/json',body=json.dumps(projects));return
        await route.abort()
      await page.route('**/rest/v1/**',handle)
      await page.route('https://fonts.googleapis.com/**',lambda route:route.abort())
      await page.route('https://fonts.gstatic.com/**',lambda route:route.abort())
    for width,height,mobile in [(1440,900,False),(900,1100,False),(390,844,True)]:
      context=await browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
      page=await context.new_page()
      messages=[]
      page.on('pageerror',lambda error:messages.append(str(error)))
      await setup(page)
      try:
        await page.set_content(inline_document(),wait_until='domcontentloaded',timeout=30000)
        await page.wait_for_function('window.portfolioPublishedProjects && window.portfolioPublishedProjects.length > 6',timeout=15000)
        await page.wait_for_timeout(800)
        data=await page.evaluate('''() => {
          const grid=document.getElementById('publicProjectsGrid'),bio=document.getElementById('heroBio');
          const cards=[...grid.querySelectorAll('.project')];
          const visible=cards.filter(c=>getComputedStyle(c).display!=='none');
          const b=bio.getBoundingClientRect();
          return {bio:bio.textContent, bioHeight:b.height,bioScroll:bio.scrollHeight,bioClient:bio.clientHeight,visible:visible.length,total:cards.length,columns:getComputedStyle(grid).gridTemplateColumns,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,stat:document.querySelector('[data-home-stat-value="1"]').textContent,showAllHidden:document.getElementById('projectShowAll').hidden,firstAction:visible[0].querySelector('.project-actions .solara-case-link')?.textContent,secondary:visible[0].querySelectorAll('.project-actions .secondary').length,errors:[]};
        }''')
        assert data['visible']==min(6,data['total']), f'{width}: initial count {data}'
        assert data['bio'].endswith('.'),f'{width}: bio clipped {data}'
        assert not data['bio'].endswith('My work spans'),data
        assert data['bioScroll'] <= data['bioClient'] + 2, f'{width}: hero clipped {data}'
        assert data['scrollWidth'] <= data['clientWidth']+3, f'{width}: horizontal overflow {data}'
        assert data['stat']=='Since 2025', f'{width} incorrect experience stat {data["stat"]}'
        assert 'View case study' in (data['firstAction'] or ''),f'{width} primary action {data}'
        assert not data['showAllHidden']
        await page.locator('#projectShowAll').click()
        allcount=await page.locator('#publicProjectsGrid article.project:visible').count()
        assert allcount==len(projects),(width,allcount,len(projects))
        await page.locator('#projectShowAll').click()
        count=await page.locator('#publicProjectsGrid article.project:visible').count()
        assert count==6,(width,count)
        await page.locator('#projectSearch').fill('WorkTime')
        filtered=await page.locator('#publicProjectsGrid article.project:visible').count()
        assert filtered==1,(width,filtered)
        await page.locator('#projectSearchClear').click()
        await page.locator('.filter-btn[data-filter="analysis"]').click()
        filtered=await page.locator('#publicProjectsGrid article.project:visible').count()
        expected=len([x for x in projects if x['category']=='analysis'])
        assert filtered==expected,(width,filtered,expected)
        await page.locator('.filter-btn[data-filter="all"]').click()
        first=page.locator('#publicProjectsGrid article.project:visible').first
        link=first.locator('.solara-case-link')
        href=await link.get_attribute('href')
        assert href.startswith('case-study.html?id='),href
        # hover motion
        await first.scroll_into_view_if_needed()
        before=await first.evaluate('(el)=>getComputedStyle(el).transform')
        after='skipped on touch'
        if not mobile:
          await first.hover()
          await page.wait_for_timeout(300)
          after=await first.evaluate('(el)=>getComputedStyle(el).transform')
          bodytransform=await first.locator('.project-body').evaluate('(el)=>getComputedStyle(el).transform')
          buttontransform=await link.evaluate('(el)=>getComputedStyle(el).transform')
          assert bodytransform=='none' and buttontransform=='none',f'{width} moving text or actions'
          await page.keyboard.press('Tab')
          await link.focus()
          outline=await link.evaluate('(el)=>getComputedStyle(el).outlineStyle')
          assert outline!='none',f'{width} missing link focus outline'
        # Existing mode switch and responsive menu remain interactive.
        await page.evaluate('window.scrollTo(0,0)')
        if mobile:
          menu=page.locator('#menuBtn')
          await menu.click()
          assert await menu.get_attribute('aria-expanded')=='true'
          await page.locator('#mobilePanel a[href="#projects"]').first.evaluate("el => { el.addEventListener('click', e => e.preventDefault(), { capture: true, once: true }); el.click(); }")
          assert await menu.get_attribute('aria-expanded')=='false'
        else:
          toggle=page.locator('[data-theme-switch]').first
          if await toggle.is_visible():
            old=await page.evaluate('document.documentElement.dataset.theme')
            await toggle.click()
            new=await page.evaluate('document.documentElement.dataset.theme')
            assert old != new, (width,old,new)
        await page.screenshot(path=str(root.parent/f'Portfolio_V34_{width}_Review.png'),full_page=True,animations='disabled')
        findings.append({'width':width,'data':data,'showAll':allcount,'filterResults':filtered,'hoverBefore':before,'hoverAfter':after,'errors':messages[:8]})
      finally:
        await context.close()
    # reduced motion and theme controls regression
    ctx=await browser.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce')
    page=await ctx.new_page();await setup(page)
    await page.set_content(inline_document(),wait_until='domcontentloaded',timeout=30000)
    await page.wait_for_function('window.portfolioPublishedProjects && window.portfolioPublishedProjects.length > 6',timeout=15000)
    card=page.locator('#publicProjectsGrid article.project:visible').first
    await card.scroll_into_view_if_needed();await card.hover();await page.wait_for_timeout(250)
    reduced_transform=await card.evaluate('(el)=>getComputedStyle(el).transform')
    assert reduced_transform=='none',f'reduced motion: {reduced_transform}'
    for theme in ('light','dark'):
      for palette in ('solara','blue','orange','mint','monochrome','wine','agency','galactic','alpine'):
        await page.evaluate('''([theme,palette]) => {const r=document.documentElement;r.dataset.theme=theme;r.dataset.palette=palette}''',[theme,palette]);await page.wait_for_timeout(50)
        result=await page.evaluate('''() => {const e=document.querySelector('#publicProjectsGrid article.project:not([hidden])');return {card:getComputedStyle(e).backgroundColor,text:getComputedStyle(e.querySelector('h3')).color,button:getComputedStyle(e.querySelector('.solara-case-link')).backgroundColor}}''')
        if result['card']=='rgba(0, 0, 0, 0)': raise AssertionError(f'transparent card for {theme}/{palette}')
    findings.append({'reducedMotion':reduced_transform,'themesTested':18})
    await ctx.close();await browser.close()
    print(json.dumps(findings,indent=2))

if __name__=='__main__':asyncio.run(test())
