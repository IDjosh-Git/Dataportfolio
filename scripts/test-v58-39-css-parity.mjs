import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const expected = {
  "portfolio-owner.css": "39f8af9d1d1ee07a086d4929b6e982dc416d48f9eec36f304348fc59e868dc54",
  "portfolio-questions.css": "9f08e7d9d993918906326a6d5cb017847b9f4e64bd4712ddb7f608fb7e0a67d8",
  "portfolio-reset.css": "b423d80584d3ba2a21a0f374447f548d624feb05e40e406e450dc0135492eb8a",
  "portfolio-home.css": "4edbb079f1ab7210f69fb720047457da1fd37286a5e81744d0dc491c9d6688ec",
  "portfolio-case.css": "e09e1709c1b85d462fd1cb587c7f58fc084b27f8e5ded4a8a2cb1aa2c1600d5e"
};
test('CSS bundles retain baseline hashes except intentional V58.39.10 Theme Studio and Projects canvas refinements', () => {
  for (const [name, hash] of Object.entries(expected)) {
    const css=fs.readFileSync(`public/${name}`);
    assert.equal(crypto.createHash('sha256').update(css).digest('hex'),hash,name);
  }
});
