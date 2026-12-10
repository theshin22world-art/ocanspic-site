/* 오캔스픽 공용 유입 추적 (2026-11-21)
   1) ?ref= · utm_* 를 7일 동안 이 브라우저에 보관 (localStorage ocan_attr_v1, Last-Touch: 새 ref 가 오면 새 7일. utm 만 오면 기존 ref 는 지우지 않음)
   2) ?ref= 로 들어오면 세션당 한 번 partner-api(log_click) 에 클릭을 남긴다 (화면 그리기를 막지 않음)
   3) buy 링크에 ref · utm 을 이어 붙인다
   4) config.js 의 CLARITY_ID 가 있으면 Microsoft Clarity 를 불러오고 ref_code · utm · page_type · order_id · plan · ad_keyword 를 태깅
   5) (2026-12-02) 네이버 파워링크 추적 URL 의 n_keyword(없으면 n_query)를 utm_term 이 비어 있을 때 utm_term 으로 보관
   6) (2026-12-02) config.js 의 NAVER_WCS_ID · META_PIXEL_ID · GOOGLE_ADS_ID · GOOGLE_CONV_LABEL 이 채워졌을 때만 매체 픽셀을 비동기로 불러온다
      (빈 값이면 네트워크 요청 · 콘솔 오류 없음). 결제 완료 전환은 window.OCAN_TRACKER.fireConversion(orderId, amount) (주문당 1회, sessionStorage ocan_conv_fired_{orderId})
   window.OCAN_TRACKER.getValidAttr() → { ref, utm_source, ..., landing_page, referrer, saved_at, expires_at } 또는 {} */
