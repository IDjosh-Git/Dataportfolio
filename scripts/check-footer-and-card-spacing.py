from playwright.sync_api import sync_playwright
from pathlib import Path
from bs4 import BeautifulSoup
import json
base=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((base/'public/index.html').read_text(),'html.parser')
footer=soup.select_one('footer.public-footer')
grid=soup.select_one('#publicProjectsGrid')
# Inlined real bundled CSS and real page fragments: no network or backend requests.
css=(base/'public/portfolio-home.css').read_text()
fixture='<html data-palette="solara" data-theme="dark"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+'</style></head><body><main><div class="container"><section id="projects"><h2>Selected work</h2>'+str(grid)+'</section></div></main>'+str(footer)+'</body></html>'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':860})
 page.set_content(fixture,wait_until='domcontentloaded',timeout=25000)
 out=[]
 d=base/'docs'/'footer-card-previews';d.mkdir(parents=True,exist_ok=True)
 for theme in ('dark','light'):
  for palette in ('solara','wine','agency','blue','orange'):
   for width in (360,768,1280):
    page.set_viewport_size({'width':width,'height':860})
    page.evaluate('([t,p])=>{document.documentElement.dataset.theme=t;document.documentElement.dataset.palette=p}',[theme,palette])
    info=page.evaluate('''()=>{
      const cover=document.querySelector('#publicProjectsGrid .project-cover');
      const card=cover.closest('.project');
      const footer=document.querySelector('footer.public-footer');
      const content=footer.querySelector('.footer');
      const brand=footer.querySelector('.footer-brand');
      const links=footer.querySelector('.footer-links');
      const bg=e=>getComputedStyle(e).backgroundColor;
      return {coverPadding:getComputedStyle(cover).padding,coverWidth:Math.round(cover.getBoundingClientRect().width),cardWidth:Math.round(card.getBoundingClientRect().width),footerBackground:getComputedStyle(footer).backgroundImage,footerContentBg:bg(content),brandBg:bg(brand),navBg:bg(links),footerPseudo:getComputedStyle(footer,'::before').content,hasOverflow:document.documentElement.scrollWidth>innerWidth+1};
    }''')
    assert info['coverPadding']=='0px',f'cover padding remains {info}'
    assert info['footerContentBg']=='rgba(0, 0, 0, 0)',f'footer overlay remains {info}'
    assert info['brandBg']=='rgba(0, 0, 0, 0)',f'brand overlay remains {info}'
    assert info['navBg']=='rgba(0, 0, 0, 0)',f'nav overlay remains {info}'
    assert info['footerPseudo']=='none',f'pseudo overlay remains {info}'
    assert 'gradient' in info['footerBackground'],f'footer no gradient {info}'
    assert not info['hasOverflow'],f'overflow {theme}/{palette}/{width}'
    out.append({'theme':theme,'palette':palette,'width':width,'result':'passed'})
    if (theme,palette,width) in [('dark','solara',1280),('light','wine',1280),('dark','solara',360)]:
      page.locator('footer.public-footer').screenshot(path=str(d/f'footer_{palette}_{theme}_{width}.png'),timeout=15000)
      page.locator('#publicProjectsGrid').screenshot(path=str(d/f'project_cards_{palette}_{theme}_{width}.png'),timeout=15000)
 page.close();browser.close()
 print(json.dumps({'passed':len(out),'preview_dir':str(d),'sample':out[:2]}))
