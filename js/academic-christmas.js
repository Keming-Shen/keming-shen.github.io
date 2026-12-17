/* Nordic Yuletide Night scene & interactions for the academic homepage.
   Builds decorative layers once while the Christmas season is available; CSS displays them only
   while html[data-season="christmas"] is active. Includes:
   - Bilingual greeting toggle switch with View Transitions circular reveal
   - Dec 24, 2026 Cold Supermoon (NASA SVS #5587), aurora mist, stars & three-depth gentle snow
   - Left-margin suspended glass bauble ornament with damped pendulum physics
   - Footer snowy spruce hills with softly lighting alpine cabins and a candlelit evergreen tree */
(function () {
  var season = window.christmasSeason;
  var root = document.documentElement;
  var home = document.querySelector('.academic-home');
  if (!season || !season.available || !home || home.dataset.christmasReady === 'true') return;
  home.dataset.christmasReady = 'true';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var MOON = '/image/christmas/cold-moon-2026-';
  var MIST = 'url("/image/christmas/winter-mist.webp")';
  var HOLLY = 'url("/image/christmas/holly-corner.webp")';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 1081px)');
  var TAU = Math.PI * 2;

  var ICON_PINE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path class="xm-icon__star" d="M12 1.6l.95 2.1 2.25.25-1.7 1.5.45 2.2L12 6.5l-1.95 1.15.45-2.2-1.7-1.5 2.25-.25Z"/>' +
    '<path class="xm-icon__tree" d="M12 6.8 6.4 13h2.4L4.8 18.6h6.1V22h2.2v-3.4h6.1L15.2 13h2.4Z"/>' +
    '<circle class="xm-icon__berry" cx="10.2" cy="14.2" r="1.05"/>' +
    '<circle class="xm-icon__berry" cx="14.1" cy="16.4" r="1.05"/>' +
    '<circle class="xm-icon__star" cx="13.2" cy="11.4" r=".85"/>' +
    '</svg>';

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html) node.innerHTML = html;
    return node;
  }
  function random(min, max) { return min + Math.random() * (max - min); }

  // 1. Seasonal greeting switch above the masthead (circular View Transition from the icon).
  var masthead = home.querySelector('.academic-home__masthead');
  if (masthead) {
    var toggle = el('button', 'xm-eyebrow', ICON_PINE +
      '<span data-zh="圣诞快乐">Merry Christmas</span><span class="xm-switch" aria-hidden="true"></span>');
    toggle.type = 'button';
    toggle.setAttribute('role', 'switch');
    masthead.parentNode.insertBefore(toggle, masthead);
    var labelSpan = toggle.querySelector('[data-zh]');
    var syncToggle = function () {
      var zh = root.getAttribute('data-academic-language') === 'zh';
      var on = season.isActive();
      if (labelSpan) labelSpan.textContent = zh ? '圣诞快乐' : 'Merry Christmas';
      toggle.setAttribute('aria-checked', on ? 'true' : 'false');
      toggle.title = on ? (zh ? '关闭圣诞主题' : 'Turn off the Christmas theme') : (zh ? '开启圣诞主题' : 'Turn on the Christmas theme');
    };
    toggle.addEventListener('click', function () {
      var next = !season.isActive();
      var change = function () { season.set(next); parallax(); };
      if (!document.startViewTransition || reduced.matches) { change(); return; }
      var box = toggle.querySelector('svg').getBoundingClientRect();
      var x = box.left + box.width / 2, y = box.top + box.height / 2;
      root.style.setProperty('--xm-reveal-x', x + 'px');
      root.style.setProperty('--xm-reveal-y', y + 'px');
      root.style.setProperty('--xm-reveal-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      root.setAttribute('data-christmas-transition', '');
      document.startViewTransition(change).finished.finally(function () { root.removeAttribute('data-christmas-transition'); });
    });
    syncToggle();
    new MutationObserver(syncToggle).observe(root, { attributes: true, attributeFilter: ['data-academic-language', 'data-season'] });
  }

  // 2. Botanical holly corner image on Quick Facts + recolored section icons.
  var profileCard = home.querySelector('.academic-home__profile-card--plain');
  if (profileCard) profileCard.style.setProperty('--xm-holly-sprig', HOLLY);

  home.querySelectorAll('.academic-home__section').forEach(function (section) {
    var match = section.className.match(/academic-home__section--(news|education|publications|honors|competitions|service)/);
    var icon = section.querySelector('.academic-home__section-icon');
    if (match && icon) icon.style.setProperty('--xm-icon', 'url("/image/academic-icons/christmas/' + match[1] + '.svg")');
  });

  // 3. GitHub card cat wears a tiny Santa hat.
  var cat = home.querySelector('.action-github-cat');
  if (cat) {
    var hat = document.createElementNS(SVG_NS, 'g');
    hat.setAttribute('class', 'xm-santa-hat');
    hat.innerHTML =
      '<path class="xm-santa-hat__cone" d="M95 33 C101 16 121 15 131 24 C124 27 121 31 124 34 Z"/>' +
      '<rect class="xm-santa-hat__trim" x="93" y="30" width="32" height="5.5" rx="2.7"/>' +
      '<circle class="xm-santa-hat__pom" cx="132" cy="24.5" r="3.4"/>';
    cat.appendChild(hat);
  }

  // 4. Hero sky: NASA Cold Supermoon, aurora glow, winter mist, stars, Bethlehem star & gentle 3-depth snow.
  var hero = home.querySelector('.academic-home__hero');
  var sky = null;
  var ornamentCanvas = null;
  if (hero) {
    sky = el('div', 'xm-decor xm-sky',
      '<div class="xm-aurora"></div>' +
      '<img class="xm-moon no-lightbox" alt="" decoding="async" src="' + MOON + '480.webp" srcset="' + MOON + '288.webp 288w, ' + MOON + '480.webp 480w" sizes="(max-width: 600px) 120px, (max-width: 1080px) 152px, 214px">' +
      '<div class="xm-mist"><i></i><i></i></div><canvas class="xm-sky__canvas"></canvas>');
    sky.setAttribute('aria-hidden', 'true');
    sky.style.setProperty('--xm-mist-texture', MIST);
    ornamentCanvas = el('canvas', 'xm-decor xm-ornament');
    ornamentCanvas.setAttribute('aria-hidden', 'true');
    hero.prepend(sky, ornamentCanvas);
    var moon = sky.querySelector('.xm-moon');
    var rise = function () { sky.classList.add('is-risen'); };
    if (moon.complete) rise(); else moon.addEventListener('load', rise, { once: true });
  }

  var ticking = false;
  function parallax() {
    ticking = false;
    if (!sky || reduced.matches || !season.isActive()) return;
    var y = Math.min(window.scrollY, 900);
    sky.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(parallax); }
  }, { passive: true });

  // Sky canvas engine: stars + delicate Bethlehem star + 3-depth soft snow + rare crystal flakes.
  (function initSkyCanvas() {
    var canvas = sky && sky.querySelector('.xm-sky__canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var moonEl = sky.querySelector('.xm-moon');
    var width = 0, height = 0, dpr = 1, disk = null;
    var stars = [], flakes = [], bethlehem = null;
    var running = false, inView = true, raf = 0, last = 0, clock = 0;

    function measure() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = sky.clientWidth;
      height = sky.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      disk = moonEl && moonEl.offsetWidth
        ? { x: moonEl.offsetLeft + moonEl.offsetWidth / 2, y: moonEl.offsetTop + moonEl.offsetWidth / 2, r: moonEl.offsetWidth / 2 }
        : null;
      seed();
      if (!running) draw();
    }

    function seed() {
      stars = [];
      var starCount = Math.round(width * height / 6200);
      for (var i = 0; i < starCount; i++) {
        var x = Math.random() * width, y = Math.pow(Math.random(), 1.4) * height * 0.85;
        if (disk && Math.hypot(x - disk.x, y - disk.y) < disk.r * 1.48) continue;
        var bright = Math.random() < 0.06, tint = Math.random();
        stars.push({
          x: x, y: y, bright: bright,
          r: bright ? random(0.95, 1.55) : random(0.35, 0.85),
          a: (bright ? 0.88 : random(0.28, 0.7)) * (1 - 0.82 * y / height),
          rgb: tint < 0.22 ? '255,232,182' : tint < 0.45 ? '186,232,248' : '244,248,252',
          f: random(0.65, 2.2), p: random(0, TAU)
        });
      }
      // Subtle four-point Christmas star perched in the upper-left-center sky.
      bethlehem = { x: width * 0.36, y: height * 0.16, r: Math.max(11, Math.min(18, width * 0.012)) };

      flakes = [];
      var compact = window.innerWidth < 700;
      var flakeCount = compact ? 30 : 54;
      for (var k = 0; k < flakeCount; k++) {
        var tier = k < flakeCount * 0.5 ? 0 : k < flakeCount * 0.86 ? 1 : 2;
        flakes.push({
          tier: tier,
          x: Math.random() * width,
          y: Math.random() * height,
          r: tier === 0 ? random(0.7, 1.35) : tier === 1 ? random(1.4, 2.4) : random(4.2, 6.4),
          vy: tier === 0 ? random(10, 18) : tier === 1 ? random(19, 31) : random(26, 39),
          vx: random(-6, 8),
          swayAmp: tier === 0 ? random(4, 10) : random(10, 22),
          swayFreq: random(0.35, 0.9),
          phase: random(0, TAU),
          rot: random(0, TAU),
          rotSpeed: random(-0.45, 0.45),
          alpha: tier === 0 ? random(0.22, 0.44) : tier === 1 ? random(0.36, 0.64) : random(0.42, 0.68)
        });
      }
    }

    function drawCrystal(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(232,245,252,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 0.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = (i * Math.PI) / 3;
        var ca = Math.cos(a), sa = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(ca * r, sa * r);
        var bx = ca * r * 0.62, by = sa * r * 0.62;
        var b1 = a + 0.58, b2 = a - 0.58, bl = r * 0.3;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b1) * bl, by + Math.sin(b1) * bl);
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b2) * bl, by + Math.sin(b2) * bl);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawBethlehem() {
      if (!bethlehem) return;
      var pulse = running ? 0.82 + 0.18 * Math.sin(clock * 1.4) : 0.9;
      var bx = bethlehem.x, by = bethlehem.y, br = bethlehem.r * pulse;
      var glow = ctx.createRadialGradient(bx, by, 0, bx, by, br * 2.3);
      glow.addColorStop(0, 'rgba(255,244,206,' + (0.55 * pulse).toFixed(3) + ')');
      glow.addColorStop(0.35, 'rgba(244,214,146,' + (0.18 * pulse).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(244,214,146,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, br * 2.3, 0, TAU);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,250,232,' + (0.92 * pulse).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(bx, by - br);
      ctx.quadraticCurveTo(bx + 1.2, by - 1.2, bx + br * 0.72, by);
      ctx.quadraticCurveTo(bx + 1.2, by + 1.2, bx, by + br * 1.12);
      ctx.quadraticCurveTo(bx - 1.2, by + 1.2, bx - br * 0.72, by);
      ctx.quadraticCurveTo(bx - 1.2, by - 1.2, bx, by - br);
      ctx.closePath();
      ctx.fill();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = running ? s.a * (0.72 + 0.28 * Math.sin(clock * s.f + s.p) * Math.sin(clock * s.f * 0.41 + s.p * 1.6)) : s.a * 0.85;
        ctx.fillStyle = 'rgba(' + s.rgb + ',' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
        if (s.bright) {
          var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5.5);
          g.addColorStop(0, 'rgba(' + s.rgb + ',' + (a * 0.32).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(' + s.rgb + ',0)');
          ctx.fillStyle = g;
          ctx.fillRect(s.x - s.r * 5.5, s.y - s.r * 5.5, s.r * 11, s.r * 11);
        }
      }
      drawBethlehem();
      for (var k = 0; k < flakes.length; k++) {
        var fl = flakes[k];
        var fade = Math.min(1, fl.y / 60, Math.max(0, (height - fl.y) / 140));
        var alpha = fl.alpha * fade;
        if (alpha <= 0.01) continue;
        if (fl.tier === 2) {
          drawCrystal(fl.x, fl.y, fl.r, fl.rot, alpha);
        } else {
          ctx.fillStyle = 'rgba(238,247,252,' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, fl.r, 0, TAU);
          ctx.fill();
        }
      }
    }

    function step(dt) {
      clock += dt;
      var breeze = Math.sin(clock * 0.22) * 8;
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
      var on = season.isActive() && inView && !document.hidden && !reduced.matches;
      if (on && !running) { running = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!on && running) { running = false; window.cancelAnimationFrame(raf); draw(); }
    }

    new ResizeObserver(function () { if (sky.clientWidth && Math.abs(sky.clientWidth - width) + Math.abs(sky.clientHeight - height) > 1) measure(); }).observe(sky);
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      sky.classList.toggle('is-idle', !inView);
      sync();
    }).observe(sky);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', function () { measure(); sync(); });
    document.addEventListener('christmas-season-change', function () { if (season.isActive()) measure(); sync(); });
    measure();
    sync();
  })();

  // 5. Left-margin suspended glass bauble pendulum with soft sparkle on gentle pointer breeze.
  (function initOrnament() {
    var canvas = ornamentCanvas;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = 124, H = 310, AX = 62, REST = 188, START = -36, G = 1250;
    var reel = START, length = START, lengthVel = 0, theta = 0.08, omega = 0;
    var clock = 0, dpr = 1, running = false, inView = true, raf = 0, last = 0, sparkleCooldown = 0;
    var sparks = [];
    var pointer = { x: -1e4, y: -1e4, vx: 0, t: 0 };

    function place() {
      var nav = document.getElementById('nav');
      if (!nav || !hero) return;
      canvas.style.top = Math.round(nav.getBoundingClientRect().bottom - hero.getBoundingClientRect().top) + 'px';
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }

    function emitSparks(x, y, count) {
      for (var i = 0; i < count; i++) {
        var a = random(0, TAU), sp = random(14, 46);
        sparks.push({ x: x + random(-10, 10), y: y + random(-10, 10), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12,
          age: 0, life: random(0.55, 1.05), r: random(1.1, 2.2) });
      }
    }

    function drawBauble(x, y, angle) {
      var R = 21;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-angle);

      // Soft crimson-gold ambient halo
      var halo = ctx.createRadialGradient(0, R + 4, 4, 0, R + 4, R * 2.3);
      halo.addColorStop(0, 'rgba(244,214,146,0.32)');
      halo.addColorStop(0.55, 'rgba(226,96,86,0.14)');
      halo.addColorStop(1, 'rgba(216,82,74,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(0, R + 4, R * 2.3, 0, TAU); ctx.fill();

      // Gold wire eye & ribbed brass crown
      ctx.strokeStyle = '#f8dfa0';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.stroke();
      var cap = ctx.createLinearGradient(-6, 3, 6, 3);
      cap.addColorStop(0, '#a87d32'); cap.addColorStop(0.45, '#fff0be'); cap.addColorStop(1, '#855c20');
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-6.2, 3, 12.4, 7.2, 2) : ctx.rect(-6.2, 3, 12.4, 7.2);
      ctx.fill();

      // Glass sphere body (luminous blown-glass ruby with crisp specular highlight)
      var cy = R + 7.5;
      var hlx = -6.8 + Math.sin(angle) * 4.5;
      var body = ctx.createRadialGradient(hlx, cy - 7.5, 2.0, 0, cy, R);
      body.addColorStop(0, '#ffaba0');
      body.addColorStop(0.24, '#db4b45');
      body.addColorStop(0.7, '#8f2224');
      body.addColorStop(1, '#460f12');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(0, cy, R, 0, TAU); ctx.fill();

      // Subtle gilded equator filigree & delicate painted frost star on glass
      ctx.save();
      ctx.beginPath(); ctx.arc(0, cy, R - 0.6, 0, TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(250,228,166,0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-R, cy + 1.5);
      ctx.quadraticCurveTo(0, cy + 7.5, R, cy + 1.5);
      ctx.stroke();

      // Tiny star motif on the front face
      ctx.strokeStyle = 'rgba(255,248,224,0.78)';
      ctx.lineWidth = 0.95;
      for (var s = 0; s < 6; s++) {
        var sa = (s * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(Math.cos(sa) * 7.6, cy + Math.sin(sa) * 7.6);
        ctx.stroke();
      }

      // Glossy specular window reflection
      ctx.fillStyle = 'rgba(255,252,245,0.58)';
      ctx.beginPath();
      ctx.ellipse(hlx - 1, cy - 8.5, 4.6, 2.5, -0.55, 0, TAU);
      ctx.fill();

      // Rim bounce light from moon/snow below
      ctx.strokeStyle = 'rgba(202,236,250,0.42)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, cy, R - 1.1, 0.35, 2.75); ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var shown = length;
      var x = AX + shown * Math.sin(theta), y = shown * Math.cos(theta);
      if (shown > 0) {
        var cord = ctx.createLinearGradient(AX, 0, x, y);
        cord.addColorStop(0, 'rgba(244,214,146,0.16)');
        cord.addColorStop(1, 'rgba(244,214,146,0.72)');
        ctx.strokeStyle = cord;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(AX, 0); ctx.lineTo(x, y); ctx.stroke();
      }
      drawBauble(x, y, theta);
      for (var i = 0; i < sparks.length; i++) {
        var sp = sparks[i], t = sp.age / sp.life, a = Math.sin(Math.PI * t) * 0.85;
        ctx.fillStyle = 'rgba(255,235,176,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * (1 - t * 0.4), 0, TAU); ctx.fill();
      }
    }

    function step(dt) {
      clock += dt;
      sparkleCooldown = Math.max(0, sparkleCooldown - dt);
      reel = Math.min(REST, reel + Math.max(30, (REST - reel) * 2.1) * dt);
      var before = Math.max(length, 28);
      lengthVel += ((reel - length) * 65 - lengthVel * 7.8) * dt;
      length += lengthVel * dt;
      var after = Math.max(length, 28);
      omega *= (before * before) / (after * after);

      var breeze = 0.14 * Math.sin(clock * 0.55) + 0.08 * Math.sin(clock * 1.37 + 0.9);
      var rect = canvas.getBoundingClientRect();
      var bx = rect.left + AX + length * Math.sin(theta);
      var by = rect.top + length * Math.cos(theta) + 28;
      var dist = Math.hypot(pointer.x - bx, pointer.y - by);
      var push = performance.now() - pointer.t < 140 && dist < 160 ? pointer.vx * 0.0022 * (1 - dist / 160) : 0;
      if (Math.abs(push) > 0.45 && sparkleCooldown <= 0) {
        emitSparks(AX + length * Math.sin(theta), length * Math.cos(theta) + 28, 6);
        sparkleCooldown = 0.7;
      }
      omega += (-(G / after) * Math.sin(theta) - 0.55 * omega + breeze + push) * dt;
      theta = Math.max(-0.52, Math.min(0.52, theta + omega * dt));

      sparks = sparks.filter(function (sp) {
        sp.age += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 26 * dt;
        return sp.age < sp.life;
      });
    }

    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      if (now - last < 15) return;
      var dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      step(dt);
      draw();
    }

    function sync() {
      var on = season.isActive() && wide.matches && inView && !document.hidden && !reduced.matches;
      if (on && !running) { running = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!on && running) { running = false; window.cancelAnimationFrame(raf); }
    }

    function prime() {
      place();
      if (reduced.matches) { reel = length = REST; theta = 0.02; omega = 0; }
      else { reel = length = START; lengthVel = omega = 0; theta = 0.08; }
      sparks = [];
      draw();
    }

    window.addEventListener('pointermove', function (e) {
      var now = performance.now();
      pointer.vx = (e.clientX - pointer.x) / Math.max(1, now - pointer.t) * 1000;
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = now;
    }, { passive: true });
    window.addEventListener('resize', place);
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    wide.addEventListener('change', sync);
    reduced.addEventListener('change', function () { prime(); sync(); });
    document.addEventListener('christmas-season-change', function () { if (season.isActive()) prime(); sync(); });
    prime();
    sync();
  })();

  // 6. Footer snowy Nordic spruce panorama: frosted pines, lit alpine cabins, and an illuminated Christmas tree.
  (function initGround() {
    var footer = document.getElementById('footer');
    if (!footer) return;
    var seed = 20261225;
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function r(min, max) { return min + rand() * (max - min); }
    function f(n) { return Math.round(n * 10) / 10; }

    function farRidge(x) { return 118 + 14 * Math.sin(x / 290 + 0.6) + 7 * Math.sin(x / 110); }
    function midRidge(x) { return 146 + 10 * Math.sin(x / 230 + 2.4) + 4 * Math.sin(x / 84); }
    function nearRidge(x) { return 174 + 7 * Math.sin(x / 250 + 4.1) + 3 * Math.sin(x / 92); }
    function ridgePath(fn) {
      var d = 'M0 ' + f(fn(0));
      for (var x = 40; x <= 1600; x += 40) d += 'L' + x + ' ' + f(fn(x));
      return d + 'V248H0Z';
    }

    function spruce(x, y, h, fill, snowFill) {
      var tiers = 4, body = '', snow = '';
      for (var i = 0; i < tiers; i++) {
        var t0 = i / tiers, t1 = (i + 1.25) / tiers;
        var ty = y - h * (1 - t0 * 0.72), by = y - h * Math.max(0.05, 1 - t1 * 0.84);
        var half = h * (0.14 + i * 0.085);
        body += 'M' + f(x) + ' ' + f(ty) + 'L' + f(x - half) + ' ' + f(by) + 'Q' + f(x) + ' ' + f(by - 4) + ' ' + f(x + half) + ' ' + f(by) + 'Z';
        snow += 'M' + f(x) + ' ' + f(ty) + 'L' + f(x - half * 0.62) + ' ' + f(ty + (by - ty) * 0.44) + 'Q' + f(x) + ' ' + f(ty + (by - ty) * 0.3) + ' ' + f(x + half * 0.62) + ' ' + f(ty + (by - ty) * 0.44) + 'Z';
      }
      return '<path d="' + body + '" fill="' + fill + '"/>' +
        '<path d="' + snow + '" fill="' + snowFill + '" opacity=".55"/>';
    }

    function cabin(x, y, s, idx) {
      return '<g class="xm-cabin" transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + s + ')">' +
        '<ellipse class="xm-cabin__pool" cx="0" cy="4" rx="54" ry="9" fill="url(#xm-warm-pool)"/>' +
        '<path d="M12 -36h8v14h-8Z" fill="#1e2d2b"/>' +
        '<path d="M-24 0v-24l24-18 24 18v24Z" fill="#182422"/>' +
        '<path d="M-28 -22L0 -43L28 -22L24 -19L0 -37L-24 -19Z" fill="#d9e8ee" opacity=".88"/>' +
        '<g class="xm-cabin__glow" data-delay="' + (idx * 0.35) + '">' +
          '<rect x="-14" y="-17" width="10" height="10" rx="1" fill="url(#xm-win-glow)"/>' +
          '<rect x="4" y="-17" width="10" height="10" rx="1" fill="url(#xm-win-glow)"/>' +
          '<rect x="-4" y="-31" width="8" height="7" rx="1" fill="url(#xm-win-glow)"/>' +
          '<path d="M-9 -17v10M-14 -12h10M9 -17v10M4 -12h10" stroke="#42240d" stroke-width="1"/>' +
        '</g>' +
      '</g>';
    }

    // Centerpiece illuminated outdoor Christmas tree.
    function holidayTree(x, y) {
      var bulbs = [
        [-4, -64], [5, -56], [-10, -47], [2, -44], [13, -40],
        [-15, -31], [-2, -29], [11, -26], [20, -22],
        [-21, -15], [-8, -14], [6, -13], [19, -11]
      ];
      var lights = bulbs.map(function (b, i) {
        var color = i % 4 === 0 ? '#ef7c74' : i % 3 === 0 ? '#b8e4f5' : '#ffe294';
        return '<circle class="xm-bulb" data-idx="' + i + '" cx="' + f(x + b[0]) + '" cy="' + f(y + b[1]) + '" r="2.2" fill="' + color + '"/>';
      }).join('');
      return spruce(x, y, 86, '#0d2620', '#cfe2ea') +
        '<circle class="xm-tree-star-halo" cx="' + f(x) + '" cy="' + f(y - 88) + '" r="15" fill="url(#xm-star-halo)"/>' +
        '<path class="xm-tree-star" d="M' + f(x) + ' ' + f(y - 95) + 'l1.9 4.5 4.8.5-3.6 3.1 1 4.7-4.1-2.5-4.1 2.5 1-4.7-3.6-3.1 4.8-.5Z" fill="#ffebb0"/>' +
        lights;
    }

    var farForest = '';
    [95, 148, 196, 255, 318, 410, 468, 1110, 1175, 1238, 1315, 1388, 1455, 1520].forEach(function (tx) {
      farForest += spruce(tx, farRidge(tx) + 8, r(48, 86), '#102120', '#96b9c4');
    });
    var midForest = '';
    [52, 122, 232, 360, 520, 1040, 1265, 1352, 1495].forEach(function (tx) {
      midForest += spruce(tx, midRidge(tx) + 9, r(54, 92), '#0b1918', '#b8d4de');
    });

    var DEFS = '<defs>' +
      '<linearGradient id="xm-far-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#142b2a"/><stop offset="1" stop-color="#0b1717"/></linearGradient>' +
      '<linearGradient id="xm-mid-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2120"/><stop offset="1" stop-color="#081312"/></linearGradient>' +
      '<radialGradient id="xm-win-glow"><stop offset="0" stop-color="#fff8d6"/><stop offset=".6" stop-color="#f7c86a"/><stop offset="1" stop-color="#d8862b"/></radialGradient>' +
      '<radialGradient id="xm-warm-pool"><stop offset="0" stop-color="#f4c86e" stop-opacity=".42"/><stop offset="1" stop-color="#f4c86e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="xm-star-halo"><stop offset="0" stop-color="#ffe79e" stop-opacity=".75"/><stop offset=".5" stop-color="#e7be6a" stop-opacity=".22"/><stop offset="1" stop-color="#e7be6a" stop-opacity="0"/></radialGradient>' +
      '</defs>';

    var svg = '<svg class="xm-ground__scene" viewBox="0 0 1600 248" preserveAspectRatio="xMidYMax slice" focusable="false">' + DEFS +
      '<path d="' + ridgePath(farRidge) + '" fill="url(#xm-far-hill)"/>' +
      '<path d="' + ridgePath(farRidge).replace(/V248H0Z$/, '') + '" fill="none" stroke="rgba(196,228,240,.22)" stroke-width="1.3"/>' +
      farForest +
      '<path d="' + ridgePath(midRidge) + '" fill="url(#xm-mid-hill)"/>' +
      '<path d="' + ridgePath(midRidge).replace(/V248H0Z$/, '') + '" fill="none" stroke="rgba(218,238,246,.24)" stroke-width="1.4"/>' +
      midForest +
      cabin(668, midRidge(668) + 8, 1.05, 0) +
      cabin(948, midRidge(948) + 10, 0.86, 1) +
      holidayTree(812, nearRidge(812) + 4) +
      '<path d="' + ridgePath(nearRidge) + '" fill="#071110"/>' +
      '<path d="' + ridgePath(nearRidge).replace(/V248H0Z$/, '') + '" fill="none" stroke="rgba(220,238,244,.2)" stroke-width="1.2"/>' +
      '</svg>';

    var ground = el('div', 'xm-decor xm-ground',
      '<div class="xm-fog"></div>' + svg + '<div class="xm-fog xm-fog--front"></div>');
    ground.setAttribute('aria-hidden', 'true');
    ground.style.setProperty('--xm-mist-texture', MIST);
    footer.prepend(ground);

    var footerWrap = document.getElementById('footer-wrap');
    if (footerWrap) {
      footerWrap.appendChild(el('div', 'xm-credit',
        'Cold Supermoon (Dec 24, 2026): <a href="https://svs.gsfc.nasa.gov/5587/" target="_blank" rel="noopener">NASA\'s Scientific Visualization Studio</a>'));
    }

    // Gentle sequential illumination when the winter village enters the viewport.
    var glows = Array.prototype.slice.call(ground.querySelectorAll('.xm-cabin__glow'));
    var pools = Array.prototype.slice.call(ground.querySelectorAll('.xm-cabin__pool'));
    var bulbs = Array.prototype.slice.call(ground.querySelectorAll('.xm-bulb'));
    var starHalo = ground.querySelector('.xm-tree-star-halo');
    var running = false, inView = false, raf = 0, painted = 0, litAt = -1;

    function paintAt(t) {
      if (litAt < 0) litAt = t;
      var age = t - litAt;
      glows.forEach(function (g, i) {
        var d = parseFloat(g.getAttribute('data-delay')) || 0;
        var k = Math.max(0, Math.min(1, (age - d) / 0.7));
        var warm = k * (0.88 + 0.12 * Math.sin(t * 2.1 + i * 2.3));
        g.style.opacity = warm.toFixed(3);
        if (pools[i]) pools[i].style.opacity = (warm * 0.92).toFixed(3);
      });
      bulbs.forEach(function (b, i) {
        var k = Math.max(0, Math.min(1, (age - 0.15 - i * 0.06) / 0.35));
        var twinkle = k * (0.58 + 0.42 * Math.sin(t * (1.8 + (i % 4) * 0.5) + i * 1.4));
        b.style.opacity = twinkle.toFixed(3);
      });
      if (starHalo) {
        var sk = Math.max(0, Math.min(1, (age - 0.3) / 0.8));
        starHalo.style.opacity = (sk * (0.72 + 0.28 * Math.sin(t * 1.5))).toFixed(3);
      }
    }

    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      if (now - painted < 34) return;
      painted = now;
      paintAt(now / 1000);
    }

    function sync() {
      var on = season.isActive() && inView && !document.hidden;
      if (on && reduced.matches) {
        glows.forEach(function (g) { g.style.opacity = '0.94'; });
        pools.forEach(function (p) { p.style.opacity = '0.86'; });
        bulbs.forEach(function (b) { b.style.opacity = '0.9'; });
        if (starHalo) starHalo.style.opacity = '0.85';
        return;
      }
      if (on && !running) { running = true; raf = window.requestAnimationFrame(frame); }
      else if (!on && running) { running = false; window.cancelAnimationFrame(raf); }
    }

    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      ground.classList.toggle('is-idle', !inView);
      sync();
    }, { rootMargin: '0px 0px -30px 0px' }).observe(ground);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('christmas-season-change', sync);
  })();

  // Paper copies always use the crisp everyday palette.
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
  parallax();
})();
