// Out and About 靜態頁產生器
// 用法：node src/build.cjs   （在專案根目錄執行；輸出直接寫到根目錄，圖片在 img/ 不搬動）
// 資料：src/posts-data.js、src/news-data.js、src/series-data.js、src/articles/<id>.js
// 版面 CSS：從 src/templates/*.html 的 <style> 抽出，再疊上 src/common.css（手機版與共用元件）
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), SRC = __dirname;
const CFG = JSON.parse(fs.readFileSync(path.join(SRC, 'site.config.json'), 'utf8'));
const IMG_BASE = String(process.env.IMG_BASE !== undefined ? process.env.IMG_BASE : (CFG.imgBase || '')).replace(/\/+$/, '');   // 圖片網域（Cloudflare R2）；空字串＝圖片仍由本站提供
const SITE = CFG.url.replace(/\/$/, '');           // 正式網址（不含結尾斜線）
const abs = p => SITE + p;
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const MAP_LINKS = JSON.parse(read('map-links.json'));
const mapRow = id => { const l = MAP_LINKS[id]; return l && l.length ? [['Google 地圖', l.map(([t, q]) => '<a href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">' + t.replace(/&/g, '&amp;') + '</a>').join('、')]] : []; };

/* ── 載入資料 ── */
const code = ['const POST_DETAIL = {};', read('posts-data.js'), read('news-data.js'), read('series-data.js'), read('stories-data.js'), read('geo-data.js'), read('reels-data.js'), read('english-names.js'), read('season-data.js'), read('pickup-data.js'),
  ...fs.readdirSync(path.join(SRC, 'articles')).filter(f => f.endsWith('.js')).map(f => read('articles/' + f)),
  ';({ POSTS, NEWS, SERIES, POST_DETAIL, STORIES, CITIES, REELS, EN_NAMES, EN_ENABLED, SEASON, PICK_CENTER })'].join('\n');
const { POSTS, NEWS, SERIES, POST_DETAIL, STORIES, CITIES, REELS, EN_NAMES, EN_ENABLED, SEASON, PICK_CENTER } = vm.runInNewContext(code);
// 旅行資訊最上面加一列「英文名稱」（景點｜城市, 國家；Nomo 2026-11-25）
for (const p of POSTS) { const d = POST_DETAIL[p.id], e = EN_NAMES[p.id]; if (EN_ENABLED && d && e) { const [spot, city, country] = e; const place = [city, country].filter((x, i, a) => x && a.indexOf(x) === i).join(', '); d.info = [['英文名稱', spot + '｜' + place], ...(d.info || [])]; } }
function hasCat(p, cat) { return p.cat === cat || (p.extraCats || []).includes(cat); }
const byId = Object.fromEntries(POSTS.map(p => [p.id, p]));
const postsNew = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
// 系列專題：region／cat 型的系列自動收錄（新到舊）；沒有照片的系列（img 或 wide 為空）首頁先不放
for (const s of SERIES) if (!s.ids) s.ids = postsNew.filter(p => (s.region && p.region === s.region) || (s.cat && hasCat(p, s.cat))).map(p => p.id);
const SERIES_GUIDES = JSON.parse(read('series-guides.json'));
const editorial = require('./editorial.cjs');
editorial.select(SERIES, SERIES_GUIDES, byId);
const NEWS_TRAVEL_NOTES = JSON.parse(read('news-travel-notes.json'));
const AOMORI_GUIDE = JSON.parse(read('aomori-winter.json'));
const guideUrl = '/guides/aomori-winter/';
const SERIES_SHOWN = SERIES.filter(s => !s.theme && s.img && s.wide);   // 首頁專題大圖
const SERIES_THEMES = SERIES.filter(s => s.theme);   // 首頁 SERIES 區：跨國主題（Nomo 11-25）
// 已刪除的系列：舊網址轉到新系列（Nomo 11-20），避免 Google 已收錄的連結變 404
const SERIES_MOVED = { 'europe-architecture': 'architecture-walk', 'architecture-museum': 'architecture-walk' };
// 2026-11-24 哈修塔特三篇合併：兩個舊文章網址轉到合併後的 /stories/hallstatt/
const STORY_MOVED = { 'hallstatt-beinhaus': 'hallstatt', 'hallstatt-hideaway': 'hallstatt' };
// 首頁保留最新十則；所有新聞內頁、存檔與 sitemap 持續公開。
const NEWS_MAX = 10;
const newsAll = [...NEWS].sort((a, b) => b.date.localeCompare(a.date));
const newsNew = newsAll.slice(0, NEWS_MAX);
// 網站版上線日：IG 改寫的文章以這天當作網站版的修改日期（除非文章自己有 updated）
const WEB_LAUNCH = CFG.webLaunch || '2026-11-17';
const TOP7 = [...POSTS].filter(p => p.photo !== false).sort((a, b) => b.likes - a.likes).slice(0, 7);

const CATS = {
  ARCHITECTURE: { zh: '建築', d: '從高第的石頭森林到北歐的當代建築，看人怎麼用空間說故事。' },
  ART:          { zh: '藝術', d: '美術館、雕塑與畫作，走進作品誕生的地方。' },
  HISTORY:      { zh: '歷史', d: '古希臘劇場、羅馬廢墟、神社古寺與城市的傷疤，每個地方都有它的過去式。' },
  NATURE:       { zh: '自然', d: '火山、峽灣、雪地與溪流，把自己交給風景的時刻。' },
  FOOD:         { zh: '美食', d: '從早餐店到海底餐廳，用味道記住一座城市。',
                  img: 'img/category/food.jpg', lead: 'pasteis-de-belem' },   // 12-15 Nomo 指定美食主圖（貝倫蛋塔）
  GUIDE:        { zh: '指南', d: '一次整理好的行程與必訪清單。' }
};
const REGION_ORDER = ['Japan', 'Taiwan', 'Italy', 'Spain', 'France', 'Portugal', 'Austria', 'Germany', 'Hungary', 'Norway', 'Sweden', 'Denmark', 'Faroe', 'Russia', 'Vatican'];   // 梵蒂岡沒有子地區，放最後（Nomo 11-19）
const REGION_ZH = { Japan: '日本', Taiwan: '台灣', Italy: '義大利', Vatican: '梵蒂岡', Spain: '西班牙', France: '法國', Portugal: '葡萄牙', Norway: '挪威', Denmark: '丹麥', Austria: '奧地利', Germany: '德國', Hungary: '匈牙利', Sweden: '瑞典', Faroe: '法羅群島', Russia: '俄羅斯', World: '多國' };   // World：跨國總覽文（冬天十大 winter-top10，12-11），不產國家頁
const AREA_EN = { '青森': 'AOMORI', '岩手': 'IWATE', '宮城': 'MIYAGI', '山形': 'YAMAGATA', '愛知': 'AICHI', '東京': 'TOKYO', '靜岡': 'SHIZUOKA', '屏東': 'PINGTUNG' };
const areaEn = p => AREA_EN[p.area] || p.area.toUpperCase();
const regions = REGION_ORDER.filter(r => POSTS.some(p => p.region === r));

/* ── 小工具 ── */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '');
// 避免段落最後一行只剩一個字：段尾最後 3 個中文字（含標點）綁在一起不斷行
// 2026-12-14 Nomo：全站不顯示圖說（畫面上），圖說文字保留在 img alt 與結構化資料 ImageObject.caption 給搜尋引擎；要恢復把 SHOW_CAPTIONS 改 true
const SHOW_CAPTIONS = false;
// 12-15 例外：店家／他人提供的照片要看得到出處，該區塊寫 credit:true（封面寫 coverCredit:true）就照常顯示原圖說
const figcap = (c, credit) => (SHOW_CAPTIONS || credit) && c ? `<figcaption>${c}</figcaption>` : '';
// 每張圖的說明文字（圖說／alt），給結構化資料 ImageObject.caption 用
const plainCap = c => String(c || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const imageCaps = d => { const m = {}; const put = (src, c) => { if (src && !m[src] && plainCap(c)) m[src] = plainCap(c); };
  put(d.cover, d.coverCap);
  for (const b of d.body || []) {
    if (b.src) put(b.src, b.alt || b.cap);
    if (b.imgs) { const caps = (b.cap || '').split(/右：/); const alts = Array.isArray(b.alts) ? b.alts : b.t === 'pair' && caps.length === 2 ? [caps[0].replace(/^左：/, ''), caps[1]] : [b.cap, b.cap];
      b.imgs.forEach((x, i) => Array.isArray(x) ? x.forEach((y, j) => put(y, Array.isArray(alts[i]) ? alts[i][j] : alts[i])) : put(x, alts[i])); }
  }
  return m; };
// 只為已核對的文章照片標示權利。清單格式為「來源代號:檔案 SHA-1」，換圖後須重新確認。
const photoCredits = JSON.parse(read('photo-credits.json'));
const photoSources = {
  nomo: { creator: { '@type': 'Person', '@id': abs('/#nomo'), name: 'Nomo' },
    creditText: 'Nomo｜我出去一下', copyrightNotice: '© Nomo',
    license: abs(editorial.licensing + '#terms'), acquireLicensePage: abs(editorial.licensing + '#request') },
  aufzug: { creditText: 'Aufzug Cafe' },
  prinz: { creator: { '@type': 'Person', name: 'Christian Prinz' }, creditText: 'Christian Prinz – Little Prinz Productions' },
  ascenso: { creator: { '@type': 'Person', name: 'Luis Ascenso' }, creditText: 'Luis Ascenso（CC BY 2.0）' }
};
function articleImages(d, images) {
  const caps = imageCaps(d);
  const external = new Set(d.coverCredit ? [d.cover] : []);
  for (const b of d.body) if (b.credit) {
    for (const src of b.src ? [b.src] : (b.imgs || []).flat()) external.add(src);
  }
  return [...new Set(images)].map(src => {
    const url = abs('/' + src);
    const image = { '@type': 'ImageObject', url, contentUrl: url };
    if (caps[src]) image.caption = caps[src];
    const entry = photoCredits[src];
    if (!entry) return image;
    const [source, digest] = entry.split(':');
    if (source === 'nomo' && external.has(src)) return image;
    const actual = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, src))).digest('hex');
    if (actual !== digest) {
      console.warn('Photo credit omitted, recheck changed file:', src);
      return image;
    }
    return { ...image, ...photoSources[source] };
  });
}
const noOrphan = h => h.replace(/([　-鿿＀-￯]{3})(<\/(?:p|dd|dt|figcaption|li|h2|h3)>)/g, '<span class="nw">$1</span>$2');
const iso = d => d.replace(/\./g, '-');
// Source dates have day precision. Serialize the beginning of that recorded day
// in the publisher's timezone; do not change the day or invent an editing time.
const structuredDates = value => Array.isArray(value) ? value.map(structuredDates) : value && typeof value === 'object'
  ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, /^(datePublished|dateModified)$/.test(key) && /^\d{4}-\d{2}-\d{2}$/.test(item) ? item + 'T00:00:00+08:00' : structuredDates(item)])) : value;
