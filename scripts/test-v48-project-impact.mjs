import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {V48_PROJECT_CASE_STUDY_MIGRATION} from '../lib/v48-migration.mjs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const fields=require('../public/portfolio-case-study-fields.js');
const source=file=>fs.readFileSync(file,'utf8');
const owner=source('public/owner.html');
const casePage=source('public/case-study.html');
const render=source('public/case-study.js');
const css=source('styles/shared/portfolio-v48-project-impact.css');

test('V48 project content normalization preserves only nonempty owner fields and trims unsafe lengths',()=>{
 const normalized=fields.normalize({problem:'  Real challenge  ',role:42,impact:'  Reduced month-end work ',impact_verified:true,solution:'z'.repeat(4000)});
 assert.equal(normalized.problem,'Real challenge');
 assert.equal(normalized.role,'');
 assert.equal(normalized.solution.length,2400);
 assert.equal(fields.publicImpact(normalized),'Reduced month-end work');
 assert.equal(fields.publicImpact({impact:'Unconfirmed 50% increase',impact_verified:false}),'');
 assert.equal(fields.hasContent({impact_verified:true}),false);
 assert.equal(fields.hasContent({problem:' Value '}),true);
 assert.equal(fields.fromProject({description:'legacy only'}).problem,'');
});

test('V48 case study has semantic optional sections and hides navigation to missing content',()=>{
 for(const id of ['caseProblem','caseApproach','caseSolution','caseImpact','caseEvidence','caseNarrative','caseLearnings','caseStack'])assert.match(casePage,new RegExp(`id="${id}"`));
 for(const id of ['caseProblemText','caseRoleText','caseImpactText','caseEvidenceText','caseLinks','caseSectionNav'])assert.match(casePage,new RegExp(`id="${id}"`));
 assert.match(render,/window\.PortfolioCaseStudyFields\.publicImpact\(fields\)/);
 assert.match(render,/link\.hidden=!section\|\|section\.hidden/);
 assert.match(render,/description\.append\(create\('p'/);
 assert.match(render,/\$\('caseFacts'\)\.hidden = factsData\.length===0/);
 assert.match(render,/description\.append\(create\('h3','','Project-reported outcome'\)\)/);
 assert.doesNotMatch(render,/Independently verified business outcomes have not been provided/);
 assert.match(render,/link\.href=href;\s*link\.target='_self';/);
});

test('V48 Studio edits all structured fields, previews them, confirms impact, and checks schema before upload',()=>{
 for(const key of fields.keys)assert.match(owner,new RegExp(`id="caseField_${key}"`));
 assert.match(owner,/id="caseField_impact_verified"/);
 assert.match(owner,/id="caseStructuredPreview"/);
 assert.match(owner,/case_study = structuredHasContent \? structured : null/);
 assert.match(owner,/\.select\('case_study'\)\.limit\(1\)/);
 assert.match(owner,/Your other project information was not changed/);
 assert.match(owner,/if \(structured\.impact && !structured\.impact_verified\)/);
 assert.match(owner,/Unconfirmed outcome claims cannot be stored publicly/);
 assert.match(owner,/const caseFields = window\.PortfolioCaseStudyFields\.fromProject\(project\)/);
 assert.match(owner,/\$\("projectForm"\)\.reset\(\)/);
 assert.match(owner,/client_review: name && quote && verified \?/);
});

test('V48 migration is idempotent, optional, and retains project RLS, ratings and review data',()=>{
 const migration=V48_PROJECT_CASE_STUDY_MIGRATION;
 const path='docs/migrations/portfolio-v48-structured-case-study.sql';
 if(fs.existsSync(path))assert.equal(source(path),migration,'Bundled SQL documentation must match the shipped schema contract');
 assert.match(migration,/ADD COLUMN IF NOT EXISTS case_study jsonb/);
 assert.doesNotMatch(migration,/DROP TABLE|DROP COLUMN|DELETE FROM|UPDATE public/);
 assert.match(casePage,/id="visitorReviews"/,'Existing public rating/review feature remains unchanged');
 assert.match(casePage,/id="caseTestimonial"/);
 assert.match(casePage,/src="portfolio-case-study-fields\.js(?:\?v=[^"]+)?" defer/);
 assert.match(owner,/src="portfolio-case-study-fields\.js(?:\?v=[^"]+)?"/);
});

test('V48 styles only apply to the two relevant pages and follow theme tokens',()=>{
 const manifest=JSON.parse(source('styles/manifest.json'));
 for(const page of ['portfolio-case.css','portfolio-owner.css']) assert.ok(manifest.bundle_layers[page].includes('portfolio-v48-project-impact.css'));
 for(const page of ['portfolio-home.css','portfolio-questions.css','portfolio-reset.css']) assert.ok(!manifest.bundle_layers[page].includes('portfolio-v48-project-impact.css'));
 assert.match(css,/var\(--site-panel\)/);
 assert.match(css,/@media\(max-width:599px\)/);
 assert.match(css,/min-height:44px/);
 assert.doesNotMatch(css,/(?:background|color|border-color):\s*#[0-9a-f]{3,8}\b/i);
});
