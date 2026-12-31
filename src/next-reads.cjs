// 文章頁三種推薦位置（2026-12-31 Nomo 指示；改版前推薦點擊／曝光事件比 2.05%）
//   story＝文章中段「順著故事延伸」1 篇；trip＝旅行資訊下方「接續行程」最多 3 篇；editor＝文末 More Stories 3 篇。
// 同一頁不重複推薦同一篇：正文與文末手寫的連結優先，再依 story → trip → editor 往下排。
// 正文中段已有手寫站內連結的文章，不再自動加 story。
const km = (a, b) => {
  const r = x => x * Math.PI / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const NEAR_KM = 130;   // 直線距離；超過就不說「從這裡出發」

module.exports = function createNextReads({ POSTS, POST_DETAIL, SERIES, CITIES, REGION_ZH, paths }) {
  const posts = POSTS.filter(p => POST_DETAIL[p.id]);
  const cityOf = new Map(CITIES.flatMap(c => c.posts.map(id => [id, c])));
  // 只算手動挑選的系列；依國家或分類自動收錄的系列，和地區、分類分數重複。
  const curated = SERIES.filter(s => !s.region && !s.cat);
  const catsOf = p => new Set([p.cat, ...(p.extraCats || [])].filter(Boolean));
  const distance = (a, b) => { const x = cityOf.get(a.id), y = cityOf.get(b.id); return x && y ? km(x, y) : Infinity; };
  const tie = (a, b) => { let h = 0; for (const ch of a.id + '/' + b.id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
  function theme(p, x) {   // 主題關聯：同系列（篇數少的系列較準）、分類
    const mine = catsOf(p), shared = [...catsOf(x)].filter(c => mine.has(c)).length;
    const series = curated.filter(s => s.ids.includes(p.id) && s.ids.includes(x.id)).reduce((n, s) => n + 160 / (s.ids.length + 2), 0);
    return Math.min(35, series) + Math.min(24, shared * 6) + (x.cat === p.cat ? 20 : 0) + Math.min(8, Math.log10((x.likes || 0) + 1) * 2.5);
  }
  function score(p, x) {
    const d = distance(p, x);
    return theme(p, x) + (d <= 25 ? 40 : d <= 80 ? 30 : d <= NEAR_KM ? 18 : 0) + (x.region === p.region ? 20 : 0);
  }
  const ranked = (p, list, f) => [...list].sort((a, b) => f(p, b) - f(p, a) || tie(p, a) - tie(p, b));

  return function nextReads(p, { linked = new Set(), linkedPages = new Set(), storyLinked = false } = {}) {
    const used = new Set([p.id, ...linked]), left = () => posts.filter(x => !used.has(x.id));
    const take = list => { list.forEach(x => used.add(x.id)); return list; };
    const guide = (paths.guides || []).find(g => g.areas.includes(p.area) && !linkedPages.has(g.href)) || null, room = guide ? 2 : 3;
    const fixed = (paths.trip || {})[p.id];   // 指定清單優先
    if (fixed) for (const id of fixed.ids) { if (used.has(id)) throw new Error(`reading-paths：${p.id} 指定的 ${id} 已在正文出現`); used.add(id); }
    const nearby = () => ranked(p, left().filter(x => distance(p, x) <= NEAR_KM), score);
    // 1. 順著故事延伸：只推同一國或附近的；附近剛好兩篇時留給接續行程，附近不夠就不放
    const pool = nearby(), reserve = new Set(pool.length === 2 ? pool : []);
    const story = storyLinked ? null : take(ranked(p, left().filter(x => !reserve.has(x) && (x.region === p.region || distance(p, x) <= NEAR_KM)), score).slice(0, 1))[0] || null;
    // 2. 接續行程：直線 130 公里內，由近到遠分段，再看關聯
    const step = d => d <= 25 ? 0 : d <= 80 ? 1 : 2;
    const near = ranked(p, left().filter(x => distance(p, x) <= NEAR_KM), score).sort((a, b) => step(distance(p, a)) - step(distance(p, b)));
    const country = ranked(p, left().filter(x => x.region === p.region), score);
    const city = cityOf.get(p.id);
    let trip, heading;
    if (fixed) { trip = fixed.ids.map(id => posts.find(x => x.id === id)); heading = fixed.heading; }
    else if (near.length >= 2 && city) { trip = near; heading = `從${(paths.startFrom || {})[city.id] || city.zh}出發，還可以怎麼安排？`; }
    else if (country.length >= 2) { trip = country; heading = `同樣在${REGION_ZH[p.region] || p.region}，還可以去哪裡？`; }
    else { trip = ranked(p, left(), score); heading = '下一趟，還可以去哪裡？'; }
    trip = take(trip.slice(0, room));
    // 3. 編輯精選：附近的已在行程區，這裡以主題為主
    const editor = take(ranked(p, left(), (a, b) => theme(a, b) + (a.region === b.region ? 25 : 0)).slice(0, 3));
    return { trip, heading, guide, story, editor };
  };
};
