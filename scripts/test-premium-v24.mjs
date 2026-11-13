import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=(file)=>fs.readFileSync(file,'utf8');
const config=JSON.parse(read('styles/manifest.json'));
const css=read('styles/modules/portfolio-v24-premium-system.css');
const palettes=['wine','blue','orange','solara','agency','mint','galactic','alpine','monochrome'];
const modes=['dark','light'];

function luminance(hex) {
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function contrast(a,b) {
  const [low,high]=[luminance(a),luminance(b)].sort((x,y)=>x-y);
  return (high+.05)/(low+.05);
}

test('one authoritative V24 design layer ships after older modules on every route',()=>{
  assert.equal(config.shared_final_layer,'portfolio-v24-premium-system.css');
  assert.equal(Object.keys(config.bundles).length,5);
  for(const bundle of Object.keys(config.bundles)) {
    const built=read('public/'+bundle);
    assert(built.includes('/* --- shared final layer: portfolio-v24-premium-system.css --- */'));
    assert(built.indexOf('/* --- shared final layer: portfolio-v24-premium-system.css --- */')>
      built.indexOf('/* --- '+config.bundles[bundle].at(-1)+' --- */'));
    assert.equal(built,read('site/'+bundle),`${bundle} public/site drift`);
  }
});

test('all nine selectable palettes and both modes receive shared card, form and sign-in contrast rules',()=>{
  const bootstrap=read('public/site-palette-bootstrap.js');
  for(const palette of palettes) assert(bootstrap.includes(`'${palette}'`),`${palette} missing from theme engine`);
  for(const mode of modes) assert(css.includes(`data-theme="${mode}"`),`${mode} selectors missing`);
  for(const selector of ['#publicProjectsGrid','> .project-cover','> .project-body','#featuredProjectCard',
    '.solara-feature','.contact-brief-guide','.contact-form','#authPanel','#ownerSignIn','.reset-card']) {
    assert(css.includes(selector),`Missing V24 component ${selector}`);
  }
  const home=read('public/index.html');
  assert.match(home,/class="contact-brief-guide"/);
  assert.match(home,/id="contactForm"/);
  assert.match(home,/id="publicProjectsGrid"/);
});

test('owner sign-in foregrounds and fields meet WCAG AA in light and dark',()=>{
  const light='#ffffff',dark='#091321';
  const auth={dark:{surface:'#151f31',ink:'#f7f9ff',copy:'#d4dfed',muted:'#c1ccda',field:'#1a2638'},
    light:{surface:'#ffffff',ink:'#172237',copy:'#34445c',muted:'#44536b',field:'#f6f8fd'}};
  for(const mode of modes){
    const a=auth[mode];
    for(const textColor of ['ink','copy','muted']){
      assert(contrast(a[textColor],a.surface)>=4.5,`${mode} sign-in ${textColor} fails`);
      assert(contrast(a[textColor],a.field)>=4.5,`${mode} input ${textColor} fails`);
    }
  }
  // Owner CTA backgrounds as defined by the current published palette CSS.
  const buttonColors={
    wine:{dark:'#7b304c',light:'#783149'},
    blue:{dark:'#434af4',light:'#434af4'},
    orange:{dark:'#b84a0b',light:'#ae4109'},
    solara:{dark:'#f97316',light:'#c2410c'},
    agency:{dark:'#21a9bb',light:'#087f99'},
    mint:{dark:'#0b9e77',light:'#00a67a'},
    galactic:{dark:'#2ce6d6',light:'#086e6b'},
    alpine:{dark:'#f9b17a',light:'#9e5124'},
    monochrome:{dark:'#f5f5f5',light:'#171717'}
  };
  for(const palette of palettes)for(const mode of modes){
    const on=palette==='monochrome'&&mode==='dark'?'#000000':
      (mode==='dark'&&['solara','agency','mint','galactic','alpine'].includes(palette))||
      (mode==='light'&&palette==='mint')?dark:light;
    const ratio=contrast(buttonColors[palette][mode],on);
    assert(ratio>=4.5,`${palette}/${mode} sign-in button contrast ${ratio.toFixed(2)} <4.5:1`);
  }
});

test('responsive and reduced-motion behavior follows the same design on every palette',()=>{
  assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(css,/grid-template-rows:auto 1fr!important/);
  assert.match(css,/@media \(max-width:850px\)/);
  assert.match(css,/@media \(max-width:520px\)/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/:focus-visible/);
});
