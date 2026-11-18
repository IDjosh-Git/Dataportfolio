import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
const owner=read('owner.html'),publicPage=read('index.html');
test('owner uses exact public loader brand markup and animation classes',()=>{for(const token of ['site-load-brand-mark','site-load-brand-caption','premium-loader-float','premium-loader-halo','premium-loader-aura','site-load-track']){assert.ok(owner.includes(token),token);assert.ok(publicPage.includes(token),token)}assert.doesNotMatch(owner,/studio-loader-mark|studio-loader-float|studio-loader-aura/)});
test('old owner CSS loader cannot override shared component',()=>{const css=readFileSync(new URL('../styles/pages/owner.css',import.meta.url),'utf8');assert.doesNotMatch(css,/html\.owner-admin-page \.studio-startup::before/);assert.doesNotMatch(css,/html\.owner-admin-page \.studio-startup::after/)});
test('readiness and recovery preserved',()=>{assert.match(owner,/data-studio-startup="pending"/);assert.match(owner,/id="studioStartupMessage"/);assert.match(owner,/class="studio-startup-reload" href="owner.html"/);assert.match(owner,/admin-startup\.js/)});
