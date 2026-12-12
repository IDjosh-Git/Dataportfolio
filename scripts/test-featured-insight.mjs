import test from 'node:test';
import assert from 'node:assert/strict';
import evidence from '../public/portfolio-insight-evidence.js';
import {handleFeaturedInsight,summarizeFeaturedInsight} from '../api/featured-insight.mjs';

const id='e80638f6-e739-4a74-a29a-7966a99c11cb';
const other='5776436b-88a0-4c5a-a85b-b2e306d391dd';
const project={id,title:'DealDeck',case_study:{
  data_sources:'Orders and order items. Daily visits by channel.',
  approach:'The model links Orders to the date table. The report uses interactive charts.',
  evidence:'The online store accounted for 68% of sales.'
}};
test('selects only published excerpts and leaves undocumented stages empty',()=>{
  const published=evidence.evidence(project);
  assert.deepEqual(summarizeFeaturedInsight(published,{source:1,model:25,finding:'75% sales'}),{
    source:'Daily visits by channel.',
    model:'The model links Orders to the date table.',
    finding:'The online store accounted for 68% of sales.'
  });
  assert.deepEqual(evidence.select(evidence.evidence({case_study:{approach:'The report uses interactive charts.'}})),
    {source:'',model:'The report uses interactive charts.',finding:''});
});
test('public endpoint checks the featured ID and returns excerpts from the selected project',async()=>{
  const previous=global.fetch,oldKey=process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  global.fetch=async url=>Response.json(url.includes('portfolio_profile')?
    [{site_copy:{'homepage.featuredProjectId':id}}]:[project,{id:other,title:'A different project'}]);
  try{
    const request=key=>new Request('https://example.test/api/featured-insight?project='+key);
    const wrong=await handleFeaturedInsight(request(other));
    assert.equal(wrong.status,404);
    const result=await handleFeaturedInsight(request(id));
    assert.equal(result.status,200);
    assert.equal((await result.json()).finding,project.case_study.evidence);
  }finally {
    global.fetch=previous;
    if(oldKey!==undefined)process.env.GEMINI_API_KEY=oldKey;
  }
});

test('dashboard-only projects use scope and analysis labels with published observations',()=>{
  const stages=evidence.stages({
    summary:'Sales across 12 stores and 30 products.',
    description:'Net sales were $543,962 and gross margin was 45.1%.',
    case_study:{approach:'The report compares stores using four dashboard pages.'}
  });
  assert.deepEqual(stages.labels,{source:'Report Scope',model:'Analysis Design'});
  assert.equal(evidence.select(stages.excerpts).finding,'Net sales were $543,962 and gross margin was 45.1%.');
});
