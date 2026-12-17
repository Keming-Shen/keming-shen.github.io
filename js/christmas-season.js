/* Independent Christmas seasonal theme controller for both the academic homepage and the life blog.
   Runs in <head> before first paint (after academic-season.js, before visual-ready.js).
   Active every year from Dec 15 through Jan 5 (visitor's local date, inclusive), unless the visitor
   switched it off for that season. Preview any day with ?christmas=on / ?christmas=off. */
(function () {
  var START_MD = 1215; // Dec 15
  var END_MD = 105;    // Jan 5
  var STORAGE_KEY = 'site-christmas-preference';
  var HANDOFF_KEY = 'site-navigation-handoff-v1';
  var root = document.documentElement;
  var path = window.location.pathname || '/';
  var isAcademic = path === '/' || path === '/index.html';

  var now = new Date();
  var month = now.getMonth() + 1;
  var day = now.getDate();
  var md = month * 100 + day;
  var inSeason = md >= START_MD || md <= END_MD;
  var seasonYear = month === 1 ? now.getFullYear() - 1 : now.getFullYear();

  var forced = null;
  var halloweenForced = false;
  try {
    var params = new URLSearchParams(window.location.search);
    var q = params.get('christmas');
    if (q === null) q = params.get('xmas');
    if (q === 'on' || q === '1') forced = true;
    else if (q === 'off' || q === '0') forced = false;
    var hw = params.get('halloween');
    if (hw === 'on' || hw === '1') halloweenForced = true;
  } catch (error) { /* Older browsers simply follow the calendar. */ }

  function readPreference() {
    try {
      var record = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
      if (record && record.seasonYear === seasonYear) return record.value;
    } catch (error) { /* Storage may be unavailable or hold an old format. */ }
    return null;
  }

  function hasHandoff() {
    try {
      var value = JSON.parse(window.sessionStorage.getItem(HANDOFF_KEY) || 'null');
      return !!value && value.destination === path + (window.location.search || '') && Date.now() - value.at < 15000;
    } catch (error) { return false; }
  }

  function currentAcademic() {
    return path === '/' || path === '/index.html' || !!document.querySelector('.academic-home');
  }

  function setThemeColor(color) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && color) meta.setAttribute('content', color);
  }

  function syncThemeColor(active) {
    if (active) {
      if (currentAcademic()) setThemeColor('#0b1716');
      else setThemeColor(root.getAttribute('data-theme') === 'dark' ? '#0c1716' : '#f5f3ec');
    } else if (root.getAttribute('data-season') !== 'halloween') {
      if (currentAcademic()) setThemeColor('#ffffff');
      else setThemeColor(root.getAttribute('data-theme') === 'dark' ? '#13151b' : '#f6f2e9');
    }
  }

  function apply(active) {
    if (active) {
      root.setAttribute('data-season', 'christmas');
    } else if (root.getAttribute('data-season') === 'christmas') {
      root.removeAttribute('data-season');
    }
    syncThemeColor(active);
  }

  // Respect an explicit ?halloween=on preview unless ?christmas=on was also explicitly passed.
  var blockedByHalloween = (halloweenForced || root.getAttribute('data-season') === 'halloween') && forced !== true;
  var available = !blockedByHalloween && (inSeason || forced === true);
  var active = available && (forced !== null ? forced : inSeason && readPreference() !== 'off');

  if (available) root.setAttribute('data-christmas-available', 'true');
  if (active) {
    apply(true);
    if (!hasHandoff()) root.setAttribute('data-season-loader', 'christmas');
  } else if (forced === false && root.getAttribute('data-season') === 'christmas') {
    apply(false);
  }

  window.christmasSeason = {
    name: 'christmas',
    available: available,
    isAcademic: isAcademic,
    isActive: function () { return root.getAttribute('data-season') === 'christmas'; },
    set: function (on) {
      var next = !!on;
      apply(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ seasonYear: seasonYear, value: next ? 'on' : 'off' }));
      } catch (error) { /* The switch still works for this visit. */ }
      document.dispatchEvent(new CustomEvent('christmas-season-change', { detail: { active: next } }));
    }
  };

  if (typeof MutationObserver === 'function') {
    new MutationObserver(function () {
      if (window.christmasSeason.isActive()) syncThemeColor(true);
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
})();