const fixLinks = h => h.replace(/post\.html#([\w-]+)/g, '/stories/$1/').replace(/news\.html#([\w-]+)/g, '/news/$1/');
const cut = (s, n) => { s = strip(s); if (s.length <= n) return s; const t = s.slice(0, n); const i = Math.max(t.lastIndexOf('。'), t.lastIndexOf('；')); return i > n * 0.5 ? t.slice(0, i + 1) : t.slice(0, n - 1) + '…'; };
const url = { post: id => `/stories/${id}/`, news: id => `/news/${id}/`, cat: k => `/category/${k.toLowerCase()}/`, series: id => `/series/${id}/`, dest: r => `/destinations/${r.toLowerCase()}/` };
const BUILD_DATE = process.env.SITE_BUILD_DATE || new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Taipei'});
const contentDates = require('./content-dates.cjs');
const datesFile = path.join(SRC, 'content-dates.json');
const dates = fs.existsSync(datesFile) ? JSON.parse(read('content-dates.json')) : {};
const pageDates = new Map();

/* 圖片尺寸（讀 JPEG 檔頭），給 width/height 與 srcset 用 */
const dimCache = {};
function dims(rel) {
  if (rel in dimCache) return dimCache[rel];
  let out = null;
  try {
    const b = fs.readFileSync(path.join(ROOT, rel)); let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { out = { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; break; }
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch (e) {}
  return dimCache[rel] = out;
}
const MOBILE_MEDIA = JSON.parse(read('mobile-images/manifest.json'));
const missing = [];
function img(src, alt, { lazy = true, sizes = '100vw', cls = '', small = false, mobile = true, mobileKey = '' } = {}) {
  const rel = src.replace(/^\//, ''), d = dims(rel), mrel = rel.replace(/\.[^.]+$/, '.m.jpg'), m = dims(mrel), srel = rel.replace(/\.[^.]+$/, '.s.jpg'), sm = small ? dims(srel) : null;
  if (!d) missing.push(rel);
  const lrel = rel.replace(/.[^.]+$/, '.l.jpg'), lg = dims(lrel);
  const parts = [sm && d && sm.w < d.w && (!m || sm.w < m.w) ? `/${srel} ${sm.w}w` : '', d && m && m.w < d.w ? `/${mrel} ${m.w}w` : '', lg && d && lg.w < d.w && (!m || lg.w > m.w) ? `/${lrel} ${lg.w}w` : '', d ? `/${rel} ${d.w}w` : ''].filter(Boolean);   // small＝另加 600px 縮圖（Photo Journal 瀑布流用）
  const srcset = parts.length > 1 ? ` srcset="${parts.join(', ')}" sizes="${sizes}"` : '';
  const image = `<img src="/${srcset && m ? mrel : rel}"${srcset} alt="${esc(alt || '')}"${d ? ` width="${d.w}" height="${d.h}"` : ''}${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"${cls ? ` class="${cls}"` : ''}>`;
  const variants = mobile && ((mobileKey && MOBILE_MEDIA[mobileKey]) || MOBILE_MEDIA[rel]);   // mobileKey：首圖用 4:3 裁切的大尺寸版本（optimize-mobile-images.py）
  return variants ? `<picture><source media="(max-width:700px)" type="image/webp" srcset="${variants.map(v => '/assets/mobile-images/' + v.file + ' ' + v.width + 'w').join(', ')}" sizes="${sizes}">${image}</picture>` : image;
}
const BIG_SIZES = '(max-width:560px) calc(100vw - 40px), (max-width:1000px) 100vw, 800px';   // PICK UP／IN SEASON 中間大圖：桌機格子約 600px 寬又是直式裁切，宣告 800px 讓瀏覽器載 1080px 以上版本（Nomo 12-08 嫌糊）
const CARD_SIZES = '(max-width:560px) calc(100vw - 40px), (max-width:1000px) 50vw, 380px';   // 手機卡片左右各 20px 留白，標準確才會選 720px 縮圖（PageSpeed 11-18）
const thumb = (p, lazy = true) => p.photo === false
  ? `<div class="ph"><span>${p.region.toUpperCase()} · ${p.area}</span><b>${p.zh}</b><i>照片整理中</i></div>`
  : img((POST_DETAIL[p.id] && POST_DETAIL[p.id].cardPortrait) || `img/${p.id}.jpg`, p.zh, { lazy, sizes: CARD_SIZES, small: true }).replace('<img ', (() => { const dd = POST_DETAIL[p.id] || {}, st = []; if (Number.isFinite(dd.cardZoom)) st.push(`scale:${dd.cardZoom};transform-origin:${dd.cardOrigin || '50% 50%'}`); if (dd.cardPos) st.push(`object-position:${dd.cardPos}`); return st.length ? `<img style="${st.join(';')}" ` : '<img '; })());   // small＝600px 縮圖，手機與小卡片自動選用（PageSpeed 11-18）
const ogImg = p => abs(p && p.photo !== false ? `/img/${p.id}.jpg` : `/img/${TOP7[0].id}.jpg`);

/* ── 共用版型 ── */
const compactCSS = require('./compact-css.cjs');
const HOME_MEDIA = JSON.parse(read('home-images/manifest.json'));
fs.mkdirSync(path.join(ROOT, 'assets', 'home-images'), { recursive: true });
for (const entry of Object.values(HOME_MEDIA)) for (const v of entry.variants) fs.copyFileSync(path.join(SRC, 'home-images', v.file), path.join(ROOT, 'assets', 'home-images', v.file));
function homeMobileSource(key) {
  const entry = HOME_MEDIA[key];
  if (!entry) throw new Error('Missing homepage image: ' + key);
  return '<source media="(max-width:700px)" type="image/webp" srcset="' + entry.variants.map(v => '/assets/home-images/' + v.file + ' ' + v.width + 'w').join(', ') + '" sizes="84vw">';
}
fs.mkdirSync(path.join(ROOT, 'assets', 'mobile-images'), {recursive:true});
for (const variants of Object.values(MOBILE_MEDIA)) for (const v of variants) fs.copyFileSync(path.join(SRC,'mobile-images',v.file), path.join(ROOT,'assets','mobile-images',v.file));
for (const file of ['analytics.js','image-fallback.js']) fs.copyFileSync(path.join(SRC,file),path.join(ROOT,'assets',file));
const css = {};
for (const t of ['home', 'post', 'news', 'category']) {
  css[t] = read(`templates/${t}.html`).match(/<style>([\s\S]*?)<\/style>/)[1].trim();
  fs.writeFileSync(path.join(ROOT, 'assets', `${t}.css`), compactCSS(css[t]) + '\n');
}
fs.copyFileSync(path.join(SRC, 'brand', 'nomo-logo.jpg'), path.join(ROOT, 'assets', 'nomo-logo.jpg'));
fs.copyFileSync(path.join(SRC, 'brand', 'browser-logo.png'), path.join(ROOT, 'assets', 'browser-logo.png'));
fs.copyFileSync(path.join(SRC, 'brand', 'favicon.ico'), path.join(ROOT, 'favicon.ico'));
fs.copyFileSync(path.join(SRC, 'brand', 'favicon-192.png'), path.join(ROOT, 'assets', 'favicon-192.png'));
fs.mkdirSync(path.join(ROOT, 'assets', 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, 'fonts')).filter(f => /\.(woff2|txt)$/.test(f))) fs.copyFileSync(path.join(SRC, 'fonts', f), path.join(ROOT, 'assets', 'fonts', f));
fs.writeFileSync(path.join(ROOT, 'assets', 'common.css'), compactCSS(read('fonts/latin.css') + '\n' + read('common.css')) + '\n');
fs.copyFileSync(path.join(SRC, 'site.js'), path.join(ROOT, 'assets', 'site.js'));
const assetVersions = new Map();
const assetVersion = name => {
  if (!assetVersions.has(name)) assetVersions.set(name, crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'assets', name))).digest('hex').slice(0, 12));
  return assetVersions.get(name);
};
const pagedUrl = (base, number) => number === 1 ? base : base + 'page/' + number + '/';
const pagination = (base, current, total) => total <= 1 ? '' : `<nav class="pagination" aria-label="分頁">${current > 1 ? `<a rel="prev" href="${pagedUrl(base, current - 1)}">← 上一頁</a>` : '<span></span>'}<span>第 ${current} / ${total} 頁</span>${current < total ? `<a rel="next" href="${pagedUrl(base, current + 1)}">下一頁 →</a>` : '<span></span>'}</nav>`;


const catLabel = k => (k === 'FOOD' ? 'CUISINE' : k);   // 顯示名稱（2026-12-10 Nomo：FOOD 改 CUISINE，網址與資料鍵維持 food）
const LITE = new Set(['FOOD', 'GUIDE']);   // A3b：篇數還少的分類，選單字色較淡（Nomo 11-18）
const navLinks = on => `<a href="/news/"${on === 'NEWS' ? ' class="on" aria-current="page"' : ''}>NEWS</a><a href="/destinations/"${on === 'COUNTRIES' ? ' class="on" aria-current="page"' : ''}>DESTINATIONS</a>` +
  Object.keys(CATS).map(k => { const c = [on === k ? 'on' : '', LITE.has(k) ? 'lite' : ''].filter(Boolean).join(' '); return `<a href="${url.cat(k)}"${c ? ` class="${c}"` : ''}${on === k ? ' aria-current="page"' : ''}>${catLabel(k)}</a>`; }).join('');

const OFFICIAL_PROFILES = ['https://www.instagram.com/nomowho/', 'https://www.facebook.com/nomogram/', 'https://www.threads.com/@nomowho'];
const PERSON = { '@type': 'Person', '@id': abs('/#nomo'), name: 'Nomo', alternateName: 'nomowho', url: abs('/about/'), sameAs: OFFICIAL_PROFILES, description: '旅遊內容創作者，經營 Instagram @nomowho「我出去一下就回來」，寫建築、藝術、歷史與自然。' };
const ORG = { '@type': 'Organization', '@id': abs('/#org'), name: '我出去一下就回來', alternateName: ['我出去一下', 'Out and About', 'nomowho', 'Nomo'], url: abs('/'), logo: { '@type': 'ImageObject', url: abs('/assets/browser-logo.png') }, sameAs: OFFICIAL_PROFILES };
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const listLd = (name, list) => ({ '@type': 'ItemList', name, numberOfItems: list.length, itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(x.u), name: x.n })) });

