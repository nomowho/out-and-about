/* Out and About 共用互動：選單、刊頭、閱讀進度、首屏輪播、MORE */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 選單抽屜 */
  var drawer = $('drawer'), btn = $('menuBtn'), x = $('menuClose');
  function openMenu(open) {
    if (!drawer) return;
    if (open) { drawer.hidden = false; requestAnimationFrame(function () { drawer.classList.add('open'); }); x.focus(); }
    else { drawer.classList.remove('open'); drawer.hidden = true; btn.focus(); }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('locked', open);
  }
  if (btn) btn.addEventListener('click', function () { openMenu(true); });
  if (x) x.addEventListener('click', function () { openMenu(false); });
  if (drawer) drawer.addEventListener('click', function (e) { if (e.target.closest('a')) openMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') { openMenu(false); return; }
    if (e.key === 'Tab') {   // B4：選單開著時 Tab 只在選單內循環，不會跑到被遮住的頁面
      var f = [].slice.call(drawer.querySelectorAll('a[href], button:not([disabled])')).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });

  /* 刊頭變窄＋閱讀進度 */
  var head = $('head'), bar = $('progress'), ticking = false, lastY = scrollY, navOff = false, navT = 0;
  function setNav(off) { if (off === navOff) return; navOff = off; navT = Date.now(); head.classList.toggle('navoff', off); }
  function onScroll() {
    ticking = false;
    if (head) {
      // 縮小與還原採不同門檻，避免 sticky 高度改變後的捲動錨定反覆觸發。
      var compactY = Math.max(0, scrollY), wasSlim = head.classList.contains('slim');
      if (!wasSlim && compactY > 160) head.classList.add('slim');
      else if (wasSlim && compactY < 40) head.classList.remove('slim');
    }
    /* 文章頁：往下讀時收起分類列，往上滑或回到頂端再出現（切換後 400ms 內不反向，避免頁面高度變化造成抖動） */
    if (head && bar) {
      var y = scrollY, d = y - lastY, now = Date.now();
      var nearEnd = y + innerHeight >= document.documentElement.scrollHeight - 80;
      if (now - navT > 400) {
        if (y < 200) setNav(false);
        else if (d > 8 && !navOff) setNav(true);
        else if (d < -8 && navOff && !nearEnd) setNav(false);
      }
      if (Math.abs(d) > 8 || y < 200) lastY = y;
    }
    if (bar) { var h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();


  /* 文章目次與快捷導覽：保留原生 details 鍵盤操作，手機預設收合。 */
  var contents = $('contents'), contentsPanel = contents && contents.querySelector('details'), shortcuts = document.querySelector('.article-shortcuts');
  if (contentsPanel && shortcuts) {
    var root = document.documentElement;
    root.classList.add('reading-page');
    contentsPanel.open = innerWidth > 700;
    var measureReadingHead = function () { root.style.setProperty('--reading-head-height', Math.ceil(head.getBoundingClientRect().height) + 'px'); };
    measureReadingHead();
    if (window.ResizeObserver) new ResizeObserver(measureReadingHead).observe(head);
    else addEventListener('resize', measureReadingHead);
    shortcuts.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.getAttribute('href') === '#contents') {
        contentsPanel.open = true;
        contentsPanel.querySelector('summary').focus({ preventScroll: true });
      }
    });
    var openContentsHash = function () { if (location.hash === '#contents') contentsPanel.open = true; };
    openContentsHash(); addEventListener('hashchange', openContentsHash);
  }

  /* 文末 More Stories：手機左右滑＋短線指示 */
  [].forEach.call(document.querySelectorAll('.more:not(.plain) .grid'), function (g) {
    var cards = g.children; if (cards.length < 2) return;
    var d = document.createElement('div'); d.className = 'dashes';
    for (var i = 0; i < cards.length; i++) (function (i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', '第 ' + (i + 1) + ' 篇');
      b.onclick = function () { g.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' }); };
      d.appendChild(b);
    })(i);
    g.parentNode.insertBefore(d, g.nextSibling);
    var mark = function () {
      var k = 0, best = 1e9, x = g.scrollLeft;
      for (var i = 0; i < cards.length; i++) { var dd = Math.abs(cards[i].offsetLeft - cards[0].offsetLeft - x); if (dd < best) { best = dd; k = i; } }
      if (x + g.clientWidth >= g.scrollWidth - 4) k = cards.length - 1;
      [].forEach.call(d.children, function (b, i) { b.classList.toggle('on', i === k); });
    };
    g.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true }); mark();
  });

  /* 刊頭分享：手機用系統分享面板（LINE、IG、訊息⋯），不支援就跳出小選單 */
  var sb = $('shareBtn'), sm = $('shareMenu');
  if (sb) {
    var canon = document.querySelector('link[rel=canonical]'), url = canon ? canon.href : location.href;
    var h1 = document.querySelector('main h1'), ttl = (h1 ? h1.textContent : document.title).trim();
    var enc = encodeURIComponent;
    var links = { line: 'https://social-plugins.line.me/lineit/share?url=' + enc(url), fb: 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url), x: 'https://twitter.com/intent/tweet?url=' + enc(url) + '&text=' + enc(ttl) };
    [].forEach.call(sm.querySelectorAll('a[data-share]'), function (a) { a.href = links[a.getAttribute('data-share')]; });
    var toast = function (msg) { var t = document.createElement('div'); t.className = 'sharetoast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add('on'); }); setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 300); }, 1800); };
    var menu = function (open) { sm.hidden = !open; sb.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    var coarse = matchMedia('(pointer:coarse)').matches;
    sb.addEventListener('click', function (e) {
      e.stopPropagation();
      if (navigator.share && coarse) { navigator.share({ title: ttl, url: url }).catch(function () {}); return; }
      menu(sm.hidden);
    });
    sm.querySelector('[data-share=copy]').addEventListener('click', function () {
      var done = function () { menu(false); toast('已複製連結'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('複製這個連結', url); menu(false); });
      else { prompt('複製這個連結', url); menu(false); }
    });
    sm.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('click', function (e) { if (!sm.hidden && !sm.contains(e.target)) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sm.hidden) { menu(false); sb.focus(); } });
  }

  /* 國家頁：依地區篩選（網址 #地區 可直接帶入，例如從國家總覽點「青森」） */
  var journalFilters = $('journal-filters');
  if (journalFilters && location.hash) {
    var oldCountry = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    var countryLink = [].slice.call(journalFilters.querySelectorAll('a')).find(function (a) { return a.getAttribute('href') === '/journal/' + oldCountry + '/'; });
    if (countryLink) location.replace(countryLink.href);
  }
  var areas = $('areas');
  if (areas) {
    var searchForm = document.querySelector('.story-search'), searchInput = $('story-query'), searchStatus = $('search-status'), selectedArea = '';
    var normalizeSearch = function (s) { return s.normalize ? s.normalize('NFKC').toLocaleLowerCase().trim() : s.toLowerCase().trim(); };
    var chips = [].slice.call(areas.querySelectorAll('a')), secs = [].slice.call(document.querySelectorAll('.grpsec, .masonry .jp, #all > .card'));
    var pick = function (name, scroll) {
      if (name && !secs.some(function (x) { return (x.getAttribute('data-area') || '').split(' ').indexOf(name) !== -1; })) name = '';
      chips.forEach(function (c) { var on = c.getAttribute('data-area') === name; c.classList.toggle('on', on); if (on) { c.setAttribute('aria-current', 'true'); if (c.scrollIntoView && areas.scrollWidth > areas.clientWidth) areas.scrollLeft = c.offsetLeft - 20; } else c.removeAttribute('aria-current'); });
      selectedArea = name;
      var terms = searchInput ? normalizeSearch(searchInput.value).split(/\s+/).filter(Boolean) : [];
      secs.forEach(function (x) { var text = normalizeSearch(x.getAttribute('data-search') || x.textContent || ''); x.hidden = (!!name && (x.getAttribute('data-area') || '').split(' ').indexOf(name) === -1) || !terms.every(function (term) { return text.indexOf(term) !== -1; }); });
      if (searchStatus) searchStatus.textContent = secs.filter(function (x) { return !x.hidden; }).length + ' 篇文章';
      areas.classList.toggle('filtered', !!name);
      /* 全部小圖：不再有大圖卡 */
      areas.dispatchEvent(new Event('areachange'));
      if (scroll) areas.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    if (searchForm) { searchForm.hidden = false; searchForm.addEventListener('submit', function (e) { e.preventDefault(); }); searchInput.addEventListener('input', function () { pick(selectedArea, false); }); searchForm.addEventListener('reset', function () { setTimeout(function () { pick(selectedArea, false); }, 0); }); pick('', false); }
    var fromHash = function () { var h = decodeURIComponent(location.hash.slice(1)); return h === 'areas' ? '' : h; };
    areas.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; e.preventDefault();
      var name = a.getAttribute('data-area');
      history.replaceState(null, '', name ? '#' + encodeURIComponent(name) : location.pathname);
      pick(name, true);
    });
    var focusStorySearch = function () {
      if (location.hash !== '#story-query' || !searchInput) return false;
      searchForm.scrollIntoView({ block: 'start', behavior: 'instant' });
      searchInput.focus({ preventScroll: true });
      return true;
    };
    addEventListener('hashchange', function () { pick(fromHash(), location.hash !== '#story-query'); focusStorySearch(); });
    if (location.hash) {
      pick(fromHash(), false);
      if (!focusStorySearch()) setTimeout(function () { areas.scrollIntoView({ block: 'start' }); }, 0);
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href="/stories/#story-query"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || location.pathname !== '/stories/') return;
      e.preventDefault();
      history.replaceState(null, '', location.pathname + location.search + '#story-query');
      focusStorySearch();
    });
  }

  /* Photo Journal：瀑布流（每張放進目前最矮的那一欄，欄底較齊）＋每隔幾張穿插一張橫式滿版；篩選或換欄數時重排 */
  var jw = document.querySelector('.journal');
  if (jw) {
    var jall = [].slice.call(jw.querySelectorAll('.jp'));
    var cols = function () { return innerWidth > 1100 ? 4 : innerWidth > 700 ? 3 : 2; };
    var ratio = function (it) { var im = it.querySelector('img'); var w = +im.getAttribute('width'), h = +im.getAttribute('height'); return w && h ? h / w : 1.25; };
    /* 把一段照片分到 K 欄：直橫依比例穿插 → 挑「差不多矮、且上一張方向不同」的欄 → 最後把最高欄的尾巴搬到最矮欄，直到不能再更平 */
    var EXTRA = 0.17;   // 圖說＋間距約 48px，換算成「欄寬的倍數」，jlayout 時依實際欄寬更新
    var place = function (items, K) {
      var P = [], L = [], mix = [];
      items.forEach(function (it) { (ratio(it) > 1 ? P : L).push(it); });
      P.forEach(function (it, i) { mix.push([(i + 0.5) / P.length, it]); }); L.forEach(function (it, i) { mix.push([(i + 0.5) / L.length + 1e-6, it]); });
      mix = mix.sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; });
      var cols = [], hs = [], last = [];
      for (var c = 0; c < K; c++) { cols.push([]); hs.push(0); last.push(''); }
      mix.forEach(function (it) {
        var r = ratio(it) + EXTRA, o = r > 1 + EXTRA ? 'P' : 'L', mn = Math.min.apply(null, hs), best = -1;
        for (var c = 0; c < K; c++) if (hs[c] <= mn + 0.45 && last[c] !== o && (best < 0 || hs[c] < hs[best])) best = c;
        if (best < 0) best = hs.indexOf(mn);
        cols[best].push(it); hs[best] += r; last[best] = o;
      });
      for (var guard = 0; guard < 40; guard++) {
        var hi = hs.indexOf(Math.max.apply(null, hs)), lo = hs.indexOf(Math.min.apply(null, hs)), gap = hs[hi] - hs[lo];
        var x = cols[hi][cols[hi].length - 1]; if (!x || cols[hi].length < 2) break;
        var r = ratio(x) + EXTRA; if (Math.abs(gap - 2 * r) >= gap - 0.01) break;
        cols[hi].pop(); hs[hi] -= r; cols[lo].push(x); hs[lo] += r;
      }
      for (var sw = 0; sw < 30; sw++) {   // 再試著在最高欄與最矮欄之間交換一對照片，讓高低差更小
        var hi2 = hs.indexOf(Math.max.apply(null, hs)), lo2 = hs.indexOf(Math.min.apply(null, hs)), g2 = hs[hi2] - hs[lo2], bestD = g2 - 0.02, bi = -1, bj = -1;
        for (var i = 0; i < cols[hi2].length; i++) for (var j = 0; j < cols[lo2].length; j++) { var dd = ratio(cols[hi2][i]) - ratio(cols[lo2][j]); if (dd > 0 && Math.abs(g2 - 2 * dd) < bestD) { bestD = Math.abs(g2 - 2 * dd); bi = i; bj = j; } }
        if (bi < 0) break;
        var A = cols[hi2][bi], B = cols[lo2][bj], dA = ratio(A) - ratio(B); cols[hi2][bi] = B; cols[lo2][bj] = A; hs[hi2] -= dA; hs[lo2] += dA;
      }
      return { cols: cols, spread: Math.max.apply(null, hs) - Math.min.apply(null, hs) };
    };
    var lastK = 0;
    var jlayout = function () {
      var K = cols(), EVERY = K * 2; lastK = K;
      var gapPx = K > 2 ? 16 : 10, colW = (jw.clientWidth - gapPx * (K - 1)) / K; if (colW > 0) EXTRA = 48 / colW;
      var frag = document.createDocumentFragment(), run = [];
      var flush = function () {
        if (!run.length) return;
        var res = place(run, K), blk = document.createElement('div'); blk.className = 'masonry m' + K;
        res.cols.forEach(function (list) { var c = document.createElement('div'); c.className = 'mcol'; list.forEach(function (it) { c.appendChild(it); }); blk.appendChild(c); });
        frag.appendChild(blk); run = [];
      };
      var n = Infinity, pend = [], pendN = 0;
      var feature = function (it) { flush(); it.classList.add('feat'); frag.appendChild(it); n = 0; };   // sizes 由 build 寫好；照片離開頁面時改 sizes 會讓延遲載入失效，所以這裡不碰
      jall.forEach(function (it) {
        var im = it.querySelector('img');
        if (it.hidden) { frag.appendChild(it); return; }
        if (it.hasAttribute('data-feat') && (pend.length || n !== Infinity && (n < K || place(run, K).spread > 0.25))) { if (!pend.length) pendN = n; pend.push(it); return; }   // 指定滿版但欄底還不平：往後延幾張再放
        if (!pend.length && (it.hasAttribute('data-feat') || it.hasAttribute('data-land') && (n === Infinity || (n >= EVERY && place(run, K).spread < 0.25 + 0.04 * (n - EVERY))))) { feature(it); return; }   // 欄底能排平才插滿版
        it.classList.remove('feat');
        run.push(it); n++;
        if (pend.length && n >= K && (place(run, K).spread <= 0.3 || n - pendN >= K * 9)) { feature(pend.shift()); pendN = 0; }   // 排隊中的指定滿版一張一張放，絕不遺漏
      });
      while (pend.length) { if (run.length || !frag.lastChild || !frag.lastChild.classList || !frag.lastChild.classList.contains('feat')) feature(pend.shift()); else feature(pend.shift()); }
      flush();
      jw.innerHTML = ''; jw.appendChild(frag); evenUp();
    };
    /* 每段瀑布流的欄底對齊：較短的欄把差距平均分給欄內每張照片（裁切 object-fit），每張只多一點點 */
    var evenUp = function () {
      [].forEach.call(jw.querySelectorAll('.masonry'), function (b) {
        var cs = [].slice.call(b.children);
        [].forEach.call(b.querySelectorAll('figure'), function (fg) { fg.style.height = ''; fg.classList.remove('fill'); fg.removeAttribute('data-h'); });
        for (var pass = 0; pass < 4; pass++) {   // 拉高一欄可能影響鄰欄量測，重複到全部齊為止
        var hs = cs.map(function (c) { return c.getBoundingClientRect().height; }), mx = Math.max.apply(null, hs), changed = false;
        cs.forEach(function (c, i) {
          var d = mx - hs[i]; if (d < 2) return; changed = true;
          var fgs = [].slice.call(c.querySelectorAll('figure'));
          var cap = fgs.map(function (fg) { var im = fg.querySelector('img'), base = parseFloat(fg.getAttribute('data-h')) || fg.getBoundingClientRect().height; fg.setAttribute('data-h', base); var land = +im.getAttribute('width') > +im.getAttribute('height'); return base * (land ? 0.25 : 0.06) - (fg.getBoundingClientRect().height - base); });
          var room = cap.reduce(function (x, y) { return x + Math.max(0, y); }, 0); if (room < 1) return;
          var use = Math.min(d, room);
          fgs.forEach(function (fg, k) { if (cap[k] <= 0) return; fg.style.height = (fg.getBoundingClientRect().height + use * cap[k] / room) + 'px'; fg.classList.add('fill'); });   // 不夠補就留一點空，不硬拉變形
        });
        if (!changed) break;
        }
      });
    };
    jlayout();
    addEventListener('load', evenUp); if (document.fonts && document.fonts.ready) document.fonts.ready.then(evenUp);
    var ev; jw.addEventListener('load', function () { clearTimeout(ev); ev = setTimeout(evenUp, 120); }, true);   // 延遲載入的照片若實際比例和標記不同，載入後再對齊一次
    var jareas = $('areas'); if (jareas) jareas.addEventListener('areachange', jlayout);
    var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (cols() !== lastK) jlayout(); else evenUp(); }, 150); });
  }
  /* SERIES 卡片列：桌機用左右箭頭一次移一張，可循環（到最後一張再按右回到第一張、在第一張按左跳到最後），手機用手指滑（原生捲動＋停在卡片開頭） */
  [].forEach.call(document.querySelectorAll('.railwrap'), function (w) {
    var rail = w.querySelector('.rail, .reels-rail'), L = w.querySelector('.rail-arr.l'), R = w.querySelector('.rail-arr.r');
    if (!rail || !L || !R) return;
    var step = function () { var c = rail.querySelector('.s, .reel'); return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 20) : 300; };
    var max = function () { return rail.scrollWidth - rail.clientWidth - 2; };
    var upd = function () { var none = rail.scrollWidth <= rail.clientWidth + 2; L.disabled = none; R.disabled = none; };
    L.addEventListener('click', function () { if (rail.scrollLeft <= 2) rail.scrollTo({ left: rail.scrollWidth, behavior: 'smooth' }); else rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    R.addEventListener('click', function () { if (rail.scrollLeft >= max()) rail.scrollTo({ left: 0, behavior: 'smooth' }); else rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); upd();
  });

  /* Countries 與 Latest：手機只用原生手滑，桌機維持自動循環與滑鼠拖曳。 */
  function draggableMarquee(cw) {
    if (innerWidth <= 700 || matchMedia('(pointer:coarse)').matches) {
      var isNews = cw.classList.contains('hl-track');
      cw.parentElement.classList.add(isNews ? 'native-news' : 'native-countries');
      if (isNews) cw.parentElement.setAttribute('aria-label', '世界旅遊新訊，可左右滑動');
      return;
    }
    var originals = [].slice.call(cw.children), cwrap = cw.parentElement;
    originals.forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; cw.appendChild(d); });
    var distance = 0, half = 0, pointer = null, startX = 0, startY = 0, startDistance = 0, moved = false, focused = false, resumeAt = 0, lastTime = 0;
    function paint() { if (!half) return; distance = ((distance % half) + half) % half; cw.style.transform = 'translate3d(' + (-distance) + 'px,0,0)'; }
    function measure() { half = cw.children[originals.length].offsetLeft - cw.children[0].offsetLeft; paint(); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); else measure();
    var marqueeWidth = cwrap.clientWidth;
    addEventListener('resize', function () {
      var w = cwrap.clientWidth; if (w === marqueeWidth) return;
      marqueeWidth = w; measure();
    });
    function frame(time) { var dt = lastTime ? Math.min(time - lastTime, 50) : 0; lastTime = time; if (!reduce && pointer === null && !focused && time >= resumeAt) { distance += dt * 0.04224; paint(); } else if (pointer !== null && moved) { paint(); } requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
    cwrap.addEventListener('pointerdown', function (e) { if (!e.isPrimary || e.button !== 0 || pointer !== null) return; pointer = e.pointerId; startX = e.clientX; startY = e.clientY; startDistance = distance; moved = false; });
    cwrap.addEventListener('pointermove', function (e) { if (pointer !== e.pointerId) return; var dx = e.clientX - startX, dy = e.clientY - startY; if (!moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) { moved = true; cwrap.setPointerCapture(pointer); cwrap.classList.add('dragging'); } if (!moved) return; e.preventDefault(); distance = startDistance - dx; });
    function release(e) { if (pointer !== e.pointerId) return; if (cwrap.hasPointerCapture(pointer)) cwrap.releasePointerCapture(pointer); pointer = null; cwrap.classList.remove('dragging'); resumeAt = performance.now() + 1500; }
    cwrap.addEventListener('pointerup', release); cwrap.addEventListener('pointercancel', release);
    cwrap.addEventListener('lostpointercapture', release);
    cwrap.addEventListener('pointerleave', function(e) { if (!moved) release(e); });
    cwrap.addEventListener('click', function (e) { if (moved && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    cwrap.addEventListener('dragstart', function(e) { e.preventDefault(); });
    cwrap.addEventListener('focusin', function () { focused = true; }); cwrap.addEventListener('focusout', function () { focused = false; });
  }

  document.querySelectorAll('.cty-track, .hl-track').forEach(draggableMarquee);

  /* 分類列：把目前分類捲到看得見的位置 */
  var on = document.querySelector('.nav a.on');
  if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth) on.parentElement.scrollLeft = on.offsetLeft - 16;

  /* IN SEASON：建置後跨了月份、網站還沒重建時，換上頁面裡附的下個月版本 */
  var season = $('season'), seasonNext = $('seasonNext');
  if (season && seasonNext && +seasonNext.dataset.m === new Date().getMonth() + 1 && +season.dataset.m !== +seasonNext.dataset.m) {
    season.innerHTML = seasonNext.innerHTML; season.dataset.m = seasonNext.dataset.m;
    if ($('seasonNote')) $('seasonNote').textContent = seasonNext.dataset.note;
  }

  /* PICK UP 隨機：每次開頁從候選池重抽 1 篇直式大圖＋4 篇小卡（不重複） */
  var picksPool = $('picksPool'), picksGrid = $('picks');
  if (picksPool && picksGrid) {
    var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var poolOf = function (k) { return shuffle([].slice.call(picksPool.content.querySelectorAll('[data-k="' + k + '"] > .card'))); };
    var chosen = poolOf('big').slice(0, 1), used = {};
    chosen.forEach(function (c) { used[c.getAttribute('href')] = 1; });
    poolOf('side').forEach(function (c) { var h = c.getAttribute('href'); if (chosen.length < 5 && !used[h]) { used[h] = 1; chosen.push(c); } });
    if (chosen.length === 5) { picksGrid.textContent = ''; chosen.forEach(function (c) { picksGrid.appendChild(document.importNode(c, true)); }); }
  }

  /* PICK UP：預設 5 篇，MORE 每次多約 9 篇（不對稱編排：橫式跨兩欄、直式一欄）。
     放出後實際量每一排，沒填滿就再補一張剛好塞得進去的（缺一欄補直式、缺兩欄補橫式），直到每排都滿 */
  var more = $('picksMore'), picks = $('picks');
  if (more && picks) {
    var rest = function () { return [].slice.call(picks.querySelectorAll('.card[hidden]')); };
    if (!rest().length) more.parentElement.hidden = true;
    var gaps = function () {
      var W = picks.getBoundingClientRect().width, cards = [].slice.call(picks.children).filter(function (c) { return !c.hidden && !(innerWidth > 1000 && (c.classList.contains('pk-big') || c.classList.contains('pk-side'))); });   // 只有桌機雜誌版型時前 5 篇獨立成區，不列入量測
      if (!cards.length) return 0;
      var unit = cards.filter(function (c) { return c.classList.contains('port'); }).map(function (c) { return c.getBoundingClientRect().width; })[0] || W / 3;
      if (unit > W * 0.6) return 0;   // 手機單欄：沒有空格問題
      var rows = {}; cards.forEach(function (c) { var r = c.getBoundingClientRect(), k = Math.round(r.top); rows[k] = (rows[k] || 0) + r.width; });
      var worst = 0; Object.keys(rows).forEach(function (k) { var miss = W - rows[k]; if (miss > unit * 0.6) worst = Math.max(worst, Math.round(miss / unit)); });
      return worst;   // 某排還缺幾欄
    };
    more.addEventListener('click', function () {
      var list = rest(), first = list[0];
      for (var i = 0; i < 9 && i < list.length; i++) list[i].hidden = false;
      for (var guard = 0; guard < 30; guard++) {
        var miss = gaps(), pool = rest(); if (!miss || !pool.length) break;
        var pick = pool.filter(function (c) { return c.classList.contains(miss >= 2 ? 'land' : 'port'); })[0] || pool[0];
        pick.hidden = false;
      }
      if (!rest().length) more.parentElement.hidden = true;
      if (first) first.focus({ preventScroll: true });
    });
  }

  /* Stories：仿 IG 限時動態。點圓圈開全螢幕；點右半換下一張、左半上一張；按住暫停；往下滑或 Esc 關閉 */
  var sdata = $('storiesData');
  if (sdata) {
    var S = JSON.parse(sdata.textContent), DUR = 5000;
    var seen = {}; try { seen = JSON.parse(localStorage.getItem('oa-seen') || '{}'); } catch (e) {}
    var rings = [].slice.call(document.querySelectorAll('.ring'));
    var mark = function () { rings.forEach(function (r) { var st = S[+r.dataset.story]; r.classList.toggle('seen', seen[st.label] === st.date); }); };
    mark();
    /* 「今天／N 天前」 */
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var ago = function (iso) { var d = new Date(iso + 'T00:00:00'), n = Math.round((today - d) / 864e5); return n <= 0 ? '今天' : n === 1 ? '昨天' : n < 7 ? n + ' 天前' : n < 30 ? Math.floor(n / 7) + ' 週前' : iso.replace(/-/g, '.'); };
    [].forEach.call(document.querySelectorAll('[data-ago]'), function (t) { t.textContent = ago(t.getAttribute('datetime')); });

    var box = document.createElement('div');
    box.className = 'sv'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '動態');
    box.innerHTML = '<div class="sv-frame"><div class="sv-bars"></div><div class="sv-top"><span class="sv-av"></span><b class="sv-name"></b><time class="sv-time"></time><button type="button" class="sv-x" aria-label="關閉">✕</button></div>' +
      '<img class="sv-img" alt=""><div class="sv-cap"><p class="sv-text"></p><a class="sv-link" href="#">看文章 ›</a></div>' +
      '<button type="button" class="sv-prev" aria-label="上一則"></button><button type="button" class="sv-next" aria-label="下一則"></button></div>' +
      '<button type="button" class="sv-side l" aria-label="上一組"></button><button type="button" class="sv-side r" aria-label="下一組"></button>';
    document.body.appendChild(box);
    var q = function (c) { return box.querySelector(c); };
    var cur = 0, idx = 0, raf = 0, t0 = 0, elapsed = 0, paused = false, opener = null;
    var bars = q('.sv-bars');
    var preload = function (u) { if (u) { var im = new Image(); im.src = u; } };
    function show() {
      var st = S[cur], it = st.items[idx];
      bars.innerHTML = st.items.map(function (_, k) { return '<i><b style="width:' + (k < idx ? 100 : 0) + '%"></b></i>'; }).join('');
      q('.sv-img').src = it.img;
      q('.sv-img').alt = it.text;
      q('.sv-av').style.backgroundImage = 'url(https://img.nomowho.com/img/story-avatar.jpg?v=2b1e32a1)';
      q('.sv-name').textContent = st.label;
      q('.sv-time').textContent = ago(st.date);
      q('.sv-text').textContent = it.text; q('.sv-text').hidden = !it.text;
      var ln = q('.sv-link'); ln.hidden = !it.link; if (it.link) ln.href = it.link;
      elapsed = 0; t0 = performance.now();
      preload((st.items[idx + 1] || (S[cur + 1] || { items: [] }).items[0] || {}).img);
      if (idx === st.items.length - 1) { seen[st.label] = st.date; try { localStorage.setItem('oa-seen', JSON.stringify(seen)); } catch (e) {} }
    }
    function tick(now) {
      if (!paused) {
        var p = Math.min(1, (elapsed + now - t0) / DUR), b = bars.children[idx];
        if (b) b.firstChild.style.width = p * 100 + '%';
        if (p >= 1) { next(); }
      }
      raf = requestAnimationFrame(tick);
    }
    function next() { if (idx < S[cur].items.length - 1) { idx++; show(); } else if (cur < S.length - 1) { cur++; idx = 0; show(); } else close(); }
    function prev() { if (idx > 0) { idx--; show(); } else if (cur > 0) { cur--; idx = 0; show(); } else show(); }
    function pause(on) { if (on && !paused) { elapsed += performance.now() - t0; paused = true; } else if (!on && paused) { t0 = performance.now(); paused = false; } box.classList.toggle('paused', paused); }
    function open(i) {
      opener = document.activeElement; cur = i; idx = 0; paused = false;
      box.hidden = false; document.body.classList.add('locked');
      requestAnimationFrame(function () { box.classList.add('open'); });
      show(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      q('.sv-x').focus();
      if (reduce) pause(true);
    }
    function close() {
      cancelAnimationFrame(raf); box.classList.remove('open'); box.hidden = true;
      document.body.classList.remove('locked'); mark();
      if (opener) opener.focus();
    }
    rings.forEach(function (r) { r.addEventListener('click', function () { open(+r.dataset.story); }); });
    q('.sv-x').onclick = close;
    q('.sv-next').onclick = next; q('.sv-prev').onclick = prev;
    box.querySelector('.sv-side.l').onclick = function () { if (cur > 0) { cur--; idx = 0; show(); } };
    box.querySelector('.sv-side.r').onclick = function () { if (cur < S.length - 1) { cur++; idx = 0; show(); } else close(); };
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === ' ') { e.preventDefault(); pause(!paused); }
    });
    /* 按住暫停；往下滑關閉；左右滑換組 */
    var frame = q('.sv-frame'), hx = 0, hy = 0, held = 0, swiped = false;
    frame.addEventListener('pointerdown', function (e) { if (e.target.closest('.sv-x,.sv-link')) return; hx = e.clientX; hy = e.clientY; swiped = false; held = setTimeout(function () { pause(true); }, 180); });
    frame.addEventListener('pointerup', function (e) {
      clearTimeout(held);
      var dx = e.clientX - hx, dy = e.clientY - hy;
      if (dy > 80 && Math.abs(dy) > Math.abs(dx)) { swiped = true; close(); return; }
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { swiped = true; if (dx < 0) box.querySelector('.sv-side.r').click(); else box.querySelector('.sv-side.l').click(); }
      if (paused) { swiped = true; pause(false); }
    });
    frame.addEventListener('pointercancel', function () { clearTimeout(held); pause(false); });
    frame.addEventListener('click', function (e) { if (swiped && e.target.closest('.sv-prev,.sv-next')) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
    document.addEventListener('visibilitychange', function () { if (!box.hidden) pause(document.hidden); });
  }

  /* 國家頁旅行地圖：縮小看國家、放大看城市 */
  var mapEl = $('tripmap'), mapData = $('mapData');
  if (mapEl && mapData) {
    var startMap = function () {
      if (!window.L) return setTimeout(startMap, 120);
      var D = JSON.parse(mapData.textContent), L = window.L;
      var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var map = L.map(mapEl, { scrollWheelZoom: false, worldCopyJump: true, zoomSnap: 1, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 14,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      var pin = function (n, cls, label) {
        var size = cls === 'country' ? Math.min(64, 34 + n * 1.6) : Math.min(46, 26 + n * 3);
        return L.divIcon({ className: 'tm-pin ' + cls, iconSize: [size, size], iconAnchor: [size / 2, size / 2],
          html: '<span class="n">' + n + '</span>' + (label ? '<span class="lb">' + esc(label) + '</span>' : '') });
      };
      /* 國家層：位置取該國城市的平均 */
      var countryLayer = L.layerGroup(), all = [];
      /* 城市層：靠太近的城市自動合併成一顆，數字是篇數合計，點了放大 */
      var cityLayer = L.markerClusterGroup ? L.markerClusterGroup({
        maxClusterRadius: 44, showCoverageOnHover: false, spiderfyOnMaxZoom: true, zoomToBoundsOnClick: true,
        iconCreateFunction: function (cl) {
          var n = cl.getAllChildMarkers().reduce(function (a, m) { return a + (m.options.posts || 0); }, 0);
          return pin(n, 'city cluster');
        }
      }) : L.layerGroup();
      /* 國家太近會疊在一起：縮小時把梵蒂岡併進義大利，放大到城市層再分開 */
      var MERGE = { Vatican: 'Italy' };
      var groups = [];
      D.countries.forEach(function (c) {
        var host = MERGE[c.r];
        if (host) return;
        var members = [c].concat(D.countries.filter(function (x) { return MERGE[x.r] === c.r; }));
        groups.push({ r: members.map(function (m) { return m.r; }), zh: members.map(function (m) { return m.zh; }).join('・'), n: members.reduce(function (a, m) { return a + m.n; }, 0) });
      });
      groups.forEach(function (c) {
        var cs = D.cities.filter(function (x) { return c.r.indexOf(x.r) > -1; });
        if (!cs.length) return;
        var lat = cs.reduce(function (a, x) { return a + x.lat; }, 0) / cs.length;
        var lng = cs.reduce(function (a, x) { return a + x.lng; }, 0) / cs.length;
        var bounds = L.latLngBounds(cs.map(function (x) { return [x.lat, x.lng]; }));
        L.marker([lat, lng], { icon: pin(c.n, 'country', c.zh), title: c.zh + '，' + c.n + ' 篇', keyboard: true })
          .on('click', function () { map.flyToBounds(bounds.pad(cs.length > 1 ? 0.35 : 0), { maxZoom: cs.length > 1 ? 9 : 8, duration: 0.8 }); })
          .addTo(countryLayer);
      });
      /* 城市層：點開列出文章 */
      D.cities.forEach(function (c) {
        all.push([c.lat, c.lng]);
        var html = '<div class="tm-pop"><p class="tm-h"><b>' + esc(c.zh) + '</b><span>' + esc(c.en) + '・' + c.posts.length + ' 篇</span></p>' +
          c.posts.map(function (p) {
            return '<a class="tm-item" href="' + p.u + '">' + (p.img ? '<img src="' + p.img + '" alt="" loading="lazy">' : '<i class="tm-ph"></i>') +
              '<span><em>' + esc(p.cat) + '</em>' + esc(p.t) + '</span></a>';
          }).join('') + '</div>';
        L.marker([c.lat, c.lng], { icon: pin(c.posts.length, 'city', c.zh), title: c.zh, keyboard: true, posts: c.posts.length })
          .bindPopup(html, { maxWidth: 280, minWidth: 220, autoPanPadding: [20, 60] })
          .addTo(cityLayer);
      });
      var CITY_ZOOM = 5;
      var sync = function () {
        var z = map.getZoom();
        if (z >= CITY_ZOOM) { if (map.hasLayer(countryLayer)) map.removeLayer(countryLayer); if (!map.hasLayer(cityLayer)) map.addLayer(cityLayer); }
        else { if (map.hasLayer(cityLayer)) map.removeLayer(cityLayer); if (!map.hasLayer(countryLayer)) map.addLayer(countryLayer); }
        mapEl.classList.toggle('show-labels', z >= 7);
      };
      map.on('zoomend', sync);
      map.fitBounds(L.latLngBounds(all).pad(0.08), { maxZoom: 3 });
      if (map.getZoom() >= CITY_ZOOM) map.setZoom(CITY_ZOOM - 1);
      sync();
      /* 點一下地圖才開滾輪縮放，避免捲頁面時被地圖卡住 */
      map.once('focus click', function () { map.scrollWheelZoom.enable(); });
      setTimeout(function () { map.invalidateSize(); }, 300);
    };
    startMap();
  }

  // 輪播僅載入目前與相鄰兩張；移動後再預載，避免十張同時搶頻寬。
  // Let the initial hero decode and reach a paint before competing requests or animation.
  function whenHeroPainted(track, callback) {
    var im = track.querySelector('img'), started = false;
    if (!im) { callback(); return; }
    function paint() { requestAnimationFrame(function () { requestAnimationFrame(callback); }); }
    function ready() {
      if (started) return; started = true;
      try { if (im.decode) { im.decode().then(paint, paint); } else paint(); } catch (e) { paint(); }
    }
    if (im.complete) ready();
    else { im.addEventListener('load', ready, { once: true }); im.addEventListener('error', ready, { once: true }); }
  }

  function loadHeroNear(track, current, total) {
    [].forEach.call(track.children, function (slide) {
      var i = Number(slide.getAttribute('data-i'));
      var distance = ((i - current) % total + total) % total;
      if (distance !== 0 && distance !== 1 && distance !== total - 1) return;
      [].forEach.call(slide.querySelectorAll('source[data-srcset]'), function (source) {
        source.srcset = source.dataset.srcset; source.removeAttribute('data-srcset');
      });
      [].forEach.call(slide.querySelectorAll('img[data-src]'), function (im) {
        if (im.dataset.srcset) im.srcset = im.dataset.srcset;
        im.src = im.dataset.src; im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
      });
    });
  }

  /* 手機首屏：原生捲動與吸附，手勢及慣性期間不寫入捲動位置。 */
  function nativeHero(track) {
    var wrap = track.parentElement, originals = [].slice.call(track.children), n = originals.length;
    if (!n) return;
    var held = false, focused = false, visible = true, resumeAt = 0, step = 0, current = -1, pending = 0, settleTimer, heroReady = false;
    var count = $('count'), prev = $('prev'), next = $('next');
    wrap.classList.add('native-hero');
    for (var copy = 0; copy < 2; copy++) originals.forEach(function (slide) {
      var clone = slide.cloneNode(true); clone.setAttribute('aria-hidden', 'true'); clone.tabIndex = -1; track.appendChild(clone);
    });
    var slides = [].slice.call(track.children);
    function sync() {
      pending = 0; if (!step) return;
      var i = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / step)));
      if (i === current) return; current = i;
      if (heroReady) loadHeroNear(track, i % n, n);
      slides.forEach(function (slide, k) { slide.classList.toggle('on', i === k); });
      if (count) count.textContent = (i % n + 1) + ' / ' + n;
    }
    function normalize() {
      if (!step || held || focused || performance.now() < resumeAt) return;
      var i = Math.round(track.scrollLeft / step);
      if (i < n || i >= 2 * n) {
        track.scrollTo({ left: (n + ((i % n) + n) % n) * step, behavior: 'instant' });
      }
      sync();
    }
    function settle() { clearTimeout(settleTimer); settleTimer = setTimeout(normalize, 1850); }
    function measure() {
      var i = current < 0 ? 0 : current % n;
      step = originals[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 12);
      track.scrollLeft = (n + i) * step; current = -1; sync();
    }
    measure();
    whenHeroPainted(track, function () {
      heroReady = true; wrap.classList.add('hero-ready');
      loadHeroNear(track, Math.max(0, current) % n, n); resumeAt = performance.now() + 3000;
    });
    var width = track.clientWidth;
    addEventListener('resize', function () { if (track.clientWidth !== width) { width = track.clientWidth; measure(); } });
    function begin() { held = true; clearTimeout(settleTimer); }
    function end() { held = false; resumeAt = performance.now() + 1800; settle(); }
    track.addEventListener('touchstart', begin, { passive: true });
    track.addEventListener('touchend', end, { passive: true });
    track.addEventListener('touchcancel', end, { passive: true });
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') begin(); }, { passive: true });
    addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch' && held) end(); }, { passive: true });
    track.addEventListener('scroll', function () {
      resumeAt = performance.now() + 1800;
      if (!pending) pending = requestAnimationFrame(sync);
      settle();
    }, { passive: true });
    track.addEventListener('focusin', function () { focused = true; });
    track.addEventListener('focusout', function () { focused = false; resumeAt = performance.now() + 1800; settle(); });
    function go(direction) {
      normalize(); if (!step) return;
      track.scrollTo({ left: (Math.round(track.scrollLeft / step) + direction) * step, behavior: reduce ? 'instant' : 'smooth' });
    }
    if (prev) prev.onclick = function () { go(-1); };
    if (next) next.onclick = function () { go(1); };
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); }
    });
    if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(wrap);
    setInterval(function () { if (heroReady && !reduce && !document.hidden && visible && !held && !focused && performance.now() >= resumeAt) go(1); }, 3000);
  }

  /* 首屏輪播（11-18 第三版）：投影片在 DOM 裡完全不動（不複製、不搬移），
     每張用自己的 translateX 移到「離目前位置最近」的那一圈，形成無限循環。
     舊版搬移 DOM 會讓 Lighthouse 每 3 秒算一次新的 LCP 與版面位移（手機 LCP 17 秒、CLS 0.2），transform 則都不算 */
  var track = $('track');
  if (track) {
    /* 每次進站隨機排序：洗牌後重編 data-i，並立刻載入新的第一張 */
    (function () {
      var kids = [].slice.call(track.children);
      for (var a = kids.length - 1; a > 0; a--) { var b = Math.floor(Math.random() * (a + 1)); var t = kids[a]; kids[a] = kids[b]; kids[b] = t; }
      kids.forEach(function (el, k) { el.setAttribute('data-i', k); track.appendChild(el); });
      loadHeroNear(track, 0, kids.length);
    })();
    track.classList.add('images-managed');
    var mobileHeroMode = matchMedia('(pointer:coarse)').matches || innerWidth <= 700;
    if (mobileHeroMode) { nativeHero(track); } else {
    var S = [].slice.call(track.children), N = S.length, v = 0, timer, heroReady = false, count = $('count');
    var prev = $('prev'), next = $('next'), wrap = track.parentElement, heroX = 0, dragFrame = 0;
    var mod = function (x) { return ((x % N) + N) % N; };
    var place = function (animate, dx) {
      if (heroReady) loadHeroNear(track, mod(v), N);
      track.style.transition = animate ? '' : 'none';
      var gap = parseFloat(getComputedStyle(track).columnGap) || 24, w = S[0].offsetWidth, step = w + gap;
      S.forEach(function (el, k) { var p = k + N * Math.round((v - k) / N); el.style.transform = p === k ? '' : 'translateX(' + (p - k) * step + 'px)'; el.classList.toggle('on', mod(v) === k); });
      var xx = wrap.clientWidth / 2 - (S[0].offsetLeft + v * step + w / 2) + (dx || 0);
      heroX = xx; track.style.transform = 'translateX(' + xx + 'px)';
      var peek = (wrap.clientWidth - w) / 2 - gap - w, bw = prev.offsetWidth;
      var ax = peek >= bw + 16 ? (peek - bw) / 2 : 10;
      prev.style.left = '0px'; next.style.right = '0px'; prev.style.transform = 'translate(' + ax + 'px,-50%)'; next.style.transform = 'translate(' + (-ax) + 'px,-50%)';   // 用 transform 定位箭頭，字型載入後重算也不算版面位移
      if (count) count.textContent = (mod(v) + 1) + ' / ' + N;
    };
    var go = function (d) { v += d; place(true); };
    var auto = function () { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) go(1); }, 3000); };   // Nomo 指定：每 3 秒往左換一篇
    prev.onclick = function () { go(-1); auto(); };
    next.onclick = function () { go(1); auto(); };
    track.addEventListener('mouseenter', function () { clearInterval(timer); });
    track.addEventListener('mouseleave', auto);
    wrap.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') prev.click(); if (e.key === 'ArrowRight') next.click(); });

    /* Pointer Events 同時處理滑鼠、手指及觸控筆；直向手勢留給頁面。 */
    var sx = 0, sy = 0, dx = 0, pointer = null, moved = false;
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    track.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button !== 0 || pointer !== null) return;
      pointer = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; moved = false; clearInterval(timer);
    });
    track.addEventListener('pointermove', function (e) {
      if (pointer !== e.pointerId) return;
      dx = e.clientX - sx; var dy = e.clientY - sy;
      if (!moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { pointer = null; auto(); return; }
      if (!moved && Math.abs(dx) > 8) { moved = true; track.setPointerCapture(pointer); track.classList.add('dragging'); }
      if (moved) {
        e.preventDefault(); track.style.transition = 'none';
        if (!dragFrame) dragFrame = requestAnimationFrame(function () {
          dragFrame = 0; track.style.transform = 'translateX(' + (heroX + dx) + 'px)';
        });
      }
    });
    function endHero(e) {
      if (pointer !== e.pointerId) return;
      var id = pointer; pointer = null;
      if (dragFrame) { cancelAnimationFrame(dragFrame); dragFrame = 0; }
      if (moved) { if (e.type !== 'pointercancel' && dx < -40) go(1); else if (e.type !== 'pointercancel' && dx > 40) go(-1); else place(true); }
      if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
      track.classList.remove('dragging'); auto();
    }
    track.addEventListener('pointerup', endHero); track.addEventListener('pointercancel', endHero); track.addEventListener('lostpointercapture', endHero);
    track.addEventListener('pointerleave', function (e) { if (!moved) endHero(e); });
    track.addEventListener('click', function (e) { if (moved && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    var heroWidth = wrap.clientWidth;
    addEventListener('resize', function () {
      var w = wrap.clientWidth; if (w === heroWidth) return;
      heroWidth = w; place(false);
    });
    addEventListener('load', function () { place(false); });
    place(false);
    whenHeroPainted(track, function () { heroReady = true; wrap.classList.add('hero-ready'); loadHeroNear(track, mod(v), N); auto(); });
    }
  }
})();

