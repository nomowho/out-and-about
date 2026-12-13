// 北歐博物館 Nordiska museet｜由 IG 貼文 CcUEH7rP6eP（2022-04-14，29 讚）改寫；單張照片，無圖卡文字
// 查證（2026-11-20）：建築由 Isak Gustaf Clason 設計，1883 年舉辦建築競圖、1907 年落成啟用；大廳的古斯塔夫・瓦薩坐像是雕塑家 Carl Milles 的作品，
//   1907 年開館時先放石膏版，橡木版 1925 年揭幕，高約 6 公尺，彩繪與貼金由 Olga Milles 完成（nordiskamuseet.se）
// 查證（2026-12-13）：格言 WARER SVENSKE、Daniel Fallström 的詩、額頭木塊傳說出自雕像展牌（Nomo 拍）；展牌英文寫 1523 年「加冕」，瑞典文是 valdes till kung（被推選），依瑞典文寫。
//   北極展 2019-10-10 開幕、展出中，在大廳，可走進的冰山模型＋十支紀錄片＋薩米文物；官網聖誕頁：2026 年聖誕樹高 8 公尺，11-29 到 2027-01-06
//   達拉木馬「斯德哥爾摩博覽會」依館內展牌，展牌未寫年份，正文不寫年份
// ⚠️ IG 原文「城堡」為外觀形容，保留；「北歐限定」改為「瑞典最大的文化史博物館」（官網介紹）
// 12-13 Nomo 指示參考官網 about-us、用他的口氣擴寫：創辦人段落、館藏數字、騎馬像（卡爾十世・古斯塔夫，官網館史）
// 造訪時間：1 月（Nomo 2026-11-20 確認）
// 照片：Nomo 2026-12-13 補上（output/photos/_待補照片/10_瑞典/nordiska-museet_北歐博物館/）：首圖＝DSC06032、直式縮圖＝DSC06032 置中裁 3:4（cardV）、橫式縮圖＝DSC06046（cardH）、
//   併圖＝IMG_3033＋DSC06031（裁 3:4）。12-13 Nomo 追加：06046 放內文、06044 與 3009 上下併、「冰川壁畫博物館空間.png」放北極展段。
//   未用：3006（人偶身分不明）、3024（孩童入鏡）
POST_DETAIL['nordiska-museet'] = {
  seoTitle:'斯德哥爾摩北歐博物館：像城堡的博物館，大廳坐著 6 公尺高的古斯塔夫・瓦薩國王',
  dek:'北歐博物館（Nordiska museet）在斯德哥爾摩的動物園島上，是瑞典最大的文化史博物館，收藏從十六世紀到今天的瑞典人生活。建築由 Isak Gustaf Clason 設計、1907 年落成，外觀像一座文藝復興城堡。一走進挑高的大廳，迎面就是雕塑家 Carl Milles 做的古斯塔夫・瓦薩國王坐像，高約 6 公尺。',
  updated:'2026-12-13',
  cover:'img/nordiska-museet/cover.jpg',
  coverPos:'50% 65%',   // Nomo 12-13：首圖上移 15%
  cardH:'img/nordiska-museet/side.jpg',   // 橫式縮圖（Nomo 指定 DSC06046）
  cardV:true,   // /stories/ 用直式縮圖 img/nordiska-museet.jpg
  coverCap:'黃色拱窗前，古斯塔夫・瓦薩坐在大廳的王座上。',
  place:{
    alt:['Nordiska museet','Nordic Museum','北歐博物館','北歐民俗博物館'],
    url:'https://www.nordiskamuseet.se/en/',
    address:{ streetAddress:'Djurgårdsvägen 6-16', addressLocality:'Stockholm', addressCountry:'SE' }
  },
  body:[
    { t:'p', text:'從斯德哥爾摩市區過橋到動物園島，第一眼看到的是一座尖塔林立、像城堡一樣的巨大建築。一進城堡般的大廳，迎面就是一位巨大的國王。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/facade.jpg', cap:'冬天灰白的天空下，尖塔和山牆一座接一座。' },
    { t:'h', id:'founder', text:'北歐博物館是怎麼開始的' },
    { t:'p', text:'故事要從一趟旅行說起。1872 年夏天，Artur Hazelius 和太太 Sofi 到瑞典中部的達拉納，看著老農村的生活方式一點一點被新時代換掉，決定動手把它們留下來。他們收進來的第一號藏品，是一條手織羊毛裙。' },
    { t:'p', text:'隔年 10 月 24 日，「斯堪地那維亞民族學收藏」在斯德哥爾摩 Drottninggatan 的租屋裡開張。Hazelius 沒有龐大的家產，收藏全靠到處募集，募到被叫做「瑞典最偉大的乞丐」。這位乞丐很會要，要到 1880 年改名為北歐博物館，1891 年還在旁邊開了露天博物館斯堪森。' },
    { t:'h', id:'building', text:'北歐博物館的建築' },
    { t:'p', text:'北歐博物館（Nordiska museet）的建築由瑞典建築師 Isak Gustaf Clason 設計，風格參考了北歐文藝復興時期的城堡和宮殿。從 1883 年舉辦建築競圖，到 1907 年正式開館，前前後後花了二十多年。原本的計畫是現在的四倍大，最後只蓋了一部分，但已經足夠讓人在門口仰頭看很久。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/door.jpg', cap:'厚重的木門兩側掛上花圈，聖誕的味道還在。' },
    { t:'h', id:'vasa', text:'北歐博物館大廳的雕像' },
    { t:'p', text:'大廳長 126 公尺、高 24 公尺，是瑞典數一數二大的非宗教室內空間。裡頭坐著一尊巨大的古斯塔夫・瓦薩（Gustav Vasa）國王像，高約 6 公尺。古斯塔夫・瓦薩在十六世紀帶領瑞典脫離丹麥的控制，1523 年 6 月 6 日被推選為國王，被視為現代瑞典的建國之父。6 月 6 日後來也成了瑞典國慶日。' },
    { t:'p', text:'這尊雕像出自瑞典最有名的雕塑家 Carl Milles 之手。1907 年開館時，先放的是石膏版本，直到 1925 年才換上現在這尊橡木雕像，上面的彩繪和貼金是由他的妻子 Olga Milles 完成的。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/side.jpg', cap:'從側面看，鬍子、王冠和紅袍的紋樣都很清楚。' },
    { t:'p', text:'雕像底座刻著「WARER SVENSKE」，意思是「當個瑞典人」，出自詩人 Daniel Fallström 的詩。還有一個說法：國王額頭上有一塊木頭，取自古斯塔夫・瓦薩親手種下的橡樹。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/throne.jpg', cap:'繞到王座側後方，走動的人都在腳下。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/back.jpg', cap:'正後方看出去，是國王每天的視野。' },
    { t:'h', id:'arctic', text:'大廳裡的北極展' },
    { t:'p', text:'大廳裡還有一個北極展「The Arctic – While the Ice Is Melting」，2019 年 10 月開幕，講北極的生活和正在改變的環境。展場中央是一座可以走進去的巨大冰山，搭配來自格陵蘭、冰島、挪威、瑞典等地居民的紀錄短片，也看得到薩米人的文物。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/lockers.jpg', cap:'寄物櫃也換上北極風景，冰川一路鋪到兩扇木門中間。' },
    { t:'img', size:'tall', src:'img/nordiska-museet/iceberg.jpg', cap:'兩塊發亮的大冰之間留了一條窄路。' },
    { t:'pair', imgs:['img/nordiska-museet/arctic.jpg','img/nordiska-museet/tree.jpg'], alts:['北極展裡被藍光包圍的展間','北歐博物館大廳裡的聖誕樹'], cap:'左：北極展的藍，像走進冰層裡面。右：大廳亮起藍紫色的燈，盡頭立著聖誕樹。' },
    { t:'h', id:'christmas', text:'瑞典人怎麼過聖誕節' },
    { t:'p', text:'官網公告，2026 年的聖誕樹有 8 公尺高，從聖誕期第一個週日展到 2027 年 1 月 6 日。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/hall.jpg', cap:'吊燈點起來，大家圍坐在大廳裡。' },
    { t:'p', text:'館裡的節慶展品看得到瑞典人過冬的方式。12 月 13 日的露西亞節（Lucia），扮露西亞的女孩頭戴蠟燭冠、穿白長袍、繫紅腰帶，在一年裡最黑的日子送來光；稻草紮成的聖誕山羊，則是瑞典聖誕少不了的角色。' },
    { t:'pair', imgs:['img/nordiska-museet/lucia.jpg','img/nordiska-museet/goat.jpg'], alts:['頭戴蠟燭冠的露西亞人偶','稻草紮成的聖誕山羊'], cap:'左：頭頂蠟燭、手捧點心的露西亞。右：稻草山羊載著人出場。' },
    { t:'pair', imgs:['img/nordiska-museet/xmas.jpg','img/nordiska-museet/ginger.jpg'], alts:['玻璃罩裡的迷你聖誕樹和老照片','薑餅人偶和木製容器'], cap:'左：玻璃罩裡的小聖誕樹，旁邊是老照片裡的孩子。右：牽著手的薑餅人。' },
    { t:'h', id:'collection', text:'北歐博物館的收藏' },
    { t:'p', text:'這裡是瑞典最大的文化史博物館，收藏的是一般瑞典人的生活，不是王公貴族的珍寶：從十六世紀到今天的服裝、家具、餐桌擺設、節慶習俗，到北歐原住民薩米人的文化。藏品超過 150 萬件，另外還有大約 600 萬張照片、25 萬多冊書刊，光是檔案架排起來就超過 4.5 公里。老百姓的日子，收起來原來這麼佔地方。從歷史、文化、藝術到建築本身都很值得看，想了解瑞典人怎麼生活、怎麼過節，這裡是最好的起點。' },
    { t:'p', text:'傳統服飾的刺繡和蕾絲做得很細。瑞典最有名的手工藝品達拉木馬（Dalahäst）也在這裡，它當年在斯德哥爾摩博覽會上賣得非常好。' },
    { t:'pair', imgs:['img/nordiska-museet/costume.jpg','img/nordiska-museet/horse.jpg'], alts:['瑞典傳統服飾','紅色的達拉木馬'], cap:'左：花冠、刺繡和高禮帽，盛裝的一對。右：紅色的達拉木馬。' },
    { t:'p', text:'博物館就在動物園島上，旁邊是瓦薩沉船博物館，往裡走還有露天博物館斯堪森，可以安排一整天慢慢逛。' },
    { t:'p', text:'走出大門，迎面是國王卡爾十世・古斯塔夫的騎馬銅像。這位國王也有被搶走位置的時候：1997 年博物館辦展，銅像的位置一度換上一輛紅色的 Volvo Amazon，非常瑞典。' },
    { t:'img', size:'wide', src:'img/nordiska-museet/statue.jpg', cap:'冬天的樹枝和灰白天空之間，國王騎在馬上望向水邊。' },
  ],
  info:[
    ['名稱','北歐博物館（Nordiska museet）'],
    ['地點','斯德哥爾摩動物園島（Djurgården）'],
    ['創立','1873 年，Artur Hazelius 與 Sofi Hazelius'],
    ['建築','Isak Gustaf Clason 設計，1907 年開館'],
    ['必看','大廳 Carl Milles 的古斯塔夫・瓦薩坐像（約 6 公尺）、北極展'],
    ['順遊','瓦薩沉船博物館、斯堪森露天博物館'],
    ['造訪時間','1 月'],
  ],
  faq:[
    ['北歐博物館在哪裡？','在瑞典斯德哥爾摩的動物園島（Djurgården），旁邊就是瓦薩沉船博物館。'],
    ['北歐博物館大廳的雕像是誰？','是瑞典國王古斯塔夫・瓦薩，由雕塑家 Carl Milles 創作，橡木版本 1925 年揭幕，高約 6 公尺。'],
    ['北歐博物館是誰創立的？','由 Artur Hazelius 和妻子 Sofi 在 1873 年創立，1880 年定名為北歐博物館。'],
    ['北歐博物館收藏什麼？','它是瑞典最大的文化史博物館，收藏從十六世紀到今天瑞典人的服裝、家具、節慶習俗與薩米文化等。'],
  ],
  sources:[
    ['Nordiska museet｜About us（1873 年創立、藏品與檔案數量）','https://www.nordiskamuseet.se/en/about-us/','查閱日期 2026-12-13'],
    ['Nordiska museet｜Hazelius, the founders of the museum','https://www.nordiskamuseet.se/en/about-us/hazelius-the-founders-of-the-museum/','查閱日期 2026-12-13'],
    ['Nordiska museet｜The history of Nordiska museet（第一號藏品、1997 年 Volvo）','https://www.nordiskamuseet.se/en/the-history-of-nordiska-museet/','查閱日期 2026-12-13'],
    ['Nordiska museet｜Discover the building（Carl Milles 古斯塔夫・瓦薩像）','https://www.nordiskamuseet.se/en/exhibitions/discover-the-building/','查閱日期 2026-11-20'],
    ['Nordiska museet｜The history of the building（1883 年競圖、1907 年開館、Clason）','https://www.nordiskamuseet.se/en/about-us/the-history-of-the-building','查閱日期 2026-11-20'],
    ['Nordiska museet｜The Arctic – While the Ice Is Melting','https://www.nordiskamuseet.se/en/exhibitions/arctic/','查閱日期 2026-12-13'],
    ['Nordiska museet｜Christmas at Nordiska museet','https://www.nordiskamuseet.se/en/visit-us/christmas-at-nordiska-museet/','查閱日期 2026-12-13'],
  ]
};
