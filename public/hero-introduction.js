/* Hero summary uses complete statements from the published bio; admin overrides still win. */
(function (root) {
  'use strict';
  const fallback = 'I build Power BI dashboards, semantic models and DAX measures that turn complex data into clear decisions.';
  function fromBio(input) {
    const bio = typeof input === 'string' ? input.replace(/\s+/g, ' ').trim() : '';
    if (!bio) return fallback;
    // Do not derive a teaser by slicing mid-sentence or truncating a clause.
    const sentences = bio.match(/[^.!?]+[.!?]+(?:["'’”])?/g)?.map(s => s.trim()).filter(Boolean) || [];
    if (sentences.length) {
      const first = sentences[0];
      if (first.length > 260) return fallback;
      let result = first;
      if (sentences[1] && result.length + 1 + sentences[1].length <= 205) result += ' ' + sentences[1];
      return result;
    }
    // Short published biographies with no punctuation may still be complete.
    if (bio.length <= 185 && !/\b(?:spans|includes?|including|across|and|or|to|of|with|for|in|the|a)\s*$/i.test(bio))
      return bio.replace(/[,;:]$/, '') + (/[.!?]$/.test(bio) ? '' : '.');
    return fallback;
  }
  function isIncomplete(input) {
    const value=typeof input==='string' ? input.trim() : '';
    return !value || /\b(?:my work spans|work spans|spans|including|across|and|or|with|for|to)\s*[.!?…]*$/i.test(value);
  }
  function resolve(override, publishedBio) {
    const text=typeof override==='string'?override.trim():'';
    return text && !isIncomplete(text) ? text : fromBio(publishedBio);
  }
  const api = Object.freeze({ fromBio, isIncomplete, resolve, fallback });
  root.PortfolioHeroIntro = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
