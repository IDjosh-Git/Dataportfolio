import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const get=p=>readFileSync(new URL(p,root),'utf8');
test('review permission repair keeps RLS enabled and preserves anonymous restrictions',()=>{
 const sql=get('portfolio-review-permissions-fix-20261109.sql');
 assert.match(sql,/relrowsecurity/);
 assert.match(sql,/project_reviews_owner_select/);
 assert.match(sql,/GRANT SELECT ON TABLE public\.project_reviews TO authenticated;/);
 assert.match(sql,/GRANT UPDATE\(status, reviewed_at\) ON TABLE public\.project_reviews TO authenticated;/);
 assert.match(sql,/GRANT DELETE ON TABLE public\.project_reviews TO authenticated;/);
 assert.doesNotMatch(sql,/GRANT (?:SELECT|DELETE) .* TO anon;/i);
});
test('owner reviews report useful errors and keep page state recoverable',()=>{
 const code=get('public/admin-reviews.js');
 assert.match(code,/describeLoadError/);
 assert.match(code,/42501/);
 assert.match(code,/timed\(query,'Review database request'\)/);
 assert.match(code,/if\(!reset&&page>0\)page--/);
 assert.match(code,/\.update\(\{status,reviewed_at:/);
});
