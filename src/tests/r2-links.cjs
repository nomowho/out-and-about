/* 圖片網域（Cloudflare R2）連結檢查：imgBase 有設定時，輸出檔裡每一個圖片網址都必須
   ①指向圖片網域並帶 ?v= ②在 src/r2-manifest.json 裡有對應的檔案，且 ?v= 等於該檔 sha1 前 8 碼（代表已上傳、內容一致）
   ③輸出檔裡不能再有指向本站 /img/ 或 /assets/mobile-images/ 的圖片連結（否則搬走後會破圖）。imgBase 為空就略過。 */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '../..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/site.config.json'), 'utf8'));
const base = (process.env.IMG_BASE !== undefined ? process.env.IMG_BASE : (cfg.imgBase || '')).replace(/\/+$/, '');
if (!base) { console.log('PASS r2 links: imgBase empty, skipped'); process.exit(0); }
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/r2-manifest.json'), 'utf8'));
const TEXT = new Set(['.html', '.xml', '.txt', '.css', '.js', '.json']);
const SKIP = new Set(['.git', 'node_modules', 'img', 'src', 'fonts', 'mobile-images']);
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p); } else if (TEXT.has(path.extname(e.name))) files.push(p); } })(root);
const esc = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const URL_RE = new RegExp(esc + '/((?:img|assets/mobile-images)/[^"\'()\\s,<>\\\\?#]+?\\.(?:jpe?g|webp|png|gif|svg|avif))(\\?v=([0-9a-f]{8}))?', 'g');
const LOCAL_RE = /(?<![\w.\/:-])\/(?:img|assets\/mobile-images)\/[^"'()\s,<>\\?#]+?\.(?:jpe?g|webp|png|gif|svg|avif)(?=[\s"'),<>\\?#]|$)/g;
const urls = new Set(), bad = [], local = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(URL_RE)) {
    urls.add(m[0]);
    const key = m[1], ver = m[3], mf = manifest[key];
    if (!ver) bad.push(`${path.relative(root, f)}: no ?v= → ${m[0]}`);
    else if (!mf) bad.push(`${path.relative(root, f)}: not in r2-manifest → ${key}`);
    else if (mf.sha1.slice(0, 8) !== ver) bad.push(`${path.relative(root, f)}: version mismatch → ${key} (${ver} vs ${mf.sha1.slice(0, 8)})`);
  }
  for (const m of s.matchAll(LOCAL_RE)) local.push(`${path.relative(root, f)}: ${m[0]}`);
}
try {
  assert(urls.size > 0, 'no image-domain URLs found in output');
  assert.strictEqual(bad.length, 0, `${bad.length} bad image URLs, e.g.\n` + bad.slice(0, 8).join('\n'));
  assert.strictEqual(local.length, 0, `${local.length} local image URLs remain, e.g.\n` + local.slice(0, 8).join('\n'));
  console.log(`PASS r2 links: ${urls.size} distinct image URLs across ${files.length} files, all in manifest with matching version`);
} catch (e) { console.error('FAIL r2 links: ' + e.message); process.exit(1); }
