const {test,expect,newFixtureContext,isPublicMedia}=require('./media-fixtures.cjs');
test('local browser fixture intercepts public storage image without contacting Supabase',async({browser})=>{
 const context=await newFixtureContext(browser,{});
 try{
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  const src='https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/public/portfolio-media/gallery/fixture.png';
  const result=await page.evaluate(async url=>{const image=new Image();image.src=url;await image.decode();return image.naturalWidth;},src);
  expect(result).toBe(1);
  expect(isPublicMedia(src)).toBe(true);
  expect(isPublicMedia('https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/sign/portfolio-media/private.png')).toBe(false);
 }finally{await context.close();}
});
