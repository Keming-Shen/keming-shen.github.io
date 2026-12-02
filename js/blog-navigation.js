(function () {
  'use strict';
  if (!window.Promise) return;

  var WARM_DELAY_MS = 100;
  var MAX_PREFETCH_LINKS = 8;
  var HERO_WAIT_MS = 900;
  var prefetchedUrls = new Set();
  var retainedImages = new Map();
  var warmTimer = null;
  var notice = null;

  function isBlogHeroRoute(pathname) {
    return /^\/blog\/(?:index\.html|page\/\d+\/(?:index\.html)?)?$/i.test(pathname || '');
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function isSlowConnection() {
    var conn = navigator.connection;
    return !!(conn && (conn.saveData || /(?:^|-)2g$/i.test(conn.effectiveType || '')));
  }

  function eligible(event) {
    if (!event || event.defaultPrevented || (event.button != null && event.button !== 0)
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    var anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!anchor || anchor.hasAttribute('download')
      || (anchor.target && anchor.target.toLowerCase() !== '_self')
      || anchor.hasAttribute('data-no-preload')) return null;
    var raw = anchor.getAttribute('href');
    if (!raw || raw.charAt(0) === '#') return null;
    var url;
    try { url = new URL(raw, window.location.href); } catch (_) { return null; }
    if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)
      || /^\/(?:index\.html)?$/.test(url.pathname)) return null;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
    if (/\.[a-z0-9]{1,8}$/i.test(url.pathname) && !/\.html$/i.test(url.pathname)) return null;
    var isLifestyle = !document.querySelector('.academic-home');
    var route = /^\/(?:blog|archives|categories|tags|gallery|music|movies|motion|transformer|embodied)(?:\/|$)/i.test(url.pathname)
      || /^\/\d{4}\/\d{1,2}\/\d{1,2}\//.test(url.pathname);
    var contentLink = isLifestyle && anchor.closest('#post, #recent-posts, #pagination, #archive, #category, #tag, .article-sort, .aside-list');
    return route || contentLink ? url.href : null;
  }

  function prefetchDocument(url) {
    var key = url.split('#')[0];
    if (!key || prefetchedUrls.has(key) || !document.head) return;
    if (prefetchedUrls.size >= MAX_PREFETCH_LINKS) {
      var oldest = prefetchedUrls.values().next().value;
      prefetchedUrls.delete(oldest);
      var prev = document.head.querySelector('link[rel="prefetch"][data-blog-prefetch="' + oldest + '"]');
      if (prev) prev.remove();
    }
    prefetchedUrls.add(key);
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = key;
    link.setAttribute('data-blog-prefetch', key);
    document.head.appendChild(link);
  }

  function warmTarget(url) {
    if (!url || isSlowConnection()) return;
    prefetchDocument(url);
    try {
      var parsed = new URL(url, window.location.href);
      if (isBlogHeroRoute(parsed.pathname) && window.siteThemeBackground && window.siteThemeBackground.prepare) {
        window.siteThemeBackground.prepare(currentTheme());
      }
    } catch (_) {}
  }

  function warm(event) {
    var url = eligible(event);
    if (!url || isSlowConnection()) return;
    window.clearTimeout(warmTimer);
    warmTimer = window.setTimeout(function () { warmTarget(url); }, WARM_DELAY_MS);
  }

  // On click, reserve the hero wallpaper if entering /blog/, then let the browser
  // navigate natively without blocking on subresources or displaying xx/xx progress.
  document.addEventListener('click', function (event) {
    var url = eligible(event);
    if (!url) return;
    try {
      var parsed = new URL(url, window.location.href);
      if (isBlogHeroRoute(parsed.pathname) && window.siteThemeBackground && window.siteThemeBackground.prepare) {
        window.siteThemeBackground.prepare(currentTheme());
      }
    } catch (_) {}
  });

  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);

  function loadImage(url, signal) {
    if (!url) return Promise.resolve(null);
    var cached = retainedImages.get(url);
    if (cached) return Promise.resolve(cached);
    return new Promise(function (resolve, reject) {
      var image = new Image();
      var settled = false;
      function cleanup() {
        image.onload = image.onerror = null;
        if (signal) signal.removeEventListener('abort', onAbort);
      }
      function onAbort() {
        if (settled) return;
        settled = true; cleanup(); image.src = '';
        reject(new DOMException('Loading cancelled', 'AbortError'));
      }
      if (signal && signal.aborted) return onAbort();
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      image.decoding = 'async';
      image.onload = function () {
        var ready = image.decode ? image.decode().catch(function () {}) : Promise.resolve();
        ready.then(function () {
          if (settled) return;
          settled = true; cleanup();
          retainedImages.set(url, image);
          if (retainedImages.size > 64) retainedImages.delete(retainedImages.keys().next().value);
          resolve(image);
        });
      };
      image.onerror = function () {
        if (settled) return;
        settled = true; cleanup();
        reject(new Error('Image failed: ' + url));
      };
      image.src = url;
      if (image.complete && image.naturalWidth) image.onload();
    });
  }

  // Only wait briefly for the above-the-fold hero background when present; never
  // block first paint on off-screen article images, subset fonts, or MathJax.
  function prepareCurrent(options) {
    var signal = options && options.signal;
    var bg = window.siteThemeBackground;
    var usesHero = bg && bg.shouldUseHero ? bg.shouldUseHero(document) : !!document.querySelector('#page-header.full_page');
    if (!usesHero || !bg) return Promise.resolve({ completed: 1, total: 1, failures: [] });
    return new Promise(function (resolve) {
      var done = false;
      var timer = window.setTimeout(finish, HERO_WAIT_MS);
      function finish() {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', finish);
        resolve({ completed: 1, total: 1, failures: [] });
      }
      if (signal && signal.aborted) return finish();
      if (signal) signal.addEventListener('abort', finish, { once: true });
      Promise.resolve(bg.currentReady || bg.ready).then(finish, finish);
    });
  }

  function closeNotice() { if (notice) notice.remove(); notice = null; }
  function showNotice(message, actions) {
    closeNotice();
    if (!document.body) return null;
    notice = document.createElement('div'); notice.className = 'blog-navigation-notice';
    notice.setAttribute('role', 'status'); notice.setAttribute('aria-live', 'polite');
    var label = document.createElement('span'); label.className = 'blog-navigation-label'; label.textContent = message;
    notice.appendChild(label);
    (actions || []).forEach(function (action) {
      var button = document.createElement('button'); button.type = 'button'; button.textContent = action.label;
      button.addEventListener('click', action.run); notice.appendChild(button);
    });
    document.body.appendChild(notice);
    return label;
  }

  function cancel() {
    window.clearTimeout(warmTimer);
    closeNotice();
    if (window.siteVisualGate && window.siteVisualGate.cancelNavigation) window.siteVisualGate.cancelNavigation();
  }

  window.siteBlogResources = {
    prepareCurrent: prepareCurrent,
    preloadImage: loadImage,
    navigate: function (url) { window.location.assign(url); },
    cancel: cancel,
    eligible: eligible,
    warm: warmTarget,
    notify: function (message) { showNotice(message, [{ label: '关闭', run: closeNotice }]); }
  };
})();
