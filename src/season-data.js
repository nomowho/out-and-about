// 首頁 IN SEASON 當季出發（2026-12-08 Nomo 定案，放在 News 與 PICK UP 之間，版型同 PICK UP：第一篇＝中間大圖，其餘 4 篇小卡）
// 依「台北時間的月份」挑一組；建置時放當月，另附下個月的版本，跨月但還沒重建時由 site.js 換上。
// 換文章只改這裡；note 是區塊標題旁的一行小字，寫「為什麼這個月去」。
const SEASON = {
  1:  { note: '雪下最深的時候，去東北',               ids: ['aomori-museum', 'geibikei', 'oirase', 'hoshino-oirase', 'towada'] },
  2:  { note: '冬天的西西里，穿薄外套就夠',           ids: ['ear-of-dionysius', 'etna', 'catania', 'siracusa', 'taormina'] },
  3:  { note: '里斯本的春天比台北早到',               ids: ['tram-28', 'pasteis-de-belem', 'maat', 'regaleira', 'monserrate'] },
  4:  { note: '阿連特茹開滿野花的時候',               ids: ['marvao', 'evora', 'tomar', 'nazare', 'byrne-portugal'] },
  5:  { note: '牡丹開了，淺草要抬神轎了',             ids: ['tokyo-kaminarimon', 'kaneja', 'izu', 'yamadera', 'tokyo-tower'] },
  6:  { note: '羅浮敦的太陽不下山',                   ids: ['reine', 'henningsvaer', 'a-lofoten', 'reinebringen', 'lofoten-stockfish'] },
  7:  { note: '峽灣步道全開，挪威最好爬的時候',       ids: ['preikestolen', 'stavanger', 'bergen', 'lofoten-e10', 'trevarefabrikken'] },
  8:  { note: '挪威南岸的夏天，看建築也看海',         ids: ['the-twist', 'under', 'kilden', 'kunstsilo', 'munch'] },
  9:  { note: '人潮退了，大西洋的海水還是暖的',       ids: ['benagil', 'berlengas', 'paiva-arouca', 'cortegaca', 'livraria-lello'] },
  10: { note: '秋天的維也納，適合待在室內看畫',       ids: ['vienna-library', 'belvedere-klimt', 'secession', 'hundertwasser', 'aufzug-cafe'] },
  11: { note: '神明到出雲開會的月份',                 ids: ['adachi-museum', 'izumo-taisha', 'nageiredo', 'tottori-dunes', 'ueda-shoji-museum'] },
  // 12 月：Nomo 12-08 指定沿用 PICK UP 的組合，右上（第 4 篇）換國王湖、右下（第 5 篇）換薩爾茲堡
  // 順序＝中間大圖、左上、左下、右上、右下
  12: { note: '雪季開始了，往有雪的地方走',           ids: ['aomori-museum', 'dolomiti-winter', 'aomori-top10', 'koenigssee', 'salzburg'] },
};