// metaDescription 只用於搜尋摘要；desc 保留給分享卡片與文章結構化資料。
function page({ file, title, desc, metaDescription = desc, canonical, type = 'website', image, style, nav = '', main, ld = [], bodyCls = '', extraHead = '', progress = false, footNote = 'Text &amp; photography by Nomo' }) {
  const html = `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(metaDescription)}">
<meta name="author" content="Nomo">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${abs(canonical)}">
<link rel="alternate" hreflang="zh-Hant-TW" href="${abs(canonical)}">
<link rel="alternate" hreflang="x-default" href="${abs(canonical)}">
<link rel="alternate" type="application/rss+xml" title="Out and About" href="${abs('/feed.xml')}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="我出去一下就回來">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(canonical)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
<meta name="theme-color" content="#ffffff">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com https://static.cloudflareinsights.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; font-src 'self'; img-src 'self' data: https:; connect-src 'self' https://cloudflareinsights.com https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://www.googletagmanager.com; frame-src https://www.instagram.com; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests">
<link rel="icon" href="/favicon.ico" sizes="48x48 96x96">
<link rel="icon" href="/assets/favicon-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="/assets/browser-logo.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/assets/browser-logo.png">
${IMG_BASE ? `<link rel="preconnect" href="${IMG_BASE}">
` : ''}${extraHead}<link rel="preload" href="/assets/fonts/bodoni-moda-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/${style}.css?v=${assetVersion(style + '.css')}">
<link rel="stylesheet" href="/assets/common.css?v=${assetVersion('common.css')}">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(structuredDates(x)).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${bodyCls}">
<a class="skip" href="#main">跳到主要內容</a>
<header class="head" id="head">
  <div class="bar">
    <div class="tools"><button type="button" id="menuBtn" aria-label="開啟選單" aria-expanded="false" aria-controls="drawer"><i class="burger" aria-hidden="true"></i><span>Menu</span></button></div>
    <a class="logo" href="/" aria-label="Out and About 首頁"><b>Out and About</b><small>我出去一下就回來</small></a>
    <div class="tools r"><a class="header-search" href="/stories/#story-query"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>找文章</span></a>${progress ? `<button type="button" class="share" id="shareBtn" aria-label="分享這篇文章" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.5V3.5M7.75 7.5 12 3.25l4.25 4.25"/><path d="M8.5 10.5H6v10h12v-10h-2.5"/></svg><span>Share</span></button><div class="sharemenu" id="shareMenu" hidden><button type="button" data-share="copy">複製連結</button><a data-share="line" target="_blank" rel="noopener">LINE</a><a data-share="fb" target="_blank" rel="noopener">Facebook</a><a data-share="x" target="_blank" rel="noopener">X</a></div>` : ""}<a class="en ig" href="https://www.instagram.com/nomowho/" rel="me noopener">Instagram</a></div>
  </div>
  <nav class="nav" aria-label="分類">${navLinks(nav)}</nav>
  ${main.includes('class="toc"') ? `<nav class="article-shortcuts" aria-label="文章快捷導覽"><a href="#contents">目次</a>${main.includes('id="info"') ? '<a href="#info">旅行資訊</a>' : ''}</nav>` : ''}
  ${progress ? '<div class="progress" id="progress"></div>' : ''}
</header>
<div class="drawer" id="drawer" hidden>
  <div class="drawer-in">
    <button type="button" class="drawer-x" id="menuClose" aria-label="關閉選單">✕</button>
    <a class="drawer-search" href="/stories/#story-query"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>找文章</span></a>
    <p class="drawer-h">CATEGORY</p>
    <ul><li><a href="/news/"><b>NEWS</b><span>世界旅遊新訊</span></a></li>
      ${Object.entries(CATS).map(([k, v]) => `<li><a href="${url.cat(k)}"><b>${catLabel(k)}</b><span>${v.zh}</span></a></li>`).join('')}</ul>
    <p class="drawer-h">SERIES</p>
    <ul class="sm">${SERIES.map(s => `<li><a href="${url.series(s.id)}">${s.t}</a></li>`).join('')}</ul>
    <p class="drawer-h"><a href="/stories/">ALL STORIES</a></p>
    <p class="drawer-h"><a href="/destinations/">DESTINATIONS</a></p>
    <ul class="sm two">${regions.map(r => `<li><a href="${url.dest(r)}">${REGION_ZH[r]}</a></li>`).join('')}</ul>
    <p class="drawer-foot"><a href="/about/">關於 Out and About</a><a href="/travel-recap/">旅行地球動畫怎麼做</a><a href="https://www.instagram.com/nomowho/" rel="me noopener">Instagram @nomowho</a></p>
  </div>
</div>
<main id="main">${noOrphan(fixLinks(main))}</main>
<footer>
  <a class="logo" href="/"><b>Out and About</b><small>我出去一下就回來</small></a>
  <nav aria-label="頁尾"><a href="/about/">ABOUT</a><a href="/stories/">ALL STORIES</a>${navLinks('')}<a href="https://www.instagram.com/nomowho/" rel="me noopener">INSTAGRAM</a></nav>
  <p>© 2026 Nomo · ${footNote}</p>
</footer>
<script src="/assets/site.js?v=${assetVersion('site.js')}" defer></script>
${canonical === '/' ? `<script src="/assets/image-fallback.js?v=${assetVersion('image-fallback.js')}" defer></script>` : ''}
${CFG.ga4 ? `<script src="/assets/analytics.js?v=${assetVersion('analytics.js')}" data-measurement="${esc(CFG.ga4)}" defer></script>` : ''}
${CFG.cfBeacon ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CFG.cfBeacon}"}'></script>` : ''}
</body>
</html>
`;
  const out = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const fallback = dates[canonical] ? dates[canonical].date : BUILD_DATE;
  dates[canonical] = contentDates.record(dates[canonical], contentDates.signature(html), fallback, BUILD_DATE);
  if (!/^\/(stories|news)\/[^/]+\/$/.test(canonical) || canonical === '/news/archive/') pageDates.set(canonical, dates[canonical].date);
  fs.writeFileSync(out, html);
  return html;
}

/* ── 卡片 ── */
/* 橫式卡片格（3:2）：卡片圖是直式、主圖是橫式時改用主圖（Nomo 11-20） */
const landCover = p => { const d = POST_DETAIL[p.id], c = p.photo !== false && d && d.cover, cd = c && dims(c), k = dims('img/' + p.id + '.jpg'); return !!(cd && cd.w > cd.h * 1.15 && k && k.h > k.w); };
const hasCardH = p => p.photo !== false && !!(POST_DETAIL[p.id] && POST_DETAIL[p.id].cardH);   /* 11-26：直式封面的文章若指定了 cardH，橫式卡片格也用它（植田正治、冰教堂） */
const postCard = (p, { extra = '', place = true, hidden = false, cls = '', cover = false, land = false, cardImage = '', csizes = '(max-width:560px) calc(100vw - 40px), (max-width:1000px) 100vw, 560px' } = {}) => `
  <a class="card${cls ? ' ' + cls : ''}"${hidden ? ' hidden' : ''} href="${url.post(p.id)}">
    <figure>${extra}${cardImage ? img(cardImage, p.zh, { sizes: csizes, small: true }) : (cover || (land && (landCover(p) || hasCardH(p)))) && POST_DETAIL[p.id] && POST_DETAIL[p.id].cover ? img(POST_DETAIL[p.id].cardH || POST_DETAIL[p.id].cover, p.zh, { sizes: csizes, small: true }) : thumb(p)}</figure>
    <div class="meta"><span class="cat">${catLabel(p.cat)}</span><time datetime="${iso(p.date)}">${p.date}</time></div>
    <h3>${p.title}</h3>${place ? `<div class="place">${p.zh}，${p.area}</div>` : ''}
  </a>`;
/* 首頁 Latest：編號橫向卡（參考 Casa BRUTUS Headlines，Nomo 11-18） */
const hlCard = (n, k) => `
  <a class="hl" href="${url.news(n.id)}"><span class="hl-n">${k}.</span><div class="hl-b"><h3>${n.title}</h3><p>${n.dek}</p><div class="hl-f"><span class="hl-src">${n.place}｜${n.src}</span><span class="hl-more">READ MORE<svg viewBox="0 0 22 10" aria-hidden="true"><path d="M0 5h20M16 1l4 4-4 4"/></svg></span></div></div></a>`;
const newsCard = (n, isNew) => `
  <a class="card tcard" href="${url.news(n.id)}">
    <div class="meta"><span class="cat">NEWS · ${n.region}</span><time datetime="${iso(n.date)}">${n.date}</time>${isNew ? '<span class="new">NEW</span>' : ''}</div>
    <h3>${n.title}</h3>
    <div class="src">${n.place}｜編譯自 ${n.src}</div>
  </a>`;

const sitemap = [];   // { loc, lastmod, images[] }

/* ── 文章頁 ── */
/* 直式靠邊圖（side）要有足夠的文字在旁邊繞排，否則桌機會留一大塊空白：
   後面文字不夠 → 往上移到前一段文字的開頭；前後都不夠 → 改成置中直式圖（tall） */
const SIDE_MIN = 200;
const plainLen = b => b.t === 'p' ? strip(b.text).length : 0;
// 正文結尾落款「我出去一下就回來」：放在最後一段正文之後；文末的「→ 延伸閱讀」連結排在落款下方（外電頁不使用）
// 落款連到關於頁：每篇文章多一條指向作者介紹的內部連結（E-E-A-T）
const SIGNOFF = '<p class="signoff"><a href="/about/" aria-label="我出去一下就回來：關於 Out and About 與作者 Nomo"><span class="zh">我出去一下就回來</span><span class="en" lang="en">Out and About</span></a></p>';
function readingLinks(manual, related) {
  manual = manual.map(fixLinks);
  const existing = new Set(manual.join('').matchAll(/href="(?:https:\/\/nomowho\.com)?\/stories\/([^/"?#]+)\//g).map(m => m[1]));
  const extra = related.filter(p => !existing.has(p.id));
  if (!manual.length && !extra.length) return '';
  return `<nav class="related-reading" aria-label="延伸閱讀"><p class="reading-label">接著讀</p>${manual.join('')}${extra.length ? `<ul>${extra.map(p => `<li><a href="${url.post(p.id)}">${esc(p.title)}</a><span aria-hidden="true"> →</span></li>`).join('')}</ul>` : ''}</nav>`;
}
function withSignoff(htmls, related = []) {
  let i = htmls.length;
  while (i > 0 && /^<p>→/.test(htmls[i - 1])) i--;
  return [...htmls.slice(0, i), SIGNOFF, readingLinks(htmls.slice(i), related)].join('');
}
function relatedPosts(p, n = 3) {
  const cats = new Set([p.cat, ...(p.extraCats || [])].filter(Boolean));
  const candidates = POSTS.filter(x => x.id !== p.id && POST_DETAIL[x.id]);
  const rank = x => {
    const shared = [x.cat, ...(x.extraCats || [])].filter(c => cats.has(c)).length;
    const country = !!p.region && x.region === p.region;
    const area = country && !!p.area && x.area === p.area;
    return (area ? 300 : country ? 200 : shared ? 100 : 0) + shared * 10;
  };
  // 同分以文章組合輪替，避免每篇永遠只推同樣三篇。
  const tie = x => { let h = 0; for (const ch of p.id + '/' + x.id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
  return candidates.sort((a, b) => rank(b) - rank(a) || tie(a) - tie(b)).slice(0, n);
}

/* ── 三種推薦位置（2026-12-31）：挑選規則在 next-reads.cjs，設定在 reading-paths.json ── */
const READING_PATHS = JSON.parse(read('reading-paths.json'));
const nextReads = require('./next-reads.cjs')({ POSTS, POST_DETAIL, SERIES, CITIES, REGION_ZH, paths: READING_PATHS });
const storyIds = html => [...html.matchAll(/href="(?:https:\/\/nomowho\.com)?\/stories\/([^/"?#]+)\//g)].map(m => m[1]);
const smallThumb = h => h.replace(/ sizes="[^"]*"/, ' sizes="96px"');
const storyNext = p => `<aside class="story-next" aria-label="順著故事延伸"><a href="${url.post(p.id)}"><figure>${smallThumb(thumb(p))}</figure><div><small>順著故事延伸</small><b>${p.title}</b><span>${p.zh}，${p.area}</span></div></a></aside>`;
const tripNext = ({ heading, guide, trip }) => !trip.length && !guide ? '' : `<nav class="trip-next" aria-labelledby="trip-h"><h3 id="trip-h">${heading}</h3><ul>${guide ? `<li><a href="${guide.href}"><figure>${img(guide.img, '', { sizes: '96px', small: true })}</figure><div><b>${guide.title}</b><span>${guide.sub}</span></div></a></li>` : ''}${trip.map(x => `<li><a href="${url.post(x.id)}"><figure>${smallThumb(thumb(x))}</figure><div><b>${(READING_PATHS.ask || {})[x.id] || x.title}</b><span>${x.zh}，${x.area}</span></div></a></li>`).join('')}</ul></nav>`;
// 中段位置：依文字量找最接近一半的小標題，插在它前面，不打斷段落
function storySlot(body) {
  const lens = body.map(plainLen), total = lens.reduce((a, b) => a + b, 0) || 1;
  let sum = 0, best = -1, gap = Infinity;
  body.forEach((b, i) => { const at = sum / total; if (i && b.t === 'h' && at >= .3 && at <= .75 && Math.abs(at - .5) < gap) { best = i; gap = Math.abs(at - .5); } sum += lens[i]; });
  return best;
}
// 正文中段（15%–92%）已有手寫站內連結，就不再自動插入
function hasStoryLink(body) {
  const lens = body.map(plainLen), total = lens.reduce((a, b) => a + b, 0) || 1;
  let sum = 0;
  return body.some((b, i) => { const at = (sum + lens[i] / 2) / total; sum += lens[i]; return b.t === 'p' && !/^→/.test(b.text) && at > .15 && at < .92 && storyIds(fixLinks(b.text)).length > 0; });
}

function layoutSides(body) {
  const out = body.map(b => ({ ...b }));
  for (let i = 0; i < out.length; i++) {
    const b = out[i];
    if (b.t !== 'img' || b.size !== 'side') continue;
    let after = 0; for (let j = i + 1; j < out.length && out[j].t === 'p'; j++) after += plainLen(out[j]);
    if (after >= SIDE_MIN) continue;
    let k = i - 1, before = 0; while (k >= 0 && out[k].t === 'p') { before += plainLen(out[k]); k--; }
    if (before + after >= SIDE_MIN && k + 1 < i) {
      out.splice(i, 1); out.splice(k + 1, 0, b);           // 移到這段文字最前面，讓文字在旁邊繞排
    } else {
      b.size = 'tall';
    }
  }
  return out;
}
function block(b) {
  if (b.t === 'p') return `<p>${b.text}</p>`;
  if (b.t === 'h') return `<h2 id="${b.id}">${b.text}</h2>`;
  if (b.t === 'route') return `<ol class="route">${b.items.map(([n, d]) => `<li><b>${n}</b><span>${d}</span></li>`).join('')}</ol>`;
  if (b.t === 'quote') return `<blockquote><p lang="ja">${b.text}</p>${b.note ? `<cite>${b.note}</cite>` : ''}</blockquote>`;
  if (b.t === 'img') {
    const size = b.size || 'wide';
    const sizes = size === 'full' ? '100vw' : (size === 'side' || size === 'tall') ? '(max-width:900px) 100vw, 440px' : '(max-width:1000px) 100vw, 980px';
    return `<figure class="${size}${b.fit === 'natural' ? ' natural' : ''}">${img(b.src, b.alt || b.cap, { sizes }).replace('<img ', b.pos ? `<img style="object-position:${esc(b.pos)}" ` : '<img ')}${figcap(b.cap, b.credit)}</figure>`;
  }
  if (b.t === 'pair') {
    const caps = (b.cap || '').split(/右：/);
    const alts = Array.isArray(b.alts) ? b.alts : caps.length === 2 ?   /* 12-06：alts 只給 alt、不顯示圖說（托馬爾） */ [caps[0].replace(/^左：/, '').replace(/[。\s]+$/, ''), caps[1].replace(/[。\s]+$/, '')] : [b.cap || '', b.cap || ''];
    // imgs 裡的某一格可以是陣列：那一格改成上下兩張疊放
    const cell = (s, i) => Array.isArray(s)
      ? `<div class="stack">${s.map((x, j) => img(x, Array.isArray(alts[i]) ? alts[i][j] : alts[i], { sizes: '(max-width:700px) 50vw, 490px' })).join('')}</div>`   /* 12-09：alts 的某格也可以是陣列，上下兩張各自的 alt */
      : img(s, alts[i], { sizes: '(max-width:700px) 50vw, 490px' });
    return `<figure class="pair"><div class="two">${b.imgs.map(cell).join('')}</div>${figcap(b.cap, b.credit)}</figure>`;
  }
  // 12-09「上下兩張」：兩張橫式上下疊成單獨一格，寬度比照直式單張，照片保持原比例不裁切
  if (b.t === 'stack') {
    const alts = Array.isArray(b.alts) ? b.alts : [b.cap || '', b.cap || ''];
    return `<figure class="tall stk"><div class="stack">${b.imgs.map((x, j) => { const h = img(x, alts[j], { sizes: '(max-width:900px) 100vw, 440px' }); const m = h.match(/width="(\d+)" height="(\d+)"/); return m ? h.replace('<img ', `<img style="aspect-ratio:${m[1]}/${m[2]}" `) : h; }).join('')}</div>${figcap(b.cap, b.credit)}</figure>`;
  }
  return '';
}
// 景點實體：文章有 place 欄位時補上別名、官網、座標與 sameAs（維基數據等），讓搜尋引擎對得上是哪一個地點
function placeLd(p, d) {
  const pl = d.place || {};
  const o = { '@type': 'TouristAttraction', name: p.zh };
  if (pl.alt) o.alternateName = pl.alt;
  if (pl.url) o.url = pl.url;
  if (pl.sameAs) o.sameAs = pl.sameAs;
  if (REGION_ORDER.includes(p.region)) o.address = Object.assign({ '@type': 'PostalAddress', addressRegion: p.area, addressCountry: p.region }, pl.address || {});
  if (pl.geo) o.geo = { '@type': 'GeoCoordinates', latitude: pl.geo[0], longitude: pl.geo[1] };
  return o;
}
const authorBox = hasSrc => `<aside class="author" aria-label="關於作者"><b>文・攝影｜Nomo</b><p>旅遊內容創作者，經營 Instagram <a href="https://www.instagram.com/nomowho/" rel="me noopener" target="_blank">@nomowho</a>「我出去一下就回來」</p><a href="/about/">關於 Out and About ›</a></aside>`;
const modOf = (p, d) => {
  const key = 'article:' + p.id;
  const fallback = d.updated || (iso(p.date) > WEB_LAUNCH ? iso(p.date) : WEB_LAUNCH);
  const hash = crypto.createHash('sha256').update(JSON.stringify([p.title,p.cat,p.extraCats,d])).digest('hex');
  dates[key] = contentDates.record(dates[key], hash, fallback, BUILD_DATE);
  // An explicit editorial date may be more recent than the existing registry.
  return dates[key].date > fallback ? dates[key].date : fallback;
};

for (const p of POSTS) {
  const d = POST_DETAIL[p.id];
  if (!d) { console.warn('no article for', p.id); continue; }
  const title = d.seoTitle || p.title, desc = cut(d.dek, 155);
  const cover = d.cover || null;
  const images = [cover, ...d.body.flatMap(b => b.src ? [b.src] : (b.imgs || []).flat())].filter(Boolean);
  const head = `
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a><i>›</i><a href="${url.cat(p.cat)}">${catLabel(p.cat)}</a><i>›</i><a href="${REGION_ORDER.includes(p.region) ? url.dest(p.region) : '/destinations/'}">${REGION_ZH[p.region] || p.region}</a></nav>
      <div class="meta"><a href="${url.cat(p.cat)}">${catLabel(p.cat)}</a><span>· ${areaEn(p)}</span><time datetime="${iso(p.date)}">${p.date}</time></div>
      <h1>${title}</h1>
      <p class="dek">${d.dek}</p>
      <div class="by"><strong style="color:var(--ink)"><span lang="en">Text &amp; Photography by Nomo</span>｜<a href="/" style="white-space:nowrap;text-decoration:underline #C8F500 3px;text-underline-offset:.22em;text-decoration-skip-ink:none">我出去一下</a></strong>${d.visit ? `<span>造訪｜${d.visit}</span>` : ''}<span>地點｜${p.zh}，${p.area}</span></div>`;
  const split = d.coverLayout === 'split' || (d.coverLayout !== 'wide' && !!cover && (cd => !!cd && cd.h > cd.w * 1.1)(dims(cover))); /* 封面是直式照片就自動用左右分欄；要強制橫幅版型才寫 coverLayout:'wide' */
  const top = !cover
    ? `<header class="ahead noimg">${head}</header>`
    : split
      ? `<section class="split"><header class="ahead">${head}</header><figure>${img(cover, d.coverCap || p.zh, { lazy: false, sizes: '(max-width:900px) 100vw, 44vw' }).replace('<img ', d.coverPos ? `<img style="object-position:${d.coverPos}" ` : '<img ')}${figcap(d.coverCap, d.coverCredit)}</figure></section>`
      : `<div class="cover">${img(cover, d.coverCap || p.zh, { lazy: false, sizes: '100vw', mobileKey: 'cover:' + cover }).replace('<img ', (d.coverPos || Number.isFinite(d.coverSaturation)) ? `<img style="${d.coverPos ? `object-position:${d.coverPos};` : ''}${Number.isFinite(d.coverSaturation) ? `filter:saturate(${d.coverSaturation});` : ''}" ` : '<img ')}</div>${(SHOW_CAPTIONS || d.coverCredit) && d.coverCap ? `<p class="covercap">${d.coverCap}</p>` : ''}<header class="ahead">${head}</header>`;
  const heads = d.body.filter(b => b.t === 'h');
  const bodyList = layoutSides(d.body), blocks = bodyList.map(block);
  const reads = nextReads(p, { linked: new Set(storyIds(fixLinks(blocks.join('')))), linkedPages: new Set([...blocks.join('').matchAll(/href="(\/guides\/[^"]+)"/g)].map(m => m[1])), storyLinked: hasStoryLink(bodyList) });
  const slotAt = reads.story ? storySlot(bodyList) : -1;
  if (slotAt > 0) blocks[slotAt] = storyNext(reads.story) + blocks[slotAt];
  const bodyHtml = withSignoff(blocks);   // 文末「接著讀」只放手寫連結；自動推薦移到旅行資訊下方（2026-12-31）
  const moreCards = reads.editor;
  const main = `<article>${top}
      <nav class="toc" id="contents" aria-label="目次"><details class="in"><summary><h2>CONTENTS 目次</h2><span class="toc-action" aria-hidden="true"></span></summary><ol>
        ${heads.map(b => `<li><a href="#${b.id}">${b.text}</a></li>`).join('')}
        ${d.info ? '<li><a href="#info">旅行資訊</a></li>' : ''}${d.faq ? '<li><a href="#qa">常見問題</a></li>' : ''}${d.sources ? '<li><a href="#sources">資料來源</a></li>' : ''}
      </ol></details></nav>
      <div class="body">${bodyHtml}</div>
      ${d.info ? `<section class="info" id="info"><div class="in"><h2><span class="en">Travel Info</span><span>旅行資訊</span></h2><dl>${d.info.concat(mapRow(p.id)).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><p class="note">開放時間與費用可能調整，出發前請以官方公告為準。</p></div>${tripNext(reads)}</section>` : ''}
      ${d.faq ? `<section class="qa" id="qa"><h2><span class="en">Q&amp;A</span><span>常見問題</span></h2><dl>${d.faq.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl></section>` : ''}
      ${d.sources ? `<section class="refs" id="sources"><h2><span class="en">Sources</span><span>資料來源</span></h2><ol>${d.sources.map(([t, h, note]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a>${note ? `<span>${note}</span>` : ''}</li>`).join('')}</ol></section>` : ''}
      ${authorBox(!!d.sources)}
      ${d.noOrig ? '' : `<aside class="orig"><div class="in"><p><b>ORIGINALLY ON INSTAGRAM</b>這篇最早以圖卡形式發在 @nomowho，網站版補上了交通、時間與常見問題。</p><a href="${p.ig ? `https://www.instagram.com/nomowho/p/${p.ig}/` : 'https://www.instagram.com/nomowho/'}" target="_blank" rel="noopener">看 IG 原貼文</a></div></aside>`}
    </article>
    ${moreCards.length ? `<section class="more"><div class="box">
      <div class="sh"><h2>More Stories</h2><span>接著讀</span></div>
      <div class="grid">${moreCards.map(x => postCard(x, { place: false, land: true })).join('')}</div>
    </div></section>` : ''}`;
  const u = url.post(p.id);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': abs(u) + '#article', headline: cut(title, 110), name: title, description: desc,
      image: images.length ? articleImages(d, images) : [ogImg(p)], inLanguage: 'zh-Hant-TW',
      datePublished: iso(p.date), dateModified: modOf(p, d), articleSection: `${catLabel(p.cat)} ${CATS[p.cat] ? CATS[p.cat].zh : ''}`.trim(),
      keywords: [p.zh, p.area, REGION_ZH[p.region] || p.region, CATS[p.cat] ? CATS[p.cat].zh : p.cat, '旅遊'].join(', '),
      mainEntityOfPage: { '@type': 'WebPage', '@id': abs(u) }, isPartOf: { '@id': abs('/#website') },
      author: PERSON, publisher: ORG,
      about: placeLd(p, d) },
    crumbLd([['Out and About', '/'], [catLabel(p.cat), url.cat(p.cat)], [title, u]])
  ];
  if (d.faq) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
  page({ file: `stories/${p.id}/index.html`, title: `${title}｜Out and About`, desc, metaDescription: strip(d.metaDescription || '').trim() || desc, canonical: u, type: 'article', image: cover ? abs('/' + cover) : ogImg(p), style: 'post', nav: p.cat, main, ld, progress: true,
    extraHead: `<meta property="article:published_time" content="${iso(p.date)}">\n${true ? `<meta property="article:modified_time" content="${modOf(p, d)}">\n` : ''}<meta property="article:author" content="Nomo">\n<meta property="article:section" content="${catLabel(p.cat)}">\n` });
  sitemap.push({ loc: u, lastmod: modOf(p, d), images: images.map(s => abs('/' + s)) });
}

