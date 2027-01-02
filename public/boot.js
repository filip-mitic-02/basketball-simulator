// Runs first thing in <body>. It draws the loader right away (app and website), so the half-built page is never visible while the scripts below load.
(function () {
  try {
    var cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
    var wv = native || /; wv\)/.test(navigator.userAgent), q = location.search;
    // Computers and other wide screens: this page becomes a frame (shell.js) with the game in a phone-width column.
    if (!wv && window.top === window && !/[?&](web|framed)=1\b/.test(q) && window.innerWidth >= 900) {
      window.__SHELL = true; document.documentElement.className += ' shell';
      var s = document.createElement('script'); s.src = 'shell.js'; document.body.appendChild(s);
      return;
    }
    if (/[?&]web=1\b/.test(q)) return;   // the old website layout (fallback) has no loader
    // Let the page reach the screen edges so env(safe-area-inset-*) reports the status and navigation bars (the CSS keeps content clear of them).
    var vp = document.querySelector('meta[name=viewport]'); if (vp && vp.content.indexOf('viewport-fit') < 0) vp.content += ', viewport-fit=cover';
    var ld = document.createElement('div'); ld.id = 'appload';
    ld.innerHTML = '<div class="alm"><svg class="alr" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="64" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="3"/><circle class="alarc" cx="70" cy="70" r="64" fill="none" stroke="url(#alg)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="120 300"/><defs><linearGradient id="alg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB020"/><stop offset="1" stop-color="#FF6A1A"/></linearGradient></defs></svg><svg class="alb" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="alball" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFD36B"/><stop offset=".55" stop-color="#FFA81C"/><stop offset="1" stop-color="#F2790A"/></radialGradient></defs><circle cx="32" cy="32" r="27" fill="url(#alball)"/><g stroke="#0B1220" stroke-width="2.4" fill="none" stroke-linecap="round"><circle cx="32" cy="32" r="27"/><path d="M32 5v54M5 32h54M14 12c8 7 8 33 0 40M50 12c-8 7-8 33 0 40"/></g></svg></div><div class="alt"><span>PERFECT <b>SEASON</b></span></div>';
    document.body.appendChild(ld); window.__ldT0 = Date.now();
    setTimeout(function () { var x = document.getElementById('appload'); if (x) x.remove(); }, 9000);
  } catch (e) { }
})();
