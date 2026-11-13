import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const html=readFileSync('public/owner.html','utf8');
const script=readFileSync('public/owner-palette.js','utf8');
const styles=readFileSync('styles/modules/auth-appearance-studio-2026.css','utf8');

test('one accessible sliding mode control is located beside the website palette',()=>{
 assert.equal((html.match(/class="admin-default-modes"/g)||[]).length,1);
 assert.equal((html.match(/class="admin-mode-slider"/g)||[]).length,1);
 for(const mode of ['light','dark']){
  assert.equal((html.match(new RegExp(`data-site-mode-choice="${mode}"`,'g'))||[]).length,1);
  assert(html.includes(`aria-label="Publish ${mode} mode as the website default"`));
 }
 assert(html.includes('role="group" aria-label="Published website display mode"'));
 assert.equal((html.match(/class="admin-mode-icon"/g)||[]).length,2);
 assert(!html.includes('data-theme-switch'));
});

test('slider position follows published site mode, without extra persistence handlers',()=>{
 assert(script.includes("modeTrack.dataset.mode = mode"));
 assert(script.includes("document.querySelector('#adminPanel .admin-default-modes')"));
 assert(!script.includes("document.querySelector('#adminAppearanceSlot .admin-default-modes')"));
 assert(script.includes("modeTrack?.setAttribute('aria-busy', 'true')"));
 assert(script.includes("modeTrack?.setAttribute('aria-busy', 'false')"));
 assert(script.includes("button.setAttribute('aria-pressed', String(selected))"));
 assert(script.includes("'appearance.mode': mode"));
 assert.equal((script.match(/async function persistMode/g)||[]).length,1);
 assert.equal((script.match(/async function flushModeChanges/g)||[]).length,1);
 assert.equal((script.match(/modeChoices.forEach\(button => button.addEventListener/g)||[]).length,1);
 assert(script.includes('requestedMode = mode;'));
 assert(script.includes('previewMode(mode);'));
 assert(!script.includes('...modeChoices]) btn.disabled'));
});

test('mode design is theme responsive, keyboard accessible and motion safe',()=>{
 assert(styles.includes('.admin-default-modes[data-mode="light"] .admin-mode-slider'));
 assert(styles.includes('transform:translateX(100%)'));
 assert(styles.includes('var(--admin-primary)'));
 assert(styles.includes(':focus-visible'));
 assert(styles.includes('@media(prefers-reduced-motion:reduce)'));
 assert(styles.includes('transition:transform .17s'));
 assert(styles.includes('opacity:1;font-weight:850')); 
});
