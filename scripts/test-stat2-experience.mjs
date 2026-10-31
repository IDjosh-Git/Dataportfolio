import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = name => fs.readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');
const expContext = { module: { exports: {} } };
vm.runInNewContext(read('experience-years.js'), expContext, { filename: 'experience-years.js' });
const experience = expContext.module.exports;

const date = value => new Date(`${value}T12:00:00Z`);

test('stat 2 tracks exact anniversaries without rounding up, adding + after anniversary', () => {
  const start = '2025-01-01';
  for (const [day, expected] of [
    ['2025-01-01','Less than 1 year'],
    ['2025-12-31','Less than 1 year'],
    ['2026-01-01','1 year'],
    ['2026-01-02','1 year+'],
    ['2026-10-31','1 year+'],
    ['2026-12-31','1 year+'],
    ['2027-01-01','2 years'],
    ['2027-01-02','2 years+'],
    ['2028-01-01','3 years'],
    ['2028-04-02','3 years+']
  ]) assert.equal(experience.runningDisplay(start, '2025 till date', date(day)).value,expected, day);
});

test('stat 2 handles leap-day dates without implying extra experience', () => {
  const start='2024-02-29';
  for (const [day, expected] of [
    ['2025-02-28','Less than 1 year'],
    ['2025-03-01','1 year'],
    ['2025-03-02','1 year+'],
    ['2028-02-29','4 years'],
    ['2028-03-01','4 years+']
  ]) assert.equal(experience.runningDisplay(start, '2024 till date', date(day)).value,expected,day);
});

test('missing, invalid, and future dates never become fabricated completed years', () => {
  assert.equal(experience.runningDisplay('','2025 till date',date('2026-10-31')).value,'Since 2025');
  assert.equal(experience.runningDisplay('2025-02-30','2025 till date',date('2026-10-31')).value,'Since 2025');
  assert.equal(experience.runningDisplay('2026-11-01','2025 till date',date('2026-10-31')).value,'Start date pending');
});

async function simulatePublicPage(profile, fetchFailure=false) {
  const nodes = new Map();
  for(let i=0;i<3;i++) for(const prefix of ['value','label']) nodes.set(`${prefix}${i}`, {textContent:'',title:''});
  const statsRoot = {
    querySelector(q) {
      const match=/data-home-stat-(value|label)="(\d)"/.exec(q);
      return match ? nodes.get(match[1]+match[2]) : null;
    },
    setAttribute() {}
  };
  const handlers = {};
  const document = {
    hidden:false,
    querySelector:selector => selector==='.home-quick-stats'?statsRoot:null,
    addEventListener:(event,handler)=>{handlers[event]=handler;}
  };
  const window = {
    PortfolioExperience: experience,
    setTimeout: handler => 1,
    clearTimeout() {},
    setInterval:handler=>{handlers.interval=handler;},
    addEventListener:(event,handler)=>{handlers[event]=handler;}
  };
  const fetch = async (url,options) => {
    assert.match(url,/select=homepage_stats,experience_start_date,experience_text/);
    assert.equal(options.cache,'no-store');
    if(fetchFailure) throw Error('offline');
    return {ok:true,json:async()=>[profile]};
  };
  vm.runInNewContext(read('homepage-stats.js'), {window,document,fetch,AbortController,Date}, {filename:'homepage-stats.js'});
  await new Promise(resolve => setImmediate(resolve));
  return { nodes, handlers, window };
}

test('public quick stat ignores stale stored value and uses saved exact date',async()=>{
  const { nodes } = await simulatePublicPage({
    homepage_stats:[
      {label:'Published projects',value:'7'},
      {label:'Experience since',value:'2025'},
      {label:'Industry categories',value:'3'}
    ],
    experience_start_date:'2020-01-01',
    experience_text:'2020 till date'
  });
  assert.equal(nodes.get('value1').textContent,experience.runningDisplay('2020-01-01','2020 till date').value);
  assert.equal(nodes.get('label1').textContent,'Professional experience');
  assert.equal(nodes.get('value0').textContent,'7');
  assert.equal(nodes.get('value2').textContent,'3');
});

test('stat 2 fallback stays factual when Supabase is offline',async()=>{
  const {nodes}=await simulatePublicPage(null,true);
  assert.equal(nodes.get('value1').textContent,'Since 2025');
});

test('owner stat 2 is read-only and saving preserves legacy stored field, not computed value',()=>{
  const owner=read('owner.html');
  const editor=read('owner-homepage-stats.js');
  assert.match(owner,/name="value1"[^>]+readonly/);
  assert.match(owner,/homepageStatExperienceHelp/);
  assert.match(editor,/value:\s*\(i===1 \? storedSecondValue/);
  assert.match(editor,/experience_start_date,experience_text/);
  assert.match(editor,/runningDisplay/);
});
