// 七個主題選集。完整文章清單留在國家與分類頁。
const picks = {
  japan: ['日本', '東北雪景、東京街景與名古屋早餐', ['雪中的青森','東京街頭與名古屋早餐','從伊豆到鳥取']],
  'italy-drive': ['義大利', '從多洛米蒂到西西里，沿途的教堂與石城', ['多洛米蒂與羅馬近郊','石灰岩裡的兩座城','西西里火山與古城']],
  portugal: ['葡萄牙', '里斯本電車、海上碉堡與內陸山城', ['搭電車穿過里斯本','大西洋上的堡壘與巨浪','山城與平原上的建築']],
  norway: ['挪威', '港邊的美術館、峽灣步道與羅浮敦漁村', ['挪威南部的水岸建築','從港口走上聖壇岩','羅浮敦的山與漁村']],
  austria: ['奧地利', '從維也納的克林姆到哈修塔特湖畔', ['在維也納找克林姆','圖書館與老電梯','從薩爾茲堡到湖邊']],
  'architecture-walk': ['建築', '從高第的教堂到挪威的海底餐廳', ['三位建築師，三種空間','河面、穀倉與海底','巴黎、葡萄牙與東京']],
  'art-wander': ['藝術', '羅馬雕塑、日本庭園與北歐美術館', ['羅馬教堂裡的畫與雕塑','日本美術館的窗外','北歐的美術館與工業遺產']]
};
function select(series, guides, byId) {
  for (const s of series) {
    if (!Object.hasOwn(picks,s.id)) continue;
    const [name,subtitle,heads] = picks[s.id];
    const ids = s.id === 'austria' ? [['belvedere-klimt','secession'],['vienna-library','aufzug-cafe'],['salzburg','hallstatt']] :
      guides[s.id].map(g=>[...g[2]]);
    if (s.id === 'japan') ids.splice(0,3,['seiryuji','aomori-museum','oirase','aomori-top10'],['tokyo-kaminarimon','tokyo-tower','nagoya-morning'],['izu','tottori-dunes']);
    if (s.id === 'italy-drive') ids[0].unshift('dolomiti-winter');
    const selected = ids.flat();
    if (ids.length !== heads.length || new Set(selected).size !== selected.length ||
        selected.some(id=>!byId[id]) || !selected.length) throw Error('Check series picks: '+s.id);
    if(selected.some(id=>!s.ids.includes(id))) throw Error('Pick outside archive: '+s.id);
    s.selection = { name, subtitle, count:selected.length, notes: s.id==='japan' ? [
      '青森市區可以排昭和大佛和青森犬，想看冰瀑，再把奧入瀨排進行程。','從淺草雷門走進東京街頭，到了名古屋，早晨先去喫茶店吃早餐。','伊豆的溫泉和鳥取的砂丘分在日本兩側，適合分兩趟走。'
    ] : s.id==='austria' ? [
      '上美景宮收藏了《吻》，分離派會館則能看到克林姆的《貝多芬橫飾帶》。','維也納的國家圖書館有整面牆的古書，另一頭的老電梯裡擺著咖啡桌。','從薩爾茲堡山上的城堡走到哈修塔特，換個角度看湖畔小鎮。'
    ] : guides[s.id].map(g=>g[1].replace(/，$/, '。')), sections: heads.map((title,i)=>[title,ids[i].map(id=>byId[id])]),
      href:s.region ? '/destinations/'+s.region.toLowerCase()+'/' : '/category/'+s.cat.toLowerCase()+'/' };
  }
}
const licensing = '/photography/';
const title = '攝影與影像授權';
const description = '想在雜誌、書籍、展覽或網站使用 Nomo 的旅行照片？請附上文章網址、想用的照片和刊登方式，透過 Instagram 聯絡 @nomowho。';
const main = `<article class="about">
  <header class="ahead noimg"><div class="meta"><span lang="en">Photography &amp; Licensing</span></div><h1>攝影與影像授權</h1>
  <p class="motto"><span>我出去一下就回來</span><span lang="en">Photography by Nomo</span></p></header>
  <div class="body">
    <p>如果你在這裡看到一張喜歡的照片，想用在書裡、雜誌上或展覽裡，歡迎來找我。貼上文章網址，再附一張截圖，讓我知道你看中的是哪一張。</p>
    <h2 id="terms">照片使用與署名</h2>
    <p>你可以直接分享文章連結。若要另行刊登、重製、裁切或改作我拍攝的照片，請先跟我確認使用範圍與授權條件。照片旁的署名用來標示來源，授權依雙方確認的內容為準。</p>
    <p>攝影署名可寫「攝影／Nomo｜我出去一下就回來」。網路刊登時，請一併附上原文連結。</p>
    <p>這裡受理的是 Nomo 親自拍攝的照片。另有署名的攝影、插畫、館方提供的圖像及媒體素材，請洽原權利人。照片中若有藝術作品，作品本身的使用權需另行確認。</p>
    <h2 id="request">怎麼洽詢授權？</h2>
    <p>請透過 <a href="https://www.instagram.com/nomowho/" rel="me noopener">Instagram 私訊 @nomowho</a>，附上以下資料。</p>
    <ul><li>文章網址與照片截圖，或能辨識照片的圖說。</li><li>刊物、品牌或單位名稱，以及使用方式，例如書封、內頁或網站主圖。</li><li>預計刊登日期、使用期間、地區、印量或發布平台。</li><li>需要的尺寸、是否裁切或加字，以及聯絡方式。</li></ul>
    <p><a href="/about/">關於 Nomo</a>　<a href="/stories/">瀏覽旅行文章</a></p>
  </div></article>`;
module.exports = {select,licensing,title,description,main};
