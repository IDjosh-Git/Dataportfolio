import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = p => fs.readFileSync(p,'utf8');
const manifest = JSON.parse(read('styles/manifest.json')).bundles;
const shared=read('public/skills-taxonomy.js');
const style=read('styles/modules/skills-studio-2026.css');
const home=read('public/index.html');
const owner=read('public/owner.html');
const control=read('public/owner-skills.js');
const context={window:{}};
vm.runInNewContext(shared,context);
const api=context.window.PortfolioSkills;
test('canonical shared categories have distinct color tone and stable custom fallback',()=>{
 const tones=Object.keys(api.categories).map(key=>api.info(key).tone);
 assert.equal(tones.length,7);
 assert.equal(new Set(tones).size,7);
 assert.equal(api.info('Custom specialist category').tone,api.info('Custom specialist category').tone);
 assert.equal(api.infer('Power BI'),'Business intelligence & reporting');
 assert.equal(api.infer('SQL'),'Data preparation & engineering');
 assert.equal(api.infer('DAX'),'Analytics & modeling');
 assert.equal(api.icon('code'),'⌘');
 assert.equal(api.icon('<svg>'),'');
});
test('public cards preserve CMS fields and category classification',()=>{
 assert.match(home,/skills-taxonomy\.js/);
 assert.match(home,/PortfolioSkills\.infer\(name\)/);
 assert.match(home,/group\.dataset\.skillTone = window\.PortfolioSkills\.info\(category\)\.tone/);
 for(const text of ['descriptions?.[name]','metadata?.[name]','skill-industry-group','skill-industry-item']) assert(home.includes(text));
 assert.match(home,/group\.append\(header, items\)/);
});
test('admin uses the same tones and retains owner-only verified Supabase writes',()=>{
 assert(owner.includes('skills-taxonomy.js'));
 assert(owner.includes('id="skillsCount"') && owner.includes('id="skillsCategoryCount"'));
 assert(control.includes('taxonomy.infer'));
 assert(control.includes('Preserve pre-existing/custom categories'));
 assert(home.includes('PortfolioSkills.icon(meta?.icon_key)'));
 assert(control.includes('row.dataset.skillTone = taxonomy.info(category).tone'));
 assert(control.includes('data || data.length !== 1'));
 for(const field of ['skills: names','skill_descriptions: descriptions','skill_metadata: metadata']) assert(control.includes(field));
 assert.match(control,/\.eq\('id', 'main'\)/);
});
test('one final CSS layer owns both routes with seven palettes and reduced-motion handling',()=>{
 for(const key of ['portfolio-home.css','portfolio-owner.css']){
  assert(manifest[key].includes('skills-studio-2026.css'));
  if (key === 'portfolio-owner.css') assert.deepEqual(manifest[key].slice(-4,-1), ['portfolio-premium-foundation-2026.css','portfolio-premium-admin-2026.css','portfolio-premium-v12.css']);
  else assert.deepEqual(manifest[key].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-6,-1), ['portfolio-premium-public-2026.css','portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
  assert(read('public/'+key).includes('/* --- skills-studio-2026.css --- */'));
 }
 for(const tone of ['bi','engineering','modeling','professional','frontend','backend','tools']) assert(style.includes(`[data-skill-tone="${tone}"]`));
 assert.match(style,/prefers-reduced-motion:reduce/);
 assert.match(style,/skills-layout\s*\{/);
 assert(!read('styles/modules/skills-bio.css').includes('.skill-industry-group'));
 assert(!read('styles/modules/portfolio-sections-premium.css').includes('#publicSkillsGrid'));
});

