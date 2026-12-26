import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dedupeDeliveryCss} from './optimize-delivery.mjs';
test('delivery CSS retains later cascade position and conditional rules',()=>{
 const css='.x{color:red}.y{color:blue}.x{color:red}@media(max-width:600px){.x{color:red}}';
 assert.equal(dedupeDeliveryCss(css),'.y{color:blue}.x{color:red}@media(max-width:600px){.x{color:red}}');
 assert.equal(dedupeDeliveryCss('@layer a{.x{color:red}}@layer b{.x{color:red}}'),'@layer a{.x{color:red}}@layer b{.x{color:red}}');
});
test('support pages skip unneeded full project requests and page-only scripts',()=>{
 for(const page of ['profile.html','certifications.html','contact.html']){
  const html=fs.readFileSync('public/'+page,'utf8');
  assert.ok(html.includes('if (!document.getElementById("publicProjectsGrid") && !document.getElementById("featured-work")) return;'));
  assert.ok(!html.includes('src="youtube-gallery.js'));
  assert.ok(!html.includes('src="homepage-stats.js'));
  assert.ok(html.includes('id="aiLauncher"'));
 }
});
test('AI status request starts when the assistant is opened, not at startup',()=>{
 const chat=fs.readFileSync('public/portfolio-chat.js','utf8');
 assert.ok(chat.includes('void ensureAvailability();'));
 assert.equal(chat.split('window.PortfolioAI.status()').length,2);
});
test('cached appearance unlocks first paint while fresh profile still revalidates',()=>{
 const bootstrap=fs.readFileSync('public/site-palette-bootstrap.js','utf8');
 const motion=fs.readFileSync('public/portfolio-motion.js','utf8');
 assert.ok(bootstrap.includes('hasCachedAppearance = true'));
 assert.ok(bootstrap.includes('refreshAppearance().finally'));
 assert.ok(motion.includes('!window.PortfolioSitePalette?.hasCachedAppearance'));
});
