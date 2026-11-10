import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = file => fs.readFileSync(file,'utf8');
const manifest = JSON.parse(read('styles/manifest.json')).bundles;
const script = read('public/youtube-gallery.js');
const css = read('styles/modules/youtube-gallery-refined-2026.css');
const html = read('public/index.html');
test('one canonical gallery style and no old carousel skin',()=>{
 const old = ['youtube-carousel.css','youtube-modern.css','youtube-cinema.css'];
 for(const name of old){assert(!fs.existsSync('styles/modules/'+name));assert(!manifest['portfolio-home.css'].includes(name));}
 assert.deepEqual(manifest['portfolio-home.css'].filter(x=>!['homepage-photo-contain-v21.css','homepage-photo-fill-v22.css','contact-clarity-v23.css','premium-cards-contact-v26.css'].includes(x)).slice(-8,-1),['skills-studio-2026.css','portfolio-premium-foundation-2026.css','portfolio-premium-public-2026.css','portfolio-profile-footer-v8.css','portfolio-navigation-viewport-v9.css','homepage-kinetic-v11.css','portfolio-premium-v12.css']);
 assert(html.includes('id="youtubeVideoGrid"'));
 assert(html.includes('id="cinemaDialog"'));
 for(const name of ['wine','blue','orange','solara','agency']) assert(read('public/portfolio-home.css').includes(`data-palette="${name}"`));
});
test('responsive image-led cards do not rely on runtime masonry or pointer tilt',()=>{
 assert.match(css,/\.cinema-tile__visual\{[^}]*aspect-ratio:16\/9/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/\.cinema-feed\.is-filmstrip/);
 assert.match(css,/\.cinema-tile__inside/);
 assert.match(css,/:focus-visible/);
 assert.doesNotMatch(script,/ResizeObserver|reflowMasonry|pointermove|tilt-x|tilt-y|cinema-feature__bloom/);
 assert.match(script,/img\.loading = 'lazy'/);
 assert.match(script,/IntersectionObserver/);
});
test('publish-filtered content and safe click-to-load player preserved',()=>{
 assert.match(script,/item\.is_published !== false/);
 assert.match(script,/youtube-nocookie\.com\/embed/);
 assert.match(script,/screen\.replaceChildren\(\)/);
 assert.match(script,/dialog\.showModal\(\)/);
 assert.match(script,/function drawFilters/);
 assert.match(script,/function setView/);
 assert.match(script,/const external = el\('a','cinema-tile__external'/);
 assert.match(script,/external\.target = '_blank'; external\.rel = 'noopener noreferrer'/);
});

