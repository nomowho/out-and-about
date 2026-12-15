// Validate published JSON-LD, including covers, pairs and stacks. Run after node src/build.cjs.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const registry = require('../photo-credits.json');
const manifest = require('../r2-manifest.json');
const profiles = ['https://www.instagram.com/nomowho/', 'https://www.facebook.com/nomogram/', 'https://www.threads.com/@nomowho'];
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const data = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => {
  const x = JSON.parse(m[1]);
  return x['@graph'] || [x];
});
const home = data(read('index.html'));
for (const type of ['Person','Organization']) assert.deepEqual(home.find(o=>o['@type']===type).sameAs, profiles);
assert.deepEqual(data(read('about/index.html')).find(o=>o['@type']==='AboutPage').mainEntity.sameAs,profiles);
const seen = new Set(), own = new Set();
let total = 0, pages = 0;
for (const dir of ['stories','guides','news']) {
  for (const name of fs.readdirSync(path.join(root,dir))) {
    const file = dir+'/'+name+'/index.html';
    if (!fs.existsSync(path.join(root,file))) continue;
    const html = read(file);
    const doc = data(html).find(o=>['BlogPosting','Article','NewsArticle'].includes(o['@type']));
    if (!doc) continue;
    pages++;
    assert.deepEqual(doc.author.sameAs,profiles,file);
    assert.deepEqual(doc.publisher.sameAs,profiles,file);
    if (dir === 'news') {
      assert(!doc.image.some(i=>i.copyrightNotice || i.creator),file);
      continue;
    }
    const photos = doc.image.filter(i=>typeof i==='object');
    const article = html.match(/<article>([\s\S]*?)<\/article>/)[1];
    for (const image of photos) {
      const url = new URL(image.contentUrl);
      const key = decodeURIComponent(url.pathname.slice(1));
      assert.equal(image['@type'],'ImageObject',key);
      assert.equal(image.url,image.contentUrl,key);
      assert(article.includes(image.contentUrl),key+' not present in article');
      if(url.searchParams.has('v')) assert.equal(url.searchParams.get('v'),manifest[key].sha1.slice(0,8),key);
      const [source,digest] = (registry[key]||'').split(':');
      if(source) assert.equal(digest,manifest[key].sha1,key);
      if (source==='nomo') {
        assert.equal(image.creator.name,'Nomo',key);
        assert.equal(image.creator['@id'],doc.author['@id'],key);
        assert.equal(image.creditText,'Nomo｜我出去一下',key);
        assert.equal(image.copyrightNotice,'© Nomo',key);
        assert(!/插畫｜|示意圖|攝影：|照片：/.test(image.caption||''),key);
        own.add(key);
      } else {
        assert.equal(image.copyrightNotice,undefined,key);
        assert.notEqual(image.creator?.name,'Nomo',key);
        assert(!image.creditText?.includes('Nomo'),key);
      }
      if(key.startsWith('img/scala-santa/ill-')||key==='img/nazare/diagram.jpg') assert(!source,key);
      if(key==='img/nazare/giant.jpg') assert.equal(image.creator.name,'Luis Ascenso');
      if(key==='img/aufzug-cafe/cover-prinz.jpg') assert.equal(image.creator.name,'Christian Prinz');
      if(key==='img/aufzug-cafe/cars.jpg') assert.equal(image.creditText,'Aufzug Cafe');
      seen.add(key); total++;
    }
  }
}
for(const key of Object.keys(registry)) assert(seen.has(key),'Unused or missing credit: '+key);
console.log('PASS official profiles and image metadata:',{pages,total,files:seen.size,nomo:own.size});
