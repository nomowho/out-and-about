/* 把輸出檔裡的圖片網址改成指向圖片網域（Cloudflare R2：https://img.nomowho.com），並加上內容雜湊版本參數。
   2026-11-29 Nomo 同意把圖片搬出 GitHub Pages。開關：src/site.config.json 的 imgBase（空字串＝不改寫，等於退回）；環境變數 IMG_BASE 可覆寫。

   處理對象：/img/…、/assets/mobile-images/… 的圖片（jpg、jpeg、png、webp、gif、svg、avif），
   包含 HTML 的 src／srcset／data-src／style url()、JSON-LD 與 og:image 的絕對網址（https://nomowho.com/img/…）、sitemap 的 image:loc、CSS 與 JS 裡的 url(/img/…)。
   版本參數 ?v=<sha1 前 8 碼>：來源是 src/r2-manifest.json（sync-images.cjs 寫入），沒有就讀本機檔案算；
   有 ?v= 才能放心設一年 immutable 長快取（換圖＝換網址，不必再改檔名）。
   冪等：已經是圖片網域的網址不會再被處理。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const EXT = 'jpe?g|webp|png|gif|svg|avif';
const PATH = `\\/(?:img|assets\\/mobile-images)\\/[^"'()\\s,<>\\\\?#]+?\\.(?:${EXT})`;
// 1：https://nomowho.com/img/x.jpg（JSON-LD、og:image、sitemap）　2：根目錄相對 /img/x.jpg（前一字元不能是路徑的一部分）
const RE = new RegExp(`https:\\/\\/nomowho\\.com(${PATH})(?:\\?[^"'\\s)<>,\\\\]*)?(?=[\\s"'),<>\\\\?#]|$)|(?<![\\w.\\/:-])(${PATH})(?:\\?[^"'\\s)<>,\\\\]*)?(?=[\\s"'),<>\\\\?#]|$)`, 'g');

function makeRewriter(root, base, manifestFile) {
  base = String(base || '').replace(/\/+$/, '');
  let manifest = {};
  try { manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8')); } catch (e) { /* 沒有 manifest 就直接算 */ }
  const cache = new Map(), missing = new Set();
  function version(key) {
    if (cache.has(key)) return cache.get(key);
    let v = '';
    const rel = decodeURIComponent(key);
    const f = path.join(root, rel);
    if (fs.existsSync(f)) {
      const m = manifest[rel];
      const st = fs.statSync(f);
      v = (m && m.size === st.size ? m.sha1 : crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex')).slice(0, 8);
    } else if (manifest[rel]) v = manifest[rel].sha1.slice(0, 8);
    else missing.add(rel);
    cache.set(key, v);
    return v;
  }
  function rewriteText(text) {
    if (!base) return text;
    return text.replace(RE, (all, abs, rel) => {
      const p = abs || rel;                    // 例如 /img/alberobello.jpg
      const v = version(p.slice(1));
      if (!v) return all;                      // 找不到檔案就不動，留給稽核回報
      return `${base}${p}?v=${v}`;
    });
  }
  return { rewriteText, missing };
}

const TEXT_EXT = new Set(['.html', '.xml', '.txt', '.css', '.js', '.json', '.webmanifest']);
const SKIP_DIR = new Set(['.git', 'node_modules', 'img', 'src', 'tests', 'mobile-images', 'fonts']);
function rewriteTree(root, base, manifestFile) {
  const rw = makeRewriter(root, base, manifestFile);
  let changed = 0, scanned = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) walk(p); continue; }
      if (!TEXT_EXT.has(path.extname(e.name).toLowerCase())) continue;
      const s = fs.readFileSync(p, 'utf8'); scanned++;
      const t = rw.rewriteText(s);
      if (t !== s) { fs.writeFileSync(p, t); changed++; }
    }
  })(root);
  return { scanned, changed, missing: [...rw.missing] };
}

module.exports = { RE, makeRewriter, rewriteTree };
