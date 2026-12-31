const fs=require('fs'),vm=require('vm'),assert=require('assert');const code=fs.readFileSync(require('path').join(__dirname,'../analytics.js'),'utf8');
function run(opts={}){
 const events={},timers=[],raf=[],observed=[],nodes=[],clicks={},image={},navigations=[];
 const body={getBoundingClientRect:()=>({top:opts.top??-500,height:2000})};
 const rec={href:'https://nomowho.com/stories/under/?private=not-sent',getAttribute:()=>'/stories/under/'};
 const ctx={URL,Date,Object,WeakSet,WeakMap,clearTimeout(){},setTimeout:f=>{timers.push(f);return timers.length},requestAnimationFrame:f=>raf.push(f),innerHeight:500,location:{assign:url=>navigations.push(url),hostname:opts.host||'nomowho.com',origin:'https://nomowho.com',pathname:'/stories/the-twist/',search:opts.search??'?private=secret'},navigator:opts.navigator||{},document:{currentScript:{dataset:{measurement:'G-EXAMPLE123'}},title:'Test article',referrer:'https://example.com/path?private=secret',visibilityState:'visible',readyState:'complete',querySelector:()=>body,querySelectorAll:()=>[rec],createElement:()=>image,head:{appendChild:n=>nodes.push(n)},addEventListener:(n,f)=>clicks[n]=f},addEventListener:(n,f,o)=>events[n]=f,IntersectionObserver:class{constructor(f){observed.push(f)}observe(){}unobserve(){}}};ctx.window=ctx;
 vm.runInNewContext(code,ctx);return {ctx,events,timers,raf,observed,nodes,clicks,rec,navigations};
}
const r=run();r.raf.shift()();r.raf.shift()();let entries=()=>r.ctx.dataLayer.map(a=>Array.from(a));
assert(entries().some(a=>a[1]==='page_view'));assert(!JSON.stringify(entries()).includes('secret'));assert(!JSON.stringify(entries()).includes('not-sent'));
assert.equal(entries().filter(a=>a[1]==='article_depth_25').length,1);assert.equal(entries().filter(a=>a[1]==='article_depth_50').length,1);
r.events.scroll();r.raf.shift()();assert.equal(entries().filter(a=>a[1]==='article_depth_50').length,1);
r.observed[0]([{target:r.rec,isIntersecting:true,intersectionRatio:.8}]);r.timers.at(-1)();r.observed[0]([{target:r.rec,isIntersecting:true,intersectionRatio:.8}]);assert.equal(entries().filter(a=>a[1]==='recommendation_view').length,1);
let prevented=false;r.clicks.click({target:{closest:()=>r.rec},button:0,preventDefault:()=>prevented=true});assert.equal(entries().filter(a=>a[1]==='recommendation_click').length,1);
assert(prevented,'Normal recommendation navigation must allow the event to flush first');
const clickEvent=entries().find(a=>a[1]==='recommendation_click');
assert.equal(typeof clickEvent[2].event_callback,'function');
assert.equal(r.navigations.length,0);
// Analytics blocked: bounded fallback still follows the exact original URL.
r.timers.at(-1)();assert.deepEqual(r.navigations,[r.rec.href]);
clickEvent[2].event_callback();assert.equal(r.navigations.length,1,'Callback and fallback must not navigate twice');
let modifiedPrevented=false;r.clicks.click({target:{closest:()=>r.rec},button:0,ctrlKey:true,preventDefault:()=>modifiedPrevented=true});assert(!modifiedPrevented,'Ctrl-click keeps native new-tab behaviour');

r.clicks.click({target:{closest:()=>({href:'https://www.instagram.com/nomowho/?private=secret'})}});assert(entries().some(a=>a[1]==='instagram_click'));assert(!JSON.stringify(entries()).includes('secret'));
assert.equal(r.nodes.length,0);r.timers[0]();assert.equal(r.nodes.length,1);assert(r.nodes[0].src.startsWith('https://www.googletagmanager.com/gtag/js?id=G-'));
for(const options of [{navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:'1'}},{host:'localhost'}])assert(!run(options).ctx.dataLayer);
// Preview visits must not initialise GA4 or enqueue events.
for(const search of ['?preview=editor', '?preview', '?utm_source=facebook&preview=1'])
 assert(!run({search}).ctx.dataLayer, 'Preview traffic must be excluded before GA4 starts');
