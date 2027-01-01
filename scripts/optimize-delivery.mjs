/** V71 route-aware production delivery. Keep maintained source and source-level regression tests intact. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
// CSS legacy layers include unmatched closing parentheses in invalid selectors.
// Preserve those blocks verbatim, but recover at the next balanced rule boundary.
function deliveryRules(source){
 const rules=[];let start=0,depth=0,quote='',parens=0,header='',invalid=false,headerInvalid=false,begin=-1;
 for(let i=0;i<source.length;i++){
  const ch=source[i];if(ch==='\\'){i++;continue;}
  if(quote){if(ch===quote)quote='';continue;}
  if(ch==='"'||ch==="'"){quote=ch;continue;}
  if(ch==='/'&&source[i+1]==='*'){const end=source.indexOf('*/',i+2);if(end<0)return [{source}];i=end+1;continue;}
  if(ch==='(')parens++;
  else if(ch===')'){if(parens)parens--;else invalid=true;}
  if(parens)continue;
  if(ch==='{'){
   if(depth===0){header=source.slice(start,i).replace(/^(?:\s|\/\*[\s\S]*?\*\/)*/,'').trim();headerInvalid=invalid;begin=i-start;}
   depth++;
  }else if(ch==='}'){
   depth--;if(depth<0)return [{source}];
   if(depth===0){rules.push({source:source.slice(start,i+1),header:headerInvalid?undefined:header,begin});start=i+1;invalid=false;headerInvalid=false;}
  }else if(ch===';'&&depth===0){rules.push({source:source.slice(start,i+1)});start=i+1;invalid=false;}
 }
 if(depth||parens||quote)return [{source}];
 if(start<source.length)rules.push({source:source.slice(start)});
 return rules;
}

