import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "c9a38ea9c21b444cbb785286b786e1a31ca3105a415eb8c4984be8786a68dd61",
  "portfolio-questions.css": "be335a2720b92a1b1ab9ceedca6fe6efd6963444ccc0f030557b6f7a4030202b",
  "portfolio-reset.css": "cd950a4657a4dcd676aaa3815ad0f6c25cdf4855924cb0e6a13a1b496b09a6a9",
  "portfolio-home.css": "458f6607986d71b2397265905699dd4d4981288bc320afb7e91a465171c2e646",
  "portfolio-case.css": "989706ada233eab79f8183dda79a8db45f23e26f7e77c106ec7bf3a1b1e540f2"
};
test('CSS bundles match the verified V58.41.13 root zoom correction baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
