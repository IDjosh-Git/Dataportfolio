import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const publicDir = path.resolve('public');
const index = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
const code = fs.readFileSync(path.join(publicDir, 'navigation-premium-final.js'), 'utf8');
const css = fs.readFileSync(path.resolve('styles/modules/navigation-premium-final.css'), 'utf8');
const header = index.match(/<header class="site-header"[\s\S]*?<\/header>/)?.[0] || '';

const links = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((match) => match[1]);

function makeNav(width = 390) {
  const handlers = new Map();
  const register = (name, fn) => { const list = handlers.get(name) || []; list.push(fn); handlers.set(name, list); };
  const emit = (name, event = {}) => (handlers.get(name) || []).forEach((fn) => fn(event));
  const makeControl = () => ({
    dataset: {},
    attributes: {},
    focusCount: 0,
    listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    getAttribute(name) { return this.attributes[name] ?? null; },
    setAttribute(name, value) { this.attributes[name] = value; },
    focus() { this.focusCount++; document.activeElement = this; },
    getClientRects() { return [{ width: 44, height: 44 }]; },
    click() { this.listeners.click?.({ target: this }); }
  });
  const menu = makeControl();
  const search = makeControl();
  const command = makeControl();
  const first = makeControl();
  const last = makeControl();
  const panel = {
    inert: true,
    listeners: {},
    classes: new Set(),
    classList: { toggle(name, yes) { if (yes) panel.classes.add(name); else panel.classes.delete(name); } },
    querySelector(selector) { return selector === '.mobile-nav-search' ? search : first; },
    querySelectorAll() { return [first, last]; },
    addEventListener(type, fn) { this.listeners[type] = fn; }
  };
  const bodyClasses = new Set();
  const document = {
    activeElement: null,
    body: { classList: { toggle(name, yes) { if (yes) bodyClasses.add(name); else bodyClasses.delete(name); } } },
    getElementById(name) { return { menuBtn: menu, mobilePanel: panel, wineQuickNav: command }[name] || null; },
    addEventListener: register
  };
  const window = { innerWidth: width, addEventListener: register };
  vm.runInNewContext(code, { document, window, Boolean });
  return { document, window, menu, search, command, panel, first, last, emit, bodyClasses };
}

test('all primary and mobile nav targets exist, and Q&A route is present', () => {
  assert.ok(header.includes('aria-label="Primary navigation"'));
  assert.ok(header.includes('aria-label="Mobile navigation"'));
  const targets = links(header);
  for (const target of targets) {
    if (target.startsWith('#')) assert.match(index, new RegExp(`\\bid="${target.slice(1)}"`), `Missing target ${target}`);
    else if (!/^(https?:|mailto:|tel:)/.test(target)) assert.ok(fs.existsSync(path.join(publicDir, target.split(/[?#]/)[0])), `Missing page ${target}`);
  }
  assert.equal((header.match(/id="menuBtn"/g) || []).length, 1);
  assert.equal((header.match(/id="mobilePanel"/g) || []).length, 1);
  assert.equal((index.match(/src="navigation-premium-final\.js/g) || []).length, 1);
});

test('one navigation controller replaces the duplicate homepage toggle', () => {
  assert.ok(!index.includes('function setMobileMenuOpen('));
  assert.ok(!index.includes('menuBtn.addEventListener("click"'));
  assert.match(code, /panel\.inert\s*=\s*!next/);
  assert.match(code, /setAttribute\('aria-expanded'/);
  assert.match(code, /event\.key === 'Escape'/);
  assert.match(code, /\.mobile-nav-search/);
});

test('nav controls have 44px targets and entry overlay cannot intercept taps', () => {
  assert.match(css, /max-width:1160px[\s\S]*?min-width:44px!important/);
  assert.match(css, /\.public-mode-toggle \[data-theme-label\]\{display:none!important\}/);
  assert.match(fs.readFileSync('styles/modules/experience-finish-2026.css', 'utf8'), /\.site-load-indicator\{[^}]+pointer-events:none/);
  assert.match(css, /:focus-visible/);
});

test('menu opens, closes, is keyboard accessible and remains click-through when closed', () => {
  const x = makeNav();
  assert.equal(x.panel.inert, true);
  x.menu.click();
  assert.equal(x.menu.getAttribute('aria-expanded'), 'true');
  assert.equal(x.panel.inert, false);
  assert.ok(x.panel.classes.has('is-open'));
  assert.equal(x.first.focusCount, 1);
  let prevented = false;
  x.emit('keydown', { key: 'Escape', preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(x.menu.getAttribute('aria-expanded'), 'false');
  assert.equal(x.panel.inert, true);
  assert.ok(!x.panel.classes.has('is-open'));
  assert.equal(x.menu.focusCount, 1);
});

test('mobile links close the menu without returning focus to the sticky toggle', () => {
  const x = makeNav(); x.menu.click();
  x.panel.listeners.click({ target: { closest: () => ({ href: '#projects' }) } });
  assert.equal(x.menu.getAttribute('aria-expanded'), 'false');
  assert.equal(x.menu.focusCount, 0);
  assert.equal(x.panel.inert, true);
});

test('mobile search closes the menu first and opens the existing command palette', () => {
  const x = makeNav(); x.menu.click();
  let opened = 0; x.command.addEventListener('click', () => opened++);
  x.search.click();
  assert.equal(opened, 1);
  assert.equal(x.panel.inert, true);
  assert.equal(x.menu.focusCount, 1);
});

test('outside tap and desktop resize cannot leave a blocking mobile layer', () => {
  const x = makeNav(); x.menu.click();
  x.emit('pointerdown', { target: { closest: () => null } });
  assert.equal(x.panel.inert, true);
  x.menu.click(); x.window.innerWidth = 1440;
  x.emit('resize');
  assert.equal(x.menu.getAttribute('aria-expanded'), 'false');
  assert.equal(x.panel.inert, true);
});

test('menu cannot open in desktop mode', () => {
  const x = makeNav(1440); x.menu.click();
  assert.equal(x.menu.getAttribute('aria-expanded'), 'false');
  assert.equal(x.panel.inert, true);
});

test('desktop and mobile Home navigation both target the hero and use the shared active indicator', () => {
  assert.match(header, /<nav aria-label="Primary navigation" class="nav-links"[^>]*>\s*<a href="#home">/);
  assert.match(header, /<nav aria-label="Mobile navigation"[\s\S]*?<a href="#home">/);
  const activeCode = fs.readFileSync(path.join(publicDir, 'viewport-navigation-v9.js'), 'utf8');
  assert.match(activeCode, /const links = \[\.\.\.desktop, \.\.\.mobile/);
  assert.match(activeCode, /link\.setAttribute\('aria-current', 'location'\)/);
});
