// 首頁 PICK UP 中間大圖可用的文章（2026-12-08 Nomo 定案）
// 標準：畫面只有一個主角、就是文章在講的東西，一眼認得出是哪裡，最好帶一點故事感（狗戴雪帽、大佛戴墨鏡）。
// 不放：一般雪景山景、食物特寫、看不出主角的室內、太暗的夜景、街頭人群（這些只當小卡）。
// 前 11 篇是 Nomo 親自點名的範例；新增文章若封面符合標準就加進來，再跑 node src/card-colors.cjs（publish.sh 會自動跑）。
const PICK_CENTER = [
  'aomori-museum', 'seiryuji', 'yamadera', 'sagrada-familia', 'hotei-daibutsu', 'tokyo-kaminarimon', 'matera', 'ear-of-dionysius', 'tivoli', 'aoi-celestie', 'berlengas',
  'kaneja', 'towada', 'tokyo-tower', 'porta-santa', 'alberobello', 'catania', 'scala-santa', 'borghese', 'moses', 'louvre-pyramid', 'aventine',
  'munch', 'kunstsilo', 'preikestolen', 'volandstind', 'vienna-library', 'ueda-shoji-museum', 'monserrate', 'livraria-lello', 'bom-jesus', 'cortegaca', 'benagil',
];
