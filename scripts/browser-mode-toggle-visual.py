"""Focused offline visual/geometry coverage for the production admin mode selector."""
from pathlib import Path
import re, json
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
html=(ROOT/'public/owner.html').read_text()
css=(ROOT/'public/portfolio-owner.css').read_text()
match=re.search(r'<div class="admin-default-modes".*?</div>',html,flags=re.S)
assert match, 'mode selector missing'
fragment=match.group(0)
issues=[]
count=0
preview=Path('/mnt/data/Idowu_Portfolio_Admin_Mode_Toggle_Preview.png')
dark_preview=Path('/mnt/data/Idowu_Portfolio_Admin_Mode_Toggle_Dark_Preview.png')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':600},reduced_motion='reduce')
    page.set_content(f'<html data-palette="wine" data-theme="dark"><head><style>{css}</style></head><body class="owner-body"><section id="adminPanel" class="owner-panel admin-panel"><div class="admin-appearance-editor"><div class="admin-appearance-description"><strong>Website theme</strong><small>Default for every device</small></div><div class="admin-appearance-controls">{fragment}</div><small>Changes are published for new visitors.</small></div></section></body></html>',wait_until='domcontentloaded')
    for palette in ['wine','blue','orange','solara','agency']:
        for mode in ['dark','light']:
            for width in [320,390,1280]:
                page.set_viewport_size({'width':width,'height':600})
                page.evaluate('''({palette,mode})=>{document.documentElement.dataset.palette=palette;document.documentElement.dataset.theme=mode;const t=document.querySelector('.admin-default-modes');t.dataset.mode=mode;t.querySelectorAll('button').forEach(b=>{const a=b.dataset.siteModeChoice===mode;b.dataset.active=String(a);b.setAttribute('aria-pressed',String(a))})}''',{'palette':palette,'mode':mode})
                m=page.evaluate('''()=>{const t=document.querySelector('.admin-default-modes'),s=t.querySelector('.admin-mode-slider'),b=t.querySelector('button[data-active="true"]');const tr=t.getBoundingClientRect(),sr=s.getBoundingClientRect(),br=b.getBoundingClientRect();return {overflow:document.documentElement.scrollWidth-innerWidth,track:tr.width,slider:sr.width,button:br.width,delta:Math.abs(sr.x-br.x),color:getComputedStyle(b).color,bg:getComputedStyle(s).backgroundImage}}''')
                count+=1
                if m['overflow']>2 or abs(m['slider']-m['button'])>8 or m['delta']>6 or not m['bg'].startswith('linear-gradient'):
                    issues.append([palette,mode,width,m])
                if palette=='solara' and mode=='light' and width==1280:
                    page.locator('.admin-appearance-editor').screenshot(path=str(preview))
                if palette=='solara' and mode=='dark' and width==1280:
                    page.locator('.admin-appearance-editor').screenshot(path=str(dark_preview))
    page.close();browser.close()
print(json.dumps({'cases':count,'issues':issues[:8],'preview_created':preview.exists()}))
if issues:raise SystemExit(1)
