import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('public/owner.html','utf8');
const code=['public/owner.html','public/owner-about.js','public/owner-headings.js','public/owner-skills.js','public/owner-homepage-editor.js','public/owner-homepage-stats.js','public/owner-youtube.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const matchIds=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const forms=['loginForm','profileForm','aboutEditorForm','homepageEditorForm','homepageStatsForm','headingsEditorForm','skillsEditorForm','projectForm','youtubeChannelForm','ownerVideoForm','studioServicesForm'];
test('unique DOM identifiers, valid tab to page links and no competing editor forms',()=>{
 assert.equal(matchIds.length,new Set(matchIds).size,'duplicate DOM IDs');
 const tabs=[...html.matchAll(/role="tab"[^>]*aria-controls="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(tabs.length,12,'all workspace sections need a tab');
 for(const target of tabs) assert(matchIds.includes(target),`missing tabpanel: ${target}`);
 for(const form of forms){assert(matchIds.includes(form),`missing form: ${form}`);assert(code.includes(`'${form}'`)||code.includes(`"${form}"`),`missing editor controller: ${form}`);}
 for(const key of ['aboutTitleEditor','aboutBioEditor','projectForm','profilePicture','homeFeaturedProject','youtubeVideoUrl'])assert(matchIds.includes(key),`${key} missing`);
});
test('dedicated Homepage / About editors own shared fields, section editor only owns extra copy',()=>{
 const headings=fs.readFileSync('public/owner-headings.js','utf8');
 for(const key of ['hero.title','hero.highlight','hero.subtitle','hero.workButton','hero.contactButton','about.title','about.subtitle'])assert(headings.includes(`'${key}'`),`missing canonical ownership filter ${key}`);
 assert(html.includes('Section titles &amp; microcopy'));
 assert(html.includes('Hero headline · highlighted line'));
 assert(html.includes('About section headline'));
});
test('project writes verify affected rows; duplicate project edits reuse same identity',()=>{
 assert(html.includes('.update(payload)\n        .eq("id", editingProject.id)\n        .select("id")'));
 assert(html.includes('.delete()\n    .eq("id", projectId)\n    .select("id")'));
 assert(!html.includes('id="projectReviewRating"'),'obsolete manual rating editor returned');
 assert(!html.includes('review_rating: rating'),'legacy scores must not be overwritten');
 assert(html.includes('newlyUploaded.push(coverPath)'));
 assert(html.includes('!persisted && newlyUploaded.length'));
 assert(html.includes('switchAdminTab("project")'));
});
test('single final admin styling, old layers retired and appearance shortcut targets a real control',()=>{
 const manifest=JSON.parse(fs.readFileSync('styles/manifest.json','utf8')).bundles;
 assert.deepEqual(manifest['portfolio-owner.css'].slice(-5,-1),['auth-appearance-studio-2026.css','portfolio-premium-foundation-2026.css','portfolio-premium-admin-2026.css','portfolio-premium-v12.css']);
 for(const file of ['owner-modern.css','owner-console.css','owner-redesign.css'])assert(!fs.existsSync('styles/modules/'+file),`${file} still present`);
 const shortcut=fs.readFileSync('public/admin-studio-saas.js','utf8');
 assert(shortcut.includes("section.closest('.admin-appearance-editor')"));
 assert(!html.includes('data-theme-switch'));
 assert(html.includes('id="adminAppearanceSlot"'));
});