export function dedupeDeliveryCss(source){
 const seen=new Set();return deliveryRules(source).reverse().filter(rule=>{if(!rule.header||rule.header.startsWith('@'))return true;const key=rule.source.trim();if(seen.has(key))return false;seen.add(key);return true;}).reverse().map(rule=>rule.source).join('');
}
const pageIds={home:['home','featured-work','report-process','youtube','home-selected-work','home-credentials'],profile:['about','what-i-do','publicSkillsGrid','publicTechnicalTools','v57ProfileSections'],projects:['projects','publicProjectsGrid','solaraFeatured'],certifications:['v50Credentials','v50CredentialsFeatured','v50CredentialsExtra'],contact:['contact','contactForm'],videos:['youtube'],questions:['qaExplorer']};
const allIds=new Set(Object.values(pageIds).flat());
function splitSelectors(selector){
 const result=[];let start=0,depth=0,quote='';
 for(let i=0;i<selector.length;i++){const ch=selector[i];if(ch==='\\'){i++;continue;}if(quote){if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='('||ch==='[')depth++;else if(ch===')'||ch===']')depth--;else if(ch===','&&depth===0){result.push(selector.slice(start,i));start=i+1;}}
 result.push(selector.slice(start));return result;
}
function positiveIds(selector){
 // IDs inside :not(), :is(), :has(), attributes or quoted strings are ambiguous; retain them.
 let visible='',depth=0,quote='';
 for(let i=0;i<selector.length;i++){const ch=selector[i];if(ch==='\\'){i++;continue;}if(quote){if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='('||ch==='['){depth++;continue;}if(ch===')'||ch===']'){depth--;continue;}if(!depth)visible+=ch;}
 return [...visible.matchAll(/#([a-zA-Z][\w-]*)/g)].map(m=>m[1]);
}
export function pruneRouteCss(source,route){
 const available=new Set(pageIds[route]||[]);if(!pageIds[route])return source;
 return deliveryRules(source).map(rule=>{
  if(!rule.header)return rule.source;
  const header=rule.header.trim();
  const begin=rule.begin,end=rule.source.lastIndexOf('}');if(begin<0||end<=begin)return rule.source;
  if(/^@(?:media|supports)\b/i.test(header)){return rule.source.slice(0,begin+1)+pruneRouteCss(rule.source.slice(begin+1,end),route)+rule.source.slice(end);}
  if(header.startsWith('@')||header.includes('\\'))return rule.source;
  const selectors=splitSelectors(header);
  const retained=selectors.filter(selector=>!positiveIds(selector).some(id=>allIds.has(id)&&!available.has(id)));
  if(retained.length===selectors.length)return rule.source;
  if(!retained.length)return '';
  return retained.join(',')+rule.source.slice(begin);
 }).join('');
}
const routes={index:'home',profile:'profile',projects:'projects',certifications:'certifications',contact:'contact',videos:'videos',questions:'questions'};
const mainPages=['index','profile','projects','certifications','contact'];
const hash=content=>crypto.createHash('sha256').update(content).digest('hex').slice(0,16);
const root='public', dir=path.join(root,'delivery');
function writeHashed(stem,ext,content){const filename=stem+'-'+hash(content)+'.'+ext;fs.writeFileSync(path.join(dir,filename),content);return '/delivery/'+filename;}
function getRuntime(html){return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('const SUPABASE_URL')&&m[1].includes('window.PortfolioPublicData = Object.freeze'));}
export function extractSharedRuntime(codes){
 const specs={
  encodeStoragePath:[],escapeHtml:[],normalizeTitle:[],setText:[],setLink:[],visibleUrlLabel:[],
  iconMarkupForSkill:[],toolImageForSkill:[],apiHeaders:['PUBLISHABLE_KEY'],publicStorageUrl:['SUPABASE_URL'],
  setMetricCounterValue:['metricCounterStates','metricCounterObserver','prefersReducedStatMotion'],
  updateProjectCountFromGrid:[],layoutPublicAboutCards:[],openCertificateViewer:[],
  renderCertifications:[],polishProjectFooter:[],setProjectDetails:[],clarifyProjectSummary:[],
  attachProjectImageFallback:[],syncProjectToolbar:['projectSearch'],updateScrollUI:['progressBar','toTop'],
  loadPublicProfile:[],refreshProjectsWhenReturning:[]
 };
 const shared=[];const rewritten=[...codes];const dependencies=new Set();
 for(const [name,deps] of Object.entries(specs)){
  const re=new RegExp('^      (?:async )?function '+name+'\\([^\\n]*\\)\\s*\\{[\\s\\S]*?^      \\}', 'm');
  const matches=rewritten.map(code=>code.match(re)?.[0]);if(!matches[0]||!matches.every(x=>x===matches[0]))continue;
  let implementation=matches[0];
  if(deps.length){deps.forEach(dep=>dependencies.add(dep));implementation=implementation.replace(/\{/, '{\n        const {'+deps.join(',')+'}=context;');}
  // Profile refresh and return timers retain their original per-document mutable state.
  if(name==='loadPublicProfile'){
   for(const dep of ['profileLoading','profileRefreshQueued','applyProfile','SUPABASE_URL']){dependencies.add(dep);implementation=implementation.replace(new RegExp('\\b'+dep+'\\b','g'),'context.'+dep);}
  }
  if(name==='refreshProjectsWhenReturning'){
   for(const dep of ['projectReturnRefreshTimer','loadPublishedProjects']){dependencies.add(dep);implementation=implementation.replace(new RegExp('\\b'+dep+'\\b','g'),'context.'+dep);}
  }
  shared.push([name,implementation]);
  for(let i=0;i<rewritten.length;i++)rewritten[i]=rewritten[i].replace(matches[i],'      function '+name+'(...args) { return sharedRuntime.'+name+'(...args); }');
 }
 const mutable=new Set(['profileLoading','profileRefreshQueued','projectReturnRefreshTimer']);
 const context=[...dependencies].map(dep=>'get '+dep+'(){return '+dep+';}'+(mutable.has(dep)?',set '+dep+'(value){'+dep+'=value;}':'')).join(',');
 for(let i=0;i<rewritten.length;i++)rewritten[i]=rewritten[i].replace('(function () {','(function () {\n      const sharedRuntime = window.PortfolioRuntimeUtils.create({'+context+'});');
 const module='(()=>{\n"use strict";\nwindow.PortfolioRuntimeUtils=Object.freeze({create(context){\n'+shared.map(x=>x[1]).join('\n')+'\nreturn Object.freeze({'+shared.map(x=>x[0]).join(',')+'});\n}});\n})();\n';
 return {module,rewritten,names:shared.map(x=>x[0])};
}
async function generateHeroImages(){
 const image=await loadImage(fs.readFileSync(path.join(root,'assets/hero-analytics-workspace.webp')));const sources=[];
 for(const width of [640,960]){const height=Math.round(width*image.height/image.width);const canvas=createCanvas(width,height);canvas.getContext('2d').drawImage(image,0,0,width,height);const bytes=canvas.toBuffer('image/webp');sources.push(writeHashed('hero-workspace-'+width,'webp',bytes)+' '+width+'w');}
 return sources.join(', ') + ', /assets/hero-analytics-workspace.webp 1400w';
}
async function run(){
 fs.mkdirSync(dir,{recursive:true});
 const htmls=mainPages.map(page=>fs.readFileSync(path.join(root,page+'.html'),'utf8'));
 const matches=htmls.map(getRuntime);if(matches.some(x=>!x))throw Error('Missing public runtime');
 const {module,rewritten,names}=extractSharedRuntime(matches.map(m=>m[1]));
 const shared=writeHashed('public-runtime-utils','js',module);
 const report={routes:{},sharedRuntimeFunctions:names,sharedRuntimeBytes:Buffer.byteLength(module)};
 for(let i=0;i<mainPages.length;i++){
  const page=mainPages[i],runtime=writeHashed('runtime-'+page,'js',rewritten[i]);
  // External classic scripts preserve original parser-time execution and ordering.
  const html=htmls[i].replace(matches[i][0],'<script src="'+shared+'"></script>\n<script src="'+runtime+'"></script>');
  fs.writeFileSync(path.join(root,page+'.html'),html);
  report.routes[page]={htmlBefore:Buffer.byteLength(htmls[i]),htmlAfter:Buffer.byteLength(html),runtimeBytes:Buffer.byteLength(rewritten[i]),runtimeBefore:Buffer.byteLength(matches[i][1])};
 }
 const src=await generateHeroImages();const index=path.join(root,'index.html');let home=fs.readFileSync(index,'utf8');
 home=home.replace(/(<img id="heroWorkspaceImage"[^>]*?)(>)/,'$1 srcset="'+src+'" sizes="(max-width: 640px) 100vw, (max-width: 960px) 100vw, 1400px"$2');fs.writeFileSync(index,home);
 for(const [page,route] of Object.entries(routes)){
  const file=path.join(root,page+'.html');let html=fs.readFileSync(file,'utf8');
  // Prune only positive, known page-exclusive IDs; keep ambiguous selectors and global rules.
  html=html.replace(/href="(portfolio-home\.css|portfolio-questions\.css|premium-five-themes(?:-[\w-]+)?\.css)(?:\?[^"]*)?"/g,(full,asset)=>{
   const original=fs.readFileSync(path.join(root,asset),'utf8');const result=pruneRouteCss(original,route).replace(/url\(\s*(["']?)(?!https?:|data:|\/|#)([a-zA-Z0-9_.-][^)"']*)\1\s*\)/gi, (full,quote,value)=>'url('+quote+'/'+value.replace(/^\.\//,'')+quote+')');
   if(result.length>=original.length)return full;
   const url=writeHashed(asset.replace('.css','')+'-'+route,'css',result);
   (report.routes[page]??={})[asset]={before:Buffer.byteLength(original),after:Buffer.byteLength(result)};
   return 'href="'+url+'"';
  });fs.writeFileSync(file,html);
 }
 // Embed the actual deployed commit in every document, rather than learning a
 // baseline from a network request that might already return a newer release.
 const commit=process.env.VERCEL_GIT_COMMIT_SHA||process.env.GITHUB_SHA||'local';
 const releasePages=[...mainPages,'case-study','videos','questions','owner'];
 const identity=commit==='local'?hash(releasePages.map(page=>fs.readFileSync(path.join(root,page+'.html'),'utf8')).join('\n')+fs.readFileSync(path.join(root,'portfolio-release-refresh.js'),'utf8')):commit;
 if(!/^[a-f0-9]{16,64}$/i.test(identity))throw Error('Invalid release identity');
 for(const page of releasePages){
  const file=path.join(root,page+'.html');
  const html=fs.readFileSync(file,'utf8').replace(/<meta name="portfolio-release-id"[^>]*>\s*/g,'');
  fs.writeFileSync(file,html.replace(/<\/head>/i,'<meta name="portfolio-release-id" content="'+identity+'">\n</head>'));
 }
 fs.writeFileSync(path.join(root,'delivery-release.json'),JSON.stringify({commit,releaseId:identity,version:'V72'})+'\n');
 fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/delivery-v71.json',JSON.stringify(report,null,2)+'\n');
 console.log('V71 delivery report '+JSON.stringify(report));
}
if(process.argv[1]&&path.basename(process.argv[1])==='optimize-delivery.mjs')await run();
