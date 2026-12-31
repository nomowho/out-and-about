/* Lightweight GA4 events; public measurement ID is supplied by the build. */
(function () {
  'use strict';
  var tag = document.currentScript, id = tag && tag.dataset.measurement;
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || location.hostname !== 'nomowho.com' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  // Nomo 自己的瀏覽器：網址加 ?me=1 一次就永久不送 GA4（?me=0 取消）。2026-12-06 健檢：/stories/ 230 次瀏覽只有 5 人，自己的編輯流量汙染報表。
  try {
    var me = new URLSearchParams(location.search).get('me');
    if (me === '0') localStorage.removeItem('oaa_no_track'); else if (me !== null) localStorage.setItem('oaa_no_track', '1');
    if (localStorage.getItem('oaa_no_track') === '1') return;
  } catch (_) {}
  // Editor previews must never inflate the public site's audience.
  if (new URL(location.origin + location.pathname + (location.search || '')).searchParams.has('preview')) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  var page = location.origin + location.pathname;
  var referrer = ''; try { var ref = new URL(document.referrer); referrer = ref.origin + ref.pathname; } catch (_) {}
  // Accept only this site's four-field Facebook link contract. Keep URLs clean
  // and send campaign values through the supported Google tag configuration.
  var campaign = {}, postId = '';
  try {
    var inbound = new URL(location.origin + location.pathname + (location.search || ''));
    var params = inbound.searchParams;
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    var unambiguous = keys.every(function (key) { return params.getAll(key).length === 1; });
    var content = params.get('utm_content') || '', name = params.get('utm_campaign') || '';
    var isTest = content.indexOf('qa_') === 0;
    if (unambiguous && params.get('utm_source') === 'facebook' && params.get('utm_medium') === 'social' &&
        content.length <= 96 && /^(?:qa_)?\d{8}_[a-z0-9]+(?:[-_][a-z0-9]+)*_\d{2}$/.test(content) &&
        name === (isTest ? 'nomogram_tracking_test' : 'nomogram_articles')) {
      postId = content;
      campaign = { campaign_source: 'facebook', campaign_medium: 'social', campaign_name: name, campaign_content: postId };
      if (isTest) campaign.debug_mode = true;
    } else if (unambiguous && params.get('utm_source') === 'facebook' && params.get('utm_medium') === 'social' &&
        name === 'nomogram_home' && content === 'comment') {
      // go.nomowho.com/fb：粉專留言的首頁連結。不對應單篇貼文，只記活動來源，不送 fb_post_id／facebook_landing。
      campaign = { campaign_source: 'facebook', campaign_medium: 'social', campaign_name: name, campaign_content: content };
    }
  } catch (_) {}

  // Set defaults before the tag initialises any automatically configured
  // destination. Config-only defaults can arrive after its first page_view.
  var settings = Object.assign({ send_page_view: false, page_location: page, page_referrer: referrer, allow_google_signals: false, allow_ad_personalization_signals: false }, campaign);
  gtag('set', settings);
  gtag('js', new Date());
  gtag('config', id, settings);
  function event(name, values) { gtag('event', name, Object.assign({ page_location: page, page_referrer: referrer }, postId ? { fb_post_id: postId } : {}, campaign.debug_mode ? { debug_mode: true } : {}, values || {})); }
  event('page_view', { page_title: document.title });
  if (postId) event('facebook_landing', { article_path: location.pathname });
  // Start after the first render, without competing with the main photo request.
  var loaded = false;
  function load() { if (loaded) return; loaded = true; var script = document.createElement('script'); script.async = true; script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(script); }
  var afterLoad = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 3000 }); else setTimeout(load, 1500); }); }); };
  if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
  addEventListener('pagehide', load, { once: true });
  var body = document.querySelector('article .body'), sent = {}, queued = false;
  var source = location.pathname;
  function depth() {
    queued = false; if (!body || document.visibilityState === 'hidden') return;
    var rect = body.getBoundingClientRect(), ratio = Math.max(0, Math.min(1, (innerHeight - rect.top) / rect.height));
    [25, 50, 75, 80, 100].forEach(function (n) { if (ratio * 100 >= n && !sent[n]) { sent[n] = true; event('article_depth_' + n, { article_path: source, percent_scrolled: n }); } });
  }
  addEventListener('scroll', function () { if (!queued && body) { queued = true; requestAnimationFrame(depth); } }, { passive: true });
  addEventListener('resize', depth, { passive: true }); depth();
  function destination(a) { try { var u = new URL(a.href); return u.origin + u.pathname; } catch (_) { return ''; } }
  // 2026-12-31：推薦分成 story（文章中段）、trip（接續行程）、body_end（文末手寫連結）、editor（More Stories）。
  // 改版前只有 body_end 與 editor；新舊比較要看 recommendation_slot，不能只看總比值。
  var recommendations = [].slice.call(document.querySelectorAll('.body>p a[href^="/stories/"], .body>p a[href^="/guides/"], .story-next a[href], .related-reading a[href], .trip-next a[href], .more a.card[href]'));
  function slot(a) {
    if (typeof a.closest !== 'function') return 'unknown';
    return a.closest('.trip-next') ? 'trip' : a.closest('.related-reading') ? 'body_end' : a.closest('.more') ? 'editor' : 'story';
  }
  var seen = new WeakSet(), timers = new WeakMap();
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = entry.target; clearTimeout(timers.get(a));
        if (!entry.isIntersecting || entry.intersectionRatio < .5 || seen.has(a)) return;
        timers.set(a, setTimeout(function () { if (document.visibilityState !== 'hidden') { seen.add(a); event('recommendation_view', { article_path: source, link_url: destination(a), link_position: recommendations.indexOf(a) + 1, recommendation_slot: slot(a) }); observer.unobserve(a); } }, 1000));
      });
    }, { threshold: [.5] });
    recommendations.forEach(function (a) { observer.observe(a); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a) return;
    if (recommendations.indexOf(a) !== -1) {
      var values = { article_path: source, link_url: destination(a), link_position: recommendations.indexOf(a) + 1, recommendation_slot: slot(a) };
      // Same-tab navigation can freeze the queued event in the back/forward
      // cache. Give the tag a bounded opportunity to flush, never trap a link
      // when analytics is blocked, and preserve modified/new-tab clicks.
      if (!e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey &&
          (!a.target || a.target === '_self') && !(a.hasAttribute && a.hasAttribute('download'))) {
        e.preventDefault();
        var followed = false;
        var follow = function () { if (followed) return; followed = true; location.assign(a.href); };
        values.event_callback = follow; values.event_timeout = 150;
        setTimeout(follow, 150);
      }
      event('recommendation_click', values);
    }
    try { var u = new URL(a.href); if (u.hostname === 'instagram.com' || u.hostname === 'www.instagram.com') event('instagram_click', { article_path: source, link_url: destination(a) }); } catch (_) {}
    if (typeof a.closest !== 'function') return;
    try {
      // Table-of-contents jumps: which sections readers actually want.
      var anchor = a.getAttribute && a.getAttribute('href') || '';
      if (anchor.charAt(0) === '#' && anchor.length > 1 && a.closest('.toc')) event('toc_click', { article_path: source, section_id: anchor.slice(1, 61) });
      // Clicks on cited sources (article Sources, news original, travel-note sources). Sends origin + path only.
      if (a.closest('.refs, .travel-sources, .source')) {
        var out = new URL(a.href);
        if (out.hostname !== location.hostname) event('outbound_source_click', { article_path: source, link_url: out.origin + out.pathname, link_domain: out.hostname });
      }
    } catch (_) {}
  });
  // Site search ("找文章"): one event per settled query, with the result count so zero-result topics show up as gaps.
  var searchTimer = 0, lastSearch = '';
  document.addEventListener('input', function (e) {
    var input = e.target; if (!input || input.id !== 'story-query') return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var term = String(input.value || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      if (term.length < 2 || term === lastSearch) return;
      lastSearch = term;
      var status = document.querySelector('#search-status'), found = status && /(\d+)/.exec(status.textContent || '');
      event('site_search', { search_term: term, result_count: found ? Number(found[1]) : undefined });
    }, 1200);
  });
}());
