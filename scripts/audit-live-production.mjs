/** Read-only live verification, no authentication or mutations. */
import {chromium} from 'playwright';
import fs from 'node:fs';
const origin='https://idjoshportfolio.vercel.app';
const dir='reports/live-audit';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const summary=[];let failed=false;
try{
 for(const [device,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  const page=await context.newPage();
  const routes=['/','/profile.html','/projects.html','/certifications.html','/contact.html','/videos.html','/questions.html'];
  for(let i=0;i<routes.length;i++){
   const route=routes[i],errors=[];
   const listener=e=>errors.push(e.message);
   page.on('pageerror',listener);
   try{
    const response=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:30000});
    await page.locator('body').waitFor({state:'visible',timeout:10000});
    await page.waitForTimeout(1500);
    if(route==='/projects.html'){
     const href=await page.locator('#publicProjectsGrid a[href*="case-study.html?id="]').first().getAttribute('href',{timeout:10000}).catch(()=>null);
     if(href&&!routes.some(x=>x.startsWith('/case-study.html?')))routes.push(new URL(href,origin).pathname+new URL(href,origin).search);
    }
    const info=await page.evaluate(()=>({title:document.title,width:document.documentElement.scrollWidth,viewport:innerWidth,header:!!document.querySelector('.editorial-site-header'),footer:!!document.querySelector('.editorial-site-footer'),imageCount:document.images.length,optimizedImages:[...document.images].filter(i=>i.currentSrc.includes('/_vercel/image')).length,brokenImages:[...document.images].filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth&&!i.hidden).length}));
    const file=device+'-'+(route==='/'?'home':route.split('?')[0].replace('/','').replace('.html',''));
    await page.screenshot({path:dir+'/'+file+'.png',fullPage:true,timeout:20000});
    const result={device,route,status:response?.status(),...info,errors};
    summary.push(result);console.log(JSON.stringify(result));
    if(!response?.ok()||!info.header||!info.footer||info.width>info.viewport+8||errors.length)failed=true;
   }catch(err){failed=true;summary.push({device,route,error:String(err)});console.error(device,route,String(err));}
   finally{page.off('pageerror',listener);}
  }
  await context.close();
 }
}finally{await browser.close();fs.writeFileSync(dir+'/browser-summary.json',JSON.stringify(summary,null,2));}
if(failed)process.exitCode=1;
