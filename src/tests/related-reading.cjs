const fs=require('fs'),path=require('path'),assert=require('assert');
// 2026-12-31 起文章頁有四個推薦位置：story（中段）、body_end（文末手寫）、trip（旅行資訊下方）、editor（More Stories）。
const root=path.resolve(__dirname,'../..');
let pages=0,links=0,auto=0;
const idsIn=h=>[...h.matchAll(/href="(?:https:\/\/nomowho\.com)?\/stories\/([^/"?#]+)\//g)].map(x=>x[1]);
const pick=(h,re)=>(h.match(re)||[''])[0];
for(const section of ['stories','news']){
  for(const dir of fs.readdirSync(path.join(root,section),{withFileTypes:true}).filter(x=>x.isDirectory())){
    const file=path.join(root,section,dir.name,'index.html');
    if(!fs.existsSync(file))continue;
    const h=fs.readFileSync(file,'utf8'),name=`${section}/${dir.name}`;
    if(!h.includes('"@type":"BlogPosting"')&&!h.includes('"@type":"NewsArticle"'))continue;
    const nav=pick(h,/<nav class="related-reading"[^>]*>[\s\S]*?<\/nav>/);
    const story=pick(h,/<aside class="story-next"[\s\S]*?<\/aside>/),trip=pick(h,/<nav class="trip-next"[\s\S]*?<\/nav>/);
    const ids=[...idsIn(story),...idsIn(nav),...idsIn(trip)];
    if(section==='news')assert(nav,`${name}: missing inline recommendations`);
    else{
      const more=pick(h,/<section class="more">[\s\S]*?<\/section>/),body=pick(h,/<div class="body">[\s\S]*?<section class="info"/);
      assert(trip,`${name}: missing trip recommendations`);
      assert(h.indexOf(trip)>h.indexOf('<section class="info"')&&h.indexOf(trip)<h.indexOf('<section class="qa"')||!h.includes('<section class="qa"'),`${name}: trip links must follow travel info`);
      assert.equal(idsIn(more).length,3,`${name}: More Stories needs three cards`);
      assert(!idsIn(more).includes(dir.name),`${name}: self recommendation in More Stories`);
      const seen=[...new Set(idsIn(body)),...idsIn(trip),...idsIn(more)];
      assert.equal(seen.length,new Set(seen).size,`${name}: same story recommended in two places`);
      if(story){auto++;assert(h.indexOf(story)<h.indexOf('class="signoff"'),`${name}: story link must sit inside the body`);}
      const heading=pick(trip,/<h3[\s\S]*?<\/h3>/).replace(/<[^>]+>/g,'');
      assert(/^(從.+出發，還可以怎麼安排？|冬天的東北，還可以怎麼安排？|同樣在.+，還可以去哪裡？|下一趟，還可以去哪裡？)$/.test(heading),`${name}: ${heading}`);
    }
    const guides=[...trip.matchAll(/href="(\/guides\/[^"]+)"/g)].map(m=>m[1]);
    for(const g of guides)assert(fs.existsSync(path.join(root,g,'index.html')),`${name}: broken guide ${g}`);
    const inBody=section==='stories'?idsIn(pick(h,/<div class="body">[\s\S]*?<section class="info"/)):[];   // 正文裡手寫的連結也算
    assert(new Set([...ids,...inBody]).size+guides.length>=3,`${name}: fewer than three distinct stories`);
    assert.equal(ids.length,new Set(ids).size,`${name}: duplicate recommendations`);
    assert(!ids.includes(dir.name),`${name}: self recommendation`);
    for(const id of ids)assert(fs.existsSync(path.join(root,'stories',id,'index.html')),`${dir.name}: broken target ${id}`);
    if(nav)assert(h.indexOf(nav)<h.indexOf('<section class="info"')||!h.includes('<section class="info"'),`${dir.name}: links are too far below the body`);
    pages++;links+=ids.length;
  }
}
assert(pages>=107,'Article coverage unexpectedly incomplete');
console.log(`PASS reading links: ${pages} articles, ${links} valid links, ${auto} automatic mid-article links; no story is recommended twice on a page`);
