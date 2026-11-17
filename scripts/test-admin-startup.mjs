import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const html=fs.readFileSync('public/owner.html','utf8');
const boot=fs.readFileSync('public/admin-startup.js','utf8');
function startup(){const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://portfolio.example/owner.html'});dom.window.eval(boot);return dom;}
test('Studio stays behind its startup screen until both layout and session are ready',()=>{for(const first of ['sessionReady','designReady']){const dom=startup(),w=dom.window;assert.equal(w.document.documentElement.dataset.studioStartup,'pending');w.PortfolioStudioStartup[first]();assert.equal(w.document.documentElement.dataset.studioStartup,'pending');w.PortfolioStudioStartup[first==='sessionReady'?'designReady':'sessionReady']();assert.equal(w.document.documentElement.dataset.studioStartup,'ready');w.close();}});
test('failed Studio startup provides recovery without revealing legacy controls',()=>{const dom=startup(),w=dom.window;w.PortfolioStudioStartup.fail();assert.equal(w.document.documentElement.dataset.studioStartup,'failed');assert.match(w.document.getElementById('studioStartupMessage').textContent,/reload/i);assert.equal(w.document.querySelector('.studio-startup a').getAttribute('href'),'owner.html');w.close();});
test('Studio layout is initialised before authentication can reveal the dashboard',()=>{const design=html.indexOf('src="admin-redesign.js'),auth=html.indexOf('src="https://cdn.jsdelivr.net/npm/@supabase');assert(design>0&&design<auth);const script=html.slice(html.lastIndexOf('<script',design),html.indexOf('</script>',design));assert(!/\sdefer\b|\sasync\b/.test(script));assert.equal((html.match(/src="admin-redesign\.js/g)||[]).length,1);});
