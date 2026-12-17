/* Winter Yuletide Journal interactions for the lifestyle blog (all non-academic pages).
   Mounts an independent Christmas toggle beside the day/night button in the navbar, swaps the
   full-bleed hero artwork dynamically for light/dark Christmas modes (zero preload outside season),
   renders a gentle hero-confined snowfall canvas, decorates the author card with a botanical holly
   sprig, and adds a clean winter pine horizon above the footer. */
(function () {
  if (window.__blogChristmasInstalled) return;
  window.__blogChristmasInstalled = true;

  var season = window.christmasSeason;
  var root = document.documentElement;
  if (!season || !season.available) return;

  var DAY_HERO = '/image/christmas/blog-hero-day.webp';
  var NIGHT_HERO = '/image/christmas/blog-hero-night.webp';
  var HOLLY = 'url("/image/christmas/holly-corner.webp")';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TAU = Math.PI * 2;
  var imageCache = {};
  var loadedUrls = {};

  var ICON_CHRISTMAS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path class="xm-nav-star" d="M12 1.8l.85 1.9 2.05.22-1.55 1.38.4 2.02L12 6.26l-1.75 1.06.4-2.02-1.55-1.38 2.05-.22Z" fill="currentColor"/>' +
    '<path d="M12 7.2 7.2 13h2.1l-3.5 5.4h12.4L14.7 13h2.1L12 7.2Z" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
    '<path d="M12 18.4v3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  function onBlog() { return !document.querySelector('.academic-home'); }
  function isDark() { return root.getAttribute('data-theme') === 'dark'; }
  function wait(ms) { return new Promise(function (resolve) { window.setTimeout(resolve, ms); }); }

  function preload(url) {
    if (!url) return Promise.resolve();
    if (imageCache[url]) return imageCache[url];
    imageCache[url] = new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      var done = function (ok) { if (ok) loadedUrls[url] = true; resolve(); };
      img.onload = function () {
        if (typeof img.decode === 'function') img.decode().then(function () { done(true); }, function () { done(img.naturalWidth > 0); });
        else done(true);
      };
      img.onerror = function () { done(false); };
      img.src = url;
      if (img.complete && img.naturalWidth > 0) img.onload();
    });
    return imageCache[url];
  }

  function currentHeroUrl() { return isDark() ? NIGHT_HERO : DAY_HERO; }
  function warmOtherHero() {
    var conn = navigator.connection;
    if (conn && (conn.saveData || /(?:^|-)2g$/i.test(conn.effectiveType || ''))) return;
    var other = isDark() ? DAY_HERO : NIGHT_HERO;
    window.setTimeout(function () { if (season.isActive()) preload(other); }, 1400);
  }

  function syncHeroArtwork() {
    if (!onBlog()) return;
    var header = document.querySelector('#page-header.full_page');
    if (!header) return;
    if (!season.isActive()) {
      header.style.removeProperty('--xm-blog-hero');
      return;
    }
    var url = currentHeroUrl();
    if (loadedUrls[url]) {
      header.style.setProperty('--xm-blog-hero', 'url("' + url + '")');
      return;
    }
    header.style.setProperty('--xm-blog-hero', 'none');
    preload(url).then(function () {
      if (season.isActive() && url === currentHeroUrl() && header.isConnected) {
        header.style.setProperty('--xm-blog-hero', 'url("' + url + '")');
        warmOtherHero();
      }
    });
  }

  function toggleChristmas(origin) {
    var next = !season.isActive();
    var run = function () {
      season.set(next);
      syncHeroArtwork();
    };
    if (!document.startViewTransition || reduced.matches || !origin) {
      run();
      return;
    }
    var box = origin.getBoundingClientRect();
    var x = box.left + box.width / 2, y = box.top + box.height / 2;
    root.style.setProperty('--xm-reveal-x', x + 'px');
    root.style.setProperty('--xm-reveal-y', y + 'px');
    root.style.setProperty('--xm-reveal-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.setAttribute('data-christmas-transition', '');
    var warm = next && document.querySelector('#page-header.full_page')
      ? Promise.race([preload(currentHeroUrl()), wait(650)])
      : Promise.resolve();
    warm.then(function () {
      document.startViewTransition(run).finished.finally(function () {
        root.removeAttribute('data-christmas-transition');
      });
    });
  }

  function mountToggle() {
    if (!onBlog()) return;
    var menus = document.getElementById('menus');
    if (!menus || menus.querySelector('.j-christmas-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'j-christmas-toggle';
    btn.setAttribute('role', 'switch');
    btn.innerHTML = ICON_CHRISTMAS;
    var syncLabel = function () {
      var on = season.isActive();
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      var text = on ? '关闭圣诞主题' : '开启圣诞主题';
      btn.setAttribute('aria-label', text);
      btn.title = text;
    };
    btn.addEventListener('click', function () { toggleChristmas(btn); });
    // Place right next to the day/night switch (or before the mobile menu trigger).
    var anchor = menus.querySelector('.j-theme-toggle') || document.getElementById('toggle-menu');
    if (anchor && anchor.classList && anchor.classList.contains('j-theme-toggle')) {
      anchor.insertAdjacentElement('afterend', btn);
    } else {
      menus.insertBefore(btn, anchor);
    }
    syncLabel();
    new MutationObserver(syncLabel).observe(root, { attributes: true, attributeFilter: ['data-season'] });
  }

  function mountAuthorHolly() {
    if (!onBlog()) return;
    var card = document.querySelector('#aside-content .card-info');
    if (card) card.style.setProperty('--xm-holly-sprig', HOLLY);
  }

  // Hero-confined snowfall (pauses automatically when scrolled past the full-bleed hero).
  var disposeSnow = null;
  function mountHeroSnow() {
    if (disposeSnow) { disposeSnow(); disposeSnow = null; }
    if (!onBlog()) return;
    var header = document.querySelector('#page-header.full_page');
    if (!header) return;
    var canvas = header.querySelector('.xm-blog-snow');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'xm-blog-snow';
      canvas.setAttribute('aria-hidden', 'true');
      header.appendChild(canvas);
    }
    if (!canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var width = 0, height = 0, dpr = 1, flakes = [];
    var running = false, inView = true, raf = 0, last = 0, clock = 0;

    function random(min, max) { return min + Math.random() * (max - min); }

    function measure() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = header.clientWidth;
      height = header.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      flakes = [];
      var count = window.innerWidth < 700 ? 28 : 48;
      for (var i = 0; i < count; i++) {
        var tier = i < count * 0.52 ? 0 : i < count * 0.88 ? 1 : 2;
        flakes.push({
          tier: tier,
          x: Math.random() * width,
          y: Math.random() * height,
          r: tier === 0 ? random(0.8, 1.5) : tier === 1 ? random(1.6, 2.7) : random(4.4, 6.6),
          vy: tier === 0 ? random(12, 22) : tier === 1 ? random(22, 36) : random(28, 42),
          vx: random(-7, 9),
          swayAmp: tier === 0 ? random(5, 11) : random(12, 24),
          swayFreq: random(0.35, 0.85),
          phase: random(0, TAU),
          rot: random(0, TAU),
          rotSpeed: random(-0.45, 0.45),
          alpha: tier === 0 ? random(0.26, 0.5) : tier === 1 ? random(0.42, 0.72) : random(0.46, 0.74)
        });
      }
      if (!running) draw();
    }

    function drawCrystal(x, y, r, rot, alpha, rgb) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (i * Math.PI) / 3;
        var ca = Math.cos(a), sa = Math.sin(a);
        ctx.moveTo(0, 0); ctx.lineTo(ca * r, sa * r);
        var bx = ca * r * 0.6, by = sa * r * 0.6, bl = r * 0.3;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.58) * bl, by + Math.sin(a + 0.58) * bl);
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.58) * bl, by + Math.sin(a - 0.58) * bl);
      }
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      var rgb = isDark() ? '240,248,255' : '255,253,248';
      for (var i = 0; i < flakes.length; i++) {
        var fl = flakes[i];
        var fade = Math.min(1, fl.y / 60, Math.max(0, (height - fl.y) / 140));
        var a = fl.alpha * fade;
        if (a <= 0.01) continue;
        if (fl.tier === 2) drawCrystal(fl.x, fl.y, fl.r, fl.rot, a, rgb);
        else {
          ctx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r, 0, TAU); ctx.fill();
        }
      }
    }

    function step(dt) {
      clock += dt;
      var breeze = Math.sin(clock * 0.24) * 9;
      for (var i = 0; i < flakes.length; i++) {
        var fl = flakes[i];
        fl.y += fl.vy * dt;
        fl.x += (fl.vx + breeze + Math.sin(clock * fl.swayFreq + fl.phase) * fl.swayAmp) * dt;
        fl.rot += fl.rotSpeed * dt;
        if (fl.y > height + 10) { fl.y = -10; fl.x = Math.random() * width; }
        if (fl.x < -14) fl.x = width + 14;
        else if (fl.x > width + 14) fl.x = -14;
      }
    }

    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      if (now - last < 15) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      step(dt);
      draw();
    }

    function sync() {
      var on = season.isActive() && inView && !document.hidden && !reduced.matches && header.isConnected;
      if (on && !running) { running = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!on && running) { running = false; window.cancelAnimationFrame(raf); draw(); }
    }

    var ro = new ResizeObserver(function () { if (header.clientWidth && Math.abs(header.clientWidth - width) + Math.abs(header.clientHeight - height) > 1) measure(); });
    ro.observe(header);
    var io = new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); });
    io.observe(header);
    var onVis = function () { sync(); };
    var onSeason = function () { syncHeroArtwork(); if (season.isActive()) measure(); sync(); };
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('christmas-season-change', onSeason);

    measure();
    sync();

    disposeSnow = function () {
      running = false;
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('christmas-season-change', onSeason);
    };
  }

  function mountFooterHorizon() {
    if (!onBlog()) return;
    var footer = document.getElementById('footer');
    if (!footer || footer.querySelector('.xm-blog-ground')) return;

    function pine(x, y, h, cls) {
      var d = '';
      for (var i = 0; i < 3; i++) {
        var ty = y - h * (1 - i * 0.25), by = y - h * Math.max(0.06, 0.64 - i * 0.28);
        var half = h * (0.16 + i * 0.1);
        d += 'M' + x + ' ' + Math.round(ty) + 'L' + Math.round(x - half) + ' ' + Math.round(by) + 'L' + Math.round(x + half) + ' ' + Math.round(by) + 'Z';
      }
      return '<path class="' + cls + '" d="' + d + '"/>';
    }

    var farTrees = [120, 178, 245, 325, 1180, 1265, 1348, 1445].map(function (x, i) {
      return pine(x, 76 + (i % 3) * 4, 34 + (i % 3) * 10, 'xm-bg-tree-far');
    }).join('');
    var nearTrees = [68, 152, 290, 1220, 1380, 1495].map(function (x, i) {
      return pine(x, 96 + (i % 2) * 3, 42 + (i % 3) * 11, 'xm-bg-tree-near');
    }).join('');

    var wrap = document.createElement('div');
    wrap.className = 'xm-blog-ground';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<svg viewBox="0 0 1600 112" preserveAspectRatio="xMidYMax slice" focusable="false">' +
        '<path class="xm-bg-far" d="M0 78 Q320 52 680 74 T1320 66 Q1480 62 1600 74 V112 H0 Z"/>' +
        farTrees +
        '<g transform="translate(888 86)">' +
          '<path class="xm-bg-cabin" d="M-18 0v-18l18-13 18 13v18Z"/>' +
          '<path class="xm-bg-snow" d="M-21 -16L0 -32L21 -16L18 -13.5L0 -27L-18 -13.5Z"/>' +
          '<rect class="xm-bg-window" x="-10" y="-12" width="6.5" height="6.5" rx=".8"/>' +
          '<rect class="xm-bg-window" x="3.5" y="-12" width="6.5" height="6.5" rx=".8"/>' +
        '</g>' +
        '<path class="xm-bg-near" d="M0 94 Q280 78 620 92 T1240 86 Q1440 82 1600 92 V112 H0 Z"/>' +
        '<path class="xm-bg-snow" d="M0 94 Q280 78 620 92 T1240 86 Q1440 82 1600 92 L1600 95 Q1440 85 1240 89 T620 95 Q280 81 0 97 Z"/>' +
        nearTrees +
      '</svg>';
    footer.prepend(wrap);
  }

  function mountAll() {
    if (!onBlog()) return;
    mountToggle();
    syncHeroArtwork();
    mountAuthorHolly();
    mountHeroSnow();
    mountFooterHorizon();
  }

  new MutationObserver(function () {
    if (season.isActive()) syncHeroArtwork();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // Paper copies always print in the clean everyday palette.
  var printing = false;
  window.addEventListener('beforeprint', function () {
    if (!season.isActive()) return;
    printing = true;
    root.removeAttribute('data-season');
  });
  window.addEventListener('afterprint', function () {
    if (!printing) return;
    printing = false;
    root.setAttribute('data-season', 'christmas');
  });

  var gate = window.siteVisualGate;
  function releaseLoader() { window.setTimeout(function () { root.removeAttribute('data-season-loader'); }, 700); }
  if (gate && gate.ready) gate.ready.then(releaseLoader, releaseLoader);
  else releaseLoader();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();
  document.addEventListener('pjax:complete', mountAll);
})();
