const fs = require('node:fs'), assert = require('node:assert/strict'), path = require('node:path');
const read = file=>fs.readFileSync(path.resolve(__dirname,'../..',file),'utf8');
const base='https://nomowho.com', url='/photography/';
const page=u=>read(u.slice(1)+'index.html');
const json=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const j=JSON.parse(m[1]);return j['@graph']||j;});
const stories=h=>new Set([...h.matchAll(/href="(\/stories\/[^/"]+\/)"/g)].map(m=>m[1]));
assert(page('/about/').includes('href="'+url+'"'));
assert(read('sitemap.xml').includes('<loc>'+base+url+'</loc>'));
for(const id of ['terms','request']) assert(page(url).includes('id="'+id+'"'));
for (const [series,archive] of Object.entries({japan:'destinations/japan','italy-drive':'destinations/italy',portugal:'destinations/portugal',norway:'destinations/norway',austria:'destinations/austria','architecture-walk':'category/architecture','art-wander':'category/art'})) {
  const u='/series/'+series+'/', h=page(u), all=stories(page('/'+archive+'/')), selected=stories(h);
  assert(h.includes('href="/'+archive+'/"'),series);
  const picks=h.split('class="guide-columns">')[1].split('</section>')[0];
  assert.equal((picks.match(/<h3>/g)||[]).length,3);
  const pickIds=stories(picks);
  assert(pickIds.size>0 && pickIds.size<all.size && [...pickIds].every(x=>all.has(x)),series);
  const lower=h.split('id="all-stories"')[1].split('</section>')[0];
  assert(h.includes('href="#all-stories"'));
  assert.deepEqual(stories(lower),all,series);
  assert.equal((lower.match(/href="\/stories\/[^/"]+\/"/g)||[]).length,all.size);
  const list=json(h).find(j=>j['@type']==='CollectionPage').mainEntity.itemListElement;
  assert.equal(list.length,all.size,series);assert.deepEqual(list.map(x=>x.url),[...stories(lower)].map(x=>base+x));
  for(const k of selected) assert(page(k).includes('<h1'),k);
  console.log(series,pickIds.size,all.size);
}
let count=0;
function check(v) {
  if(!v||typeof v!=='object')return;
  if(v['@type']==='ImageObject'&&v.contentUrl) {
    if(v.copyrightNotice==='© Nomo') {
      assert.equal(v.license,base+url+'#terms');
      assert.equal(v.acquireLicensePage,base+url+'#request');count++;
    } else {assert.notEqual(v.license,base+url+'#terms');assert.notEqual(v.acquireLicensePage,base+url+'#request');}
  }
  Object.values(v).forEach(check);
}
for(const [,u] of read('sitemap.xml').matchAll(/<loc>https:\/\/nomowho.com([^<]+)<\/loc>/g)) check(json(page(u)));
assert(count>0);console.log('PASS licensing',count);
