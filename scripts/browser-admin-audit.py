"""Offline visual + navigation smoke test; uses synthetic records, NEVER production writes."""
import json, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
MOCK_JS=r'''
(()=>{
  const owner='esoterikjoshua@gmail.com';
  let profile={id:'main',name:'Example Owner',email:owner,professional_title:'Analytics Engineer',short_bio:'I turn complicated data into trustworthy insights.', location:'Lagos, Nigeria',site_copy:{}, skills:[{name:'Power BI',description:'Dashboards'}],about_title:'About my work', about_intro:'Analytics and reporting', about_bio:'A sample biography for visual testing.',active_palette:'solara',updated_at:'2026-11-02T00:00:00Z'};
  let projects=[{id:'test-project-one',title:'Retail Performance Analytics',category:'dashboard',summary:'A synthetic dashboard for the admin audit.',description:'Example synthetic case study',is_published:true,created_at:'2026-10-01T00:00:00Z',updated_at:'2026-10-10T00:00:00Z',sort_order:1,tools:['Power BI'],cover_path:null,report_path:null},{id:'test-project-two',title:'Operations Insight',summary:'A second synthetic draft.',description:'Synthetic data',category:'analysis',is_published:false,created_at:'2026-10-02T00:00:00Z',sort_order:2}];
  class Query { constructor(table){this.table=table;this.operation='read';this.payload=null;this.keys=[];this.wantCount=false;} select(k,opts){this.keys=k;this.wantCount=!!opts?.count;return this;} eq(){return this;} neq(){return this;} order(){return this;} limit(){return this;} range(){return this;} gt(){return this;} in(){return this;} update(x){this.operation='update';this.payload=x;return this;} insert(x){this.operation='insert';this.payload=x;return this;} delete(){this.operation='delete';return this;} single(){let r=this.run();return Promise.resolve({...r,data:Array.isArray(r.data)?r.data[0]||null:r.data});} maybeSingle(){return this.single();} then(ok,bad){return Promise.resolve(this.run()).then(ok,bad);} run(){
    if(this.table==='portfolio_profile') {if(this.operation==='update'){profile={...profile,...this.payload}; window.__mockWrites=(window.__mockWrites||0)+1;}return {data:this.operation==='read'&&this.keys==='*'?[profile]:this.operation==='read'?[profile]:[profile],error:null,count:1};}
    if(this.table==='portfolio_projects'){if(this.operation==='update'){projects[0]={...projects[0],...this.payload};window.__mockWrites=(window.__mockWrites||0)+1;return {data:[{id:projects[0].id}],error:null};}if(this.operation==='insert'){projects.push({...this.payload,id:'new-test-project'});window.__mockWrites=(window.__mockWrites||0)+1;return {data:[{id:'new-test-project'}],error:null};}if(this.operation==='delete'){window.__mockWrites=(window.__mockWrites||0)+1;return {data:[{id:'test-project-one'}],error:null};}return {data:projects,error:null,count:projects.length};}
    if(this.table==='project_reviews')return {data:[],error:null,count:0};
    return {data:[],error:null,count:0}; }
  }
  window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{email:owner}},error:null}),getSession:async()=>({data:{session:{user:{email:owner}}},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null}),resetPasswordForEmail:async()=>({error:null})},from:(t)=>new Query(t),storage:{from:()=>({getPublicUrl:(x)=>({data:{publicUrl:'http://localhost/mock/'+x}}),upload:async()=>({error:null}),remove:async()=>({error:null})})}})};
})();
'''
import re
owner_html=(ROOT/'public/owner.html').read_text()
css=(ROOT/'public/portfolio-owner.css').read_text()
owner_html=re.sub(r'<link[^>]+href="https?://[^>]*>', '',owner_html, flags=re.I)
owner_html=re.sub(r'<link[^>]*href="portfolio-owner\.css[^>]*>', lambda _: '<style>'+css+'</style>', owner_html, flags=re.I)
owner_html=re.sub(r'<script[^>]+src="https?://[^>]*></script>', '',owner_html, flags=re.I)
owner_html=re.sub(r'<script[^>]*src="([^"?]+)\.js[^>]*></script>', lambda m: '<script>'+((ROOT/'public'/(m.group(1)+'.js')).read_text() if m.group(1)!='site-palette-bootstrap' else '')+'</script>', owner_html, flags=re.I)
owner_html=owner_html.replace('</head>','<script>'+MOCK_JS+'</script></head>',1)
errors=[]; records=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for palette in ['wine','blue','orange','solara','agency']:
  for mode in ['dark','light']:
   page=browser.new_page(viewport={'width':1280,'height':900},device_scale_factor=1,reduced_motion='reduce')
   page.on('pageerror',lambda error:errors.append(str(error)))
   page.set_content(owner_html,wait_until='domcontentloaded',timeout=20000)
   page.evaluate('''({pal,mode})=>{document.documentElement.dataset.theme=mode;document.documentElement.dataset.palette=pal;document.documentElement.classList.remove('site-palette-pending');}''',{'pal':palette,'mode':mode})
   try:page.wait_for_function('document.getElementById("adminPanel") && !document.getElementById("adminPanel").classList.contains("hidden")',timeout=6000)
   except:errors.append('Admin did not open: '+palette+'/'+mode+' '+(page.locator('#authMessage').inner_text() or ''))
   for width in [360,768,1280]:
    page.set_viewport_size({'width':width,'height':900})
    for tab in ['overview','profile','about','homepage','headings','skills','project','manage','reviews','settings','youtube']:
     page.evaluate('(name)=>switchAdminTab(name)',tab)
     probe=page.evaluate('''() => {const panel=document.querySelector('.tab-page.active');const box=panel?.getBoundingClientRect();return {palette:document.documentElement.dataset.palette,mode:document.documentElement.dataset.theme,overflow:document.documentElement.scrollWidth-window.innerWidth,visible:!!box&&box.width>0,card:panel?.id}}''')
     if not probe['visible'] or probe['overflow']>4 or probe['palette']!=palette or probe['mode']!=mode:errors.append(f"{palette}/{mode}/{width}/{tab}: {probe}")
     records.append([palette,mode,width,tab,probe['overflow']])
    if width==1280 and palette in ['solara','wine'] and mode in ['dark','light']:
     page.evaluate('switchAdminTab("overview")')
     (ROOT/'previews-admin').mkdir(exist_ok=True)
     page.screenshot(path=str(ROOT/f'previews-admin/{palette}_{mode}_1280.png'),full_page=False,animations='disabled')
    if width==360 and palette=='solara' and mode=='dark':
     page.evaluate('switchAdminTab("project")')
     page.screenshot(path=str(ROOT/'previews-admin/solara_dark_project_360.png'),full_page=False,animations='disabled')
   if palette=='solara' and mode=='dark':
    # All writes are confined to the synthetic client defined above.
    page.evaluate('switchAdminTab("manage")')
    page.locator('[data-edit-project="test-project-one"]').click()
    if page.locator('#projectTitle').input_value()!='Retail Performance Analytics':
     errors.append('Edit project did not hydrate its existing record')
    page.locator('#projectTitle').fill('Retail Performance Analytics — Updated')
    page.locator('#projectForm').evaluate('(el)=>el.requestSubmit()')
    try:page.wait_for_function('document.querySelector("#adminProjects")?.textContent.includes("Retail Performance Analytics — Updated")',timeout=5000)
    except:errors.append('Project save did not update the existing project list')
    if page.evaluate('window.__mockWrites||0')<1:errors.append('Project save did not call the data layer')
    page.evaluate('switchAdminTab("profile")')
    page.locator('#profileName').fill('Updated Example Owner')
    page.locator('#profileForm').evaluate('(el)=>el.requestSubmit()')
    try:page.wait_for_function('document.querySelector("#profileSaveStatus")?.textContent.includes("successfully")',timeout=5000)
    except:errors.append('Profile save did not confirm update')
    if page.evaluate('window.__mockWrites||0')<2:errors.append('Profile save did not call the data layer')
    if page.locator('#heading-hero-title').count() or page.locator('#heading-about-title').count():
     errors.append('Duplicate hero/about edit controls were not removed')
    if not page.locator('#heading-hero-label').count():errors.append('Shared microcopy editor missing')
    page.evaluate('switchAdminTab("settings")')
    before=page.evaluate('document.documentElement.dataset.theme')
    page.locator('#studioSettingsTheme').click()
    after=page.evaluate('document.documentElement.dataset.theme')
    if before==after:errors.append('Settings theme shortcut did not operate the real theme switch')
   page.close()
 browser.close()
summary={'checks':len(records),'failed':len(errors),'errors':errors[:30]}
(ROOT/'admin-browser-audit.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
if errors:raise SystemExit(1)
