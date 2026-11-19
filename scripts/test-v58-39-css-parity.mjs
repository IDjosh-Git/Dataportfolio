import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "c8264fc6126533e710125a569b62e19733b9cc7c1489257ecd5f244bccfd9557",
  "portfolio-questions.css": "be335a2720b92a1b1ab9ceedca6fe6efd6963444ccc0f030557b6f7a4030202b",
  "portfolio-reset.css": "cd950a4657a4dcd676aaa3815ad0f6c25cdf4855924cb0e6a13a1b496b09a6a9",
  "portfolio-home.css": "10b00d44cc34d73f55d8fdbf7831ef5be3eecda2a0f94a8196a050cd09ca4035",
  "portfolio-case.css": "989706ada233eab79f8183dda79a8db45f23e26f7e77c106ec7bf3a1b1e540f2"
};
test('CSS bundles match the verified release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
