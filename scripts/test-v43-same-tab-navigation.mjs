import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const home=readFileSync('public/index.html','utf8');
const videos=readFileSync('public/videos.html','utf8');
const owner=readFileSync('public/owner.html','utf8');

function findAnchor(markup, marker){
  const tags=markup.match(/<a\b[^>]*>/g)||[];
  const tag=tags.find(tag=>tag.includes(marker));
  assert.ok(tag, `Missing link containing ${marker}`);
  return tag;
}
function assertSameTab(tag,label){
  assert.match(tag,/target="_self"/, `${label} should explicitly stay in this tab`);
  assert.doesNotMatch(tag,/target="_blank"|rel="noopener noreferrer"/, `${label} must not open a new tab`);
}

test('V43 public footer admin access opens Studio in the same tab',()=>{
  const tag=findAnchor(home,'class="footer-admin-access"');
  assert.match(tag,/href="owner\.html"/);
  assertSameTab(tag,'Public footer admin link');
});

test('V43 Studio header public site navigation opens in the same tab',()=>{
  const tag=findAnchor(owner,'data-public-preview');
  assert.match(tag,/href="\/"/);
  assertSameTab(tag,'Studio header public preview');
  assert.doesNotMatch(owner,/Open the matching public section in a new tab/);
  assert.match(owner,/Open the matching public section in this tab/);
});

test('V43 Studio sign-in and featured public links use the same tab',()=>{
  assert.match(owner, /<div class="owner-login-note"[\s\S]*?<a href="\/" target="_self">View public portfolio/);
  assertSameTab(findAnchor(owner,'id="overviewCaseStudyPublicLink"'),'Studio featured public preview');
  assert.match(owner,/link\.target='_self'/);
  assert.doesNotMatch(owner,/link\.target='_blank';link\.rel='noopener noreferrer';\s*link\.textContent='View public/);
});

test('External YouTube and Studio file previews retain separate tabs',()=>{
  const youtube=findAnchor(videos,'id="cinemaDialogYoutube"');
  assert.match(youtube,/target="_blank"/);
  assert.match(owner,/link\.target = "_blank"/); // Current cover/report file views
});
