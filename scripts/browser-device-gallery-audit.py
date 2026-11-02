"""Offline Chromium layout and interaction audit; synthetic video data, no production writes."""
import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent.parent
OUTPUT=R/'docs'/'youtube-responsive-audit.json'
PREVIEW=R/'docs'/'youtube-previews'
PREVIEW.mkdir(parents=True,exist_ok=True)
PALETTES=['wine','blue','orange','solara','agency']
MODES=['dark','light']
WIDTHS=[280,320,360,390,430,600,768,1024,1280,1600]
PAGES={'index.html':'portfolio-home.css','case-study.html':'portfolio-case.css','questions.html':'portfolio-questions.css','owner.html':'portfolio-owner.css','reset-password.html':'portfolio-reset.css'}
VIDEOS=[{'youtube_id':f'AbcdefGhi{n:02d}','title':f'{title} — practical reporting and analysis','description':'A hands-on walkthrough of analytics techniques, dashboards, clean modeling and practical decisions for teams.','category':cat,'is_published':True} for n,(title,cat) in enumerate([('Power BI storytelling','Power BI'),('Excel to interactive reports','Tutorials'),('DAX measures made useful','Power BI'),('Data modeling essentials','Data Engineering'),('Dashboard performance','Tutorials'),('Visual analytics for teams','Power BI'),('Better SQL queries','Data Engineering')])]
def html_fixture(page,bundle):
 html=(R/'public'/page).read_text()
 html=re.sub(r'<script\b[^>]*>[\s\S]*?</script\s*>','',html,flags=re.I)
 html=re.sub(r'<link\b[^>]*>','',html,flags=re.I)
 html=html.replace('<html lang="en">','<html lang="en" data-theme="dark" data-palette="solara">',1)
 css=(R/'public'/bundle).read_text()
 return html.replace('<head>','<head><style>'+css+'\n.reveal{opacity:1!important;visibility:visible!important;transform:none!important}</style>',1)
errors=[];cases=0;interactions=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for filename,css in PAGES.items():
  page=browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1)
  page.route('**/i.ytimg.com/**',lambda route:route.abort())
  page.route('**/www.youtube-nocookie.com/**',lambda route:route.abort())
  page.set_content(html_fixture(filename,css),wait_until='domcontentloaded')
  if filename=='index.html':
   page.evaluate('(videos)=>window.PORTFOLIO_YOUTUBE={videos,channelUrl:"https://www.youtube.com/@example"}',VIDEOS)
   page.add_script_tag(content=(R/'public/youtube-gallery.js').read_text())
   page.wait_for_function("document.querySelector('#youtube').dataset.cinemaReady === 'true'",timeout=10000)
   interactions.append({'name':'7 videos loaded','pass':page.locator('.cinema-tile').count()==6 and page.locator('.cinema-feature__button').count()==1})
   page.locator('#youtubeSearch').fill('DAX')
   interactions.append({'name':'Search filters cards','pass':page.locator('.cinema-tile').count()==0 and page.locator('.cinema-feature__button').count()==1})
   page.locator('#youtubeSearch').fill('')
   page.locator('[data-cinema-view="filmstrip"]').click()
   interactions.append({'name':'Filmstrip mode','pass':page.locator('#youtubeVideoGrid').evaluate("e=>e.classList.contains('is-filmstrip')")})
   page.locator('[data-cinema-view="grid"]').click()
   interactions.append({'name':'Grid mode','pass':not page.locator('#youtubeVideoGrid').evaluate("e=>e.classList.contains('is-filmstrip')")})
   page.locator('.cinema-tile__visual').first.click()
   interactions.append({'name':'Click-to-load player','pass':page.locator('#cinemaDialog').evaluate('e=>e.open') and page.locator('#cinemaDialog iframe').count()==1})
   page.locator('#cinemaDialogClose').click()
   page.wait_for_function("!document.querySelector('#cinemaDialog').open")
   interactions.append({'name':'Modal cleans up iframe','pass':page.locator('#cinemaDialog iframe').count()==0})
  for palette in PALETTES:
   for mode in MODES:
    page.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;document.documentElement.classList.remove('site-palette-pending')}''',{'palette':palette,'mode':mode})
    for width in WIDTHS:
     page.set_viewport_size({'width':width,'height':900})
     data=page.evaluate('''()=>{
      const targets=['.site-header','#home','#projects','#what-i-do','#about','#capabilities','#youtube','#ai','#contact','.public-footer','#cinemaStage','#cinemaFeature','#cinemaQueue','#youtubeVideoGrid','.cinema-tile','.cinema-tools','#ownerApp','.owner-shell','.owner-dashboard','.qa-ai-card','.case-content-grid'];
      const seen=[];for(const sel of targets){let el=document.querySelector(sel);if(!el||el.hidden||getComputedStyle(el).display==='none')continue;const r=el.getBoundingClientRect();if(r.width>0)seen.push({selector:sel,left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width)});}
      return {documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,targets:seen,
        cards:document.querySelectorAll('#youtubeVideoGrid .cinema-tile').length,
        posterAspect:(()=>{const n=document.querySelector('.cinema-tile__visual');if(!n)return null;const r=n.getBoundingClientRect();return r.width/Math.max(1,r.height)})()};
     }''')
     issues=[]
     if data['documentWidth']>width+2:issues.append(f'page horizontal overflow +{data["documentWidth"]-width}px')
     for entry in data['targets']:
      if entry['left']<-3 or entry['right']>width+3:issues.append(f'{entry["selector"]} outside viewport: {entry["left"]}..{entry["right"]}')
     if filename=='index.html' and (data['cards']!=6 or not 1.60<(data['posterAspect'] or 0)<2.0):issues.append('gallery cards missing or thumbnail aspect wrong')
     cases+=1
     if issues:errors.append({'page':filename,'palette':palette,'mode':mode,'width':width,'issues':issues})
  if filename=='index.html':
   for palette,mode,width,key in [('solara','dark',1280,'solara_dark_desktop'),('wine','light',768,'wine_light_tablet'),('agency','dark',390,'agency_dark_mobile')]:
    page.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;}''',{'palette':palette,'mode':mode})
    page.set_viewport_size({'width':width,'height':900})
    page.locator('#youtube').screenshot(path=str(PREVIEW/f'gallery_{key}.png'),animations='disabled',timeout=16000)
  page.close()
 browser.close()
result={'cases':cases,'pages':list(PAGES),'palettes':PALETTES,'modes':MODES,'widths':WIDTHS,'interactions':interactions,'failure_count':len(errors),'sample_errors':errors[:35]}
OUTPUT.write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
if errors or not all(x['pass'] for x in interactions):raise SystemExit(1)
