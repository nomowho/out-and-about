// PICK UP 色系配組用：分析每篇卡片圖的顏色，寫進 src/card-colors.json（publish.sh 在建置前執行；只重算有變動的圖）
// side＝小卡圖（cardPortrait 或 img/<id>.jpg，裁正方形）；big＝中間大圖（只算 pickup-data.js 的 PICK_CENTER，依序取 heroImage／cover／小卡圖中第一張直式的）
// 每張圖記：L a b（平均 Lab）、C（平均彩度）、busy（顏色雜亂度，太雜的圖平均色會失真，不拿來當小卡）
const fs = require('fs'), path = require('path'), vm = require('vm');
let sharp;
try { sharp = require('sharp'); } catch (e) { sharp = require(path.join(process.env.APPDATA || '', 'npm/node_modules/sharp')); }
const ROOT = path.join(__dirname, '..'), SRC = __dirname, OUT = path.join(SRC, 'card-colors.json');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const code = ['const POST_DETAIL = {};', read('posts-data.js'), read('pickup-data.js'),
  ...fs.readdirSync(path.join(SRC, 'articles')).filter(f => f.endsWith('.js')).map(f => read('articles/' + f)),
  ';({ POSTS, POST_DETAIL, PICK_CENTER })'].join('\n');
const { POSTS, POST_DETAIL, PICK_CENTER } = vm.runInNewContext(code);

const lin = c => (c /= 255, c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function lab(r, g, b) {
  r = lin(r); g = lin(g); b = lin(b);
  let x = (r * .4124 + g * .3576 + b * .1805) / .95047, y = r * .2126 + g * .7152 + b * .0722, z = (r * .0193 + g * .1192 + b * .9505) / 1.08883;
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const exists = f => f && fs.existsSync(path.join(ROOT, f));
const stamp = f => { const s = fs.statSync(path.join(ROOT, f)); return s.size + ':' + Math.round(s.mtimeMs); };
async function feat(file, w, h) {
  const { data } = await sharp(path.join(ROOT, file)).rotate().resize(w, h, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < data.length; i += 3) px.push(lab(data[i], data[i + 1], data[i + 2]));
  const n = px.length, m = k => px.reduce((t, p) => t + p[k], 0) / n;
  const L = m(0), a = m(1), b = m(2), C = px.reduce((t, p) => t + Math.hypot(p[1], p[2]), 0) / n;
  const busy = Math.sqrt(px.reduce((t, p) => t + (p[1] - a) ** 2 + (p[2] - b) ** 2, 0) / n);
  const r = v => Math.round(v * 10) / 10;
  return { file, stamp: stamp(file), L: r(L), a: r(a), b: r(b), C: r(C), busy: r(busy) };
}
async function isPortrait(f) {
  if (!exists(f)) return false;
  const m = await sharp(path.join(ROOT, f)).metadata();
  const [w, h] = (m.orientation || 1) >= 5 ? [m.height, m.width] : [m.width, m.height];
  return h > w * 1.1;
}

(async () => {
  const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  const out = {};
  let fresh = 0;
  const get = async (prev, file, w, h) => (prev && prev.file === file && prev.stamp === stamp(file)) ? prev : (fresh++, feat(file, w, h));
  for (const p of POSTS) {
    if (p.photo === false) continue;
    const d = POST_DETAIL[p.id] || {}, side = d.cardPortrait || `img/${p.id}.jpg`;
    if (!exists(side)) continue;
    const o = old[p.id] || {}, rec = { side: await get(o.side, side, 32, 32) };
    if (PICK_CENTER.includes(p.id)) {
      for (const f of [d.heroImage, d.cover, side]) if (await isPortrait(f)) { rec.big = await get(o.big, f, 30, 45); break; }
      if (!rec.big) console.warn('card-colors: no portrait image for center', p.id);
    }
    out[p.id] = rec;
  }
  for (const id of PICK_CENTER) if (!out[id]) console.warn('card-colors: PICK_CENTER id not found or no photo:', id);
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`card-colors: ${Object.keys(out).length} posts, ${fresh} images analysed`);
})();
