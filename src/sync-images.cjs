#!/usr/bin/env node
/* 把網站圖片同步到 Cloudflare R2（bucket nomowho-img，公開網域 https://img.nomowho.com）。
   2026-11-29 Nomo 同意把圖片搬出 GitHub Pages（公開網站 1 GB 上限已用滿）。計畫見 100_Todo/drafts/2026-11-29_R2圖片搬家計畫.md

   上傳範圍：img/ 底下所有檔案，加上 mobile-images/manifest.json 用到的 assets/mobile-images/*.webp。
   R2 的物件鍵＝網站根目錄起算的相對路徑（img/xxx.jpg、assets/mobile-images/abc.webp），所以網址就是 https://img.nomowho.com/ + 路徑。
   比對 src/r2-manifest.json（鍵 → {size, sha1}），只傳新增或內容有變的檔案；不刪 R2 上的舊檔（保守）。
   長快取 max-age=1年 immutable：網頁裡的圖片網址會帶 ?v=<sha1 前 8 碼>，換圖就換網址。

   用法：
     node src/sync-images.cjs            上傳有變動的檔案
     node src/sync-images.cjs --dry      只列出會傳什麼
     node src/sync-images.cjs --verify   用 HTTPS 逐一檢查每個檔案都在 img.nomowho.com 上且大小相同
   需要：C:/Users/nomo/r2-tools（npm install wrangler）並已 wrangler login；環境變數 R2_CONCURRENCY 可調並行數（預設 10） */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BUCKET = 'nomowho-img', HOST = 'https://img.nomowho.com';
const WRANGLER = process.env.R2_WRANGLER || 'C:/Users/nomo/r2-tools/node_modules/wrangler/bin/wrangler.js';
const MANIFEST = path.join(__dirname, 'r2-manifest.json');
const CONC = +process.env.R2_CONCURRENCY || 10;
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
const args = new Set(process.argv.slice(2));

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}
function localFiles() {
  const keys = new Set();
  for (const f of walk(path.join(ROOT, 'img'))) keys.add(path.relative(ROOT, f).split(path.sep).join('/'));
  const mm = path.join(__dirname, 'mobile-images', 'manifest.json');
  if (fs.existsSync(mm)) {
    const m = JSON.parse(fs.readFileSync(mm, 'utf8'));
    for (const list of Object.values(m)) for (const v of list) {
      const k = 'assets/mobile-images/' + v.file;
      if (fs.existsSync(path.join(ROOT, k))) keys.add(k);
    }
  }
  return [...keys].filter(k => TYPES[path.extname(k).toLowerCase()]).sort();
}
function sha1(file) { return crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex'); }
function describe(keys) {
  const info = {};
  for (const k of keys) { const f = path.join(ROOT, k); info[k] = { size: fs.statSync(f).size, sha1: sha1(f) }; }
  return info;
}
function put(key) {
  return new Promise(resolve => {
    const file = path.join(ROOT, key);
    const a = [WRANGLER, 'r2', 'object', 'put', `${BUCKET}/${key}`, '--file', file, '--content-type', TYPES[path.extname(key).toLowerCase()], '--cache-control', 'public, max-age=31536000, immutable', '--remote'];
    cp.execFile(process.execPath, a, { cwd: process.env.R2_TOOLS || 'C:/Users/nomo/r2-tools', windowsHide: true, maxBuffer: 1 << 24 }, (err, stdout, stderr) => resolve({ ok: !err && /Upload complete/.test(stdout), err: err ? String(stderr || err.message).slice(0, 300) : (/Upload complete/.test(stdout) ? '' : String(stdout).slice(-200)) }));
  });
}
async function pool(items, fn, n) {
  let i = 0; const results = new Array(items.length);
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; results[k] = await fn(items[k], k); } }));
  return results;
}
async function upload() {
  const keys = localFiles(), info = describe(keys);
  const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  const todo = keys.filter(k => !old[k] || old[k].sha1 !== info[k].sha1 || old[k].size !== info[k].size);
  const mb = todo.reduce((s, k) => s + info[k].size, 0) / 1048576;
  console.log(`local ${keys.length} files, to upload ${todo.length} (${mb.toFixed(0)} MB), already synced ${keys.length - todo.length}`);
  if (args.has('--dry') || !todo.length) { if (args.has('--dry')) todo.slice(0, 20).forEach(k => console.log('  ' + k)); return 0; }
  let done = 0, failed = [];
  const save = () => fs.writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(Object.entries({ ...old }).sort()), null, 0) + '\n');
  await pool(todo, async key => {
    let r;
    for (let t = 1; t <= 4; t++) { r = await put(key); if (r.ok) break; await new Promise(s => setTimeout(s, 1500 * t)); }
    if (r.ok) old[key] = info[key]; else failed.push(key + ' :: ' + r.err);
    done++;
    if (done % 100 === 0 || done === todo.length) { console.log(`  ${done}/${todo.length} uploaded, ${failed.length} failed`); save(); }
  }, CONC);
  save();
  if (failed.length) { console.error('FAILED:\n' + failed.slice(0, 20).join('\n')); return 1; }
  console.log('upload complete');
  return 0;
}
async function verify() {
  const keys = localFiles(), info = describe(keys), bad = [];
  let done = 0;
  await pool(keys, async key => {
    let ok = false, note = '';
    for (let t = 1; t <= 3 && !ok; t++) {
      try {
        const r = await fetch(`${HOST}/${key}?v=${info[key].sha1.slice(0, 8)}`, { method: 'HEAD' });
        const len = +r.headers.get('content-length');
        ok = r.status === 200 && len === info[key].size;
        note = `${r.status} len=${len} want=${info[key].size}`;
      } catch (e) { note = String(e.message || e); }
      if (!ok) await new Promise(s => setTimeout(s, 800 * t));
    }
    if (!ok) bad.push(key + ' :: ' + note);
    if (++done % 500 === 0) console.log(`  checked ${done}/${keys.length}, bad ${bad.length}`);
  }, 24);
  console.log(`verify: ${keys.length - bad.length}/${keys.length} OK`);
  if (bad.length) { console.error(bad.slice(0, 30).join('\n')); return 1; }
  return 0;
}
(args.has('--verify') ? verify() : upload()).then(c => process.exit(c)).catch(e => { console.error(e); process.exit(1); });
