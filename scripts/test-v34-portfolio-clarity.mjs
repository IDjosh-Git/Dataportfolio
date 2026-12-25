import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('public/index.html', 'utf8');
const projects = fs.readFileSync('public/projects.html', 'utf8');
const css = fs.readFileSync('styles/shared/portfolio-v32-gallery-refinement.css', 'utf8');
const legacy = fs.readFileSync('styles/pages/home.css', 'utf8');
const former = fs.readFileSync('styles/shared/portfolio-v24-premium-system.css', 'utf8');
const stat = fs.readFileSync('public/homepage-stats.js', 'utf8');
const source = fs.readFileSync('public/hero-introduction.js', 'utf8');
const context = {module:{exports:{}},globalThis:{}};
vm.runInNewContext(source,context);
const teaser = context.module.exports.fromBio;

test('hero teaser uses complete sentences rather than fixed-character truncation', () => {
 const long = 'I create clear reports and accessible dashboards. My work spans semantic modeling, DAX, Power BI, and practical data storytelling across several industries.';
 assert.equal(teaser(long),'I create clear reports and accessible dashboards. My work spans semantic modeling, DAX, Power BI, and practical data storytelling across several industries.');
 const cut = 'I create clear reports and accessible dashboards. My work spans ' + 'analytics, '.repeat(45);
 assert.equal(teaser(cut),'I create clear reports and accessible dashboards.');
 assert.match(teaser('My work spans'),/Power BI dashboards/); // Avoid incomplete fragment.
 assert.doesNotMatch(html,/bio\.slice\(0,\s*180\)/);
 assert.match(html,/PortfolioHeroIntro\?\.fromBio\(bio\)/);
 assert.match(html,/applySiteHeadings\(profile\)/);
});

test('hero experience gives a verifiable start year from the same owner-managed date', () => {
 assert.match(stat,/PortfolioExperience\?\.readDate\?\.\(start\)/);
 assert.match(stat,/Since \$\{read\.year\}/);
 assert.doesNotMatch(stat,/\+ ' years'|\+ 'year'/);
 assert.match(html,/window\.PortfolioExperience\?\.render\(profile\)/);
});

test('curated view does not hide projects from categories or search', () => {
 assert.match(html,/const INITIAL_PROJECTS = 6/);
 assert.match(html,/const isBrowsing = filter !== "all" \|\| Boolean\(query\)/);
 assert.match(html,/isBrowsing \|\| projectLibraryExpanded \|\| shown < INITIAL_PROJECTS/);
 assert.match(projects,/id="projectSort"/);
 assert.match(projects,/const showCurated = .*filter === 'all' && !query/);
 assert.match(projects,/card\.hidden = !match/);
 assert.match(html,/query \|\| content\.includes\(query\)/);
 assert.match(css,/article\.project\[hidden\] \{display:none!important;\}/);
 assert.match(html,/showAllProjectsButton\?\.addEventListener\("click"/);
});

test('project cards have one clear primary action and quiet secondary links', () => {
 assert.match(html,/isCase \? 'View case study' : label/);
 assert.match(html,/link\.className = "project-btn primary solara-case-link"/);
 assert.match(css,/\.project-actions > a\.project-btn\.solara-case-link \{grid-column:1\/-1!important/);
 assert.match(css,/\.project-actions > a\.project-btn\.secondary \{/);
 assert.match(html,/Project overview/); // No duplicated fallback project title.
});

test('hover interaction is consolidated, subtle and accessible without touch-only content', () => {
 assert.doesNotMatch(legacy,/#publicProjectsGrid\s*>\s*(?:article\.)?\.project:hover/);
 assert.doesNotMatch(former, /#publicProjectsGrid\s*>\s*article\.project:hover/);
 assert.match(css,/translateY\(-3px\)!important/);
 assert.match(css,/scale\(1\.012\)!important/);
 assert.match(css,/article\.project:focus-within/);
 assert.match(css,/@media \(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)/);
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)/);
 assert.doesNotMatch(html,/project-cinematic-motion\.js/);
 assert.match(css,/\.project-actions a:focus-visible/);
});

test('hero copy and decorative controls stay responsive and usable', () => {
 assert.match(html,/id="heroBio"/);
 assert.match(css, /main #home #heroBio \{[\s\S]*?overflow:visible!important;/);
 assert.match(css, /main #home #heroBio \{[\s\S]*?max-height:none!important;/);
 assert.doesNotMatch(html,/data-home-motion-toggle|class="home-kinetic-scene"/);
 assert.match(html,/id="aiLauncher"/);
 assert.match(css,/@media\(max-width:680px\)/);
 assert.match(html,/href="\/projects\.html">View Projects/);
});
