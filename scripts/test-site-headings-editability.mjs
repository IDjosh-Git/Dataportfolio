import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(file, 'utf8');

test('homepage eyebrow is editable in Page Headings and uses its published value', () => {
  const schema = read('public/site-headings.js');
  const editor = read('public/owner-headings.js');
  assert.match(schema, /\{name:'label', label:'Homepage label', max:110, fallback:'ANALYTICS PORTFOLIO'\}/);
  assert.match(editor, /group\.id === 'hero' \? 'Homepage eyebrow'/);
  assert.match(editor, /group\.fields\.filter\(field => !dedicatedKeys\.has/);
  assert.doesNotMatch(editor, /'hero\.label'/);

  const eyebrow = {
    dataset: { siteCopy: 'hero.label' },
    _html: 'ANALYTICS PORTFOLIO',
    textContent: 'ANALYTICS PORTFOLIO',
    set innerHTML(value) {
      this._html = value;
      this.textContent = value;
    },
    get innerHTML() {
      return this._html;
    }
  };
  const document = {
    querySelectorAll(selector) {
      return selector === '[data-site-copy]' || selector === '[data-site-copy="hero.label"]'
        ? [eyebrow]
        : [];
    },
    getElementById() {
      return null;
    }
  };
  const window = {
    portfolioProfile: { site_copy: { 'hero.label': 'Data & Business Intelligence' } }
  };

  vm.runInNewContext(schema, { document, window });
  assert.equal(eyebrow.textContent, 'Data & Business Intelligence');
  window.applySiteHeadings({ site_copy: {} });
  assert.equal(eyebrow.textContent, 'ANALYTICS PORTFOLIO');
});
