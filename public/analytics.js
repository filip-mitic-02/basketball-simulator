// Usage stats with Aptabase (aptabase.com): a few anonymous events, no cookies, no stored ids, no account or device id.
// The session id lives only in memory and changes after an hour of inactivity or on every new start of the page.
// KEY is the public App Key from the Aptabase dashboard (looks like A-EU-1234567890). Empty = stats are off.
(function () {
  'use strict';
  const KEY = 'A-EU-5946530125';
  const HOST = { EU: 'https://eu.aptabase.com', US: 'https://us.aptabase.com' }[(KEY.split('-')[1]) || ''];
  const on = !!(KEY && HOST) && typeof fetch === 'function' && !window.__SHELL;   // the desktop frame: the game inside it counts
  const cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  let sid = '', last = 0, ver = native ? '' : 'web', queue = [];
  function session() {
    const now = Date.now();
    if (!sid || now - last > 3600e3) sid = Math.floor(now / 1000) + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
    last = now; return sid;
  }
  function send(name, props, keep) {
    try {
      fetch(HOST + '/api/v0/event', {
        method: 'POST', credentials: 'omit', keepalive: !!keep,
        headers: { 'Content-Type': 'application/json', 'App-Key': KEY },
        body: JSON.stringify({ timestamp: new Date().toISOString(), sessionId: session(), eventName: name,
          systemProps: { locale: (navigator.languages && navigator.languages[0]) || navigator.language || '', isDebug: /^(localhost|127\.0\.0\.1)$/.test(location.hostname), appVersion: ver, sdkVersion: 'perfect-season@1' },
          props: props || {} })
      }).catch(() => { });
    } catch (e) { }
  }
  // Only strings and numbers are allowed as props.
  function track(name, props, keep) {
    if (!on) return;
    const p = {}; for (const k in props || {}) { const v = props[k]; if (typeof v === 'number' || typeof v === 'string') p[k] = v; else if (typeof v === 'boolean') p[k] = v ? 'yes' : 'no'; }
    p.platform = native ? 'android' : 'web';
    if (!ver) { queue.push([name, p, keep]); return; }
    send(name, p, keep);
  }
  // In the Android app the version is the installed build (for example 1.3), so old builds show up in the stats.
  if (on && native) {
    const flush = v => { ver = v || 'android'; const q = queue; queue = []; q.forEach(a => send(a[0], a[1], a[2])); };
    try {
      const App = cap.registerPlugin && cap.registerPlugin('App');
      Promise.race([App && App.getInfo ? App.getInfo() : Promise.reject(), new Promise((_, no) => setTimeout(no, 1500))])
        .then(i => flush(i && i.version), () => flush('android'));
    } catch (e) { flush('android'); }
  }
  window.Track = track;
})();
