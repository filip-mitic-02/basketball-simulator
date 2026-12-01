// Runs first, from <head>. In the Android app it paints a plain navy cover right away, so the page is never seen half-built before the animated loader (app.js) takes over.
(function () {
  try {
    var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    if (native || /[?&]app=1\b/.test(location.search)) {
      var h = document.documentElement; h.classList.add('apppre');
      setTimeout(function () { h.classList.remove('apppre'); }, 9000);
    }
  } catch (e) { }
})();
