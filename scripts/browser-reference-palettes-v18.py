"""Offline Chromium verification of the actual compiled stylesheet for each palette and mode.
This avoids probing the live site or user data. Navigation to file:// is blocked here;
set_content + add_style_tag tests the browser's computed CSS instead.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
colors={
 'galactic': {'dark':('#0f1a2f','#2ce6d6'),'light':('#e9e9f0','#086e6b')},
 'alpine': {'dark':('#1a2032','#f9b17a'),'light':('#f5f5fa','#9e5124')},
}
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 checks=0
 for surface in ('public','owner'):
  css=(root/'public'/('portfolio-owner.css' if surface=='owner' else 'portfolio-home.css')).read_text()
  for palette in colors:
   for mode in ('light','dark'):
    page=browser.new_page(viewport={'width':390 if surface=='owner' else 1280,'height':780})
    page.set_content(f'<html data-palette="{palette}" data-theme="{mode}"><body class="{"owner-body" if surface=="owner" else "public-body"}"><main id="adminPanel" class="admin-panel"><div class="admin-top"></div><div class="project" id="test-card">Test card</div><button class="btn btn-primary">Continue</button></main></body></html>')
    page.add_style_tag(content=css)
    result=page.evaluate('''() => {let css=getComputedStyle(document.body);let btn=getComputedStyle(document.querySelector('.btn-primary'));return {bg:css.getPropertyValue('--'+(document.body.classList.contains('owner-body')?'admin-bg':'site-bg')).trim(),accent:css.getPropertyValue('--'+(document.body.classList.contains('owner-body')?'admin-primary':'site-accent')).trim(),buttonColor:btn.color}}''')
    expected_bg,expected_accent=colors[palette][mode]
    assert result['bg'].lower()==expected_bg, (surface,palette,mode,result,expected_bg)
    assert result['accent'].lower()==expected_accent,(surface,palette,mode,result,expected_accent)
    print(surface,palette,mode,result)
    checks+=1
    page.close()
 browser.close()
 print(f'{checks} computed-style browser checks passed')
