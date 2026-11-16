import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('public/index.html','utf8');
const css=readFileSync('public/portfolio-home.css','utf8');
const dock=readFileSync('public/footer-ai-dock.js','utf8');
test('V44 footer has a single icon-only Studio link in the footer bottom',()=>{
 const links=[...html.matchAll(/<a\b[^>]*href="owner\.html"[^>]*>/g)];
 assert.equal(links.length,1,'No duplicate public footer admin links');
 assert.match(links[0][0],/class="footer-admin-access"/);
 assert.match(links[0][0],/target="_self"/);
 assert.match(links[0][0],/aria-label="Portfolio Studio/);
 assert.match(links[0][0],/title="Portfolio Studio"/);
 assert.doesNotMatch(html,/class="admin-login footer-admin-card"|OWNER ACCESS|Manage portfolio content/);
 assert.match(html,/class="footer-ai-dock" id="footerAiDock"/);
});
test('V44 floating assistant docks without duplication and retains its existing dialog',()=>{
 assert.equal([...html.matchAll(/id="aiLauncher"/g)].length,1);
 assert.equal([...html.matchAll(/id="aiWindow"/g)].length,1);
 assert.match(html,/footer-ai-dock\.js\?v=/);
 assert.match(dock,/appendChild\(launcher\)/);
 assert.match(dock,/insertBefore\(launcher,floatingNext\)/);
 assert.match(dock,/IntersectionObserver/);
 assert.match(css,/footer-admin-access/);
 assert.match(css,/footer-ai-dock #aiLauncher/);
});