/* 首頁專題大圖：左右滑動＋毛玻璃箭頭（到底循環），標題／副標／View More 跟著目前那張換 */
(function () {
  var tk = document.querySelector('.tser-track'); if (!tk) return;
  var sec = tk.closest('.tser'), sl = [].slice.call(tk.children), h = sec.querySelector('.tser-h'), sub = sec.querySelector('.tser-sub'), more = sec.querySelector('.tser-more'), cur = 0;
  function loadSeriesNear(index) {
    [index, (index + 1) % sl.length].forEach(function (i) {
      [].forEach.call(sl[i].querySelectorAll('source[data-srcset]'), function (el) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); });
      [].forEach.call(sl[i].querySelectorAll('img[data-src]'), function (im) { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-src'); im.removeAttribute('data-srcset'); });
    });
  }
  if (typeof IntersectionObserver !== 'undefined') {
    var observer = new IntersectionObserver(function (entries) { if (entries[0].isIntersecting) { loadSeriesNear(cur); observer.disconnect(); } }, { rootMargin: '300px' }); observer.observe(tk);
  } else loadSeriesNear(cur);
  sec.dataset.imagesReady = 'true';
  var idx = function () { var w = tk.clientWidth; return w ? Math.max(0, Math.min(sl.length - 1, Math.round(tk.scrollLeft / w))) : 0; };
  var go = function (i) { i = (i + sl.length) % sl.length; loadSeriesNear(i); tk.scrollTo({ left: i * tk.clientWidth, behavior: 'smooth' }); };
  var sync = function () {
    var i = idx(); if (i === cur) return; cur = i; loadSeriesNear(i); var a = sl[i];
    h.style.opacity = sub.style.opacity = 0;
    setTimeout(function () { h.textContent = a.getAttribute('data-en'); sub.textContent = a.getAttribute('data-tag'); h.style.opacity = sub.style.opacity = 1; }, 200);
    more.href = a.getAttribute('href');
  };
  var t; tk.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sync, 80); }, { passive: true });
  sec.querySelector('.tser-arr.l').addEventListener('click', function () { go(idx() - 1); });
  sec.querySelector('.tser-arr.r').addEventListener('click', function () { go(idx() + 1); });
  tk.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); } });
  var trackWidth = tk.clientWidth;
  addEventListener('resize', function () {
    var w = tk.clientWidth; if (w === trackWidth) return;
    trackWidth = w; tk.scrollLeft = cur * w;
  });
})();

