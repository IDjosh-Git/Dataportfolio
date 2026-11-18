import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/owner.html',import.meta.url),'utf8');
test('admin uses branded loader rather than legacy title',()=>{assert.match(html,/id="unified-studio-loader"/);assert.match(html,/site-load-brand-mark/);assert.match(html,/site-load-brand-caption[^"\n]*">Loading portfolio/);assert.doesNotMatch(html,/<div class="studio-startup"[^>]*><strong>Portfolio Studio/);});
test('admin retains startup readiness and recovery',()=>{assert.match(html,/data-studio-startup="pending"/);assert.match(html,/id="studioStartupMessage"/);assert.match(html,/Reload Studio/);});
test('admin loader supports light dark and reduced motion',()=>{assert.match(html,/data-admin-mode="light".*site-load-indicator/);assert.match(html,/prefers-reduced-motion:reduce/);assert.match(html,/premium-loader-float/);});
