import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
test('root-relative public CSS and JS change version when the asset content changes',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-asset-version-'));
 try{
  const root=path.join(dir,'public');fs.mkdirSync(path.join(root,'delivery'),{recursive:true});
  const html=path.join(root,'index.html');
  const asset=path.join(root,'public-navigation-component.css');
  fs.writeFileSync(asset,'a{}');fs.writeFileSync(path.join(root,'navigation.js'),'true');fs.writeFileSync(path.join(root,'delivery','already-hashed-1234567890abcdef.js'),'true');
  fs.writeFileSync(html,'<link href="/public-navigation-component.css"><script src="/navigation.js?mode=public"></script><script src="/delivery/already-hashed-1234567890abcdef.js"></script><script src="https://example.com/app.js"></script>');
  const script=path.resolve('scripts/version-static-assets.mjs');
  const run=()=>{const p=spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8'});assert.equal(p.status,0,p.stderr);return fs.readFileSync(html,'utf8');};
  const hash=v=>crypto.createHash('sha256').update(v).digest('hex').slice(0,12);
  const first=run();assert.ok(first.includes('/public-navigation-component.css?v='+hash('a{}')));assert.ok(first.includes('/navigation.js?mode=public&v='+hash('true')));assert.ok(first.includes('src="/delivery/already-hashed-1234567890abcdef.js"'));assert.ok(first.includes('src="https://example.com/app.js"'));
  fs.writeFileSync(asset,'b{}');const second=run();assert.ok(second.includes('/public-navigation-component.css?v='+hash('b{}')));assert.notEqual(first,second);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
