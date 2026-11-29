// 美景宮的克林姆｜2026-11-28 由 belvedere.js 拆出（Nomo 指示美景宮分兩篇：宮殿歷史建築／克林姆畫作）；原始來源同 IG 貼文 DBVKLqXBZO8（2024-10-20，152 讚），
//   圖卡文字「在維也納的夢幻城堡與克林姆索吻」「克林姆的藏畫閣」與畫作標籤已併入；開頭擠到《吻》前排那段沿用舊版（來自 IG 原文）
// 照片：Nomo 2026-11-28 補上（output/photos/_待補照片/06_奧地利/belvedere_美景宮/）：封面＝DSC09709（人群後的《吻》，橫幅；Nomo 2026-11-28 指定，原本用直式 DSC09713）、直式縮圖＝DSC09713（img/belvedere-klimt.jpg，cardV:true，內文也用 kiss.jpg）、
//   橫式縮圖 cardH＝DSC09709（同封面）；內文 IMG_4054 judith／4043 fritza＋4038 adele2／4050 sunflower／4039 bride＋4070 white／4072 schiele
//   畫作照片（克林姆、席勒皆 1918 年過世，作品已屬公有領域）列入 journal-exclude.json（框裱畫作不進 Journal）
// 2026-11-29 Nomo 指示新增並排兩張：DSC09740（Sala Terrena 的亞特拉斯）＋DSC09724（白色大樓梯），沿用歷史建築篇已出好的 img/belvedere/atlas.jpg、stair.jpg（3:4 裁切），放在「去美景宮看克林姆要注意什麼」段落
// 2026-11-29 Nomo 把 DSC09713.jpg 自己裁成特寫（593×911，是原圖 2049×3639 的 1:1 局部，位置 x=804,y=1995），指定「《吻》段落的內文圖」與「直式縮圖」都改用這張；
//   kiss.jpg 與 img/belvedere-klimt.jpg 都是原檔直接複製（不放大、不重壓），另有 belvedere-klimt.s.jpg 480 寬；舊的 kiss.m／kiss.s 已刪；原圖完整版在主專案 git 的 b5b1565
// 造訪時間：EXIF 12 月 24 日，iPhone 拍畫作 12:49–13:30、Sony 拍《吻》約當地 13:57；info 只寫 12 月
// 查證（2026-11-28）：美景宮線上典藏（《吻》1908 Kunstschau 以 Liebespaar 展出、左下角未完成、1908-07-10 決定以 25,000 克朗購入、1909 年 6 月底完成、7-22 送達；
//   金、銀、鉑箔與黃銅箔，背景在油樹脂未乾時灑入碎箔；男方角形女方圓形；胸針〈Umarmung〉EMILIE 與 30.8.1908、Alice Strobl 1984 的推測與典藏文章的保留看法；
//   之後不再離開美景宮）、《茱蒂絲》（1901、84×42、Georg 打造的黃銅框刻 JUDITH UND HOLOFERNES、1905 柏林以 Salome 展出、1954 向 Berthe Hodler 以 3,000 瑞士法郎購入）、
//   《芙莉莎・里德勒》（1906、153×133、Velázquez 瑪麗亞・特蕾莎公主像為原型）、《向日葵》（1907/08、110×110、Kunstschau 1908、Hevesi、2012 Peter Parzer 遺贈）、
//   《新娘》（1917/18、165×191、1918-02-06 中風後過世時仍在畫架上、Klimt-Foundation 借展）、《白衣女子》（未完成、模特兒不明、方形畫布對角切分）；
//   Belvedere 官網（24 幅克林姆油畫、Adele II 2023-11-09～2024-02-11 回維也納修復並展出、1919 年起出借、2006 年仲裁歸還五幅後同年拍賣）；
//   Wikipedia（1903 拉溫納、席勒 1907 認識克林姆、瓦莉 1911、1915-06-17 娶艾迪絲、1918-10-31 西班牙流感、艾迪絲 10-28）
// ⚠️ 舊版更正沿用：《艾蒂兒・布洛赫－鮑爾 I》不在美景宮（2006 年歸還，現藏紐約新藝廊）；《上奧地利的農舍》《Messerschmidt 表情頭像》這次沒照片，未寫入
POST_DETAIL['belvedere-klimt'] = {
  seoTitle:'美景宮的克林姆：《吻》《茱蒂絲》《向日葵》到未完成的《新娘》，全世界最多的 24 幅克林姆油畫',
  dek:'維也納上美景宮擁有全世界最多的克林姆油畫，一共 24 幅：《吻》、《茱蒂絲》、《向日葵》、《芙莉莎・里德勒》，還有克林姆過世時留在畫架上的《新娘》。《吻》在 1908 年就被奧地利政府買下，之後再也沒有離開過美景宮，想看真跡只能來維也納。',
  updated:'2026-11-28',
  cover:'img/belvedere-klimt/crowd.jpg',
  cardV:true,   // /stories/ 用直式縮圖 img/belvedere-klimt.jpg（DSC09713）
  cardH:'img/belvedere-klimt/crowd.jpg',   // 橫式卡片格同封面（DSC09709）
  coverCap:'前面一排後腦勺，後面是《吻》。',
  place:{
    alt:['Upper Belvedere','Oberes Belvedere','Belvedere Museum','Österreichische Galerie Belvedere','美景宮'],
    url:'https://www.belvedere.at/en',
    address:{ streetAddress:'Prinz-Eugen-Straße 27', addressLocality:'Wien', postalCode:'1030', addressCountry:'AT' },
    geo:[48.1915, 16.3809]
  },
  body:[
    { t:'p', text:'走進展廳，第一眼看到的不是畫，是人。一群人圍成半圓，手機舉得高高的，前面一面深色牆上，掛著一幅金光閃閃的正方形畫布。擠到最前面，才終於看清楚那對在花叢上擁吻的戀人：克林姆的《吻》。' },
    { t:'h', id:'collection', text:'全世界最多克林姆油畫的美術館' },
    { t:'p', text:'美景宮收藏了 24 幅克林姆（Gustav Klimt）的油畫，是全世界最多的地方。很多畫是克林姆還在世時就進來的：1903 年下美景宮開了「現代美術館」，國家開始收奧地利的當代藝術，《吻》就是這樣被買進來的。之後布洛赫－鮑爾、萊德勒這些維也納的收藏家族，也把手上的克林姆肖像長期寄放在這裡。' },
    { t:'p', text:'最近一次大筆入藏是在 2012 年：收藏家 Peter Parzer 過世後，把《向日葵》和《家族》兩幅留給了美景宮，美景宮形容這是奧地利第二共和以來，館藏最重要的一筆。' },
    { t:'h', id:'kiss', text:'《吻》：國家花 25,000 克朗買下的未完成作品' },
    { t:'img', size:'side', src:'img/belvedere-klimt/kiss.jpg', cap:'近看，背景真的像撒了一把碎金。' },
    { t:'p', text:'《吻》第一次公開，是在 1908 年的維也納藝術展（Kunstschau Wien），當時的標題叫《戀人》（Liebespaar），掛在展廳正對入口、最好的那個位置。其實那時候畫還沒畫完，左下角還有沒上色的地方。同年 7 月 10 日，文化部的委員會就決定用 25,000 克朗買下它；展覽結束後，克林姆把畫帶回畫室繼續畫，到 1909 年 6 月底才完成，7 月 22 日送進現代美術館。' },
    { t:'p', text:'畫布是 180 × 180 公分的正方形。克林姆用了真的金箔、銀箔和鉑箔，再加上黃銅箔：背景先鋪一層薄薄的金屬箔，刷上深褐色的油樹脂，趁還沒乾，把無數細小的金、鉑、黃銅碎片灑上去。所以近看的背景像一層閃著碎光的霧，金色有深有淺。' },
    { t:'p', text:'兩個人被一件金色長袍包在一起，只露出臉、手和腳。男人身上是黑白的長方形，女人的衣服是圓形和花朵，兩種圖案在擁抱裡撞在一起。他們跪在一片開滿花的草地上，草地的邊緣就是懸崖。克林姆 1903 年去過義大利的拉溫納，聖維塔教堂的拜占庭金色馬賽克，被認為是他大量用金箔的起點。' },
    { t:'p', text:'畫裡的女人是誰，一直有不同的說法。美景宮的典藏文章提到一枚私人收藏的胸針，裡面嵌著一小片克林姆親手畫在羊皮紙上的擁抱，旁邊寫著「EMILIE」、兩人的姓名縮寫，和 1908 年 8 月 30 日這個日期。那天是艾蜜莉・芙洛格（Emilie Flöge）的 34 歲生日，她和家人跟克林姆一起在阿特湖度假，《吻》則正在 Kunstschau 展出。研究者據此推測，克林姆在《吻》裡畫的，是他和艾蜜莉之間那段柏拉圖式的感情；不過美景宮也提醒，這枚胸針也可能只是一個表達心意的符號，不一定代表畫裡的人就是他們。' },
    { t:'p', text:'《吻》在 1950 到 1990 年代出國展過幾次，之後就再也沒有離開過美景宮。' },
    { t:'h', id:'judith', text:'《茱蒂絲》：被當成莎樂美的女英雄' },
    { t:'img', size:'side', src:'img/belvedere-klimt/judith.jpg', cap:'金色頸圈，半閉的眼睛，畫框上直接刻著她的名字。' },
    { t:'p', text:'《茱蒂絲》（Judith）比《吻》早七年，1901 年畫的，只有 84 × 42 公分，窄窄長長。聖經裡的茱蒂絲是一位寡婦，為了救自己的城，混進敵營砍下亞述將軍荷羅孚尼的頭。克林姆把她畫成一個半閉著眼、微微張著嘴的維也納女人，脖子上套著寬寬的金頸圈，荷羅孚尼的頭被擠到右下角，只露出一半。' },
    { t:'p', text:'畫框是克林姆自己設計、弟弟 Georg 用黃銅打造的，上方刻著「JUDITH UND HOLOFERNES」。即使把名字刻在畫上，當時還是有評論說她「比較像莎樂美，不像茱蒂絲」，1905 年在柏林展出時，標題甚至被寫成《莎樂美》。' },
    { t:'p', text:'這幅畫一開始不在美景宮。它在 1901 年就被私人買走，後來輾轉到瑞士畫家霍德勒（Ferdinand Hodler）的遺孀手上，1954 年她以 3,000 瑞士法郎賣給了美景宮。' },
    { t:'h', id:'portraits', text:'芙莉莎與艾蒂兒：維也納上流社會的女主人' },
    { t:'p', text:'《芙莉莎・里德勒》（Fritza Riedler）是 1906 年的作品，153 × 133 公分。她坐在一張只用圖案暗示的椅子上，臉和手畫得很寫實，身邊卻全化成了幾何花紋，頭後面那塊半圓形的圖案像一頂大頭飾。美景宮的典藏文章提到，這個構圖的原型，是藝術史博物館裡委拉斯奎茲畫的西班牙公主瑪麗亞・特蕾莎肖像，克林姆對那幅畫很熟。' },
    { t:'p', text:'我去的那個月，美景宮剛好有一位特別來賓：《艾蒂兒・布洛赫－鮑爾 II》（Adele Bloch-Bauer II）。這幅 1912 到 1913 年的肖像屬於私人收藏，2023 年 11 月 9 日到 2024 年 2 月 11 日回到維也納，在美景宮的修復室做科學分析和修復，同時開放參觀。' },
    { t:'pair', imgs:['img/belvedere-klimt/fritza.jpg','img/belvedere-klimt/adele2.jpg'], cap:'左：《芙莉莎・里德勒》，頭後面那塊花紋像一頂大頭飾。右：《艾蒂兒・布洛赫－鮑爾 II》，那個冬天限期回到維也納。' },
    { t:'p', text:'布洛赫－鮑爾夫婦從 1919 年就把畫借給美景宮，這批畫在二戰時被納粹奪走，之後留在美景宮掛了幾十年。2006 年仲裁法院判決，《艾蒂兒 II》和另外四幅畫歸還繼承人，同一年就被拍賣，之後一直在私人手上。' },
    { t:'p', text:'另一幅更有名、滿版金色的《艾蒂兒・布洛赫－鮑爾 I》，也在這批歸還的畫裡，現在由紐約的新藝廊（Neue Galerie）收藏。這段官司後來拍成電影《名畫的控訴》。想看它，得飛到紐約。' },
    { t:'h', id:'sunflower', text:'《向日葵》：一朵站在花園裡的花' },
    { t:'img', size:'side', src:'img/belvedere-klimt/sunflower.jpg', cap:'整張畫只有一朵向日葵，卻像一個人站在那裡。' },
    { t:'p', text:'《向日葵》（Sonnenblume）是 1907 到 1908 年畫的，110 × 110 公分，和《吻》一樣在 1908 年的 Kunstschau 展出過。克林姆有很多個夏天都在薩爾茲卡默古特的阿特湖（Attersee）度過，這朵向日葵很可能就是在那裡畫的。' },
    { t:'p', text:'整張畫只有一朵花，從綠色的樹籬裡直直站起來，腳下是一圈小花。藝評家 Ludwig Hevesi 當年形容它像「戀愛中的仙女」，也有人說它根本就是穿著長裙的艾蜜莉。美景宮的典藏文章則指出，它和《吻》的構圖很像：都是一個直立的主角，站在一片花草上。' },
    { t:'h', id:'unfinished', text:'1918 年，留在畫架上的《新娘》' },
    { t:'p', text:'1918 年 2 月 6 日，克林姆因中風引起的併發症在維也納過世，畫室裡留下好幾幅還沒畫完的作品。《新娘》（Die Braut）就是其中之一，165 × 191 公分，被發現時還靠在畫架上，現在由克林姆基金會借給美景宮展出。畫面上有些地方已經畫滿花紋，有些地方還只有底色和線條，看得出克林姆是怎麼一層一層畫上去的。' },
    { t:'p', text:'《白衣女子》（Dame in Weiß）也是同一時期留下的未完成作品，模特兒是誰沒有人知道。克林姆把她斜斜放在正方形的畫布上，身體把畫面切成兩半，幾乎不用金色，只用灰、白、黑，臉已經畫好了，衣服還是快速刷過的筆觸。' },
    { t:'pair', imgs:['img/belvedere-klimt/bride.jpg','img/belvedere-klimt/white.jpg'], cap:'左：《新娘》，牆上寫著「從模特兒到行動者」。右：《白衣女子》，臉畫好了，衣服還沒。' },
    { t:'h', id:'schiele', text:'同一年過世的席勒：《死神與少女》' },
    { t:'p', text:'同一年 10 月 31 日，受克林姆提攜的席勒（Egon Schiele）也因西班牙流感過世，三天前，他的妻子艾迪絲才剛被同一場流感帶走。席勒 1907 年認識克林姆，克林姆買他的素描、跟他交換作品、幫他安排模特兒，還把他介紹給收藏家和維也納工坊。' },
    { t:'img', size:'side', src:'img/belvedere-klimt/schiele.jpg', cap:'跟《吻》放在一起看，是完全不同溫度的擁抱。' },
    { t:'p', text:'美景宮也收藏了席勒的《死神與少女》（1915 年，150 × 180 公分）。那一年，席勒告訴從 1911 年起就跟他住在一起的模特兒瓦莉・諾伊齊爾（Wally Neuzil），他要娶艾迪絲・哈姆斯，瓦莉當場離開，從此再也沒見過他。畫裡兩個人緊緊抱在一起，一般認為抱著少女的死神就是席勒自己；他最早替這幅畫取的名字，是《男人與女孩》。' },
    { t:'h', id:'tips', text:'去美景宮看克林姆要注意什麼' },
    { t:'p', text:'克林姆的畫都在上美景宮，上宮每天 9:00 到 18:00 開放。《吻》前面幾乎整天都有人，想拍到比較乾淨的畫面，開館後第一個時段或傍晚比較有機會。我是早上先逛花園，中午過後才進上宮，結果就是照片裡那一大群人。' },
    { t:'pair', imgs:['img/belvedere/atlas.jpg','img/belvedere/stair.jpg'], cap:'左：進了上宮，白色大廳裡的巨人像扛著天花板。右：白色大樓梯往上，通到樓上的展廳。' },
    { t:'p', text:'想看克林姆的另一面，可以再去分離派會館看《貝多芬飾帶》，兩個地方搭電車或走路都不遠。' },
    { t:'p', text:'→ 美景宮本身的故事：<a href="/stories/belvedere/">將軍的夏宮與國家條約</a>｜<a href="/stories/secession/">分離派會館的《貝多芬飾帶》</a>｜<a href="/stories/aufzug-cafe/">附近的 Aufzug Café</a>' }
  ],
  info:[
    ['地點','上美景宮（Oberes Belvedere），維也納 Prinz-Eugen-Straße 27, 1030 Wien'],
    ['收藏','克林姆油畫 24 幅，全世界最多'],
    ['必看','《吻》、《茱蒂絲》、《向日葵》、《芙莉莎・里德勒》、《新娘》、《白衣女子》、席勒《死神與少女》'],
    ['開放','每天 9:00–18:00（以官網公告為準）'],
    ['造訪時間','12 月'],
    ['小提醒','《吻》前人潮最多，開館後第一個時段或傍晚較好拍'],
  ],
  faq:[
    ['克林姆的《吻》在哪裡？','收藏在維也納美景宮的上宮（Oberes Belvedere），1908 年由奧地利政府買下。'],
    ['美景宮有幾幅克林姆的畫？','美景宮擁有 24 幅克林姆油畫，是全世界收藏最多的地方，包括《吻》、《茱蒂絲》、《向日葵》與未完成的《新娘》。'],
    ['《吻》會借到國外展出嗎？','《吻》在 1950 到 1990 年代曾出國展過幾次，之後就不再離開美景宮，要看真跡只能到維也納。'],
    ['《吻》是用真的金箔畫的嗎？','是。克林姆用了金箔、銀箔、鉑箔和黃銅箔，背景是在油樹脂還沒乾時灑上細碎的金屬箔，近看會閃著碎光。'],
    ['《艾蒂兒・布洛赫－鮑爾 I》在美景宮嗎？','不在。這幅畫在 2006 年經仲裁歸還繼承人，現藏於紐約新藝廊（Neue Galerie）。'],
    ['《吻》畫的是克林姆和艾蜜莉・芙洛格嗎？','沒有定論。一枚寫著「EMILIE」與 1908 年 8 月 30 日的胸針讓研究者這樣推測，但美景宮也指出它可能只是表達心意的符號。'],
  ],
  sources:[
    ['Belvedere Sammlung｜Der Kuss (Liebespaar)（Kunstschau 1908、未完成、25,000 克朗、1909 年完成、金屬箔技法、構圖、艾蜜莉胸針與兩種解讀、不再離開美景宮）','https://sammlung.belvedere.at/objects/6678/der-kuss-liebespaar','查閱日期 2026-11-28'],
    ['Belvedere Sammlung｜Judith（1901、84×42、Georg 的黃銅畫框、莎樂美的誤認、1954 年購入）','https://sammlung.belvedere.at/objects/3492/judith','查閱日期 2026-11-28'],
    ['Belvedere Sammlung｜Fritza Riedler（1906、153×133、委拉斯奎茲的原型）','https://sammlung.belvedere.at/objects/2177/fritza-riedler','查閱日期 2026-11-28'],
    ['Belvedere Sammlung｜Sonnenblume（1907/08、110×110、阿特湖、Hevesi、與《吻》的構圖、2012 年遺贈）','https://sammlung.belvedere.at/objects/21865/sonnenblume','查閱日期 2026-11-28'],
    ['Belvedere Sammlung｜Die Braut（1917/18、165×191、留在畫架上、克林姆基金會借展）','https://sammlung.belvedere.at/objects/9020/die-braut','查閱日期 2026-11-28'],
    ['Belvedere Sammlung｜Dame in Weiß（未完成、模特兒不明、方形畫布的對角構圖）','https://sammlung.belvedere.at/objects/3080/dame-in-wei','查閱日期 2026-11-28'],
    ['Belvedere｜Klimt Donation（Peter Parzer 遺贈《向日葵》《家族》、館藏 24 幅克林姆油畫）','https://www.belvedere.at/en/klimt-donation-0','查閱日期 2026-11-28'],
    ['Belvedere｜Adele Bloch-Bauer II（2023-11-09～2024-02-11、1919 年起出借、2006 年歸還五幅）','https://www.belvedere.at/en/adele-bloch-bauer-ii','查閱日期 2026-11-28'],
    ['Belvedere｜History and Architecture（1903 年現代美術館、1908 年購入《吻》、收藏家族的長期寄存）','https://www.belvedere.at/en/belvedere/history-and-architecture','查閱日期 2026-11-28'],
    ['Wikipedia｜The Kiss (Klimt)（1903 年拉溫納之行）','https://en.wikipedia.org/wiki/The_Kiss_(Klimt)','查閱日期 2026-11-28'],
    ['Wikipedia｜Egon Schiele（1907 年認識克林姆、瓦莉與艾迪絲、1918-10-31 西班牙流感）','https://en.wikipedia.org/wiki/Egon_Schiele','查閱日期 2026-11-28'],
    ['Wikipedia｜Death and the Maiden (Schiele)（1915、150×180、原名《男人與女孩》）','https://en.wikipedia.org/wiki/Death_and_the_Maiden_(Schiele)','查閱日期 2026-11-28'],
    ['Neue Galerie New York｜Gustav Klimt, Adele Bloch-Bauer I','https://www.neuegalerie.org/','查閱日期 2026-11-20'],
  ]
};
