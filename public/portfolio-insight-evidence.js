(function(root){
  'use strict';
  function sentences(value) {
    if(typeof value!=='string')return [];
    return value.trim().split(/\r?\n+|(?<=[.!?])\s+(?=[A-Z])/)
      .map(value=>value.replace(/^[-*•]\s*/, '').replace(/\s+/g,' ').trim())
      .filter(value=>value.length>=12&&value.length<=280).slice(0,6);
  }
  function stages(project) {
    const study=project?.case_study||{};
    const raw=sentences(study.data_sources);
    const approach=sentences(study.approach).concat(sentences(study.solution));
    const model=approach.filter(line=>/\b(?:model(?:s|ling|ing)?|schema|relationship(?:s)?|data transformation|power query|joins?|data warehouse)\b/i.test(line));
    const scope=sentences(project?.summary).filter(line=>/\b(?:data|sales|orders|products|stores|transactions|customers|bookings|fleet)\b/i.test(line));
    const observations=sentences(project?.description).filter(line=>
      /\b(?:sales|profit|margin|return rate|revenue|orders|utilisation|utilization|growth)\b/i.test(line)&&
      /(?:[$€£₦]\s*\d|\d+(?:\.\d+)?%)/.test(line));
    const finding=sentences(study.evidence);
    return {
      labels:{source:raw.length?'Raw Data':'Report Scope',model:model.length?'Data Model':'Analysis Design'},
      excerpts:{
        source:raw.length?raw:scope,
        model:(model.length?model:approach).slice(0,6),
        finding:finding.length?finding:observations
      }
    };
  }
  function evidence(project){return stages(project).excerpts;}
  function select(excerpts,chosen={}) {
    return Object.fromEntries(Object.entries(excerpts).map(([key,items])=>{
      const index=Number.isInteger(chosen?.[key])?chosen[key]:0;
      return [key,items[index]||items[0]||''];
    }));
  }
  const api=Object.freeze({evidence,select,stages});
  root.PortfolioInsightEvidence=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
