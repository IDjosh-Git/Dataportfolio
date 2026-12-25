import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8'));
test('installed app uses Josh logo assets, not the old IJ monogram',()=>{
  assert.deepEqual(manifest.icons.map(icon=>icon.src),[
    '/assets/pwa-josh-logo-192.png','/assets/pwa-josh-logo-512.png','/assets/pwa-josh-maskable-512.png'
  ]);
  assert.equal(manifest.icons[2].purpose,'maskable');
  assert.equal(manifest.id,'/');
  for(const icon of manifest.icons){
    const bytes=fs.readFileSync('public'+icon.src);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    const size=Number(icon.sizes.split('x')[0]);
    assert.equal(bytes.readUInt32BE(16),size);
    assert.equal(bytes.readUInt32BE(20),size);
  }
  for(const page of ['index.html','profile.html','projects.html','certifications.html','contact.html']){
    const html=fs.readFileSync('public/'+page,'utf8');
    assert.ok(html.includes('href="/assets/pwa-josh-logo-192.png"'),page+' uses old Apple touch icon');
  }
});