// Defaults must precede tag initialisation, including automatically routed tags.
const startupEntries=entries(),defaults=startupEntries.find(a=>a[0]==='set');
assert(defaults, 'Set global defaults before the Google tag starts');
assert.equal(defaults[1].send_page_view,false);
assert.equal(defaults[1].page_location,'https://nomowho.com/stories/the-twist/');
assert.equal(defaults[1].allow_google_signals,false);
assert.equal(defaults[1].allow_ad_personalization_signals,false);
assert(startupEntries.indexOf(defaults)<startupEntries.findIndex(a=>a[0]==='js'));

// New events (11-28): table-of-contents jumps, source clicks, site search.
{
 const q=run();q.raf.shift()();q.raf.shift()();const ev=()=>q.ctx.dataLayer.map(a=>Array.from(a));
 const mk=(href,attr,closestHit)=>({href,getAttribute:()=>attr,closest:sel=>closestHit(sel)?{}:null});
 q.clicks.click({target:{closest:()=>mk('https://nomowho.com/stories/the-twist/#qa','#qa',s=>s==='.toc')}});
 assert.equal(ev().filter(a=>a[1]==='toc_click').length,1);assert.equal(ev().find(a=>a[1]==='toc_click')[2].section_id,'qa');
 q.clicks.click({target:{closest:()=>mk('https://www.example.org/report?token=secret#x','https://www.example.org/report?token=secret#x',s=>/refs/.test(s))}});
 const oc=ev().find(a=>a[1]==='outbound_source_click');assert(oc,'source click event');assert.equal(oc[2].link_url,'https://www.example.org/report');assert.equal(oc[2].link_domain,'www.example.org');assert(!JSON.stringify(ev()).includes('token=secret'));
 q.clicks.click({target:{closest:()=>mk('https://nomowho.com/about/','/about/',s=>/refs/.test(s))}});
 assert.equal(ev().filter(a=>a[1]==='outbound_source_click').length,1,'internal links are not source clicks');
 const before=q.timers.length;
 q.clicks.input({target:{id:'story-query',value:'  冰 教堂 '}});q.timers.at(-1)();
 const ss=ev().find(a=>a[1]==='site_search');assert(ss,'site_search event');assert.equal(ss[2].search_term,'冰 教堂');
 q.clicks.input({target:{id:'story-query',value:'冰 教堂'}});q.timers.at(-1)();assert.equal(ev().filter(a=>a[1]==='site_search').length,1,'same term is not resent');
 q.clicks.input({target:{id:'story-query',value:'a'}});q.timers.at(-1)();assert.equal(ev().filter(a=>a[1]==='site_search').length,1,'one-character terms are ignored');
 q.clicks.input({target:{id:'other',value:'abc'}});assert.equal(q.timers.length,before+3,'other inputs do not start a search timer');
}
// Recommendation slots (12-31): each reading context is reported separately.
{
 for(const [sel,name] of [['.trip-next','trip'],['.related-reading','body_end'],['.more','editor'],['.story-next','story']]){
  const q=run();q.rec.closest=s=>s===sel?{}:null;
  q.observed[0]([{target:q.rec,isIntersecting:true,intersectionRatio:.8}]);q.timers.at(-1)();
  q.clicks.click({target:{closest:()=>q.rec},button:0,ctrlKey:true,preventDefault(){}});
  const ev=q.ctx.dataLayer.map(a=>Array.from(a)).filter(a=>/^recommendation_/.test(a[1]));
  assert.deepEqual(ev.map(a=>[a[1],a[2].recommendation_slot]),[['recommendation_view',name],['recommendation_click',name]]);
 }
}
console.log('PASS GA4: sanitised URLs, depth deduplication, visible recommendations, normal links, deferred tag, DNT/GPC and preview exclusion');