/* ── 外電頁 ── */
newsAll.forEach(n => {
  const key = 'news:' + n.id;
  const travel = NEWS_TRAVEL_NOTES[n.id];
  const hash = crypto.createHash('sha256').update(JSON.stringify([n, travel])).digest('hex');
  dates[key] = contentDates.record(dates[key], hash, n.updated || iso(n.date), BUILD_DATE);
  const modified = dates[key].date;

  const i = newsAll.indexOf(n);
  const others = [...newsAll.slice(i + 1), ...newsAll.slice(0, i)].slice(0, 3);
  const newsRegion = REGION_ORDER.find(r => (n.place + ' ' + n.region).includes(REGION_ZH[r]) || (n.place + ' ' + n.region).includes(r));
  const picks = relatedPosts({ id: n.id, region: newsRegion });
  const u = url.news(n.id), desc = cut(n.dek || n.title, 155);
  const main = `<article>
    <div class="box"><nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<a href="/news/">NEWS</a>›<span>${n.region}</span></nav></div>
    <header class="ahead">
      <div class="meta"><span>NEWS · ${n.region}</span><time datetime="${iso(n.date)}">${n.date}</time></div>
      <h1>${n.title}</h1>
      ${n.dek ? `<p class="dek">${n.dek}</p>` : ''}
      <p class="by">編譯｜<b>Nomo</b>　${n.place}　資料來源 ${n.src}</p>
    </header>
    <div class="wrap">
      <div class="body">
        ${n.body.filter(s => !travel || s.h !== '編者按').map(s => `${s.h ? `<h2>${s.h}</h2>` : ''}${s.p.map(t => `<p>${t}</p>`).join('')}`).join('')}
        ${travel ? `<section class="travel-notes" aria-label="旅行安排">
          ${travel.sections.map(s => `<h2>${s.h}</h2>${s.p.map(t => `<p>${t}</p>`).join('')}`).join('')}
          <p class="travel-checked">旅行資訊查閱｜<time datetime="${travel.checked}">${travel.checked.replace(/-/g, '.')}</time></p>
          <ul class="travel-sources">${travel.sources.map(([label, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join('')}</ul>
        </section>` : ''}

        ${readingLinks([], picks)}
        ${n.faq && n.faq.length ? `<section class="qa" aria-labelledby="qa-h"><h2 id="qa-h"><span class="en">Q&amp;A</span><span>常見問題</span></h2><dl>${n.faq.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl></section>` : ''}
        ${n.also ? `<div class="also"><b>ALSO</b>${n.also}</div>` : ''}
        <div class="source">
          新聞內容由 Nomo 依下列報導編譯，旅行安排另參考上列資料，票務與營運依各單位最新公告。Nomo 是旅遊內容創作者，經營 Instagram <a href="https://www.instagram.com/nomowho/" rel="me noopener" target="_blank">@nomowho</a>「我出去一下就回來」。<br>
          原文：<b>${n.src}</b>〈${n.srcTitle}〉${n.srcAuthor ? `，${n.srcAuthor}` : ''}，${n.date}　<a href="${n.url}" target="_blank" rel="noopener nofollow">原文出處</a>
        </div>
      </div>
      ${n.facts ? `<aside class="side"><div class="facts"><h3>Fact Sheet<small>重點速查</small></h3><dl>${n.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div><p class="place">● ${n.place}</p></aside>` : ''}
    </div></article>
    <section class="more"><div class="box">
      <div class="sh"><h2>More News</h2><span>更多世界旅遊新訊</span><a class="viewmore" href="/news/">View More　›</a></div>
      <div class="grid">${others.map(x => newsCard(x)).join('')}</div>
    </div></section>
    <section class="more plain"><div class="box">
      <div class="sh"><h2>PICK UP</h2></div>
      <div class="grid">${picks.map(x => postCard(x, { place: false, land: true })).join('')}</div>
    </div></section>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'NewsArticle', '@id': abs(u) + '#article', headline: cut(n.title, 110), description: desc, inLanguage: 'zh-Hant-TW',
      datePublished: iso(n.date), dateModified: modified, image: [ogImg(null)], mainEntityOfPage: { '@type': 'WebPage', '@id': abs(u) },
      author: PERSON, publisher: ORG, contentLocation: { '@type': 'Place', name: n.place },
      isBasedOn: n.url },
    crumbLd([['Out and About', '/'], ['NEWS', '/news/'], [n.title, u]])
  ];
  if (n.faq && n.faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: n.faq.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
  page({ file: `news/${n.id}/index.html`, title: `${n.title}｜Out and About`, desc, canonical: u, type: 'article', image: ogImg(null), style: 'news', nav: 'NEWS', main, ld, progress: true,
    footNote: '世界旅遊新訊編譯自國際媒體，著作權屬原刊登媒體', extraHead: `<meta property="article:published_time" content="${iso(n.date)}">\n` });
  sitemap.push({ loc: u, lastmod: modified, images: [] });
});

/* ── 青森冬季行程：編輯建議，非另造親訪紀錄 ── */
{
  const g = AOMORI_GUIDE, u = guideUrl;
  const key = 'guide:' + g.id;
  const hash = crypto.createHash('sha256').update(JSON.stringify(g)).digest('hex');
  dates[key] = contentDates.record(dates[key], hash, g.published, BUILD_DATE);
  const modified = dates[key].date;
  const heads = g.body.filter(b => b.t === 'h');
  const related = g.related.map(id => byId[id]).filter(Boolean);
  const guideMore = relatedPosts({ id: 'aomori-winter', region: 'Japan', area: '青森', cat: 'GUIDE', extraCats: ['NATURE', 'ART'] }, 12).filter(x => !related.some(r => r.id === x.id)).slice(0, 3);   // 文字版已列出 6 篇親訪文，卡片改推同國家的其他文章（11-28）
  const main = `<article>
    <section class="split"><header class="ahead">
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a><i>›</i><a href="/category/guide/">GUIDE</a><i>›</i><span>青森冬季行程</span></nav>
      <div class="meta"><span>GUIDE · AOMORI</span><time datetime="${g.published}">${g.published.replace(/-/g, '.')}</time></div>
      <h1>${g.title}</h1><p class="dek">${g.dek}</p>
      <div class="by"><span>行程整理｜<b>Nomo</b></span><span>攝影｜Nomo</span><span>旅行資訊查閱｜<time datetime="${g.checked}">${g.checked.replace(/-/g, '.')}</time></span></div>
    </header><figure>${img(g.cover, g.coverCap, { lazy: false, sizes: '(max-width:900px) 100vw, 44vw' })}${figcap(g.coverCap)}</figure></section>
    <nav class="toc" id="contents" aria-label="目次"><details class="in"><summary><h2>CONTENTS 目次</h2><span class="toc-action" aria-hidden="true"></span></summary><ol>${heads.map(b => `<li><a href="#${b.id}">${b.text}</a></li>`).join('')}<li><a href="#sources">官方資料</a></li></ol></details></nav>
    <div class="body">${g.body.map(block).join('')}${readingLinks([], related)}</div>
    <section class="refs" id="sources"><h2><span class="en">Sources</span><span>官方資料</span></h2><ol>${g.sources.map(([label, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a><span>查閱日期 ${g.checked}</span></li>`).join('')}</ol></section>
    <aside class="author" aria-label="關於作者"><b>行程整理・攝影｜Nomo</b><p>本頁為冬季行程建議，搭配作者的親訪文章與照片；交通、開館資訊的出處列於上方「官方資料」。</p><a href="/about/">關於 Out and About ›</a></aside>
  </article><section class="more"><div class="box"><div class="sh"><h2>More Stories</h2><span>接著讀</span></div><div class="grid">${guideMore.map(p => postCard(p,{place:false,land:true})).join('')}</div></div></section>`;
  page({file:'guides/aomori-winter/index.html',title:g.title+'｜Out and About',desc:g.dek,canonical:u,type:'article',image:abs('/'+g.cover),style:'post',nav:'GUIDE',main,progress:true,
    extraHead:`<meta property="article:published_time" content="${g.published}">\n<meta property="article:modified_time" content="${modified}">\n`,
    ld:[{'@context':'https://schema.org','@type':'Article','@id':abs(u)+'#article',headline:g.title,description:g.dek,image:articleImages(g,[g.cover,...g.body.filter(b=>b.src).map(b=>b.src)]),datePublished:g.published,dateModified:modified,inLanguage:'zh-Hant-TW',author:PERSON,publisher:ORG,mainEntityOfPage:{'@type':'WebPage','@id':abs(u)},articleSection:'GUIDE 指南'},crumbLd([['Out and About','/'],['GUIDE','/category/guide/'],['青森冬季行程',u]])]});
  sitemap.push({loc:u,lastmod:modified,images:[g.cover,...g.body.filter(b=>b.src).map(b=>b.src)].map(s=>abs('/'+s))});
}

/* ── 列表頁（分類／系列／目的地） ── */
const AOMORI_ENTRIES = [{ href: url.post('aomori-top10'), label: '青森冬天必去景點 TOP10' }, { href: guideUrl, label: '青森冬季 3 天與 5 天行程' }];   // 日本目的地頁與深見日本專題（2026-12-31）
const guideEntries = (links, cls = '') => [].concat(links || []).map(l => `<p><a${cls ? ` class="${cls}"` : ''} href="${l.href}">${l.label} →</a></p>`).join('');
function listPage({ file, u, label, h1, desc, posts, lead, leadImage, nav, crumb, groups, selection, guide, guideLink, othersTitle, othersZh, others }) {
  const grid = list => `<div class="grid">${list.map(p => postCard(p, { land: true, cardImage: u.startsWith('/category/') && POST_DETAIL[p.id] && (POST_DETAIL[p.id].cardsByCategory || {})[nav] })).join('')}</div>`;
  const main = `
    <section class="top">${lead ? `<div class="bg" style="background-image:url(/img/${lead.id}.m.jpg)"></div>` : ''}<div class="box">
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<span>${crumb}</span>›<span>${h1}</span></nav>
      <div class="grid2">
        <div><div class="label">${label}</div><h1>${h1}</h1><p>${desc}</p><div class="count">${posts.length} ${posts.length === 1 ? 'STORY' : 'STORIES'}</div>${selection ? `<p><a class="guide-entry" href="#all-stories">看全部 ${posts.length} 篇 ↓</a></p>` : !guide ? guideEntries(guideLink, 'guide-entry') : ''}</div>
        ${lead ? `<a href="${url.post(lead.id)}" aria-label="${esc(lead.title)}"><figure>${img(leadImage || `img/${lead.id}.jpg`, lead.zh, { lazy: false, sizes: '(max-width:900px) 100vw, 600px' })}</figure></a>` : ''}
      </div>
    </div></section>
${selection ? `<section class="series-guide" aria-label="旅行規劃"><h2>主題精選 · ${selection.count} 篇</h2><div class="guide-columns">${selection.sections.map(([heading,list],i)=>`<div><h3>${esc(heading)}</h3><p>${esc(selection.notes[i])}</p><ul>${list.map(p=>`<li><a href="${url.post(p.id)}">${esc(p.zh)}</a></li>`).join('')}</ul></div>`).join('')}</div>${guideEntries([].concat(guideLink||[]).filter(l=>!posts.some(p=>url.post(p.id)===l.href)))}<p class="guide-note"><a href="${selection.href}">依${selection.href.includes("destinations")?"地區":"分類"}瀏覽${selection.name}文章 →</a></p></section>` : guide ? `<section class="series-guide" aria-label="旅行規劃"><h2>這趟旅行，怎麼安排？</h2>${guideEntries(guideLink)}<div class="guide-columns">${guide.map(([title, text, ids]) => `<div><h3>${esc(title)}</h3><p>${esc(text)}</p><ul>${ids.map(id => { if (!byId[id]) throw new Error('Unknown guide article: ' + id); return `<li><a href="${url.post(id)}">${esc(byId[id].zh)}</a></li>`; }).join('')}</ul></div>`).join('')}</div><p class="guide-note">天數與參觀時間為規劃建議，不含跨區交通；各景點的開放與預約資訊列在文章中。</p></section>` : ''}
    <section class="list box">${selection ? `<h2 class="grp" id="all-stories" tabindex="-1">全部文章<small>${posts.length} 篇 · 由新到舊</small></h2>` : ''}${groups ? `<nav class="areas" id="areas" aria-label="依地區篩選"><a href="#areas" data-area="" class="on" aria-current="true">全部<small>${posts.length}</small></a>${groups.map(([g, list]) => `<a href="#${encodeURIComponent(g)}" data-area="${esc(g)}">${g}<small>${list.length}</small></a>`).join('')}</nav>` + groups.map(([g, list]) => `<div class="grpsec" data-area="${esc(g)}"><h2 class="grp" id="${esc(g)}">${g}<small>${list.length}</small></h2>${grid(list)}</div>`).join('') : grid(posts)}</section>
    <section class="others box">
      <div class="sh"><h2>${othersTitle}</h2><span>${othersZh}</span></div>
      <div class="rail">${others.map(o => `<a class="s" href="${o.u}"><figure>${o.img ? img(o.img, o.t, { sizes: '(max-width:900px) 50vw, 270px' }) : ''}</figure><div><h3>${o.t}</h3><span>${o.n} ${o.n === 1 ? 'STORY' : 'STORIES'} ›</span></div></a>`).join('')}</div>
    </section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': abs(u), name: h1, description: desc, inLanguage: 'zh-Hant-TW', isPartOf: { '@id': abs('/#website') },
    mainEntity: listLd(h1, posts.map(p => ({ u: url.post(p.id), n: (POST_DETAIL[p.id] || {}).seoTitle || p.title }))) },
    crumbLd([['Out and About', '/'], [h1, u]])];
  page({ file, title: selection ? `${h1}｜${selection.subtitle}｜Out and About` : `${h1}｜${posts.length} 篇旅行文章｜Out and About`, desc: selection ? `${selection.subtitle}。依三個主題精選 ${selection.count} 篇，另收錄${selection.name}全部 ${posts.length} 篇旅行文章。` : `${desc}共 ${posts.length} 篇，包括${posts.slice(0, 8).map(p => p.zh).join('、')}等，每篇附旅行資訊與常見問題。`.slice(0, 155), canonical: u, image: leadImage ? abs('/' + leadImage) : ogImg(lead), style: 'category', nav, main, ld });
  sitemap.push({ loc: u, lastmod: posts.length ? iso([...posts].sort((a, b) => b.date.localeCompare(a.date))[0].date) : BUILD_DATE, images: [] });
}
const leadOf = list => [...list].filter(p => p.photo !== false).sort((a, b) => b.likes - a.likes)[0];
const cardImg = p => p ? `img/${p.id}.jpg` : null;
for (const [k, c] of Object.entries(CATS)) {
  const posts = postsNew.filter(p => hasCat(p, k));
  listPage({ file: `category/${k.toLowerCase()}/index.html`, u: url.cat(k), label: 'CATEGORY　分類', h1: `${catLabel(k)} ${c.zh}`, desc: c.d, posts, lead: byId[c.lead] || leadOf(posts), leadImage: c.img, guideLink: k === 'GUIDE' ? {href: guideUrl, label: '青森冬季 3 天與 5 天行程'} : null, nav: k, crumb: 'CATEGORY',
    othersTitle: 'Other Categories', othersZh: '其他分類',
    others: Object.entries(CATS).filter(([x]) => x !== k).map(([x, v]) => { const l = POSTS.filter(p => hasCat(p, x)); return { u: url.cat(x), t: `${catLabel(x)}　${v.zh}`, n: l.length, img: v.img || cardImg(leadOf(l)) }; }) });
}
for (const s of SERIES) {
  const posts = s.ids.map(i => byId[i]).filter(Boolean);
  listPage({ file: `series/${s.id}/index.html`, u: url.series(s.id), selection: s.selection, label: s.selection ? 'SERIES　主題選讀' : 'SERIES　系列專題', h1: s.t, desc: s.intro || s.d, guide: SERIES_GUIDES[s.id], guideLink: s.id === 'tohoku-winter' ? {href: guideUrl, label: '青森冬季 3 天與 5 天行程'} : s.id === 'japan' ? AOMORI_ENTRIES : null, posts, lead: byId[s.img] || leadOf(posts), leadImage: s.pageImage, nav: '', crumb: 'SERIES',
    othersTitle: 'More Series', othersZh: '其他系列專題',
    others: [...SERIES_THEMES, ...SERIES_SHOWN].filter(x => x.id !== s.id).map(x => ({ u: url.series(x.id), t: x.t, n: x.ids.length, img: x.card || (fs.existsSync(path.join(ROOT, 'img', x.img + '.jpg')) ? `img/${x.img}.jpg` : null) })) });
}
for (const [from, to] of Object.entries(SERIES_MOVED)) {   // 舊系列網址 → 新系列（meta refresh＋canonical，Google 視同轉址）
  const dest = url.series(to), out = path.join(ROOT, 'series', from, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>這個系列已搬家｜Out and About</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${abs(dest)}"><meta http-equiv="refresh" content="0; url=${dest}"></head><body><p>這個系列已整併，請前往 <a href="${dest}">${esc(SERIES.find(x => x.id === to).t)}</a>。</p></body></html>`);
}
for (const r of regions) {
  const posts = postsNew.filter(p => p.region === r);
  const areas = [...new Set(posts.map(p => p.area))];
  listPage({ file: `destinations/${r.toLowerCase()}/index.html`, u: url.dest(r), label: `DESTINATION　${r.toUpperCase()}`, h1: `${REGION_ZH[r]}旅行`, desc: `在${REGION_ZH[r]}走過的地方：${areas.join('、')}。`, posts, lead: leadOf(posts), guideLink: r === 'Japan' ? AOMORI_ENTRIES : null, nav: 'COUNTRIES', crumb: '<a href="/destinations/">DESTINATIONS</a>',
    groups: areas.length > 1 ? areas.map(a => [a, posts.filter(p => p.area === a)]) : null,
    othersTitle: 'Other Countries', othersZh: '其他國家',
    others: regions.filter(x => x !== r).map(x => { const l = POSTS.filter(p => p.region === x); return { u: url.dest(x), t: `${REGION_ZH[x]}`, n: l.length, img: cardImg(leadOf(l)) }; }) });
}

/* ── 國家總覽 /destinations/ ── */
{
  const u = '/destinations/';
  const cards = regions.map(r => {
    const l = postsNew.filter(p => p.region === r), lead = leadOf(l), areas = [...new Set(l.map(p => p.area))];
    return { r, l, lead, areas };
  }).sort((a, b) => b.l.length - a.l.length);
  const desc = `Nomo 走過的 ${regions.length} 個國家：${cards.map(c => `${REGION_ZH[c.r]}（${c.l.length} 篇）`).join('、')}。依國家找旅行文章。`;
  const main = `
    <section class="top"><div class="box">
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<span>DESTINATIONS</span></nav>
      <div class="label">DESTINATIONS　目的地</div><h1>依國家找旅行</h1><p>${cards.length} 個國家、${POSTS.length} 篇文章。點國家看那裡的所有旅行。</p>
    </div></section>
    <section class="mapwrap box" aria-label="旅行地圖">
      <div class="maphead"><h2>Map</h2><span>旅行地圖</span><p>放大地圖會從國家展開到城市，點圓點看那裡的文章。</p></div>
      <div id="tripmap" class="tripmap" role="region" aria-label="旅行地圖，可放大縮小"></div>
      <noscript><p>這張地圖需要 JavaScript；也可以直接從下方的國家清單進入。</p></noscript>
    </section>
    <script type="application/json" id="mapData">${JSON.stringify({
      countries: regions.map(r => ({ r, zh: REGION_ZH[r], u: url.dest(r), n: POSTS.filter(p => p.region === r).length })),
      cities: CITIES.map(c => ({ zh: c.zh, en: c.en, r: c.region, lat: c.lat, lng: c.lng,
        posts: c.posts.map(id => byId[id]).filter(Boolean).map(p => ({ t: p.zh, s: p.title, u: url.post(p.id), cat: catLabel(p.cat),
          img: p.photo === false ? '' : (fs.existsSync(path.join(ROOT, 'img', p.id + '.m.jpg')) ? '/img/' + p.id + '.m.jpg' : '/img/' + p.id + '.jpg') })) }))
    }).replace(/</g, '\\u003c')}</script>
    <section class="list box"><div class="grid countries">${cards.map(c => `
      <div class="card country"><a class="cv" href="${url.dest(c.r)}">
        <figure>${c.lead ? img(`img/${c.lead.id}.jpg`, REGION_ZH[c.r], { sizes: CARD_SIZES }) : `<div class="ph"><span>${c.r.toUpperCase()}</span><b>${REGION_ZH[c.r]}</b><i>照片整理中</i></div>`}</figure>
        <div class="meta"><span class="cat">${c.r.toUpperCase()}</span><span>${c.l.length} ${c.l.length === 1 ? 'STORY' : 'STORIES'}</span></div>
        <h3>${REGION_ZH[c.r]}</h3></a><div class="place areas-in">${c.areas.map(a => `<a href="${url.dest(c.r)}${c.areas.length > 1 ? '#' + encodeURIComponent(a) : ''}">${a}</a>`).join('<span aria-hidden="true">・</span>')}</div>
      </div>`).join('')}</div></section>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': abs(u), name: '依國家找旅行', description: desc, inLanguage: 'zh-Hant-TW', isPartOf: { '@id': abs('/#website') },
    mainEntity: listLd('國家', cards.map(c => ({ u: url.dest(c.r), n: `${REGION_ZH[c.r]}旅行` }))) }, crumbLd([['Out and About', '/'], ['DESTINATIONS', u]])];
  page({ file: 'destinations/index.html', title: `依國家找旅行｜${cards.length} 個國家｜Out and About`, desc, canonical: u, image: ogImg(cards[0].lead), style: 'category', nav: 'COUNTRIES', main, ld,
    extraHead: '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" integrity="sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==" crossorigin="anonymous" referrerpolicy="no-referrer">\n<script defer src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js" integrity="sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>\n<script defer src="https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.js" integrity="sha512-OFs3W4DIZ5ZkrDhBFtsCP6JXtMEDGmhl0QPlmWYBJay40TT1n3gt2Xuw8Pf/iezgW9CdabjkNChRqozl/YADmg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>\n' });
  sitemap.push({ loc: u, lastmod: BUILD_DATE, images: [] });
}

for (const [from, to] of Object.entries(STORY_MOVED)) {   // 已合併的文章：舊網址 → 新文章（meta refresh＋canonical）
  const dest = '/stories/' + to + '/', out = path.join(ROOT, 'stories', from, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, '<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>這篇文章已合併｜Out and About</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="' + abs(dest) + '"><meta http-equiv="refresh" content="0; url=' + dest + '"></head><body><p>這篇文章已合併，請前往 <a href="' + dest + '">哈修塔特</a>。</p></body></html>\n');
}

/* ── 已取消的分類：舊網址轉到新分類 ── */
for (const [oldCat, newCat] of [['faith', 'history']]) {
  const to = url.cat(newCat.toUpperCase());
  const out = path.join(ROOT, 'category', oldCat, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>已移到 ${newCat.toUpperCase()}｜Out and About</title><link rel="canonical" href="${abs(to)}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p><a href="${to}">這個分類已併入 ${newCat.toUpperCase()}，請點這裡</a></p></body></html>\n`);
}

/* ── 首頁 ── */
{
  const groups = {};
  POSTS.forEach(p => { (groups[p.region] ??= {}); groups[p.region][p.area] = (groups[p.region][p.area] || 0) + 1; });
  const tohoku = ['oirase', 'hoshino-oirase', 'kaneja', 'geibikei'].map(i => byId[i]).filter(Boolean);
  /* TOHOKU 區改橫式大圖（Nomo 11-19）：每篇挑橫式又美的一張；直式原圖用 object-position 裁出最好看的橫式段落 */
  /* 首頁 Countries：每國一張最特別的照片（Nomo 11-19 指定版型＝Casa BRUTUS Select 10），自動往左循環；支援拖曳與觸控滑動 */
  const CTY_PICS = [['Japan', 'img/aomori-museum/02_card.jpg', '50% 50%'], ['Italy', 'img/matera/cover.jpg', '50% 50%'], ['Vatican', 'img/porta-santa/volunteers.jpg', '40% 50%'], ['Spain', 'img/sagrada-familia/content-card01.jpg', '50% 50%'], ['Portugal', 'img/berlengas/end-fort.jpg', '50% 100%'], ['France', 'img/louvre-pyramid/cover.jpg', '50% 50%'], ['Taiwan', 'img/hengchun/falls.jpg', '50% 50%'], ['Norway', 'img/under/aerial.jpg', '50% 50%']].filter(([r]) => regions.includes(r));
  const TOHOKU_ONE = 'oirase';   // TOHOKU 區只秀一篇、滿版大圖（Nomo 11-19）
  const TOHOKU_PICS = { oirase: ['img/oirase/content-01_card.jpg', '50% 50%'], 'hoshino-oirase': ['img/hoshino-oirase/01_card_A.jpg', '50% 50%'], kaneja: ['img/kaneja/cover-03.jpg', '50% 64%'], geibikei: ['img/geibikei.jpg', '50% 52%'] };
  const FIRST = 5;   // PICK UP 預設 5 篇（Nomo 11-18），其餘按 MORE
  const SEASON_M = +new Intl.DateTimeFormat('en', { timeZone: 'Asia/Taipei', month: 'numeric' }).format(new Date());   // IN SEASON 用台北時間的月份
  const SEASON_IDS = new Set(SEASON[SEASON_M].ids);   // PICK UP 跳過當月 IN SEASON 已放的文章，往後遞補（Nomo 12-08）
  const coverOf = p => p.photo !== false && POST_DETAIL[p.id] && POST_DETAIL[p.id].cover;
  const isLand = p => { const c = coverOf(p), d = c && dims(c); return !!(d && d.w > d.h * 1.15); };

  const heroPosts = (CFG.heroIds || TOP7.map(p => p.id)).map(id => {
    const p = byId[id]; if (!p || p.photo === false) throw new Error('Invalid hero article: ' + id); return p;
  });
  const heroSlides = heroPosts.map((p, i) => {
    const detail = POST_DETAIL[p.id] || {};
    const src = detail.heroImage || detail.cardPortrait || `img/${p.id}.jpg`;
    const dimensions = dims(src), ratio = dimensions ? dimensions.w / dimensions.h : .8;
    // object-fit:cover：橫圖填直框時，選圖寬度要包含左右被裁掉的部分。
    const mobileWidth = Math.ceil(Math.max(.84, 1.008 * ratio) * 100 * 1.02);
    const desktopRatio = Math.max(.8, ratio) * 1.02;
    const heroSizes = detail.heroImage
      ? `(max-width:700px) ${mobileWidth}vw, min(${(66 * desktopRatio).toFixed(2)}vh, ${Math.ceil(600 * desktopRatio)}px)`
      : '(max-width:700px) 84vw, 480px';
    let photo = img(src, p.zh, { lazy: false, small: true, mobile: false, sizes: heroSizes });
    const sources = [homeMobileSource('hero-' + p.id)];
    if (detail.heroMobileImage) {
      const mobile = detail.heroMobileImage, medium = mobile.replace(/\.[^.]+$/, '.m.jpg'), small = mobile.replace(/\.[^.]+$/, '.s.jpg');
      const set = [small, medium, mobile].filter(f => dims(f)).map(f => `/${f} ${dims(f).w}w`).join(', ');
      sources.push(`<source media="(max-width:700px)" srcset="${set}" sizes="84vw">`);
    }
    const webp = [src.replace(/\.[^.]+$/, '.s.jpg'), src.replace(/\.[^.]+$/, '.m.jpg'), src.replace(/\.[^.]+$/, '.l.jpg'), src]
      .filter(f => dims(f) && fs.existsSync(path.join(ROOT, f.replace(/\.jpg$/, '.webp'))))
      .map(f => `/${f.replace(/\.jpg$/, '.webp')} ${dims(f).w}w`).join(', ');
    if (webp) sources.push(`<source type="image/webp" srcset="${webp}" sizes="${heroSizes}">`);
    if (sources.length) photo = `<picture>${sources.join('')}${photo}</picture>`;
    return `<a class="slide" href="${url.post(p.id)}" data-i="${i}"><figure>${i === 0 ? photo : photo.replace(' fetchpriority="high"', '').replace(/ (src|srcset)="/g, ' data-$1="')}${i ? `<noscript>${photo.replace(' fetchpriority="high"', ' loading="lazy"')}</noscript>` : ''}</figure><div class="cap"><div class="meta"><span class="cat">${catLabel(p.cat)}</span><time datetime="${iso(p.date)}">${p.date}</time></div><p class="ht">${p.title}</p></div></a>`;
  }).join('');
  const main = `
<h1 class="vh">我出去一下就回來｜Out and About：Nomo（nomowho）的旅行雜誌</h1>
<section class="hero" aria-label="精選文章" aria-roledescription="carousel">
  <div class="track" id="track">${heroSlides}</div>
  <button class="arr l" id="prev" type="button" aria-label="上一則"><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M34 7H1M7 1 1 7l6 6"/></svg></button>
  <button class="arr r" id="next" type="button" aria-label="下一則"><svg viewBox="0 0 34 14" aria-hidden="true"><path d="M0 7h33M27 1l6 6-6 6"/></svg></button>
</section>
<div class="pager"><div class="in"><span class="count" id="count">1 / ${heroPosts.length}</span></div></div>

<section class="pick" id="latest-news">
  <div class="band">
    <div class="sh"><h2>News</h2><span class="note">編譯自國際旅遊媒體</span></div>
    <div class="headlines" id="news" role="region" aria-label="世界旅遊新訊，會自動左右輪播"><div class="hl-track">${newsNew.map((n, i) => hlCard(n, i + 1)).join('')}</div></div>
    <div class="morewrap"><a class="viewmore" href="/news/">View More　›</a></div>
  </div>
  <aside class="side">
    <div class="dbl stories journal-entry" id="journal">
      <h3>About</h3>
      <ul class="rings one"><li><a class="ring" href="/about/" aria-label="關於 Nomo 與 Out and About">
          <span class="av"><img src="/img/story-avatar.jpg" alt="Nomo" width="400" height="400" loading="lazy" decoding="async"></span>
        </a></li></ul>
      <p class="bio">我是 Nomo，歡迎來到「我出去一下就回來」一起體驗世界。<br>🪐在世界亂走，拍下眼前，無盡探索。<br><span lang="en">Out and About · Travel &amp; Photography</span><br>我出去一下</p>
    </div>
    <a class="ig" href="https://www.instagram.com/nomowho/" rel="me noopener">在 Instagram 追蹤 @nomowho</a>
  </aside>
</section>

<section class="latest season box" aria-label="當季出發">${(() => { /* IN SEASON 當季出發（Nomo 12-08）：建置時放台北時間當月，另附下個月的版本給 site.js 跨月換上 */ const m = SEASON_M, n = m % 12 + 1; const note = k => `當季出發｜${k} 月・${esc(SEASON[k].note)}`; const cards = k => SEASON[k].ids.map((id, i) => { const p = byId[id]; if (!p || p.photo === false) throw new Error('Invalid IN SEASON article: ' + k + '/' + id); return postCard(p, i === 0 ? { cls: 'pk-big', cover: true, csizes: BIG_SIZES } : { cls: 'pk-side' }); }).join(''); for (const k of Object.keys(SEASON)) cards(k); return `
  <div class="sh"><h2>IN SEASON</h2><span class="note" id="seasonNote">${note(m)}</span></div>
  <div class="grid" id="season" data-m="${m}">${cards(m)}</div>
  <template id="seasonNext" data-m="${n}" data-note="${note(n)}">${cards(n)}</template>`; })()}
</section>

<!-- 首頁順序：IN SEASON → 橫式專題大圖 → PICK UP（Nomo 12-08 對調） -->
<section class="region tser">
  <div class="dash"></div>
  <h2 class="tser-h">${esc(SERIES_SHOWN[0].en)}</h2>
  <p class="sub tser-sub">${esc(SERIES_SHOWN[0].tag)}</p>
  <div class="tser-wrap">
    <div class="tser-track" tabindex="0" aria-label="系列專題，左右滑動">${SERIES_SHOWN.map((S, si) => `<a class="toh-one" href="${url.series(S.id)}" data-en="${esc(S.en)}" data-tag="${esc(S.tag)}" aria-label="${esc(S.t)} 系列專題">
      <figure>${('<picture>' + homeMobileSource('series-' + S.id).replace('sizes="84vw"', 'sizes="100vw"') + img(S.wide, S.t, { mobile: false, small: true, sizes: '100vw', lazy: true }).replace('<img ', `<img style="object-position:${S.widePos}" `) + '</picture>').replace(/ (src|srcset)="/g, ' data-$1="')}<noscript>${img(S.wide, S.t, { sizes: '100vw' })}</noscript></figure>
      <div class="toh-cap"><div class="meta"><span class="cat">SERIES</span><span>${S.ids.length} STORIES</span><span class="tser-count" aria-label="第 ${si + 1} 個專題，共 ${SERIES_SHOWN.length} 個">${String(si + 1).padStart(2, '0')}<i>/</i>${String(SERIES_SHOWN.length).padStart(2, '0')}</span></div><h3>${esc(S.t)}</h3><div class="place">${esc(S.d)}</div></div>
    </a>`).join('')}</div>
    <button class="tser-arr l" type="button" aria-label="上一個專題"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="tser-arr r" type="button" aria-label="下一個專題"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
  <a class="viewmore tser-more" href="${url.series(SERIES_SHOWN[0].id)}">View More　›</a>
</section>

<section class="latest box" aria-label="編輯精選">
  <div class="sh"><h2>PICK UP</h2></div>
  ${(() => { /* PICK UP 色系配組（Nomo 12-08）：中間大圖只用 pickup-data.js 的主題文章，每張大圖配 4 張平均色最接近的小卡（同組不同地區、顏色太雜的圖不當小卡），
       由色差最小的組開始收、組與組不重複，最多 8 組；每次建置加一點隨機讓組合輪替。建置時放第 1 組，其餘放 template 給 site.js 每次開頁隨機挑一組。顏色資料：src/card-colors.cjs → card-colors.json */
    const COL = fs.existsSync(path.join(SRC, 'card-colors.json')) ? JSON.parse(read('card-colors.json')) : {};
    const dist = (p, q) => Math.sqrt((p.L - q.L) ** 2 + 2.2 * (p.a - q.a) ** 2 + 2.2 * (p.b - q.b) ** 2 + 0.8 * (p.C - q.C) ** 2);
    const items = POSTS.filter(p => p.photo !== false && !SEASON_IDS.has(p.id) && COL[p.id]);
    const CEN = new Set(PICK_CENTER), bigs = items.filter(p => CEN.has(p.id) && COL[p.id].big);
    const jit = new Map(items.map(p => [p.id, 1 + Math.random() * 0.25]));
    const sides = items.filter(p => COL[p.id].side.busy <= 22);
    const trial = (c, used) => { const cf = COL[c.id].big, pick = [], areas = new Set([c.area]);
      for (const x of sides.filter(x => x !== c && !used.has(x.id)).map(x => [x, dist(COL[x.id].side, cf) * jit.get(x.id) + (CEN.has(x.id) ? 6 : 0)]).sort((u, v) => u[1] - v[1]).map(u => u[0])) {
        if (areas.has(x.area)) continue; pick.push(x); areas.add(x.area); if (pick.length === FIRST - 1) break; }
      return { c, pick, cost: pick.reduce((t, x) => t + dist(COL[x.id].side, cf), 0) / pick.length * jit.get(c.id) }; };
    const used = new Set(), groups = [];
    while (groups.length < 8) {
      const g = bigs.filter(c => !used.has(c.id)).map(c => trial(c, used)).filter(g => g.pick.length === FIRST - 1).sort((u, v) => u.cost - v.cost)[0];
      if (!g) break; groups.push(g); [g.c, ...g.pick].forEach(x => used.add(x.id));
    }
    if (!groups.length) throw new Error('PICK UP: no colour group could be formed (run node src/card-colors.cjs)');
    for (let i = groups.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [groups[i], groups[j]] = [groups[j], groups[i]]; }
    const html = g => [postCard(g.c, { cls: 'pk-big', cardImage: COL[g.c.id].big.file, csizes: BIG_SIZES }), ...g.pick.map(x => postCard(x, { cls: 'pk-side' }))].join('');
    return `<div class="grid" id="picks">${html(groups[0])}</div>
  <template id="picksPool">${groups.map(g => `<div data-g>${html(g)}</div>`).join('')}</template>`;
  })()}
  <div class="morewrap"><a class="viewmore" href="/stories/">View More　›</a></div>
</section>

<section class="reels" aria-label="Instagram Reels">
  <div class="box"><div class="sh"><h2>Reels</h2><a class="viewmore reels-more" href="https://www.instagram.com/nomowho/reels/" rel="noopener" target="_blank">View on Instagram　›</a></div></div>
  <div class="railwrap reels-wrap"><button class="rail-arr l" type="button" aria-label="上一支 Reels"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="rail-arr r" type="button" aria-label="下一支 Reels"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="reels-rail">${REELS.map(r => `
    <a class="reel" href="https://www.instagram.com/reel/${r.code}/" data-reel="${r.code}" target="_blank" rel="noopener" aria-label="${esc(r.t)}（在 Instagram 播放）">
      <figure>${img(`img/reels/${r.code}.jpg`, r.t, { small: true, sizes: '(max-width:700px) 44vw, 220px' })}<span class="reel-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M9 3l2.6 5.5M14.4 3L17 8.5"/><path d="M10.2 12.3v4.9l4.1-2.45z" class="f"/></svg></span></figure>
      <h3>${esc(r.t)}</h3><div class="place">${esc(r.place)}</div>
    </a>`).join('')}</div></div>
  <dialog class="reel-dlg" aria-label="Reels 播放"><button class="reel-x" type="button" aria-label="關閉">×</button><div class="reel-frame"></div></dialog>
</section>

<section class="series">
  <div class="box"><div class="sh"><h2>SERIES</h2></div></div>
  <div class="railwrap"><button class="rail-arr l" type="button" aria-label="上一組系列" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="rail-arr r" type="button" aria-label="下一組系列"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="rail">${[...SERIES_THEMES, ...SERIES_SHOWN].map((s, si) => `
    <a class="s" href="${url.series(s.id)}">
      <figure>${img(s.card || `img/${s.img}.jpg`, s.t, { small: true, sizes: '(max-width:700px) 72vw, 300px' })}<span class="s-no" aria-hidden="true">${esc(s.en || ('No.' + String(si + 1).padStart(2, '0')))}</span><span class="stk" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7.5" y="7.5" width="12" height="10" rx="1.6"/><path d="M4.5 14.5V6.1c0-.9.7-1.6 1.6-1.6h10.4"/></svg></span></figure>
      <div class="k">SERIES · ${s.ids.length} ${s.ids.length === 1 ? 'STORY' : 'STORIES'}</div>
      <h3>${s.t}</h3>
      <div class="by">BY NOMO</div>
      ${(() => { const d = s.ids.map(id => byId[id]).filter(Boolean).map(p => p.date).sort().pop(); if (!d) return ''; const [y, m, dd] = d.split('.').map(Number); return `<time datetime="${iso(d)}">${y}年${m}月${dd}日</time>`; })()}
    </a>`).join('')}</div></div>
  <div class="morewrap"><a class="viewmore" href="/series/">View More　›</a></div>
</section>

<section class="cty" aria-label="走過的國家">
  <div class="box"><div class="sh"><h2>Countries</h2></div></div>
  <div class="cty-wrap"><div class="cty-track">${CTY_PICS.map(([r, src, pos]) => { const n = POSTS.filter(p => p.region === r).length; return `
    <a class="ct" href="${url.dest(r)}"><figure>${img(src, '', { small: true, sizes: '280px' }).replace('<img ', `<img style="object-position:${pos}" `)}</figure><b>${REGION_ZH[r]}</b><span>${r.toUpperCase()} · ${n} ${n === 1 ? 'STORY' : 'STORIES'}</span></a>`; }).join('')}</div></div>
</section>

<section class="dest box" id="dest">
  <div class="sh"><h2>Destinations</h2></div>
  <div class="cols">${regions.map(r => `
    <details class="col"><summary><h3>${r.toUpperCase()}　${REGION_ZH[r]}</h3><span class="dn">${Object.values(groups[r]).reduce((x, y) => x + y, 0)}</span><i aria-hidden="true"></i></summary><ul>
      ${Object.entries(groups[r]).map(([a, n]) => `<li><a href="${url.dest(r)}${Object.keys(groups[r]).length > 1 ? '#' + encodeURIComponent(a) : ''}">${a}</a><span>${n}</span></li>`).join('')}
      <li class="dall"><a href="${url.dest(r)}">看全部 ${REGION_ZH[r]} 的文章 →</a></li>
    </ul></details>`).join('')}</div>
</section>`;
  const desc = 'Out and About「我出去一下就回來」（簡稱「我出去一下」）是 Nomo（@nomowho）的旅行雜誌：親自走訪的建築、藝術、歷史、自然與信仰之地，每篇附交通、旅行資訊與常見問題，另有每日世界旅遊新訊。';
  const ld = [{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: '我出去一下就回來', alternateName: ['我出去一下', 'Out and About', 'nomowho', 'Nomo', 'Out and About 旅行雜誌'], description: desc, inLanguage: 'zh-Hant-TW', publisher: { '@id': abs('/#org') }, author: { '@id': abs('/#nomo') } },
    ORG, PERSON,
    Object.assign({ '@id': abs('/#latest') }, listLd('最新旅行文章', postsNew.slice(0, 20).map(p => ({ u: url.post(p.id), n: (POST_DETAIL[p.id] || {}).seoTitle || p.title }))))
  ] }];
  page({ file: 'index.html', title: '我出去一下就回來｜Nomo（nomowho）的旅行雜誌・Out and About', desc, canonical: '/', image: abs('/img/og-home.jpg'), style: 'home', nav: '', main, ld, bodyCls: 'home' });
  sitemap.unshift({ loc: '/', lastmod: BUILD_DATE, images: [] });
}

{
  const {licensing:u, title, description:desc, main} = editorial;
  page({file:'photography/index.html', canonical:u, title:title+'｜Nomo｜Out and About', desc, main,
    image:abs('/assets/nomo-logo.jpg'), style:'post', ld:[
      {'@context':'https://schema.org','@type':'WebPage','@id':abs(u),url:abs(u),name:title,description:desc,inLanguage:'zh-Hant-TW',author:PERSON},
      crumbLd([['Out and About','/'],['關於作者','/about/'],[title,u]])]});
  sitemap.push({loc:u,lastmod:BUILD_DATE,images:[]});
}

/* ── 關於／404 ── */
{
  const main = `<article class="about">
    <header class="ahead noimg"><div class="meta"><span>About</span></div><h1>關於我出去一下就回來</h1>
      <p class="motto"><span>走得遠一點，看得深一些。</span><span lang="en">Go Further. Look Closer.</span></p></header>
    <div class="body">
      <p><a href="/">我出去一下就回來｜Out and About 首頁</a>，是我 Nomo（@nomowho）的旅行、風景與文化個人誌，也叫「我出去一下」。</p>
      <p>旅行對我而言，不只是抵達某個地方，更是試著理解一座城市的性格、一棟建築的故事，以及那些藏在日常風景裡的歷史。</p>
      <p>這裡記錄我親自走過的地方，從山海之間的自然景色，到城市裡的建築、藝術、信仰與餐桌。以影像收藏瞬間，以文字延續旅程。</p>
      <p class="pull">一半故事，一半旅行資訊。</p>
      <p>希望這些記錄，不只陪你規劃下一趟旅程，也讓你在出發之前，就對世界多一點好奇。</p>
      <h2 id="who">Who am I？</h2>
      <p>我是 Nomo，住在台灣，喜歡旅行、攝影，也喜歡那些有故事的地方。</p>
      <p>比起走遍多少景點，我更在意一個地方為什麼長成現在的模樣。</p>
      <p>旅行前，我習慣先讀一些歷史；旅行時，用鏡頭記下眼前；回來之後，再把沿途的發現整理成文字。</p>
      <p>有時是建築背後的時代，有時是美術館裡的一幅畫，也可能只是山谷裡一道剛好落下的光。</p>
      <p>Instagram：<a href="https://www.instagram.com/nomowho/" rel="me noopener">@nomowho</a></p>
      <h2 id="what">這裡寫些什麼？</h2>
      <p>這裡的文章從真實旅程出發，結合旅行故事、文化背景與實用資訊。</p>
      <p>關於建築、藝術、歷史、自然與信仰，也關於城市裡的食物和生活。</p>
      <p>除了記錄值得停留的風景，也整理交通、路線、開放時間與旅途中真正需要知道的細節。</p>
      <p>資訊可能隨時間改變，因此會盡可能標示參訪時間、更新內容與資料來源；若發現有誤，也會持續修正。</p>
      <h2 id="policy">編輯原則</h2>
      <p>STORIES 的文章、照片都來自我自己走過的地方。</p>
      <p>年代、數字、開放時間與票價，會對照官方網站或可靠的資料來源；有查證的文章，出處列在文末的「資料來源」，並標上查閱日期。頁首的日期，是這篇文章最初發佈的日期。</p>
      <p>NEWS 世界旅遊新訊是編譯自國際媒體的報導，每一篇都標明原始媒體並附上原文連結，著作權屬於原刊登媒體。首頁呈現最新 10 篇，較早的報導仍可在<a href="/news/archive/">新聞存檔</a>閱讀。</p>
      <h2 id="analytics">網站使用分析</h2>
      <p>本站使用 Google Analytics 了解頁面瀏覽、文章捲動進度、推薦文章曝光與點擊，以及前往 Instagram 的點擊。分析不傳送站內搜尋框文字，網址會移除查詢參數；不啟用廣告個人化。若瀏覽器啟用「不要追蹤」或 Global Privacy Control，本站不載入 Google Analytics。Google 如何處理資料，可參閱<a href="https://policies.google.com/privacy" rel="noopener" target="_blank">隱私權政策</a>。</p>
      <h2 id="photography">攝影與影像授權</h2>
      <p>想使用旅途中拍攝的照片，請參考<a href="/photography/">照片使用、署名與授權洽詢方式</a>。</p>
      <h2 id="contact">更正與聯絡</h2>
      <p>如果您發現哪裡寫錯了，或開放資訊已經改變，歡迎到 Instagram <a href="https://www.instagram.com/nomowho/" rel="me noopener">@nomowho</a> 私訊告訴我，確認後會更正。</p>
      <p class="pull">旅行終究會結束，但好奇心可以一直在路上。</p>
    </div></article>`;
  const desc = 'Out and About（我出去一下就回來）是 Nomo 的旅行、風景與文化個人誌：走得遠一點，看得深一些。親自走過的建築、藝術、歷史、自然與信仰，一半故事，一半旅行資訊。';
  page({ file: 'about/index.html', title: '關於作者 Nomo（nomowho）｜我出去一下就回來', desc, canonical: '/about/', image: ogImg(TOP7[0]), style: 'post', nav: '', main,
    ld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', '@id': abs('/about/'), name: '關於我出去一下就回來', inLanguage: 'zh-Hant-TW', mainEntity: PERSON, isPartOf: { '@id': abs('/#website') } }, crumbLd([['Out and About', '/'], ['關於', '/about/']])] });
  sitemap.push({ loc: '/about/', lastmod: BUILD_DATE, images: [] });

  /* ── 旅行地球動畫製作介紹 /travel-recap/（Nomo 2026-12-30）：原稿在 Nomo Claude Code 的 output/travel-recap-intro/，用 tools/out-and-about/port-travel-recap.py 轉成 src/travel-recap/ ── */
  {
    const u = '/travel-recap/', dir = path.join(SRC, 'travel-recap');
    for (const [from, to] of [['recap.css', 'travel-recap.css'], ['recap.js', 'travel-recap.js']]) fs.copyFileSync(path.join(dir, from), path.join(ROOT, 'assets', to));
    const title = '旅行回顧動畫怎麼做？附可複製的 prompt｜我出去一下就回來', desc = '把一整年的旅行做成 81 秒的地球動畫：從台灣出發，經過日本、首爾到義大利 Dolomiti。整支請 AI 寫程式畫出來，附四個步驟和可以直接複製的 prompt。', image = abs('/img/travel-recap/og.jpg');
    page({ file: 'travel-recap/index.html', title, desc, canonical: u, image, style: 'post', nav: '', main: fs.readFileSync(path.join(dir, 'main.html'), 'utf8'), footNote: 'Text by Nomo',
      extraHead: `<link rel="stylesheet" href="/assets/travel-recap.css?v=${assetVersion('travel-recap.css')}">\n<script src="/assets/travel-recap.js?v=${assetVersion('travel-recap.js')}" defer></script>\n`,
      ld: [{ '@context': 'https://schema.org', '@type': 'VideoObject', name: '2026 旅行回顧地球動畫', description: desc, thumbnailUrl: [image], uploadDate: '2026-12-30T00:00:00+08:00', duration: 'PT1M21S', contentUrl: abs('/assets/travel-recap/film.mp4'), inLanguage: 'zh-Hant-TW', creator: { '@id': abs('/#nomo') } }, crumbLd([['Out and About', '/'], ['旅行地球動畫', u]])] });
    sitemap.push({ loc: u, lastmod: BUILD_DATE, images: [image] });
  }

  /* ── 全部系列 /series/（Nomo 11-25：首頁 SERIES 的 View More 連過來；順序同首頁 SERIES 區） ── */
  {
    const all = [...SERIES_THEMES, ...SERIES_SHOWN];
    const main = `<div class="box serx">
  <p class="crumb"><a href="/">TOP</a> › SERIES</p>
  <h1>SERIES</h1><p class="serx-sub">系列專題｜${all.length} 個主題，換個方式找下一趟旅行</p>
  <div class="serx-grid">${all.map(s => `<a class="serx-c" href="${url.series(s.id)}"><figure>${img(s.card || ('img/' + s.img + '.jpg'), s.t, { small: true, sizes: '(max-width:700px) 50vw, 300px' })}</figure><span class="k">${esc(s.en)} · ${s.ids.length} STORIES</span><h2>${s.t}</h2><p>${esc(s.tag || '')}</p></a>`).join('')}</div>
</div>
<style>
.serx{padding-top:36px;padding-bottom:96px}.serx .crumb{font-family:'Montserrat',sans-serif;font-size:11px;letter-spacing:.06em;color:var(--gray)}
.serx h1{font-family:'Montserrat',sans-serif;font-weight:700;font-size:40px;margin-top:18px}.serx-sub{color:var(--gray);margin:6px 0 36px}
.serx-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:40px 24px;border-top:1px solid var(--ink);padding-top:28px}
.serx-c figure{aspect-ratio:4/5;overflow:hidden;margin:0}.serx-c img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.serx-c:hover img{transform:scale(1.03)}
.serx-c .k{display:block;font-family:'Montserrat',sans-serif;font-size:11px;font-weight:600;letter-spacing:.06em;margin-top:14px;color:var(--gray)}
.serx-c h2{font-size:18px;font-weight:700;margin-top:6px;line-height:1.45}.serx-c p{font-size:13px;color:#555;margin-top:4px}
@media(max-width:900px){.serx-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:700px){.serx h1{font-size:30px}.serx-grid{grid-template-columns:repeat(2,1fr);gap:28px 14px}.serx-c h2{font-size:15px}}
</style>`;
    const desc = `Out and About 的系列專題：${all.map(s => s.t.replace(/　/g, ' ')).join('、')}，把親自走過的旅行依主題整理成一條路線。`;
    page({ file: 'series/index.html', title: `SERIES 系列專題｜${all.length} 個旅行主題｜Out and About`, desc, canonical: '/series/', image: ogImg(postsNew[0]), style: 'category', nav: '', main,
      ld: [crumbLd([['Out and About', '/'], ['SERIES', '/series/']])] });
    sitemap.push({ loc: '/series/', lastmod: BUILD_DATE, images: [] });
  }

  /* ── 全部文章 /stories/（Nomo 11-19）：首頁 PICK UP「看全部文章」連過來；依主圖方向不對稱（橫式跨兩欄、直式一欄），上方分類篩選 ── */
  {
    const u = '/stories/';
    const coverOf2 = p => p.photo !== false && POST_DETAIL[p.id] && POST_DETAIL[p.id].cover;
    const isLand2 = p => { if (POST_DETAIL[p.id] && POST_DETAIL[p.id].cardV) return false; /* cardV：用直式卡片圖 img/<id>.jpg 當 /stories/ 封面（Nomo 11-20 維也納） */ const c = coverOf2(p), d = c && dims(c); return !!(d && d.w > d.h * 1.15); };
    const cats = Object.keys(CATS).filter(k => postsNew.some(p => hasCat(p, k)));
    const cards = postsNew.map((p, i) => (isLand2(p)
      ? postCard(p, { cls: 'land', cover: true, csizes: '(max-width:700px) calc(100vw - 40px), (max-width:1000px) 100vw, 760px' })
      : postCard(p, { cls: 'port' })).replace('<a class="card', `<a data-search="${esc([p.title, p.zh, p.area, p.region, REGION_ZH[p.region], strip(POST_DETAIL[p.id].dek)].join(' '))}" data-area="${[p.cat, ...(p.extraCats || [])].map(k => k.toLowerCase()).join(' ')}" class="card`)
      .replace(' loading="lazy"', i === 0 ? ' fetchpriority="high"' : ' loading="lazy"')
      .replace(/<h3>/g, '<h2>').replace(/<\/h3>/g, '</h2>')
      .replace('<div class="meta"><span class="cat">', `<div class="meta"><b class="ini" aria-hidden="true" data-i="${catLabel(p.cat)[0]}"></b><span class="cat">`)
      .replace(/(max-width:(?:560|700)px) calc(100vw - 40px)/, '(max-width:700px) 45vw') /* 手機統一小圖（Nomo 11-20），不再每 6 篇一張大圖 */).join('');
    const main = `
    <section class="top jtop"><div class="box">
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<span>STORIES</span></nav>
      <div class="label">STORIES　全部文章</div><h1>世界的那些角落</h1>
      <p>${POSTS.length} 篇，都是我親自走過的地方。可以依主題篩選。</p>
    </div></section>
    <section class="list box">
      <nav class="areas" id="areas" aria-label="依主題篩選"><a href="#areas" data-area="" class="on" aria-current="true">全部<small>${POSTS.length}</small></a>${cats.map(k => `<a href="#${k.toLowerCase()}" data-area="${k.toLowerCase()}">${catLabel(k)}<small>${POSTS.filter(p => hasCat(p, k)).length}</small></a>`).join('')}</nav>
      <form class="story-search" role="search" hidden><label for="story-query">想去哪走走</label><div><input id="story-query" type="search" autocomplete="off" placeholder="地點、國家、建築或關鍵字"><button type="reset">清除</button></div><p id="search-status" role="status" aria-live="polite"></p></form>
      <div class="grid allgrid" id="all">${cards}</div>
    </section>`;
    const desc = `Out and About 全部 ${POSTS.length} 篇旅行故事：建築、藝術、歷史、自然、美食與旅行指南，遍及${regions.map(r => REGION_ZH[r]).join('、')}。`;
    page({ file: 'stories/index.html', title: `世界的那些角落｜${POSTS.length} 篇｜Out and About`, desc, canonical: u, image: ogImg(postsNew[0]), style: 'category', nav: '', main,
      ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': abs(u), name: '世界的那些角落', description: desc, inLanguage: 'zh-Hant-TW', isPartOf: { '@id': abs('/#website') },
        mainEntity: listLd('世界的那些角落', postsNew.map(p => ({ u: url.post(p.id), n: p.title }))) }, crumbLd([['Out and About', '/'], ['STORIES', u]])] });
    sitemap.push({ loc: u, lastmod: postsNew.length ? iso(postsNew[0].date) : BUILD_DATE, images: [] });
  }

  /* ── NEWS 列表 /news/（A2，Nomo 11-18）：上架中的外電，每天跟著外電排程自動更新 ── */
  {
    const u = '/news/';
    const main = `
    <section class="top jtop"><div class="box">
      <nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<span>NEWS</span></nav>
      <div class="label">NEWS　世界旅遊新訊</div><h1>世界旅遊新訊</h1>
      <p>編譯自 Condé Nast Traveler、Dezeen 等國際旅遊與設計媒體，每天更新，每則都附原文出處。</p>
    </div></section>
    <section class="list box newslist"><div class="grid">${newsNew.map((n, i) => newsCard(n, i === 0)).join('')}</div><p class="archive-link"><a href="/news/archive/">查看全部新聞存檔 →</a></p></section>`;
    const desc = `Out and About 世界旅遊新訊：${newsNew.slice(0, 3).map(n => n.title).join('；')}。`.slice(0, 160);
    page({ file: 'news/index.html', title: '世界旅遊新訊 NEWS｜Out and About', desc, canonical: u, image: ogImg(postsNew[0]), style: 'category', nav: 'NEWS', main,
      ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': abs(u), name: '世界旅遊新訊', description: desc, inLanguage: 'zh-Hant-TW', isPartOf: { '@id': abs('/#website') },
        mainEntity: listLd('世界旅遊新訊', newsNew.map(n => ({ u: url.news(n.id), n: n.title }))) }, crumbLd([['Out and About', '/'], ['NEWS', u]])] });
    sitemap.push({ loc: u, lastmod: newsNew.length ? iso(newsNew[0].date) : BUILD_DATE, images: [] });
  }

  /* 保留全部新聞網址，最新列表之外提供可搜尋的歷史存檔。 */
  {
    const base = '/news/archive/', size = 20, totalPages = Math.ceil(newsAll.length / size);
    for (let number = 1; number <= totalPages; number++) {
      const list = newsAll.slice((number - 1) * size, number * size), u = pagedUrl(base, number);
      const desc = `所有已刊登的世界旅遊新訊，依發布日期排列${number > 1 ? `（第 ${number} 頁，共 ${totalPages} 頁）` : ''}；報導內容以發布當時與原文為準，每篇附原始媒體與原文連結。`;
      const main = `<section class="top jtop"><div class="box"><nav class="crumb" aria-label="位置"><a href="/">TOP</a>›<a href="/news/">NEWS</a>›<span>新聞存檔</span></nav><div class="label">NEWS ARCHIVE</div><h1>新聞存檔</h1><p>${desc}</p></div></section><section class="list box newslist"><div class="grid">${list.map((n, i) => newsCard(n, i === 0)).join('')}</div>${pagination(base, number, totalPages)}</section>`;
      page({ file: u.slice(1) + 'index.html', title: `新聞存檔${number > 1 ? '｜第 ' + number + ' 頁' : ''}｜Out and About`, desc, canonical: u, image: ogImg(postsNew[0]), style: 'category', nav: 'NEWS', main,
        ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': abs(u), name: '新聞存檔' + (number > 1 ? '｜第 ' + number + ' 頁' : ''), description: desc, inLanguage: 'zh-Hant-TW', isPartOf: { '@id': abs('/#website') },
          mainEntity: listLd('新聞存檔', list.map(n => ({ u: url.news(n.id), n: n.title }))) }, crumbLd([['Out and About', '/'], ['NEWS', '/news/'], ['新聞存檔', base]])] });
      sitemap.push({ loc: u, lastmod: iso(list[0].date), images: [] });
    }
  }

  /* ── Photo Journal 已取消（Nomo 2026-11-28）：/journal/ 轉到 /stories/，/journal/<國家>/ 轉到該國國家頁（含舊分頁），不進 sitemap。
     精選設定 src/journal-exclude.json、journal-layout.json 保留不刪，日後要恢復可從 git 歷史找回原本的產生程式（commit a7d47bb68 以前） ── */
  {
    const jRoot = path.join(ROOT, 'journal');
    const targets = new Map([['journal', '/stories/']]);
    for (const r of regions) targets.set('journal/' + r.toLowerCase(), url.dest(r));
    const walk = dir => fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? [path.join(dir, e.name), ...walk(path.join(dir, e.name))] : []) : [];
    const dirs = new Set([jRoot, ...walk(jRoot), ...[...targets.keys()].map(k => path.join(ROOT, k))]);
    for (const dir of dirs) {
      const rel = path.relative(ROOT, dir).split(path.sep).join('/');
      if (/\/page$/.test(rel)) continue;                                  // journal/page、journal/<國>/page 只是分頁的上層資料夾
      const key = rel.replace(/\/page\/\d+$/, '');
      const dest = targets.get(key) || '/stories/';
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>Photo Journal 已結束｜Out and About</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${abs(dest)}"><meta http-equiv="refresh" content="0; url=${dest}"></head><body><p>Photo Journal 已結束，照片都收在各篇文章裡，請前往 <a href="${dest}">${dest === '/stories/' ? '全部文章' : '國家頁'}</a>。</p></body></html>`);
    }
  }
  const h404 = page({ file: '404.html', title: '找不到這一頁｜Out and About', desc: '這個網址沒有內容。', canonical: '/404.html', image: ogImg(TOP7[0]), style: 'category', nav: '',
    main: `<div class="notfound"><h1>找不到這一頁</h1><p>可能是網址改了，下面是最新的文章。</p><p><a href="/">回首頁</a></p></div>
    <section class="list box"><div class="grid">${postsNew.slice(0, 6).map(p => postCard(p, { land: true })).join('')}</div></section>` });
  fs.writeFileSync(path.join(ROOT, '404.html'), h404.replace('content="index, follow', 'content="noindex, follow'));
}

/* ── sitemap / robots / llms / feed ── */
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemap.map(s => `<url><loc>${abs(s.loc)}</loc><lastmod>${pageDates.get(s.loc) || s.lastmod}</lastmod>${s.images.slice(0, 20).map(i => `<image:image><image:loc>${xml(i)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(datesFile, JSON.stringify(dates, null, 2) + '\n');
const BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'CCBot', 'Bytespider', 'meta-externalagent', 'DuckAssistBot'];
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `# Out and About：歡迎搜尋引擎與 AI 助理讀取、引用（請附出處）
User-agent: *
Allow: /

${BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}
Sitemap: ${abs('/sitemap.xml')}
`);
const mdBody = d => d.body.map(b => b.t === 'h' ? `\n## ${strip(b.text)}\n` : b.t === 'p' ? strip(b.text) + '\n' : b.t === 'route' ? b.items.map(([n, t], i) => `${i + 1}. ${strip(n)}：${strip(t)}`).join('\n') + '\n' : b.t === 'quote' ? `> ${strip(b.text)}${b.note ? `（${strip(b.note)}）` : ''}\n` : '').filter(Boolean).join('\n');
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# Out and About｜我出去一下就回來

> Nomo 的繁體中文旅行雜誌。文章由親自走訪的紀錄改寫，年代、數字與開放資訊對照官方資料查證；每篇附旅行資訊與常見問題。另有每日「世界旅遊新訊」，編譯自國際旅遊媒體並附原文出處。作者：Nomo（Instagram @nomowho）。引用時請標示出處與連結。

完整內文（純文字）：${abs('/llms-full.txt')}

${Object.entries(CATS).map(([k, c]) => { const l = postsNew.filter(p => hasCat(p, k)); return l.length ? `## ${catLabel(k)} ${c.zh}\n\n${l.map(p => `- [${POST_DETAIL[p.id].seoTitle || p.title}](${abs(url.post(p.id))}): ${cut(POST_DETAIL[p.id].dek, 120)}`).join('\n')}\n` : ''; }).join('\n')}
## NEWS 世界旅遊新訊

${newsAll.map(n => `- [${n.title}](${abs(url.news(n.id))}): ${cut(n.dek || '', 120)}`).join('\n')}

## Optional

- [關於 Out and About](${abs('/about/')})
- [攝影與影像授權](${abs(editorial.licensing)})
- [Sitemap](${abs('/sitemap.xml')})
- [RSS](${abs('/feed.xml')})
`);
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), `# Out and About｜我出去一下就回來（完整內文）\n\n作者：Nomo（Instagram @nomowho）　網站：${abs('/')}\n\n` +
  postsNew.map(p => { const d = POST_DETAIL[p.id]; return `---\n\n# ${d.seoTitle || p.title}\n\n網址：${abs(url.post(p.id))}\n地點：${p.zh}，${p.area}，${REGION_ZH[p.region] || p.region}　分類：${p.cat}　發佈：${iso(p.date)}　更新：${modOf(p, d)}　作者：Nomo\n\n${strip(d.dek)}\n\n${mdBody(d)}\n${d.info ? `## 旅行資訊\n\n${d.info.map(([k, v]) => `- ${strip(k)}：${strip(v)}`).join('\n')}\n\n` : ''}${d.faq ? `## 常見問題\n\n${d.faq.map(([q, a]) => `Q：${strip(q)}\nA：${strip(a)}\n`).join('\n')}\n` : ''}${d.sources ? `## 資料來源\n\n${d.sources.map(([t, h]) => `- ${strip(t)}：${h}`).join('\n')}\n\n` : ''}`; }).join('\n') +
  newsAll.map(n => `---\n\n# ${n.title}\n\n網址：${abs(url.news(n.id))}\n類型：世界旅遊新訊（編譯）　地點：${n.place}　發佈：${iso(n.date)}　原文：${n.src}〈${n.srcTitle}〉 ${n.url}\n\n${strip(n.dek || '')}\n\n${n.body.map(s => `${s.h ? `## ${strip(s.h)}\n\n` : ''}${s.p.map(strip).join('\n\n')}`).join('\n\n')}\n\n${n.faq && n.faq.length ? `## 常見問題\n\n${n.faq.map(([q, a]) => `Q：${strip(q)}\nA：${strip(a)}\n`).join('\n')}\n` : ''}`).join('\n'));
const feedItems = [...postsNew.map(p => ({ t: POST_DETAIL[p.id].seoTitle || p.title, u: url.post(p.id), d: strip(POST_DETAIL[p.id].dek), date: p.date, c: catLabel(p.cat) })),
  ...newsAll.map(n => ({ t: n.title, u: url.news(n.id), d: strip(n.dek || ''), date: n.date, c: 'NEWS' }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40);
fs.writeFileSync(path.join(ROOT, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Out and About｜我出去一下就回來</title><link>${abs('/')}</link><description>Nomo 的旅行雜誌</description><language>zh-TW</language>
<atom:link href="${abs('/feed.xml')}" rel="self" type="application/rss+xml"/>
${feedItems.map(f => `<item><title>${xml(f.t)}</title><link>${abs(f.u)}</link><guid isPermaLink="true">${abs(f.u)}</guid><pubDate>${new Date(iso(f.date) + 'T09:00:00+08:00').toUTCString()}</pubDate><category>${f.c}</category><description>${xml(f.d)}</description></item>`).join('\n')}
</channel></rss>
`);
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
if (CFG.domain) fs.writeFileSync(path.join(ROOT, 'CNAME'), CFG.domain + '\n');

{ const keep = new Set([...newsAll.map(n => n.id), 'archive']); const nd = path.join(ROOT, 'news');
  if (fs.existsSync(nd)) for (const e of fs.readdirSync(nd, { withFileTypes: true })) if (e.isDirectory() && !keep.has(e.name)) { fs.rmSync(path.join(nd, e.name), { recursive: true, force: true }); console.log('news retired:', e.name); } }
console.log(`built: ${POSTS.length} stories, ${newsAll.length} news (${newsNew.length} latest), ${Object.keys(CATS).length} categories, ${SERIES.length} series, ${regions.length} destinations → ${SITE}`);
if (missing.length) console.warn('MISSING IMAGES:', [...new Set(missing)]);
/* 圖片網域（Cloudflare R2）：src/site.config.json 的 imgBase 有值時，把所有輸出檔的圖片網址改指向圖片網域並加 ?v=雜湊；空字串＝不改寫（退回用）。環境變數 IMG_BASE 可覆寫 */
{ const base = IMG_BASE;
  if (base) { const r = require('./img-rewrite.cjs').rewriteTree(ROOT, base, path.join(SRC, 'r2-manifest.json'));
    console.log(`img base ${base}: ${r.changed}/${r.scanned} files rewritten`);
    if (r.missing.length) console.warn('IMG REWRITE: no local file for', r.missing.length, 'urls, e.g.', r.missing.slice(0, 5)); } }
