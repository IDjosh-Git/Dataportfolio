import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('all public routes use the same header and controller without secondary navigation',()=>{
 const pages=['index','profile','projects','certifications','contact','case-study','videos','questions'];let canonical;
 for(const p of pages){const h=fs.readFileSync('public/'+p+'.html','utf8');const header=h.match(/<header\b[^>]*>[\s\S]*?<\/header>/)[0];assert.ok(header.includes('data-shared-navigation'),p);assert.ok(!header.includes('editorial-secondary-header'),p);
 const normalized=header.replace(/ aria-current="(?:page|location)"/g,'').replace('data-profile-name="" data-public-name>Portfolio','data-profile-name="">Loading…').replace('data-profile-initials data-public-initials','data-profile-initials');
 if(!canonical)canonical=normalized;else assert.equal(normalized,canonical,p);
 for(const file of ['navigation-premium-final.js','wine-modern.js','public-navigation-layout.css','editorial-public-system.css','public-navigation-component.css'])assert.ok(h.includes(file),p+' '+file);
 assert.match(h,/href="\/public-navigation-component\.css/);
 }
});

test('shared mobile menu icon uses an explicit SVG path derived from aria-expanded',()=>{
 const css=fs.readFileSync('public/public-navigation-component.css','utf8');
 const js=fs.readFileSync('public/navigation-premium-final.js','utf8');
 assert.match(css,/svg\.menu-icon\[data-menu-glyph\]/);
 assert.match(js,/menuBtn\.setAttribute\('aria-expanded', String\(next\)\)/);
 assert.match(js,/glyph\?\.setAttribute\('d', next \? closePath : menuPath\)/);
 for(const page of ['index','profile','projects','certifications','contact','case-study','videos','questions']){
  const html=fs.readFileSync('public/'+page+'.html','utf8');
  assert.match(html,/<svg[^>]+data-menu-glyph[^>]*><path d="M4 6h16 M4 12h16 M4 18h16"\/><\/svg>/);
 }
});
