/* Verified-date experience display. Year-only profile text is NOT an anniversary date. */
(function(root){
  'use strict';
  const datePattern=/^(\d{4})-(\d{2})-(\d{2})$/;
  function readDate(value){
    const match=datePattern.exec(String(value||''));if(!match)return null;
    const [year,month,day]=match.slice(1).map(Number);
    if(year<1900||year>2100||month<1||month>12||day<1||day>31)return null;
    const test=new Date(Date.UTC(year,month-1,day));
    if(test.getUTCFullYear()!==year||test.getUTCMonth()!==month-1||test.getUTCDate()!==day)return null;
    return {year,month,day};
  }
  function completeYears(start, now=new Date()){
    const date=readDate(start);
    if(!date||typeof now?.getUTCFullYear!=='function'||!Number.isFinite(now.getTime()))return null;
    const today={year:now.getUTCFullYear(),month:now.getUTCMonth()+1,day:now.getUTCDate()};
    const startUtc=Date.UTC(date.year,date.month-1,date.day);
    if(startUtc>Date.UTC(today.year,today.month-1,today.day))return -1;
    // Feb 29 anniversaries occur on Mar 1 in non-leap years.
    let years=today.year-date.year;
    const anniversary=new Date(Date.UTC(today.year,date.month-1,date.day));
    if(Date.UTC(today.year,today.month-1,today.day)<anniversary.getTime())years--;
    return Math.max(0,years);
  }
  function display(start,experienceText,now){
    const years=completeYears(start,now);
    if(years===-1)return {value:'Start date pending',detail:'The saved date is in the future.'};
    if(years!==null)return {value:years===0?'Less than 1 year':`${years} ${years===1?'year':'years'}`,detail:`Completed experience since ${start}`};
    const year=/\b(?:19|20)\d{2}\b/.exec(String(experienceText||''));
    return {value:year?`Since ${year[0]}`:'Start date not set',detail:'An exact day, month, and year are required to calculate completed experience.'};
  }
  // Quick stat uses completed anniversaries, adding "+" only after the anniversary day.
  // This shares the same date parsing and leap-day policy as the profile experience card.
  function runningDisplay(start,experienceText,now=new Date()){
    const result=display(start,experienceText,now);
    const years=completeYears(start,now);
    if(years===null||years<1)return result;
    const date=readDate(start);
    const year=now.getUTCFullYear();
    const today=Date.UTC(year,now.getUTCMonth(),now.getUTCDate());
    const anniversaryThisYear=Date.UTC(year,date.month-1,date.day);
    const previousAnniversary=Date.UTC(year-1,date.month-1,date.day);
    const lastAnniversary=today>=anniversaryThisYear?anniversaryThisYear:previousAnniversary;
    const suffix=today===lastAnniversary?'':'+';
    return {value:`${years} ${years===1?'year':'years'}${suffix}`,detail:`Professional experience from ${start}; ${years} completed ${years===1?'year':'years'}.`};
  }
  // A distinct editorial label for the Profile card, backed by the identical
  // verified start date and running-years calculation used by Home quick stats.
  function professionalDisplay(start,experienceText,now=new Date()){
    const running=runningDisplay(start,experienceText,now);
    const years=completeYears(start,now);
    if(years===null||years<1)return running;
    const afterAnniversary=running.value.endsWith('+');
    const unit=years===1?'year':'years';
    const date=readDate(start);
    const monthYear=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(date.year,date.month-1,date.day)));
    return {
      value:afterAnniversary?`Over ${years} ${unit}`:`${years} full ${unit}`,
      detail:`Since ${monthYear} · ongoing`,
    };
  }
  let current={startDate:null,experienceText:'2025 till date'};
  const element=()=>root.document?.getElementById('profileExperience');
  function render(profile){
    if(profile)current={startDate:profile.startDate??profile.experience_start_date??null,experienceText:profile.experienceText??profile.experience_text??''};
    const result=professionalDisplay(current.startDate,current.experienceText);
    const el=element();if(el){el.textContent=result.value;el.title=result.detail;el.setAttribute('aria-label',`Experience: ${result.value}. ${result.detail}`)}
    const note=root.document?.getElementById('profileExperienceNote');if(note)note.textContent=result.detail;
    return result;
  }
  const api={readDate,completeYears,display,runningDisplay,professionalDisplay,render};
  root.PortfolioExperience=api;
  if(root.document){
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',()=>render(),{once:true});else render();
    root.addEventListener('focus',()=>render());
    root.document.addEventListener('visibilitychange',()=>{if(!root.document.hidden)render()});
    root.setInterval(()=>render(),60*60*1000);
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
