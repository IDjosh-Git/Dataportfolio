/* One featured-project rule for the public homepage and the owner overview. */
(function(root){
  'use strict';
  const key='homepage.featuredProjectId';
  function weekKey(date){
    const utc=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()));
    const day=utc.getUTCDay()||7;utc.setUTCDate(utc.getUTCDate()+4-day);
    const start=new Date(Date.UTC(utc.getUTCFullYear(),0,1));
    return utc.getUTCFullYear()+'-W'+String(Math.ceil((((utc-start)/86400000)+1)/7)).padStart(2,'0');
  }
  function hash(value){let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function weekly(projects,now=new Date()){
    const eligible=projects.filter(p=>p&&p.is_published!==false&&p.title).slice().sort((a,b)=>String(a.id??a.title).localeCompare(String(b.id??b.title)));
    if(eligible.length<2)return eligible[0]||null;
    const monday=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
    monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));
    const prior=new Date(monday.getTime()-7*86400000);
    const i=hash(weekKey(monday))%eligible.length;
    const j=hash(weekKey(prior))%eligible.length;
    return eligible[i===j?(i+1)%eligible.length:i];
  }
  function resolve(projects,copy,now=new Date()){
    const published=(Array.isArray(projects)?projects:[]).filter(p=>p?.is_published!==false && p?.title);
    const selected=typeof copy?.[key]==='string'?copy[key].trim():'';
    if(selected==='__weekly__')return {project:weekly(published,now),mode:'weekly',status:'published',requestedId:selected};
    const requested=selected?published.find(p=>String(p.id)===selected):null;
    if(requested)return {project:requested,mode:'manual',status:'published'};
    const fallback=published[0]||null;
    const missing=selected&&(!requested);
    return {project:fallback,mode:'manual',status:missing?'missing':'published',requestedId:selected};
  }
  root.PortfolioFeatureSelection=Object.freeze({weekly,resolve,key});
  if(typeof module!=='undefined'&&module.exports)module.exports={weekly,resolve,key};
})(typeof window!=='undefined'?window:globalThis);
