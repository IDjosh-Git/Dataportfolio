import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "cb62f8d3505c4b4840471d8f64f736b052c2dcfde2c85594ce91feb180fcdd18",
  "portfolio-questions.css": "1633e39bd3b4b076e35f809673e51c7595daf9778946baad652fd4d5ce03835c",
  "portfolio-reset.css": "e6e366ff5fb129ce6ee2e304008d62be98f5ef0f4b46550aa7c0bd9abd4306a2",
  "portfolio-home.css": "59c5227dc316cc3003bb2fa0a30886e52da8093e5f5e66ed7ee186be91f2bdd6",
  "portfolio-case.css": "361b95a816c6ab8c1c13b243726f85edf8116b70c62e9f8fc556ac69fd9639c7"
};
test('CSS bundles match the verified release baseline', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
