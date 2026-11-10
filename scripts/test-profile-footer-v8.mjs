import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const html=read('public/index.html');
const css=read('styles/modules/portfolio-profile-footer-v8.css');
const js=read('public/profile-card-motion.js');
const manifest=JSON.parse(read('styles/manifest.json')).bundles;
test('portrait preserves editable image and fallback and adds decorative layer',()=>{
 assert.match(html,/id="publicProfileImage"/);
 assert.match(html,/id="publicProfilePlaceholder"/);
 assert.match(html,/class="profile-portrait-halo" aria-hidden="true"/);
 assert.match(html,/class="profile-portrait-topline" aria-hidden="true"/);
 assert.match(css,/object-fit:contain!important/);
 assert.match(css,/var\(--site-accent/);
});
test('footer has one hero CTA and one compact owner portal',()=>{
 assert.equal((html.match(/class="container footer-contact-band"/g)||[]).length,1);
 assert.equal((html.match(/class="admin-login footer-admin-card"/g)||[]).length,1);
 assert.match(css,/min-height:0!important/);
 assert.match(html,/class="footer-contact-action" href="#contact"/);
});
test('responsive, reduced-motion and theme contracts',()=>{
 assert.match(css,/@media\(max-width:560px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/html\[data-palette\]/);
 assert.match(js,/pointerType!=='mouse'/);
 assert.match(js,/requestAnimationFrame/);
 assert(!js.includes('innerHTML'));
 assert.deepEqual(manifest['portfolio-home.css'].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-5,-1),['portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
 assert.match(html,/src="profile-card-motion\.js(?:\?v=[0-9a-f]+)?" defer/);
});

