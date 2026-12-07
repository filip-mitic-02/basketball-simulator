/* Ads: one small interface the game uses, with two implementations.
   - In the Android app (Capacitor + AdMob plugin) real ads are shown.
   - In a browser there is no ad network: a short "sponsor break" countdown stands in, so players on every platform wait the same.
   Ad unit ids below are Google's public TEST ids. Replace them with the real ones from AdMob before publishing (see docs/ANDROID.md). */
(function () {
  'use strict';
  const TEST = { rewarded: 'ca-app-pub-3940256099942544/5224354917', interstitial: 'ca-app-pub-3940256099942544/1033173712' };
  const REAL = { rewarded: 'ca-app-pub-3438257413672212/5448463210', interstitial: 'ca-app-pub-3438257413672212/1838063258' };
  // Flip to true for the release, once AdMob has approved the app. Never tap your own real ads while testing.
  const LIVE = false;
  const IDS = LIVE ? REAL : TEST;
  const cap = typeof window !== 'undefined' && window.Capacitor;
  // The page is served from the website, so the native plugin is looked up by name instead of being bundled.
  const AM = cap && cap.registerPlugin && cap.isNativePlatform && cap.isNativePlatform() ? cap.registerPlugin('AdMob') : null;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && AM);
  let ready = null;
  // Initialise once, after asking for consent where the law requires it (EEA and UK).
  const init = () => ready || (ready = (async () => {
    try {
      await AM.initialize({ initializeForTesting: false });
      const info = await AM.requestConsentInfo();
      if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') await AM.showConsentForm();
    } catch (e) { }
  })());

  function sponsorBreak(label, secs) {
    return new Promise(resolve => {
      const m = document.createElement('div'); m.className = 'modal';
      m.innerHTML = '<div class="box" role="dialog" aria-modal="true"><h2>Sponsor break</h2><p class="note">' + label + '</p><div class="lvbar big"><i id="adBar" style="width:0"></i></div><div class="rwl" id="adTxt"></div><div class="ctrl" style="margin-top:14px"><button class="btn" id="adX">Cancel</button></div></div>';
      document.body.appendChild(m);
      let left = secs, done = false; const t0 = Date.now();
      const end = ok => { if (done) return; done = true; clearInterval(iv); m.remove(); resolve(ok); };
      const tick = () => { left = Math.max(0, secs - (Date.now() - t0) / 1000); document.getElementById('adBar').style.width = Math.round(100 * (1 - left / secs)) + '%'; document.getElementById('adTxt').textContent = left > 0 ? Math.ceil(left) + ' s' : 'Done'; if (left <= 0) end(true); };
      const iv = setInterval(tick, 200); tick();
      document.getElementById('adX').onclick = () => end(false);
    });
  }

  // Ads are loaded in the background, so tapping "watch an ad" shows it at once instead of after a few seconds of loading.
  let rReady = false, rLoad = null, iReady = false, iLoad = null;
  const preloadR = () => rLoad || (rReady ? null : (rLoad = (async () => { try { await init(); await AM.prepareRewardVideoAd({ adId: IDS.rewarded }); rReady = true; } catch (e) { } rLoad = null; })()));
  const preloadI = () => iLoad || (iReady ? null : (iLoad = (async () => { try { await init(); await AM.prepareInterstitial({ adId: IDS.interstitial }); iReady = true; } catch (e) { } iLoad = null; })()));
  if (native) setTimeout(() => { preloadR(); preloadI(); }, 2500);
  function loadingBox(text) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div class="box" role="dialog" aria-modal="true"><h2>' + text + '</h2><div class="lvbar big adload"><i></i></div></div>'; document.body.appendChild(m); return m; }

  window.Ads = {
    native,
    // Resolves true only when the player earned the reward (watched the ad to the end).
    // onEarn (optional) runs the moment the reward is earned, while the ad may still be on screen, so the game can get ready.
    async rewarded(label, onEarn) {
      if (!native) { const ok = await sponsorBreak(label || 'Your bonus unlocks when this ends.', 5); if (ok && onEarn) onEarn(); return ok; }
      try {
        await init();
        if (!rReady) {
          const box = loadingBox('Loading ad...');
          const p = preloadR(); if (p) await Promise.race([p, new Promise(r => setTimeout(r, 20000))]);
          box.remove();
          if (!rReady) { const b2 = loadingBox('No ad available right now. Try again in a moment.'); setTimeout(() => b2.remove(), 2200); return false; }
        }
        let earned = false, closedNow;
        // The plugin reports the reward as soon as the video ends, while the ad is still on screen. The game waits until the player
        // closes the ad (or it fails to show), so whatever the reward does happens in front of them. A long safety limit keeps a missing
        // close event from blocking the game forever.
        const closed = new Promise(r => { closedNow = r; setTimeout(r, 180000); });
        const h = await AM.addListener('onRewardedVideoAdReward', () => { earned = true; if (onEarn) try { onEarn(); } catch (e) { } });
        const hd = await AM.addListener('onRewardedVideoAdDismissed', () => closedNow());
        const hf = await AM.addListener('onRewardedVideoAdFailedToShow', () => closedNow());
        // Second signal for the close: the ad covers the app, so the game page becomes visible again only once the ad is gone.
        let hid = false;
        const vis = () => { if (document.visibilityState === 'hidden') hid = true; else if (hid && earned) setTimeout(closedNow, 150); };
        document.addEventListener('visibilitychange', vis);
        rReady = false;
        let res = null;
        try { res = await Promise.race([AM.showRewardVideoAd(), closed.then(() => null)]); await closed; }
        finally { if (!earned) await new Promise(r => setTimeout(r, 250)); [h, hd, hf].forEach(x => { if (x && x.remove) x.remove(); }); document.removeEventListener('visibilitychange', vis); setTimeout(preloadR, 600); }
        // The plugin can report the reward through the event, through the resolved value, or both, and the order is not guaranteed.
        return earned || !!(res && (res.amount != null || res.type != null));
      } catch (e) { preloadR(); return false; }
    },
    // Shown at most once per finished season, never during play. Failure to show is silent.
    async interstitial() {
      if (!native) return;
      try { await init(); if (!iReady) { const p = preloadI(); if (p) await Promise.race([p, new Promise(r => setTimeout(r, 8000))]); } if (!iReady) return; iReady = false; await AM.showInterstitial(); } catch (e) { } finally { preloadI(); }
    }
  };
})();
