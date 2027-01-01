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

test('shared mobile menu icon is derived from aria-expanded rather than duplicate state',()=>{
 const css=fs.readFileSync('public/public-navigation-component.css','utf8');
 const js=fs.readFileSync('public/navigation-premium-final.js','utf8');
 assert.match(css,/#menuBtn\[aria-expanded="true"\] \.menu-icon i:nth-child\(1\)\{transform:translateY\(6px\) rotate\(45deg\)/);
 assert.match(css,/#menuBtn\[aria-expanded="true"\] \.menu-icon i:nth-child\(2\)\{opacity:0/);
 assert.match(css,/#menuBtn\[aria-expanded="true"\] \.menu-icon i:nth-child\(3\)\{transform:translateY\(-6px\) rotate\(-45deg\)/);
 assert.match(js,/menuBtn\.setAttribute\('aria-expanded', String\(next\)\)/);
});
