import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "67ee1a918f0a77c04042b958bf1ef3e5a8b59c6a65194c6ae15ade4a0414d49f",
  "portfolio-questions.css": "29270ae0493136a1baa1e3c683296cca1a14ca8de23ad5f8b242a7c1ecf40a35",
  "portfolio-reset.css": "f27e4f5233449d644354db401b6c8665f6185ca9e0cffbda61b3051a90b06d34",
  "portfolio-home.css": "ddb080c08f243381713be94156d9d26f3d1fae46ac286e248dad77b4f1645adf",
  "portfolio-case.css": "18c634d64ae8dc7792df91fe69cd2dd070de30efb0ee3ce68793045ce426ee84"
};
test('CSS bundles match the verified release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync('public/' + name);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
