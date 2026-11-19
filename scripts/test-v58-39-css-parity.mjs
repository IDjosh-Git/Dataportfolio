import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "158223ac77703c6f10c7ecd9dedb67df7bbfcee4d178b8c0943c0fca0b5527fa",
  "portfolio-questions.css": "304815dbf3c8d5aef9ffcfc7b0b17224fee32946d87129917fb2a3087c313dbd",
  "portfolio-reset.css": "0942478127b30692282787be170c38bb8bc2a8cf772fa9f570e9509907f7d3ae",
  "portfolio-home.css": "a47bdade3f6e051fcce5b532e03602be1220e6b9c14c20028a62b3be97a42d59",
  "portfolio-case.css": "a3ff3aaee9bb6195e3fa56208e6fba5dba84d42814be72b921c7e08bcf4af5f5"
};
test('CSS bundles match the V58.40.7–9 Admin experience release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
