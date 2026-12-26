import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=file=>fs.readFileSync(file,'utf8');
const owner=read('public/owner.html');
const publicHome=read('public/index.html');
const publicCase=read('public/visitor-reviews.js');
const checks=[
  ['Public profile','profileForm','public/owner.html',".from(\"portfolio_profile\")",publicHome,'professional_title'],
  ['About story','aboutEditorForm','public/owner-about.js',".from('portfolio_profile')",publicHome,'about_sections'],
  ['Homepage hero + card','homepageEditorForm','public/owner-homepage-editor.js',".update(patch)",publicHome,'homepage.profileName'],
  ['Homepage quick statistics','homepageStatsForm','public/owner-homepage-stats.js',".update({homepage_stats:entries})",read('public/homepage-stats.js'),'homepage_stats'],
  ['Headings','headingsEditorForm','public/owner-headings.js',".update({site_copy:fresh",publicHome,'site_copy'],
  ['Skills','skillsEditorForm','public/owner-skills.js',"skill_metadata:metadata",publicHome,'skill_metadata'],
  ['Project creation/edit','projectForm','public/owner.html',".from(\"portfolio_projects\")",publicHome,'portfolio_projects'],
  ['YouTube channel','youtubeChannelForm','public/owner-youtube.js',"youtube_channel_url:url",read('public/youtube-gallery.js'),'youtube_channel_url'],
  ['Video editor','ownerVideoForm','public/owner-youtube.js',".from('portfolio_videos')",read('public/youtube-gallery.js'),'portfolio_videos']
];
for(const [label,id,controller,write,consumer,property] of checks){
 test(`${label} form is connected to its controller and public data source`,()=>{
  assert(owner.includes(`id="${id}"`),`${id}: missing editor`);
  const logic=read(controller);
  assert(logic.includes(write),`${id}: missing save operation`);
  assert(consumer.includes(property),`${id}: missing public binding`);
 });
}
test('Project moderation and published case-study feedback are connected',()=>{
 const moderation=read('public/admin-reviews.js');
 assert(owner.includes('id="panel-reviews"'));
 assert(moderation.includes(".from('project_reviews')"));
 assert(moderation.includes(".update({status,reviewed_at:"));
 assert(publicCase.includes('project_reviews'));
});
test('Appearance is saved in one remote update',()=>{
 const js=read('public/owner-palette.js');const boot=read('public/site-palette-bootstrap.js');
 assert(owner.includes('id="adminAppearanceSlot"'));
 assert(!owner.includes('data-theme-switch'));
 assert(js.includes("'appearance.mode': mode"));
 assert(js.includes(".update({active_palette: storagePalette, site_copy: patch, updated_at: now})"));
 assert(boot.includes("const endpoint = `${profileEndpoint}?select=active_palette,site_copy&id=eq.main`"));
 assert(!js.includes('active_theme_mode'));
});
