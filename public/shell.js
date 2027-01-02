// Desktop frame (wide screens only, loaded by boot.js). The page becomes a frame: the game runs in an iframe in a phone-width
// column, with a short pitch and the Google Play badge on the left and the Android QR code and the top coaches on the right.
// Everything inside the column is the normal game (index.html?framed=1), so the computer shows exactly what the phone shows.
(function () {
  'use strict';
  var PLAY = 'https://play.google.com/store/apps/details?id=com.filipmitic.perfectseason';
  var LOGO = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="none" stroke="#ffb627" stroke-width="2"/><path d="M13 2v22M2 13h22M5 5c5 5 5 11 0 16M21 5c-5 5-5 11 0 16" fill="none" stroke="#ffb627" stroke-width="1.4"/></svg>';
  var GPL = '<svg class="gpl" viewBox="0 0 40 44" aria-hidden="true"><path d="M2.2 1.3 23.6 22 2.2 42.7C1.5 42.2 1 41.3 1 40.2V3.8c0-1.1.5-2 1.2-2.5z" fill="#2196f3"/><path d="M2.2 1.3c.8-.5 1.9-.5 3 .1L30.4 15.6 23.6 22z" fill="#00d26a"/><path d="M2.2 42.7 23.6 22l6.8 6.4L5.2 42.6c-1.1.6-2.2.6-3 .1z" fill="#ff3d44"/><path d="m30.4 15.6 6.4 3.6c2.2 1.3 2.2 4.3 0 5.6l-6.4 3.6L23.6 22z" fill="#ffc400"/></svg>';
  var QR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h41v41h-41z"/><path class="qrline" stroke="#0b1220" d="M2 2.5h7m1 0h2m2 0h1m2 0h2m1 0h2m2 0h2m2 0h3m1 0h7m-37 1h1m5 0h1m8 0h4m1 0h2m8 0h1m5 0h1m-37 1h1m1 0h3m1 0h1m4 0h2m1 0h1m1 0h6m4 0h2m2 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h3m2 0h2m1 0h1m2 0h2m2 0h6m1 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h3m1 0h1m5 0h1m3 0h2m2 0h3m1 0h1m1 0h3m1 0h1m-37 1h1m5 0h1m1 0h1m2 0h1m1 0h1m2 0h1m1 0h3m1 0h1m2 0h2m1 0h1m1 0h1m5 0h1m-37 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-29 1h2m2 0h3m2 0h2m2 0h2m1 0h1m1 0h1m-27 1h1m3 0h1m1 0h3m1 0h1m3 0h2m2 0h7m2 0h7m2 0h1m-35 1h1m1 0h2m2 0h3m1 0h3m1 0h2m1 0h2m1 0h2m1 0h4m3 0h2m1 0h1m-35 1h1m2 0h5m1 0h3m3 0h1m1 0h1m2 0h1m1 0h5m1 0h1m2 0h3m-33 1h1m1 0h1m3 0h1m1 0h2m1 0h1m3 0h2m2 0h4m1 0h4m1 0h1m1 0h3m-36 1h2m1 0h1m1 0h4m6 0h3m1 0h1m1 0h2m1 0h1m2 0h1m1 0h2m2 0h4m-35 1h2m1 0h1m4 0h1m1 0h2m1 0h4m4 0h6m3 0h2m-33 1h1m1 0h4m1 0h6m1 0h2m1 0h1m3 0h4m1 0h1m1 0h6m-35 1h3m1 0h2m1 0h1m3 0h2m2 0h1m5 0h1m1 0h2m1 0h1m4 0h2m1 0h1m-33 1h8m2 0h5m2 0h6m1 0h1m2 0h3m1 0h2m-32 1h1m1 0h1m2 0h2m1 0h1m1 0h1m4 0h4m1 0h1m2 0h3m3 0h4m-35 1h3m2 0h3m1 0h3m2 0h1m1 0h2m4 0h1m2 0h2m2 0h1m1 0h1m1 0h1m-35 1h1m1 0h2m3 0h2m1 0h3m1 0h4m1 0h3m2 0h1m2 0h1m1 0h1m1 0h2m1 0h2m-34 1h2m2 0h1m3 0h1m3 0h1m2 0h1m3 0h2m1 0h1m2 0h1m1 0h3m2 0h1m-30 1h1m2 0h2m2 0h5m1 0h1m3 0h2m2 0h3m2 0h2m-32 1h1m1 0h2m1 0h2m2 0h1m3 0h2m1 0h1m2 0h2m1 0h6m1 0h5m-34 1h1m5 0h1m2 0h9m2 0h1m2 0h1m4 0h1m1 0h2m1 0h1m1 0h1m-35 1h1m3 0h6m1 0h1m1 0h1m2 0h7m2 0h1m1 0h3m1 0h3m-36 1h1m1 0h4m1 0h2m2 0h1m1 0h1m2 0h1m6 0h1m1 0h1m1 0h2m2 0h2m-31 1h2m2 0h2m2 0h1m2 0h1m2 0h3m1 0h1m1 0h2m2 0h4m1 0h1m-28 1h1m2 0h1m4 0h2m3 0h6m3 0h3m2 0h2m1 0h3m-37 1h2m1 0h1m2 0h3m2 0h5m1 0h1m2 0h3m1 0h1m1 0h1m1 0h5m1 0h1m-27 1h1m2 0h1m1 0h1m1 0h3m5 0h1m1 0h2m1 0h1m3 0h1m2 0h1m-36 1h7m1 0h1m1 0h1m3 0h2m2 0h1m1 0h5m3 0h1m1 0h1m1 0h1m2 0h1m-36 1h1m5 0h1m5 0h1m1 0h3m2 0h3m5 0h2m3 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h3m3 0h1m1 0h1m3 0h3m5 0h7m1 0h1m-37 1h1m1 0h3m1 0h1m3 0h1m2 0h2m3 0h1m3 0h2m2 0h2m1 0h3m1 0h2m1 0h1m-37 1h1m1 0h3m1 0h1m2 0h2m1 0h2m1 0h1m1 0h2m1 0h2m1 0h5m2 0h1m-31 1h1m5 0h1m2 0h1m5 0h3m1 0h1m1 0h1m1 0h2m4 0h2m1 0h1m1 0h2m-36 1h7m1 0h5m1 0h1m2 0h1m1 0h3m2 0h1m2 0h1m1 0h3m2 0h3"/></svg>';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // The sign-in callback can leave ?login=failed on this page: the game inside shows it, and this address is cleaned.
  var q = location.search.replace(/^\?/, '').split('&').filter(function (x) { return x && !/^(app|framed)=/.test(x); });
  if (q.length) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  var src = '/?framed=1' + (q.length ? '&' + q.join('&') : '');
  var el = document.createElement('div'); el.id = 'shell';
  el.innerHTML =
    '<div class="sh-bg" aria-hidden="true"><div class="sh-court"></div></div>' +
    '<aside class="sh-l">' +
      '<div class="sh-logo">' + LOGO + 'PERFECT <span>SEASON</span></div>' +
      '<h2 class="sh-h">Draft 10.<br>Coach them<br>to <b>82-0.</b></h2>' +
      '<p class="sh-p">Spin a random team from NBA and EuroLeague history, draft one player, repeat ten times. Then coach the season and the playoffs.</p>' +
      '<div class="sh-steps"><div><i>01</i><b>Spin</b><small>a random roster</small></div><div><i>02</i><b>Draft 10</b><small>one player each</small></div><div><i>03</i><b>Coach</b><small>82 games</small></div></div>' +
      '<a class="gplay sh-gp" href="' + PLAY + '" target="_blank" rel="noopener" aria-label="Get it on Google Play">' + GPL + '<span class="gpt"><small>GET IT ON</small><b>Google Play</b></span></a>' +
      '<p class="sh-or">No Android? Keep playing right here in your browser.</p>' +
      '<div class="sh-foot"><div><a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a><a href="privacy.html#delete" target="_blank" rel="noopener">Delete my account</a><a href="mailto:perfectseasongames@gmail.com">Contact</a></div>' +
      '<span>&copy; 2026 Perfect Season &middot; an independent fan game, not affiliated with the NBA, EuroLeague or any team.</span></div>' +
    '</aside>' +
    '<main class="sh-ph"><iframe id="shgame" title="Perfect Season" src="' + src + '" allow="clipboard-write; web-share"></iframe></main>' +
    '<aside class="sh-r">' +
      '<div class="sh-card"><div class="sh-eb">Play on your phone</div><div class="sh-qr"><a href="' + PLAY + '" target="_blank" rel="noopener" aria-label="Get the Android app">' + QR + '</a><div><b>Scan to get<br>the Android app</b><small>Your progress follows your Google account.</small></div></div></div>' +
      '<div class="sh-card" id="shlb" hidden><div class="sh-eb">Top coaches</div><div class="sh-lb"></div><button class="sh-more" type="button">Full leaderboard</button></div>' +
    '</aside>';
  document.body.appendChild(el);
  var fr = document.getElementById('shgame');
  fr.addEventListener('load', function () { try { fr.contentWindow.focus(); } catch (e) { } });
  // The game reports its screen: while a run is on, the two sides step back so they do not pull the eye.
  var CALM = { menu: 1, ranks: 1, profile: 1, ach: 1, loading: 1 };
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.ps !== 'screen') return;
    el.classList.toggle('ingame', !CALM[e.data.screen]);
  });
  el.querySelector('.sh-more').addEventListener('click', function () {
    try { fr.contentWindow.postMessage({ ps: 'nav', v: 'ranks' }, location.origin); } catch (e) { }
  });
  // Top 5 of the NBA board (the same public list the game shows).
  fetch('/api/leaderboard?comp=nba').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var b = d && d.board; if (!b || !b.length) return;
    el.querySelector('.sh-lb').innerHTML = b.slice(0, 5).map(function (x, i) {
      return '<span class="n' + (i < 3 ? ' g' : '') + '">' + (i + 1) + '</span><span class="nm">' + esc(x.name) + '</span><span class="rc">' + (+x.w) + '-' + (+x.l) + '<em>' + (+x.score) + '</em></span>';
    }).join('');
    document.getElementById('shlb').hidden = false;
  }).catch(function () { });
})();
