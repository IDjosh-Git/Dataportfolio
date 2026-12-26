const {test,expect}=require('@playwright/test');
test('all 24 sign-in presets render in light and dark at mobile and desktop widths',async({page})=>{
 test.setTimeout(180000);
 await page.route('**/owner.html',async route=>{const response=await route.fetch();const body=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');await route.fulfill({response,body});});
 await page.route('**/rest/v1/portfolio_profile?**',route=>route.fulfill({json:[]}));
 await page.goto('http://127.0.0.1:4173/owner.html');
 await page.addScriptTag({url:'/site-palette-bootstrap.js'});
 await page.evaluate(async()=>{await window.PortfolioSitePalette.ready;document.documentElement.dataset.studioStartup='ready';});
 const keys=await page.evaluate(()=>window.PortfolioSitePalette.registry.map(x=>x.key));
 expect(keys).toHaveLength(24);
 for(const width of [320,390,1440]){
  await page.setViewportSize({width,height:800});
  for(const key of keys)for(const mode of ['light','dark']){
   const result=await page.evaluate(({key,mode})=>{
    const api=window.PortfolioSitePalette;const root=document.documentElement;root.dataset.adminMode=mode==='light'?'dark':'light';api.apply(key);api.applyMode(mode,true);
    const box=document.querySelector('#authPanel');const input=document.querySelector('#loginPassword');const submit=document.querySelector('#ownerSignIn');const rect=box.getBoundingClientRect();const p=api.resolveTheme(key,{},mode);
    const rgb=x=>'rgb('+[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)).join(', ')+')';
    const field=document.querySelector('#loginEmail'),wrap=field.closest('.auth-field-wrap');const fieldStyle=getComputedStyle(field);const fieldBg=getComputedStyle(wrap).backgroundColor;
    return {fieldFg:fieldStyle.webkitTextFillColor||fieldStyle.color,expectedFg:rgb(p.surfaceText),fieldBg,right:rect.right,left:rect.left,width:root.scrollWidth,visible:input.getBoundingClientRect().height>0,mode:root.dataset.authMode,actual:getComputedStyle(submit).backgroundColor,expected:rgb(p.primary),form:getComputedStyle(document.querySelector('.auth-content')).backgroundColor,surface:rgb(p.surface)};
   },{key,mode});
   expect(result.fieldFg,key+' '+mode+' input text').toBe(result.expectedFg);expect(result.fieldBg,key+' '+mode+' input surface').toBe(result.surface);expect(result.mode,key).toBe(mode);expect(result.actual,key).toBe(result.expected);expect(result.form,key).toBe(result.surface);expect(result.visible,key).toBe(true);expect(result.left,key).toBeGreaterThanOrEqual(-1);expect(result.right,key).toBeLessThanOrEqual(width+1);expect(result.width,key).toBeLessThanOrEqual(width+1);
  }
 }
});
