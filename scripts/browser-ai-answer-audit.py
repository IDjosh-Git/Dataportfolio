#!/usr/bin/env python3
"""Offline regression test for safe, readable AI replies. Requires playwright + Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'public/portfolio-ai-format.js'
CSS = ROOT / 'public/portfolio-home.css'
SAMPLE = '''### How to improve **Power BI**

**Start with the model** and review your core measures.

- Remove unused columns
- Check *cardinality* and query costs
- Use `Performance Analyzer`

1. Validate results
2. Publish a review

```sql
SELECT SUM(revenue) FROM sales WHERE amount > 0;
```

More details: [Microsoft Learn](https://learn.microsoft.com/power-bi/).
'''

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={"width":390,"height":844})
    page.set_content('<html data-theme="dark" data-palette="wine"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main class="qa-page"><div id="qaAIAnswer"></div></main><section class="ai-window" style="width:min(340px,100%);"><div id="aiStream"><div class="ai-message bot" id="chatAnswer"></div></div></section></body></html>')
    page.add_style_tag(path=str(CSS))
    page.add_script_tag(path=str(JS))
    for width in (320,390,768,1280):
        page.set_viewport_size({"width":width,"height":844})
        for theme in ('light','dark'):
            for palette in ('wine','blue','orange','solara','agency'):
                page.evaluate('''({theme,palette,text}) => {document.documentElement.dataset.theme=theme;document.documentElement.dataset.palette=palette;window.PortfolioAIFormatting.render(document.getElementById('qaAIAnswer'), text);window.PortfolioAIFormatting.render(document.getElementById('chatAnswer'), text);}''', {'theme':theme,'palette':palette,'text':SAMPLE})
                for selector in ('#chatAnswer','#qaAIAnswer'):
                    el=page.locator(selector)
                    content=el.inner_text()
                    assert '###' not in content and '**' not in content and '```' not in content, (width,theme,palette,content)
                    assert 'How to improve Power BI' in content
                    assert el.locator('h4').count()==1
                    assert el.locator('strong').count()==2
                    assert el.locator('em').count()==1
                    assert el.locator('ul li').count()==3
                    assert el.locator('ol li').count()==2
                    assert el.locator('pre code').count()==1
                    assert el.locator('a[href="https://learn.microsoft.com/power-bi/"]').count()==1
                    assert el.evaluate('(e)=>getComputedStyle(e).whiteSpace')=='normal'
                    assert el.evaluate('(e)=>e.scrollWidth<=e.clientWidth+2'), (width,theme,palette,selector)
    # Never execute markup from a model response, including inline event handlers.
    page.evaluate('''() => { window.evilExecuted=false; window.PortfolioAIFormatting.render(document.querySelector('#chatAnswer'), '<img src=x onerror="window.evilExecuted=true"> **Safe answer** <script>window.evilExecuted=true</script>'); }''')
    assert page.evaluate('window.evilExecuted') is False
    assert page.locator('#chatAnswer img, #chatAnswer script').count() == 0
    assert '<img' in page.locator('#chatAnswer').inner_text()
    assert page.locator('#chatAnswer strong').count() == 1
    page.evaluate("text => window.PortfolioAIFormatting.render(document.querySelector('#chatAnswer'), text)", '<think>Secret internal content</think>## A heading\n\n- An item')
    assert 'Secret internal content' not in page.locator('#chatAnswer').inner_text()
    assert page.locator('#chatAnswer').inner_text().find('An item')!=-1
    print('Passed: 200 two-surface/theme/viewport cases, heading/bold/italic/lists/code/link, safe DOM rendering, no overflow.')
    browser.close()
