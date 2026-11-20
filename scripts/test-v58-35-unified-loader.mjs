import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/owner.html',import.meta.url),'utf8');
const loaderCss=readFileSync(new URL('../public/unified-glass-loader.css',import.meta.url),'utf8');
test('admin uses branded shared loader rather than legacy title',()=>{assert.match(html,/data-unified-loader/);assert.match(html,/class="site-load-indicator studio-startup"/);assert.match(html,/site-load-brand-mark/);assert.match(html,/site-load-brand-caption[^"\n]*">Loading portfolio/);assert.doesNotMatch(html,/<div class="studio-startup"[^>]*><strong>Portfolio Studio/);});
test('admin retains startup readiness and recovery',()=>{assert.match(html,/data-studio-startup="pending"/);assert.match(html,/id="studioStartupMessage"/);assert.match(html,/Reload Studio/);});
test('shared admin loader supports both modes and reduced motion',()=>{assert.match(loaderCss,/html\.owner-admin-page\[data-admin-mode="light"\]\s+\.site-load-indicator/);assert.match(loaderCss,/html\.owner-admin-page\[data-admin-mode="dark"\]\s+\.site-load-indicator/);assert.match(loaderCss,/@media\(prefers-reduced-motion:reduce\)/);});
