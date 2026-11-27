import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const owner=readFileSync('public/owner.html','utf8');
const home=readFileSync('public/index.html','utf8');
const identity=readFileSync('public/portfolio-page-identity.js','utf8');
const branding=readFileSync('public/portfolio-branding.js','utf8');
const styles=readFileSync('styles/shared/portfolio-v42-branding.css','utf8');
const manifest=JSON.parse(readFileSync('styles/manifest.json','utf8'));

function makeHarness(){
  const icon={href:'assets/portfolio-mark-wine.svg',type:'image/svg+xml',dataset:{}};
  const holder={classList:{state:new Set(),add(k){this.state.add(k)},remove(k){this.state.delete(k)}}};
  const image={hidden:true,parentElement:holder,attributes:{},getAttribute(k){return this.attributes[k]},removeAttribute(k){delete this.attributes[k]},set src(value){this.attributes.src=value},get src(){return this.attributes.src},naturalWidth:250,complete:true};
  const listeners=[];
  const document={documentElement:{dataset:{palette:'wine'}},getElementById:id=>id==='themeFavicon'?icon:null,querySelectorAll:q=>q==='[data-brand-logo]'?[image]:[]};
  const window={addEventListener:(name,fn)=>listeners.push({name,fn})};
  function Image(){};
  vm.runInNewContext(branding,{window,document,Image,encodeURIComponent});
  return {brand:window.PortfolioBranding, image, icon, holder};
}

test('V42 logo uses existing profile site_copy field and owner save operation',()=>{
  assert.match(owner,/id="websiteLogo" type="file" accept="image\/png,image\/jpeg,image\/webp"/);
  assert.match(owner,/id="removeWebsiteLogo" type="checkbox"/);
  assert.match(owner,/uploadToBucket\(selectedLogo, 'branding'\)/);
  assert.match(owner,/logoChanged \? \{site_copy: updatedSiteCopy\}/);
  assert.match(owner,/if \(nextLogoPath\) updatedSiteCopy\['branding.logoPath'\]/);
  assert.match(owner,/\.select\("id,professional_title,experience_start_date,site_copy,updated_at"\)/);
});

test('V42 public and standalone navigation render the same saved logo',()=>{
  assert.match(home,/<img data-brand-logo alt="" hidden decoding="async"/);
  for (const page of ['case-study.html','questions.html','owner.html'])
    assert.match(readFileSync(`public/${page}`,'utf8'),/data-brand-logo/);
  assert.match(home,/window\.PortfolioBranding\?\.apply\(profile\)/);
  assert.match(identity,/select=name,professional_title,site_copy/);
  assert.match(identity,/window\.PortfolioBranding\?\.apply\(profile\)/);
});

test('V42 branding retains initials and palette favicon when no logo is saved',()=>{
  const {brand,image,icon,holder}=makeHarness();
  assert.equal(brand.getPath({site_copy:{}}),'');
  brand.apply({site_copy:{}});
  assert.equal(image.hidden,true);
  assert.equal(holder.classList.state.has('has-custom-logo'),false);
  assert.equal(icon.href,'assets/portfolio-mark-wine.svg');
  assert.equal(icon.dataset.customLogo,undefined);
});

test('V42 uploaded logo activates after load, restores fallback on image errors',()=>{
  const {brand,image,icon,holder}=makeHarness();
  const profile={site_copy:{'branding.logoPath':'branding/logo.png'}};
  assert.equal(brand.getPath(profile),'branding/logo.png');
  brand.apply(profile);
  image.onload();
  assert.equal(image.hidden,false);
  assert.equal(holder.classList.state.has('has-custom-logo'),true);
  assert.match(icon.href,/branding\/logo\.png$/);
  image.onerror();
  assert.equal(image.hidden,true);
  assert.equal(holder.classList.state.has('has-custom-logo'),false);
  assert.equal(icon.href,'assets/portfolio-mark-wine.svg');
  assert.equal(brand.getPath({site_copy:{'branding.logoPath':'../secrets.png'}}),'');
});

test('V42 navigation outer backing is removed without removing nav controls',()=>{
  assert.match(styles,/\.site-header \{[\s\S]*?background: transparent !important/);
  assert.match(styles,/\.site-header \.nav-shell \{[\s\S]*?background: var\(--site-panel\)/);
  assert.match(home,/class="nav-links"/);
  assert.match(home,/class="btn btn-primary btn-small nav-contact"/);
  assert.ok(manifest.bundle_layers['portfolio-home.css'].includes('portfolio-v42-branding.css'));
  assert.ok(manifest.bundle_layers['portfolio-owner.css'].includes('portfolio-v42-branding.css'));
});
