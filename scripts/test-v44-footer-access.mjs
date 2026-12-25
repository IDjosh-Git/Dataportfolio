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
test('V44 floating assistant stays fixed while browsing and docks without duplication',()=>{
 assert.equal([...html.matchAll(/id="aiLauncher"/g)].length,1);
 assert.equal([...html.matchAll(/id="aiWindow"/g)].length,1);
 assert.match(html,/footer-ai-dock\.js\?v=/);
 assert.doesNotMatch(dock,/appendChild\(launcher\)/);
 assert.doesNotMatch(dock,/insertBefore\(launcher,floatingNext\)/);
 assert.match(dock,/intersectionRect\.width>0&&entry\.intersectionRect\.height>0/);
 assert.match(dock,/position','fixed'/);
 assert.doesNotMatch(dock,/addEventListener\('scroll'/);
 assert.match(dock,/position','absolute'/);
 assert.match(dock,/window\.scrollY\+dockRect\.top/);
 assert.match(dock,/smallScreen\(\)\?12:23/);
 assert.match(dock,/else restoreFloatingStyles/);
 assert.match(dock,/launcher\.classList\.toggle\('ai-launcher-docked',next\)/);
 assert.match(css,/footer-admin-access/);
 assert.match(css,/footer-ai-dock #aiLauncher/);
});


test('floating AI launcher is icon-only and accessible on every public page where it exists',()=>{
 for(const page of ['index.html','profile.html','projects.html','certifications.html','contact.html','case-study.html']){
  const source=readFileSync('public/'+page,'utf8');
  const id=source.indexOf('id="aiLauncher"');
  assert.ok(id>=0,page+' launcher missing');
  const start=source.lastIndexOf('<button',id), end=source.indexOf('</button>',id);
  assert.ok(start>=0 && end>id,page+' launcher markup invalid');
  const button=source.slice(start,end+9);
  assert.ok(button,page+' launcher missing');
  assert.match(button,/aria-label="Open portfolio assistant"/);
  assert.match(button,/<svg aria-hidden="true"/);
  assert.doesNotMatch(button,/ai-launcher-label|Ask my AI|data-site-copy/);
  assert.match(button,/width:46px!important/);
 }
 assert.match(dock,/width:'46px',minWidth:'46px',maxWidth:'46px',height:'46px'/);
 assert.match(dock,/width:'44px',minWidth:'44px',maxWidth:'44px',height:'44px'/);
 assert.doesNotMatch(dock,/ai-launcher-label/);
});
