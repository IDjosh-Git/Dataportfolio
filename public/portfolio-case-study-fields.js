(function (root) {
  'use strict';
  const keys = Object.freeze(['problem', 'objectives', 'role', 'data_sources', 'approach', 'solution', 'impact', 'evidence', 'limitations', 'learnings']);
  const limits = Object.freeze({problem:2400, objectives:1500, role:1800, data_sources:1600, approach:3200, solution:2400, impact:2400, evidence:1600, limitations:1600, learnings:1600});
  function text(value, limit) { return typeof value === 'string' ? value.trim().slice(0, limit) : ''; }
  function normalize(value) {
    const data = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const result = {version:1};
    for (const key of keys) result[key] = text(data[key], limits[key]);
    result.impact_verified = data.impact_verified === true && Boolean(result.impact);
    return result;
  }
  function hasContent(value) {const data = normalize(value); return keys.some(key => Boolean(data[key]));}
  function fromProject(project) {return normalize(project?.case_study);}
  function publicImpact(value) {const data = normalize(value); return data.impact_verified ? data.impact : '';}
  const api = Object.freeze({keys, limits, normalize, hasContent, fromProject, publicImpact});
  root.PortfolioCaseStudyFields = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
