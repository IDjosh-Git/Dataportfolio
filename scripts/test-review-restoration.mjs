import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=(file)=>readFileSync(new URL(`../public/${file}`,import.meta.url),'utf8');
const page=source('case-study.html');
const caseCode=source('case-study.js');
const visitor=source('visitor-reviews.js');
const admin=source('admin-reviews.js');
const owner=source('owner.html');

test('case-study pages show the restored visitor review form and load its controller',()=>{
 assert.match(page,/<section class="case-section visitor-reviews" id="visitorReviews" aria-labelledby=/);
 assert.match(page,/src="visitor-reviews\.js(?:\?v=[^"]+)?" defer/);
 for(const name of ['visitorReviewForm','visitorStarInput','visitorReviewList','visitorAverage','visitorSort','visitorFormStatus']) assert.match(page,new RegExp(`id="${name}"`));
 assert.match(page,/Reviews require administrator approval/);
});
test('published scores come from approved submissions, not manually set numeric ratings',()=>{
 assert.match(visitor,/project_public_reviews\?/);
 assert.match(visitor,/renderSummary/);
 assert.match(visitor,/approved visitor review/);
 assert.match(visitor,/\$\('caseProof'\)/);
 assert.doesNotMatch(caseCode,/p\.review_rating|p\.review_count/);
});
test('submissions are validated and never request approved status',()=>{
 assert.match(visitor,/rating<1\|\|rating>5/);
 assert.match(visitor,/body\.length<20\|\|body\.length>1000/);
 assert.match(visitor,/reviewer_email/);
 assert.match(visitor,/method:'POST'/);
 assert.match(visitor,/submitted for moderation/);
 assert.doesNotMatch(visitor,/status:'approved'/);
});
test('client testimonials need explicit evidence-and-consent confirmation',()=>{
 assert.match(owner,/id="projectClientVerified"/);
 assert.match(owner,/client_review: name && quote && verified \?/);
 assert.match(owner,/verified: true/);
 assert.match(caseCode,/review\?\.verified === true/);
 assert.match(caseCode,/caseReviewEmpty'\)\.hidden = Boolean\(verified\)/);
});
test('moderation remains owner authenticated and supports approve, hide, pending, delete',()=>{
 assert.match(admin,/auth\.getUser\(\)/);
 assert.match(admin,/getUser\(\)/);
 assert.match(admin,/\.update\(\{status,reviewed_at:/);
 assert.match(admin,/\.delete\(\)\.eq\('id',review\.id\)/);
 assert.match(owner,/id="panel-reviews"/);
 assert.match(owner,/id="reviewPendingBadge"/);
});
