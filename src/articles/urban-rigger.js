// BIG 的漂浮學生宿舍 Urban Rigger｜由 IG 貼文 CpWzB4jP8K2（2023-03-04，126 讚）改寫；單張照片，無圖卡文字
// 查證（2026-11-20）：BIG（Bjarke Ingels Group）設計，2016 年 9 月公開，第一座全尺寸 Urban Rigger 同年進駐哥本哈根港（Dezeen、Arquitectura Viva）
// 查證（2026-12-07，BIG 官網 big.dk/projects/urban-rigger-3021）：從原型擴大成 Refshaleøen 水岸的社區，6 座 Rigger、每座 12 間、共約 100 名學生；
//   每座 9 個貨櫃排成一圈、圍出中央花園；屋頂太陽能板；熱交換系統利用水體的熱容量供暖與降溫；貨櫃內側用 NASA 開發的超薄氣凝膠隔熱；
//   每人有自己的臥室、浴室、廚房，共用中庭、獨木舟碼頭、游泳平台、烤肉區、屋頂露台；落地窗；可像船一樣浮動、複製到其他港口城市
//   熱泵設備由 Danfoss 提供（只在搜尋摘要看到，案例頁 curl 被 WAF 擋未讀到 → 正文不提 Danfoss、不列出處）
// ⚠️ IG 原文更正：「三角共構排列」改為「九個貨櫃排成一圈」（BIG：stacking 9 container units in a circle）；
//   「BBQ 空間」BIG 官網確認有烤肉區，但在共用設施清單中，沒說位在天井 → 正文寫成共用設施之一；
//   「水力幫浦」＝海水熱交換／熱泵，正文改寫為「從海水取熱」；房數以 BIG 官網為準（每座 12 間）
//   創辦人 Kim Loudrup 的故事只在搜尋摘要看到、原文頁沒讀到，不寫
// 造訪時間：1 月（Nomo 2026-11-20 確認）
// 照片（2026-12-07 Nomo 提供，無 EXIF，6 張全用）：首圖＝D941952A（淺藍那座正面）；直式縮圖同一張裁 3:4（img/urban-rigger.jpg，cardV）；
//   橫式縮圖同首圖（不另設 cardH）。pier＝BEB2D6AB、grey＝0269269D、sign＝77BB963A、green＝B9895477（4:3）、swans＝5DE2809D
//   依托馬爾做法不放圖說，只寫 alt；grey／sign 原本並排被裁 3:4，Nomo 12-07 要求不裁、改兩張橫式滿版
POST_DETAIL['urban-rigger'] = {
  seoTitle:'哥本哈根 Urban Rigger：BIG 用貨櫃蓋的漂浮學生宿舍，住在港口上的平價海景房',
  dek:'Urban Rigger 是丹麥建築師 Bjarke Ingels 和他的事務所 BIG 設計的漂浮學生宿舍，2016 年第一座進駐哥本哈根港，現在 Refshaleøen 水岸已有 6 座、住了約 100 名學生。每座用 9 個貨櫃排成一圈、疊成兩層，中間圍出共享花園，屋頂有太陽能板和露台，從海水取熱供暖。它用港口閒置的水面，讓學生用合理的租金住進看得到海的房間。',
  updated:'2026-12-07',
  cover:'img/urban-rigger/cover.jpg',
  coverPos:'50% 65%',  // 主圖往上移 15%、多露水面（Nomo 12-07）
  cardV:true,
  place:{
    alt:['Urban Rigger','BIG Urban Rigger','Bjarke Ingels floating housing','漂浮學生宿舍'],
    url:'https://big.dk/projects/urban-rigger-3021',
    address:{ addressLocality:'Copenhagen', addressCountry:'DK' }
  },
  body:[
    { t:'p', text:'在哥本哈根港邊散步，水面上突然出現一組方盒子，一個一個錯開疊在一起，窗戶很大，側面寫著斗大的 URBAN RIGGER。走近才發現，這些盒子是貨櫃，而且整棟房子是浮在水上的。' },
    { t:'img', size:'wide', src:'img/urban-rigger/pier.jpg', alt:'哥本哈根 Refshaleøen 港邊的 Urban Rigger，灰藍色貨櫃宿舍浮在水上，左邊有木棧橋通往岸邊' },
    { t:'h', id:'why', text:'為什麼要把宿舍蓋在水上' },
    { t:'p', text:'Urban Rigger 源於居住正義的初衷。哥本哈根和很多歐洲大城市一樣，學生宿舍一位難求，房租又貴得嚇人。城市裡的土地很貴，港口卻有大片閒置的水面，如果把房子蓋在水上，就能用合理的價格，讓學生住進舒服的地方，而且還留在市中心附近。' },
    { t:'p', text:'2016 年，第一座全尺寸的 Urban Rigger 進駐哥本哈根港。學生反應熱烈，原型後來擴大成一整個水上社區，落腳在舊造船廠所在的 Refshaleøen 水岸。現在共有 6 座 Rigger，每座 12 間套房，住了大約 100 名學生。' },
    { t:'img', size:'wide', src:'img/urban-rigger/grey.jpg', alt:'Urban Rigger 灰藍色貨櫃模組，上層側面漆著六角形標誌，下層有通往入口的金屬棧橋' },
    { t:'img', size:'wide', src:'img/urban-rigger/sign.jpg', alt:'Urban Rigger 旁的出租招牌寫著 STUDENT APARTMENTS FOR RENT，後面是疊成兩層的灰藍色貨櫃' },
    { t:'h', id:'design', text:'九個貨櫃排成一圈' },
    { t:'p', text:'設計它的是丹麥建築師 Bjarke Ingels 和他的事務所 BIG。建築本體是廢棄的貨櫃，每座用 9 個貨櫃上下錯開、排成一圈，疊成兩層，中間自然圍出一個天井，變成住戶共享的花園。每間套房都有自己的臥室、浴室和廚房，一整面落地大窗負責採光、通風，也負責看無敵海景。' },
    { t:'p', text:'這幾座 Rigger 漆成不同的顏色，淺藍、灰藍、深綠並排在港邊，保留貨櫃原本的瓦楞鐵皮。為了不讓隔熱層吃掉室內空間，貨櫃內側貼的是 NASA 開發的超薄氣凝膠。' },
    { t:'img', size:'wide', src:'img/urban-rigger/green.jpg', alt:'深綠色的 Urban Rigger 浮在 Refshaleøen 港邊，上層兩組貨櫃之間有樓梯通往屋頂，遠處是冒著白煙的煙囪' },
    { t:'h', id:'sea', text:'與海共生的永續建築' },
    { t:'p', text:'屋頂也沒有浪費：一部分鋪著太陽能板發電，一部分是住戶共用的露台。暖氣則從腳下的海水來，熱交換系統利用港口海水的熱容量，冬天供暖、夏天降溫。除了天井花園和屋頂露台，住戶還共用獨木舟碼頭、游泳平台和烤肉區。' },
    { t:'p', text:'整座宿舍浮在混凝土浮台上，像船一樣，可以被拖到別的港口。哪座海港城市缺平價住宅、又有閒置的水面，就可以複製一座。' },
    { t:'img', size:'wide', src:'img/urban-rigger/swans.jpg', alt:'Urban Rigger 旁的港灣水面上，兩隻白天鵝一前一後游過' },
    { t:'h', id:'utopia', text:'BIG 的「務實的烏托邦主義」' },
    { t:'p', text:'BIG 很喜歡用一句話形容自己的設計：「務實的烏托邦主義」（pragmatic utopianism）。意思是不只畫出美好的理想，也要用實際可行的方法把它蓋出來。Urban Rigger 用最便宜的貨櫃、最閒置的水面，解決一個最真實的問題，最後還順便給了學生一個看海的家。' },
  ],
  info:[
    ['名稱','Urban Rigger'],
    ['設計','BIG（Bjarke Ingels Group）'],
    ['地點','丹麥哥本哈根 Refshaleøen 水岸'],
    ['啟用','2016 年第一座進駐哥本哈根港'],
    ['規模','6 座 Rigger，每座 12 間套房，約 100 名學生'],
    ['特色','9 個貨櫃排成一圈、中央共享花園、屋頂太陽能板與露台、海水熱交換、可移動的漂浮平台'],
    ['造訪時間','1 月'],
  ],
  faq:[
    ['Urban Rigger 是什麼？','Urban Rigger 是丹麥建築事務所 BIG 設計的漂浮學生宿舍，用回收貨櫃堆疊而成，2016 年第一座進駐哥本哈根港。'],
    ['Urban Rigger 在哪裡？','Urban Rigger 位在哥本哈根 Refshaleøen 的水岸，共有 6 座，住了約 100 名學生。'],
    ['Urban Rigger 為什麼蓋在水上？','利用港口閒置的水面，以較低成本提供學生平價住宿，解決城市房租過高、宿舍不足的問題。'],
    ['Urban Rigger 怎麼供電和供暖？','屋頂的太陽能板發電，熱交換系統利用港口海水的熱容量供暖和降溫。'],
    ['Urban Rigger 可以移動嗎？','可以。整座宿舍建在漂浮平台上，可以像船一樣移到其他港口城市複製。'],
  ],
  sources:[
    ['BIG｜Urban Rigger','https://big.dk/projects/urban-rigger-3021','查閱日期 2026-12-07'],
    ['Dezeen｜BIG stacks shipping containers to create floating student housing in Copenhagen harbour','https://www.dezeen.com/2016/09/22/big-bjarke-ingels-shipping-containers-floating-student-housing-urban-rigger-copenhagen/','查閱日期 2026-11-20'],
    ['Arquitectura Viva｜Urban Rigger','https://arquitecturaviva.com/works/urban-rigger','查閱日期 2026-11-20'],
  ]
};
