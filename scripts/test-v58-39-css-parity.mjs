import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "67ee1a918f0a77c04042b958bf1ef3e5a8b59c6a65194c6ae15ade4a0414d49f",
  "portfolio-questions.css": "29270ae0493136a1baa1e3c683296cca1a14ca8de23ad5f8b242a7c1ecf40a35",
  "portfolio-reset.css": "3030784916d2d43f2370eb66ea8fa93a78868e926e9471bf561b897274b6d4c7",
  "portfolio-home.css": "3bdd67dfb3bba70929272b278996fc4ae4733c2ecab5ff92ed9d408c1bac4710",
  "portfolio-case.css": "e2bd5ae7887fb2ca6617415686ab6f1f499fabbf52831ff33fa518a92dead3ce"
};
test('CSS bundles match the verified release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync('public/' + name);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
