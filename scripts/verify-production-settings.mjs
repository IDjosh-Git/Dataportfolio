import {chromium} from 'playwright';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
const site='https://idjoshportfolio.vercel.app';
const cdn='https://portfolio-media.esoterikjoshua-801.workers.dev';
const manifest=[{"hash":"543accd875433461faf1170ad9a6e2b8","mime":"image/webp","path":"/assets/hero-analytics-workspace.webp","size":89764,"sha256":"8ffee8ccb206d512181c132dfa3cf816f45f20bb50e4ba3d96687d19e1d58da7"},{"hash":"86cd67ba2a55caa00fa12650ca665a8d","mime":"image/webp","path":"/assets/hero-workspace.webp","size":55960,"sha256":"21130abd84195f187cd39118aeb71982b666c34f37b97f9a24a2289ad0f0d8fe"},{"hash":"20f19311fbb3af6878e0bbc42b479731","mime":"image/webp","path":"/assets/josh-loader-logo.webp","size":27698,"sha256":"a69543aebb68554104a392836c0c9390444e8b973fe8b5563e39e9f26525e30b"},{"hash":"5ae3b777d1b6135082d5a23e3dbb5f3f","mime":"image/png","path":"/assets/pwa-icon-192.png","size":18752,"sha256":"cb78b7d2b5cb3a8f2b38edc422296f6ae86f0702d6f354da3d5fb495ece88c3a"},{"hash":"c7f6c61b2eedd33ddebe81957808df01","mime":"image/png","path":"/published/0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79.png","size":77,"sha256":"0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79"},{"hash":"f4c9f6c1e439f2155aff9f4559173a05","mime":"image/png","path":"/published/c9e4a51c6a7a3f163541b3ab8e9a3d61d9b8e6b5f5becf1eb7dcd6f395c3e0f4.png","size":458498,"sha256":"c9e4a51c6a7a3f163541b3ab8e9a3d61d9b8e6b5f5becf1eb7dcd6f395c3e0f4"}];
let failures=[];
for(const x of manifest){
 const r=await fetch(cdn+x.path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
 const b=Buffer.from(await r.arrayBuffer());
 const ok=r.status===200&&r.headers.get('content-type')?.split(';')[0]===x.mime&&b.length===x.size&&createHash('sha256').update(b).digest('hex')===x.sha256;
 console.log('LIVE_CDN '+x.path+' HTTP '+r.status+' verified='+ok);if(!ok)failures.push(x.path);
}
await fs.mkdir('reports/settings-verification',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:360,height:800}});
 // Test the production HTML/CSS in an isolated synthetic owner view. All API calls,
 // storage writes and authentication requests are blocked. No session is forged.
 await context.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.method()!=='GET')return route.abort();
  if(u.origin===site&&u.pathname==='/owner.html'){
   const response=await route.fetch();
   const body=(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
   if(!body.includes('storageArchiveMetric'))throw Error('Production Settings release missing');
   return route.fulfill({response,body});
  }
  if(u.origin===site&&/\.(css|woff2|webp|png|jpg|svg|ico|js)$/.test(u.pathname))return route.continue();
  if(u.hostname==='hotysnqorkqbiconjskl.supabase.co'&&u.pathname.startsWith('/rest/v1/portfolio_profile'))return route.fulfill({json:[{active_palette:'teal',site_copy:{'appearance.mode':'dark'}}]});
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')return route.continue();
  return route.abort();
 });
 const page=await context.newPage();
 await page.goto(site+'/owner.html',{waitUntil:'domcontentloaded'});
 await page.addScriptTag({url:site+'/site-palette-bootstrap.js'});
 await page.evaluate(async()=>{
  await window.PortfolioSitePalette.ready;
  const $=id=>document.getElementById(id);
  document.documentElement.dataset.studioStartup='ready';
  $('authPanel').classList.add('hidden');$('adminPanel').classList.remove('hidden');
  document.querySelectorAll('.tab-page').forEach(el=>{el.hidden=el.id!=='panel-settings';el.classList.toggle('active',el.id==='panel-settings');});
  for(const id of ['manualCloudMediaCard','drivePrivateCard','storageConnect','storageDisconnect','storageRefresh','studioRefresh']){const el=$(id);if(el){el.hidden=true;el.classList.add('hidden');}}
  const card=$('storageAutomationCard');card.hidden=false;card.classList.remove('hidden');
  $('storagePrivateActions').disabled=false;
  const values={storageArchiveMetric:'2 / 82',storageBackupMetric:'2026-12-30',storageMaintenanceMetric:'Automatic',storageMaintenanceDetails:'Last run: verified in production (sample display)',storageAutomationStatus:'Google Drive automatically authenticated. Automatic maintenance enabled.',storageQuota:'Available within the free Google allowance: 13.42 GiB (64 MiB safety reserve).',studioApiIndicator:'Owner verified',studioDeploySettingsStatus:'Server route reachable',workspaceAutoRefreshStatus:'Workspace automatically refreshed. Editing forms are preserved.'};
  for(const [id,value] of Object.entries(values))if($(id))$(id).textContent=value;
  const li=document.createElement('li');li.textContent='Example project archive.pdf — 456 KiB';$('storageFileList').append(li);
 });
 for(const width of [320,360,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  for(const mode of ['light','dark']){
   await page.evaluate(({mode})=>{const root=document.documentElement;root.dataset.adminMode=mode==='light'?'dark':'light';window.PortfolioSitePalette.apply('teal');window.PortfolioSitePalette.applyMode(mode,true);root.dataset.studioStartup='ready';},{mode});
   await page.evaluate(()=>document.fonts.ready);
   const m=await page.evaluate(()=>{
    const root=document.documentElement,panel=document.querySelector('#panel-settings'),rect=panel.getBoundingClientRect();
    const metrics=[...panel.querySelectorAll('.settings-summary article,.studio-setting-card:not([hidden]),#storagePrivateActions input:not([type=checkbox]),#storagePrivateActions select,#storagePrivateActions button:not([hidden])')].filter(e=>e.getClientRects().length>0).map(e=>({tag:e.id||e.className||e.tagName,right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left,scroll:e.scrollWidth,client:e.clientWidth}));
    return {rootWidth:root.scrollWidth,viewport:innerWidth,panelWidth:rect.width,panelRight:rect.right,summaryColumns:getComputedStyle(panel.querySelector('.settings-summary')).gridTemplateColumns,cardColumns:getComputedStyle(panel.querySelector('.studio-settings-grid')).gridTemplateColumns,overflow:metrics.filter(x=>x.right>innerWidth+1||x.left<-1||x.scroll>x.client+3),visible:rect.height>0};
   });
   const ok=m.visible&&m.rootWidth<=width+1&&m.panelRight<=width+1&&!m.overflow.length;
   console.log('SETTINGS_QA '+JSON.stringify({width,mode,ok,...m}));if(!ok)failures.push(width+' '+mode);
   if([360,768,1440].includes(width)&&mode==='dark'){
    await page.locator('#panel-settings').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,Math.max(0,document.querySelector('#panel-settings').getBoundingClientRect().top+scrollY-12)));
    const png=await page.screenshot({path:'reports/settings-verification/'+width+'-dark.png',fullPage:false});
    const jpg=await page.screenshot({type:'jpeg',quality:35,fullPage:false});
    const enc=jpg.toString('base64');for(let i=0;i<enc.length;i+=18000)console.log('SETTINGS_IMAGE '+width+' '+i+' '+enc.slice(i,i+18000));
   }
  }
 }
}finally{await browser.close();}
if(failures.length){console.error('QA_FAILED '+JSON.stringify(failures));process.exitCode=1;}