(function () {
  'use strict';
  var AK = 'ocan_attr_v1', VK = 'ocan_vid_v1', TTL = 7 * 24 * 60 * 60 * 1000;
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var C = window.OCAN_CONFIG || {};
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function normRef(v) { return String(v || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24); }
  function pageType() {
    var p = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
    var n = p.split('/').pop() || 'home';
    return n === 'index' ? 'home' : n;
  }

  /* 저장된 값 읽기 (만료면 지움). 예전 형식 {p:{...}, ts} 는 ts 로부터 7일로 바꿔 읽는다 */
  function read() {
    var raw = ls(AK); if (!raw) return {};
    var a; try { a = JSON.parse(raw); } catch (e) { ls(AK, null); return {}; }
    if (a && a.p && a.ts && !a.expires_at) {
      var b = { saved_at: a.ts, expires_at: a.ts + TTL };
      if (a.p.ref) b.ref = normRef(a.p.ref);
      UTM.forEach(function (k) { if (a.p[k]) b[k] = String(a.p[k]).slice(0, 160); });
      a = b;
    }
    if (!a || !a.expires_at || Date.now() > a.expires_at) { ls(AK, null); return {}; }
    return a;
  }
  function getValidAttr() { var a = read(); var o = {}; for (var k in a) o[k] = a[k]; return o; }

  /* 이번 주소의 ref · utm 반영 */
  var q = new URLSearchParams(location.search), gotRef = normRef(q.get('ref')), gotUtm = {}, anyUtm = false;
  UTM.forEach(function (k) { var v = q.get(k); if (v) { gotUtm[k] = String(v).slice(0, 160); anyUtm = true; } });
  /* 네이버 검색광고 추적 URL 자동 파라미터: n_keyword(입찰 키워드) · n_query(실제 검색어) · n_ad_group · n_media.
     utm_term 이 비어 있으면 n_keyword(없으면 n_query)를 utm_term 으로. 그 밖의 n_* 는 보관만 한다(주문 전송에는 쓰지 않음) */
  var gotNv = {};
  ['n_keyword', 'n_query', 'n_ad_group', 'n_media'].forEach(function (k) { var v = q.get(k); if (v) gotNv[k] = String(v).trim().slice(0, 160); });
  if (!gotUtm.utm_term && (gotNv.n_keyword || gotNv.n_query)) { gotUtm.utm_term = gotNv.n_keyword || gotNv.n_query; anyUtm = true; }
  if (gotRef || anyUtm) {
    var cur = read(), now = Date.now(), next;
    if (gotRef) {
      next = { ref: gotRef, saved_at: now, expires_at: now + TTL, landing_page: location.pathname + location.search, referrer: document.referrer || '' };
      UTM.forEach(function (k) { if (gotUtm[k]) next[k] = gotUtm[k]; });
      for (var nk in gotNv) next[nk] = gotNv[nk];
    } else {
      next = { saved_at: now, expires_at: now + TTL, landing_page: location.pathname + location.search, referrer: document.referrer || '' };
      if (cur.ref) { next.ref = cur.ref; next.expires_at = cur.expires_at; }   /* utm 만 새로: ref 는 남기고 ref 의 7일도 그대로 */
      UTM.forEach(function (k) { if (gotUtm[k]) next[k] = gotUtm[k]; });
      for (var nk2 in gotNv) next[nk2] = gotNv[nk2];
    }
    ls(AK, JSON.stringify(next));
  }

  /* 익명 방문자 id */
  function visitorId() {
    var v = ls(VK);
    if (!v) { v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2)); ls(VK, v); }
    return v;
  }

  /* 파트너 링크 클릭 기록: 같은 ref 는 세션당 한 번 */
  function api(body) {
    if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || !window.fetch) return Promise.resolve(null);
    return fetch(C.SUPABASE_URL + '/functions/v1/partner-api', {
      method: 'POST', keepalive: true,
      headers: { 'content-type': 'application/json', apikey: C.SUPABASE_ANON_KEY, authorization: 'Bearer ' + C.SUPABASE_ANON_KEY },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  if (gotRef && ss('ocan_clk_' + gotRef) !== '1') {
    ss('ocan_clk_' + gotRef, '1');
    setTimeout(function () {
      api({ action: 'log_click', code: gotRef, visitorId: visitorId(), landingPath: location.pathname + location.search, referrer: document.referrer || '', utm: gotUtm });
    }, 0);
  }

  /* buy · start(2026-11-27 정식 가입 · 결제 화면) 링크에 ref · utm 이어 붙이기 */
  function withAttr(href) {
    var a = read(); if (!a.ref && !UTM.some(function (k) { return a[k]; })) return href;
    var hash = '', i = href.indexOf('#'); if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    var j = href.indexOf('?'), base = j >= 0 ? href.slice(0, j) : href, qs = new URLSearchParams(j >= 0 ? href.slice(j + 1) : '');
    if (a.ref && !qs.has('ref')) qs.set('ref', a.ref);
    UTM.forEach(function (k) { if (a[k] && !qs.has(k)) qs.set(k, a[k]); });
    var s = qs.toString(); return base + (s ? '?' + s : '') + hash;
  }
  function isBuy(a) { var h = a.getAttribute('href') || ''; return /^(\.\/|\/)?(buy|start)(\.html)?(\?|#|$)/.test(h); }
  function patchLinks() { [].forEach.call(document.querySelectorAll('a[href]'), function (a) { if (isBuy(a)) a.setAttribute('href', withAttr(a.getAttribute('href'))); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchLinks); else patchLinks();
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && isBuy(a)) a.setAttribute('href', withAttr(a.getAttribute('href'))); }, true);

  /* Microsoft Clarity */
  var CID = String(C.CLARITY_ID || '').trim(), pend = [];
  function tag(k, v) {
    if (!CID || v === undefined || v === null || v === '') return;
    if (typeof window.clarity === 'function') { try { window.clarity('set', k, String(v)); } catch (e) {} } else pend.push([k, String(v)]);
  }
  if (CID && /^[a-z0-9]{6,20}$/i.test(CID)) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CID);
    pend.forEach(function (x) { window.clarity('set', x[0], x[1]); }); pend = [];
    var at = read(), pt = pageType();
    tag('page_type', pt);
    tag('ref_code', at.ref); tag('utm_source', at.utm_source); tag('utm_campaign', at.utm_campaign);
    tag('ad_keyword', at.utm_term || at.n_keyword); tag('ad_search_query', at.n_query); tag('ad_group', at.n_ad_group);
    if (pt === 'pay-success' || pt === 'pay-fail') {
      tag('order_id', q.get('paymentId') || q.get('orderId'));
      tag('plan', ss('ocan_buy_plan'));
      tag('pay_result', pt === 'pay-success' ? 'success' : 'fail');
    }
  } else CID = '';

  /* 광고 매체 픽셀 (config.js 선택 키). 값이 비었거나 형식이 맞지 않으면 아무 것도 하지 않는다 (요청 0건 · 콘솔 오류 0건) */
  function cfg(v, re) { v = String(v == null ? '' : v).trim(); return re.test(v) ? v : ''; }
  var rawGads = cfg(C.GOOGLE_ADS_ID, /^(AW|G|GT)-[A-Za-z0-9]{4,20}$/);
  var rawGlabel = String(C.GOOGLE_CONV_LABEL == null ? '' : C.GOOGLE_CONV_LABEL).trim();
  if (rawGlabel && rawGlabel.indexOf('/') < 0 && /^AW-\d{4,20}$/.test(rawGads) && /^[A-Za-z0-9_\-]{4,60}$/.test(rawGlabel)) {
    rawGlabel = rawGads + '/' + rawGlabel;
  }
  var PX = {
    naver: cfg(C.NAVER_WCS_ID, /^[A-Za-z0-9_\-]{3,40}$/),
    meta: cfg(C.META_PIXEL_ID, /^\d{6,20}$/),
    gads: rawGads,
    glabel: cfg(rawGlabel, /^AW-\d{4,20}\/[A-Za-z0-9_\-]{4,60}$/)
  };
  var wcsReady = false, wcsQ = [];
  function onWcs(fn) { if (wcsReady) { try { fn(); } catch (e) {} } else wcsQ.push(fn); }
  try {
    if (PX.naver) {   /* 네이버 공통 스크립트: wcslog.js 를 불러온 뒤 wcs_add["wa"] 설정 → wcs_do() */
      var ns = document.createElement('script'); ns.async = true; ns.src = 'https://wcs.naver.net/wcslog.js';
      ns.onload = function () {
        try { window.wcs_add = window.wcs_add || {}; window.wcs_add['wa'] = PX.naver; if (window.wcs && typeof window.wcs.inflow === 'function') window.wcs.inflow(); if (typeof window.wcs_do === 'function') window.wcs_do(); } catch (e) {}
        wcsReady = true; var f; while ((f = wcsQ.shift())) { try { f(); } catch (e) {} }
      };
      document.head.appendChild(ns);
    }
    if (PX.meta) {    /* 메타 픽셀 기본 코드 */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', PX.meta); window.fbq('track', 'PageView');
    }
    if (PX.gads) {    /* 구글 태그 (AW- 또는 G-) */
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') window.gtag = function () { window.dataLayer.push(arguments); };
      var gs = document.createElement('script'); gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(PX.gads); document.head.appendChild(gs);
      window.gtag('js', new Date()); window.gtag('config', PX.gads);
      var lid = PX.glabel.split('/')[0];
      if (lid && lid !== PX.gads) window.gtag('config', lid);   /* 전환 라벨의 AW 계정이 태그 ID 와 다를 때 */
    }
  } catch (e) {}

  /* 결제 완료 전환: 주문(orderId)당 한 번. 새로고침 · 뒤로가기로 다시 와도 sessionStorage 플래그로 막는다.
     금액이 0 이하이거나 숫자가 아니면 보내지 않는다. 켜진 매체가 하나도 없으면 플래그도 남기지 않는다 */
  function fireConversion(orderId, amount) {
    try {
      orderId = String(orderId || '').slice(0, 100); amount = Math.round(Number(amount));
      if (!orderId || !isFinite(amount) || amount <= 0) return false;
      var key = 'ocan_conv_fired_' + orderId;
      if (ss(key) === '1') return false;
      var fired = false;
      if (PX.naver) {
        fired = true;
        onWcs(function () {
          if (!window.wcs) return;
          if (typeof window.wcs.trans === 'function') window.wcs.trans({ type: '1', value: String(amount) });
          else if (typeof window.wcs.cnv === 'function') { var nasa = {}; nasa['cnv'] = window.wcs.cnv('1', String(amount)); if (typeof window.wcs_do === 'function') window.wcs_do(nasa); }
        });
      }
      if (PX.meta && typeof window.fbq === 'function') { fired = true; window.fbq('track', 'Purchase', { value: amount, currency: 'KRW' }, { eventID: orderId }); }
      if (PX.gads && PX.glabel && typeof window.gtag === 'function') { fired = true; window.gtag('event', 'conversion', { send_to: PX.glabel, value: amount, currency: 'KRW', transaction_id: orderId }); }
      if (fired) ss(key, '1');
      return fired;
    } catch (e) { return false; }
  }

  window.OCAN_TRACKER = { getValidAttr: getValidAttr, visitorId: visitorId, withAttr: withAttr, tag: tag, api: api, TTL: TTL, normRef: normRef, fireConversion: fireConversion };
})();
