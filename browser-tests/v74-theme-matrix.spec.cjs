const {test,expect,newFixtureContext}=require('./media-fixtures.cjs');
test('all 30 sign-in presets render in light and dark at mobile and desktop widths',async({page})=>{
 test.setTimeout(180000);
 await page.route('**/owner.html',async route=>{const response=await route.fetch();const body=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');await route.fulfill({response,body});});
 await page.route('**/rest/v1/portfolio_profile?**',route=>route.fulfill({json:[]}));
 await page.goto('http://127.0.0.1:4173/owner.html');
 await page.addScriptTag({url:'/site-palette-bootstrap.js'});
 await page.evaluate(async()=>{await window.PortfolioSitePalette.ready;document.documentElement.dataset.studioStartup='ready';});
 const keys=await page.evaluate(()=>window.PortfolioSitePalette.registry.map(x=>x.key));
 expect(keys).toHaveLength(30);
 for(const width of [320,360,390,1440]){
  await page.setViewportSize({width,height:800});
  for(const key of keys)for(const mode of ['light','dark']){
   const result=await page.evaluate(({key,mode})=>{
    const api=window.PortfolioSitePalette;const root=document.documentElement;root.dataset.adminMode=mode==='light'?'dark':'light';api.apply(key);api.applyMode(mode,true);
    const box=document.querySelector('#authPanel');const input=document.querySelector('#loginPassword');const submit=document.querySelector('#ownerSignIn');const rect=box.getBoundingClientRect();const p=api.resolveTheme(key,{},mode);
    const rgb=x=>'rgb('+[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)).join(', ')+')';
    const login=document.querySelector('#loginForm'),loginStyle=getComputedStyle(login);const field=document.querySelector('#loginEmail'),wrap=field.closest('.auth-field-wrap');const fieldStyle=getComputedStyle(field);const fieldBg=getComputedStyle(wrap).backgroundColor;
    return {loginBg:loginStyle.backgroundColor,loginImage:loginStyle.backgroundImage,loginShadow:loginStyle.boxShadow,helpFg:getComputedStyle(document.querySelector('#loginFormHelp')).color,fieldFg:fieldStyle.webkitTextFillColor||fieldStyle.color,expectedFg:rgb(p.surfaceText),fieldBg,right:rect.right,left:rect.left,width:root.scrollWidth,visible:input.getBoundingClientRect().height>0,mode:root.dataset.authMode,actual:getComputedStyle(submit).backgroundColor,expected:rgb(p.primary),form:getComputedStyle(document.querySelector('.auth-content')).backgroundColor,surface:rgb(p.surface)};
   },{key,mode});
   expect(result.loginBg,key+' '+mode+' form surface').toBe('rgba(0, 0, 0, 0)');expect(result.loginImage,key+' '+mode+' form image').toBe('none');expect(result.loginShadow,key+' '+mode+' form shadow').toBe('none');expect(result.helpFg,key+' '+mode+' help text').toBe(result.expectedFg);expect(result.fieldFg,key+' '+mode+' input text').toBe(result.expectedFg);expect(result.fieldBg,key+' '+mode+' input surface').toBe(result.surface);expect(result.mode,key).toBe(mode);expect(result.actual,key).toBe(result.expected);expect(result.form,key).toBe(result.surface);expect(result.visible,key).toBe(true);expect(result.left,key).toBeGreaterThanOrEqual(-1);expect(result.right,key).toBeLessThanOrEqual(width+1);expect(result.width,key).toBeLessThanOrEqual(width+1);
  }
 }
});

test('real startup preserves light monochrome form surface with dark private admin preference',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.addInitScript(()=>{localStorage.setItem('portfolio-admin-appearance-v55','dark');localStorage.setItem('idowu-portfolio-published-appearance-v1',JSON.stringify({palette:'monochrome',mode:'light'}));});
 await page.route('**/rest/v1/portfolio_profile?**',route=>route.fulfill({json:[{active_palette:'monochrome',site_copy:{'appearance.mode':'light'}}]}));
 await page.goto('http://127.0.0.1:4173/owner.html');
 await page.evaluate(()=>window.PortfolioSitePalette.ready);
 await expect(page.locator('#loginForm')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(page.locator('#loginForm')).toHaveCSS('background-image','none');
 await expect(page.locator('#loginForm')).toHaveCSS('box-shadow','none');
 await expect(page.locator('.auth-content')).toHaveCSS('background-color','rgb(255, 255, 255)');
 await expect(page.locator('#loginEmail')).toHaveCSS('color','rgb(28, 32, 40)');
 await expect(page.locator('#loginForm')).not.toHaveClass(/owner-form/);
});

test('Settings control centre survives the production CSS build at six responsive widths',async({page})=>{
 await page.route('**/owner.html',async route=>{const response=await route.fetch();const body=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');await route.fulfill({response,body});});
 await page.route('**/rest/v1/portfolio_profile?**',route=>route.fulfill({json:[]}));
 await page.goto('http://127.0.0.1:4173/owner.html');
 await page.addScriptTag({url:'/site-palette-bootstrap.js'});
 await page.evaluate(async()=>{await window.PortfolioSitePalette.ready;document.documentElement.dataset.studioStartup='ready';const $=id=>document.getElementById(id);$('authPanel').classList.add('hidden');$('adminPanel').classList.remove('hidden');for(const p of document.querySelectorAll('.tab-page')){p.hidden=p.id!=='panel-settings';p.classList.toggle('active',!p.hidden);}for(const id of ['manualCloudMediaCard','drivePrivateCard','storageConnect','storageDisconnect','storageRefresh','studioRefresh']){const e=$(id);if(e){e.hidden=true;e.classList.add('hidden');}}$('storageAutomationCard').hidden=false;$('storageAutomationCard').classList.remove('hidden');$('storagePrivateActions').disabled=false;});
 for(const width of [320,360,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  const result=await page.evaluate(()=>{const q=s=>document.querySelector(s),summary=q('#panel-settings .settings-summary'),card=q('#storageAutomationCard'),grid=q('#panel-settings .studio-settings-grid'),r=card.getBoundingClientRect(),g=grid.getBoundingClientRect();return {display:getComputedStyle(summary).display,columns:getComputedStyle(summary).gridTemplateColumns.split(' ').length,cardDisplay:getComputedStyle(summary.querySelector('article')).display,cardWidth:r.width,gridWidth:g.width,rootWidth:document.documentElement.scrollWidth,summaryWidth:summary.getBoundingClientRect().width,inputs:[...card.querySelectorAll('input:not([type=checkbox]),select')].map(x=>x.getBoundingClientRect().right)};});
  expect(result.display).toBe('grid');expect(result.columns).toBe(width<=480?1:width<=780?2:3);expect(result.cardDisplay).toBe('flex');expect(Math.abs(result.cardWidth-result.gridWidth)).toBeLessThanOrEqual(2);expect(result.summaryWidth).toBeGreaterThan(0);expect(result.rootWidth).toBeLessThanOrEqual(width+1);expect(result.inputs.every(x=>x<=width+1)).toBe(true);
 }
});

test('mobile Website Appearance keeps Dark, Light and System on one row',async({page})=>{
 await page.route('**/owner.html',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  await route.fulfill({response,body});
 });
 await page.goto('http://127.0.0.1:4173/owner.html');
 await page.evaluate(()=>{
  document.documentElement.dataset.studioStartup='ready';
  document.getElementById('authPanel').classList.add('hidden');
  document.getElementById('adminPanel').classList.remove('hidden');
  const portal=document.createElement('div');
  portal.id='studioAppearancePortal';
  document.body.append(portal);
  const menu=document.getElementById('ownerPaletteMenu');
  portal.append(menu);
  menu.hidden=false;
 });
 for(const width of [320,360,390]){
  await page.setViewportSize({width,height:800});
  const buttons=await page.locator('#ownerPaletteMenu [data-site-mode-choice]').evaluateAll(items=>items.map(item=>{
   const r=item.getBoundingClientRect();
   return {mode:item.dataset.siteModeChoice,top:r.top,left:r.left,right:r.right,height:r.height};
  }));
  expect(buttons.map(x=>x.mode)).toEqual(['dark','light','system']);
  expect(buttons.every(x=>x.top===buttons[0].top&&x.left>=0&&x.right<=width&&x.height>=44)).toBe(true);
  expect(buttons[0].right).toBeLessThan(buttons[1].left);
  expect(buttons[1].right).toBeLessThan(buttons[2].left);
  console.log('Website Appearance: three buttons fit on one row at '+width+'px');
 }
});
