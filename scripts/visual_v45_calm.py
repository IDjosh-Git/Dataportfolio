"""Offline layout/paint checks of the actual built CSS; no production access."""
import asyncio,re,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).parents[1]
PALETTES='wine blue orange solara agency mint galactic alpine monochrome'.split()

def page_markup(filename,cssfile):
    html=(ROOT/'public'/filename).read_text()
    css=(ROOT/'public'/cssfile).read_text()
    html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',html,flags=re.I)
    html=re.sub(r'<link\b[^>]*rel="(?:preconnect|stylesheet)"[^>]*>','',html,flags=re.I)
    html=re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>','',html,flags=re.I)
    return html.replace('</head>','<style>'+css+'</style></head>',1)

async def main():
    report=[]
    async with async_playwright() as p:
        browser=await p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote'])
        for filename,cssfile in [('index.html','portfolio-home.css'),('owner.html','portfolio-owner.css'),('questions.html','portfolio-questions.css'),('case-study.html','portfolio-case.css')]:
            for width,height in [(1440,900),(900,900),(390,844),(320,700)]:
                ctx=await browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=width<700,has_touch=width<700,reduced_motion='reduce')
                page=await ctx.new_page();page.set_default_timeout(7500)
                await page.set_content(page_markup(filename,cssfile),wait_until='domcontentloaded',timeout=45000)
                await page.evaluate('''() => {document.documentElement.classList.remove('site-palette-pending');document.documentElement.dataset.palette='wine';document.documentElement.dataset.theme='light';document.querySelector('.site-load-indicator')?.remove();const a=document.querySelector('#authPanel'),b=document.querySelector('#adminPanel');if(a&&b){a.classList.add('hidden');b.classList.remove('hidden');}}''')
                data=await page.evaluate('''() => {
                  const style=s=>{let e=document.querySelector(s);return e?{background:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderColor,shadow:getComputedStyle(e).boxShadow,display:getComputedStyle(e).display}:null};
                  const doc=document.documentElement;
                  return {width:innerWidth,scrollWidth:doc.scrollWidth,body:style('body'),grid:style('.bg-grid'),scene:style('.home-kinetic-scene'),hero:style('#home'),footer:style('footer.public-footer'),card:style('#publicProjectsGrid > article.project, #featuredProjectCard'),studio:style('#adminPanel .studio-kpi'),header:style('.site-header .nav-shell')}
                }''')
                assert data['scrollWidth']<=width+5,(filename,width,'overflow',data['scrollWidth'])
                if filename=='index.html':
                    assert data['scene']['display']=='none',(filename,width,'old scene still visible')
                    assert data['footer'] and 'linear-gradient' in data['footer']['background'],(filename,width,'footer background')
                if filename=='owner.html':
                    assert data['body']['background']=='none',(filename,width,'studio background layering',data['body'])
                if (filename,width) in [('index.html',1440),('index.html',390),('owner.html',390)]:
                    await page.screenshot(path=str(ROOT/f'V45_{filename.removesuffix(".html")}_{width}_light.png'),full_page=False)
                report.append({'page':filename,'viewport':width,'overflow':data['scrollWidth']-width,'background':data['body']['background'][:100]})
                await ctx.close()
        # Verify palette+mode token-driven computed paint. Static CSS should not revert to a pink grid in other palettes.
        ctx=await browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
        page=await ctx.new_page();await page.set_content(page_markup('index.html','portfolio-home.css'),wait_until='domcontentloaded',timeout=45000)
        for palette in PALETTES:
            for mode in ['light','dark']:
                data=await page.evaluate('''([p,m])=>{document.documentElement.dataset.palette=p;document.documentElement.dataset.theme=m;
                  const cs=getComputedStyle(document.body),scene=getComputedStyle(document.querySelector('.home-kinetic-scene'));
                  return {palette:p,mode:m,page:cs.backgroundColor,token:cs.getPropertyValue('--site-bg').trim(),grid:scene.display,actualGrid:getComputedStyle(document.querySelector('#home .home-scene-grid')).backgroundImage}}''',[palette,mode])
                assert data['grid']=='none',(palette,mode,data)
                assert data['page']!='rgba(0, 0, 0, 0)',(palette,mode,data)
                report.append({'theme':palette,'mode':mode,'page':data['page'],'grid':data['grid']})
        await ctx.close();await browser.close()
    print(json.dumps(report,indent=2))
if __name__=='__main__':asyncio.run(main())
