'use strict';
// Public media is synthetic in layout tests. No request to the live storage CDN is necessary.
// Page-specific routes (e.g. broken-image tests) still take precedence over this context route.
const {test:base,expect}=require('@playwright/test');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3uoAAAAASUVORK5CYII=','base64');
const isPublicMedia=url=>{
 try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='hotysnqorkqbiconjskl.supabase.co'&&u.pathname.startsWith('/storage/v1/object/public/portfolio-media/');}catch{return false;}
};
async function installMediaFixtures(context){
 await context.route(url=>isPublicMedia(url.href),route=>{
  if(route.request().resourceType()==='image')return route.fulfill({status:200,contentType:'image/png',body:PNG,headers:{'Cache-Control':'public, max-age=86400','Access-Control-Allow-Origin':'*'}});
  return route.abort();
 });
 return context;
}
async function newFixtureContext(browser,options){return installMediaFixtures(await browser.newContext({...options,serviceWorkers:'block'}));}
const test=base.extend({context:async({context},use)=>{await installMediaFixtures(context);await use(context);}});
module.exports={test,expect,newFixtureContext,installMediaFixtures,isPublicMedia};
