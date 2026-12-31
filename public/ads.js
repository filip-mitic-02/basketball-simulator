/* Ads: one small interface the game uses, with two implementations.
   - In the Android app (Capacitor + AdMob plugin) real ads are shown.
   - In a browser there is no ad network: a short "sponsor break" countdown stands in, so players on every platform wait the same.
   TEST holds Google's public test ad ids, REAL the app's own; the owner's devices always get TEST (see setTest). */
(function () {
  'use strict';
  const TEST = { rewarded: 'ca-app-pub-3940256099942544/5224354917', interstitial: 'ca-app-pub-3940256099942544/1033173712' };
  const REAL = { rewarded: 'ca-app-pub-3438257413672212/5448463210', interstitial: 'ca-app-pub-3438257413672212/1838063258' };
  // Flip to true for the release, once AdMob has approved the app. Never tap your own real ads while testing.
  const LIVE = true;
  // Test mode: Google's test ads instead of real ones. Turned on for the owner's own accounts (the server says so, see lib/testads.js)
  // and then kept on that device, so the developer's own play never counts as traffic on the real ads, even signed out.
  let testMode = false; try { testMode = localStorage.getItem('ps_testads') === '1'; } catch (e) { }
  const ids = () => (LIVE && !testMode ? REAL : TEST);
  const cap = typeof window !== 'undefined' && window.Capacitor;
  // The page is served from the website, so the native plugin is looked up by name instead of being bundled.
  const AM = cap && cap.registerPlugin && cap.isNativePlatform && cap.isNativePlatform() ? cap.registerPlugin('AdMob') : null;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && AM);
  let ready = null, privacyNeeded = false;
  // Initialise once, after asking for consent where the law requires it (EEA and UK).
  const init = () => ready || (ready = (async () => {
    try {
      await AM.initialize({ initializeForTesting: false });
      const info = await AM.requestConsentInfo();
      if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') await AM.showConsentForm();
      // EEA / UK: the player must be able to change the choice later ("Ad privacy choices" in Rules).
      const again = await AM.requestConsentInfo().catch(() => info);
      privacyNeeded = !!(again && again.privacyOptionsRequirementStatus === 'REQUIRED');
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
  // A loaded ad goes stale after about an hour (AdMob then refuses to show it), so one older than 50 minutes is loaded again.
  // A failed load is retried in the background a few times, so the next ad is usually ready when the player asks for it.
  const STALE = 50 * 60 * 1000;
  let rReady = false, rLoad = null, rAt = 0, rTry = 0, iReady = false, iLoad = null, iAt = 0, iTry = 0;
  const fresh = () => { if (rReady && Date.now() - rAt > STALE) rReady = false; if (iReady && Date.now() - iAt > STALE) iReady = false; };
  const preloadR = () => { fresh(); return rLoad || (rReady ? null : (rLoad = (async () => {
    try { await init(); await AM.prepareRewardVideoAd({ adId: ids().rewarded }); rReady = true; rAt = Date.now(); rTry = 0; }
    catch (e) { if (++rTry <= 5) setTimeout(preloadR, 30000 * rTry); }
    rLoad = null; })())); };
  const preloadI = () => { fresh(); return iLoad || (iReady ? null : (iLoad = (async () => {
    try { await init(); await AM.prepareInterstitial({ adId: ids().interstitial }); iReady = true; iAt = Date.now(); iTry = 0; }
    catch (e) { if (++iTry <= 5) setTimeout(preloadI, 30000 * iTry); }
    iLoad = null; })())); };
  if (native) setTimeout(() => { preloadR(); preloadI(); }, 2500);
  // Keep the loaded ads fresh during long sessions (checked every 10 minutes, reloaded only when stale and the app is in front).
  if (native) setInterval(() => { if (document.visibilityState === 'visible' && !rLoad && !iLoad) { fresh(); if (!iReady) preloadI(); if (!rReady) preloadR(); } }, 10 * 60 * 1000);
  function loadingBox(text) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div class="box" role="dialog" aria-modal="true"><h2>' + text + '</h2><div class="lvbar big adload"><i></i></div></div>'; document.body.appendChild(m); return m; }

  window.Ads = {
    native,
    // GDPR: shown in Rules where the law requires a way to change or withdraw consent for ads.
    privacyNeeded: () => native && privacyNeeded,
    async privacyOptions() { if (!native) return; try { await init(); await AM.showPrivacyOptionsForm(); } catch (e) { } },
    // Called when a season ends: gets a fresh interstitial loading while the player reads the result, so it is ready afterwards.
    warm() { if (native) { preloadI(); preloadR(); } },
    // Switch this device to test ads (owner accounts). Anything already loaded with the real ids is thrown away and loaded again.
    setTest(on) {
      on = !!on; try { if (on) localStorage.setItem('ps_testads', '1'); } catch (e) { }
      if (!on || testMode) return; testMode = true; rReady = false; iReady = false;
      if (native) setTimeout(() => { preloadR(); preloadI(); }, 1000);
    },
    // Resolves true only when the player earned the reward (watched the ad to the end).
    // onEarn (optional) runs the moment the reward is earned, while the ad may still be on screen, so the game can get ready.
    async rewarded(label, onEarn) {
      if (!native) { const ok = await sponsorBreak(label || 'Your bonus unlocks when this ends.', 5); if (ok && onEarn) onEarn(); return ok; }
      try {
        await init();
        fresh();
        if (!rReady) {
          // Not loaded yet: wait a little, with a way out. The player is never stuck behind a loading box.
          const box = loadingBox('Loading ad...');
          let cancel; const cancelled = new Promise(r => { cancel = r; });
          const bc = document.createElement('button'); bc.className = 'btn'; bc.textContent = 'Cancel'; bc.onclick = () => cancel('x');
          const bx = box.querySelector('.box'); if (bx) { const c = document.createElement('div'); c.className = 'ctrl'; c.appendChild(bc); bx.appendChild(c); }
          const p = preloadR() || Promise.resolve();
          const why = await Promise.race([p.then(() => 'ok'), cancelled, new Promise(r => setTimeout(() => r('late'), 12000))]);
          box.remove();
          if (why === 'x') return false;
          // No ad to show (none available, or ads paused for this app): the player still gets the bonus after the same short
          // sponsor break the website uses, so a missing ad never takes a re-spin or a trade away.
          if (!rReady) { const ok = await sponsorBreak(label || 'Your bonus unlocks when this ends.', 5); if (ok && onEarn) onEarn(); return ok; }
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
      // Shown right after the player closes the season result, or not at all: an ad that pops up seconds later, in the middle of
      // something else, is jarring (and against AdMob's rules for interstitials). A short wait covers an ad that is almost loaded.
      // A clear screen catches every touch for a moment first, so a second tap on "Continue" can never land on the ad as a click.
      let shield = null;
      try {
        await init(); fresh(); if (!iReady) { const p = preloadI(); if (p) await Promise.race([p, new Promise(r => setTimeout(r, 1500))]); } if (!iReady) return;
        shield = document.createElement('div'); shield.className = 'adshield';
        shield.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(5,7,12,.55);touch-action:none';
        ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend'].forEach(t => shield.addEventListener(t, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
        document.body.appendChild(shield);
        await new Promise(r => setTimeout(r, 700));
        iReady = false; await AM.showInterstitial();
      } catch (e) { } finally { if (shield) setTimeout(() => shield.remove(), 400); preloadI(); }
    }
  };
})();