/* 原生橫向捲動列：觸控由瀏覽器處理，滑鼠可直接按住卡片拖曳。 */
(function () {
  document.querySelectorAll('.tser-track, .series .rail, .nav, .areas, .rings, .more .grid, .cty-wrap.native-countries, .headlines.native-news, .hero.native-hero .track').forEach(function (el) {
    var pointer = null, startX = 0, startY = 0, origin = 0, moved = false, snap = '', behavior = '';
    el.classList.add('drag-scroll');
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || !e.isPrimary || e.button !== 0 || el.scrollWidth <= el.clientWidth + 2 || pointer !== null) return;
      pointer = e.pointerId; startX = e.clientX; startY = e.clientY; origin = el.scrollLeft; moved = false;
    });
    el.addEventListener('pointermove', function (e) {
      if (pointer !== e.pointerId) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        moved = true; snap = el.style.scrollSnapType; behavior = el.style.scrollBehavior;
        el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
        el.setPointerCapture(pointer); el.classList.add('dragging');
      }
      if (moved) { e.preventDefault(); el.scrollLeft = origin - dx; }
    });
    function release(e) {
      if (pointer !== e.pointerId) return;
      var id = pointer; pointer = null;
      if (moved) {
        var x = el.scrollLeft;
        el.style.scrollSnapType = snap; el.style.scrollBehavior = behavior; el.classList.remove('dragging');
        if (el.classList.contains('tser-track')) el.scrollTo({left: Math.round(x / el.clientWidth) * el.clientWidth, behavior: 'smooth'});
      }
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
    }
    el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); el.addEventListener('lostpointercapture', release);
    el.addEventListener('pointerleave', function (e) { if (!moved) release(e); });
    el.addEventListener('click', function (e) { if (moved && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
})();

/* 首頁 Reels：桌機點卡片在站內跳 IG 官方播放器；手機（或不支援 dialog）照連結直接開 IG */
(function () {
  var dlg = document.querySelector('.reel-dlg'); if (!dlg || !dlg.showModal) return;
  var fr = dlg.querySelector('.reel-frame');
  document.querySelectorAll('.reel[data-reel]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (innerWidth <= 700 || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      fr.innerHTML = '<iframe src="https://www.instagram.com/reel/' + a.getAttribute('data-reel') + '/embed/" title="' + a.getAttribute('aria-label') + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
      dlg.showModal();
    });
  });
  var close = function () { dlg.close(); };
  dlg.querySelector('.reel-x').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('close', function () { fr.innerHTML = ''; });
})();
