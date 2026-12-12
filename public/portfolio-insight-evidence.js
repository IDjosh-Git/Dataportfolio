(function(root){
  'use strict';
  function sentences(value) {
    if(typeof value!=='string')return [];
    return value.trim().split(/\r?\n+|(?<=[.!?])\s+(?=[A-Z])/)
      .map(value=>value.replace(/^[-*•]\s*/, '').replace(/\s+/g,' ').trim())
      .filter(value=>value.length>=12&&value.length<=280).slice(0,6);
  }
  function evidence(project) {
    const study=project?.case_study||{};
    return {
      source:sentences(study.data_sources),
      model:sentences(study.approach).concat(sentences(study.solution))
        .filter(line=>/\b(?:model(?:s|ling|ing)?|schema|relationship(?:s)?|data transformation|power query|joins?|data warehouse)\b/i.test(line)).slice(0,6),
      finding:sentences(study.evidence)
    };
  }
  function select(excerpts,chosen={}) {
    return Object.fromEntries(Object.entries(excerpts).map(([key,items])=>{
      const index=Number.isInteger(chosen?.[key])?chosen[key]:0;
      return [key,items[index]||items[0]||''];
    }));
  }
  const api=Object.freeze({evidence,select});
  root.PortfolioInsightEvidence=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
