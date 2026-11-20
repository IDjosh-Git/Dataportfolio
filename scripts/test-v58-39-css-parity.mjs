import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "b50556d3a50ab9e58f1a2f0fa99e6a43eebac467c95a79ae8b11aab04f739ce6",
  "portfolio-questions.css": "9a92207ec7f8923c13bb2e7872970247d96534fd436ff6dcdf980cf0d6f7272a",
  "portfolio-reset.css": "a34e6495a55aa5e3607375a206d85b4ccda651da92aaa2f923522f0f2c4f1f5c",
  "portfolio-home.css": "5f10c9a92ce3defee437d48e89ce9aed0c4188bc7436a48e61abdddce25e0a10",
  "portfolio-case.css": "76ca549ab18a82553bfdd47cc54d79c4ffc022de8c8d162ae553009e6d42b9ee"
};
test('CSS bundles match the verified release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
