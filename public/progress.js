/* Progression: XP for a finished season, levels, coins and the cosmetics catalog.
   Shared by the browser (previews, shop) and the server (the only place that awards anything, from a verified season).
   Nothing here touches the simulation. UMD: window.Progress in the browser, CommonJS on the server. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Progress = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_LEVEL = 100;
  // Total XP needed to reach level n (n >= 1): 80 * (n - 1)^1.5, so level 2 is 80, level 10 about 2,200, level 50 about 27,000.
  const need = n => Math.round(80 * Math.pow(n - 1, 1.5));
  const THRESHOLDS = []; for (let n = 2; n <= MAX_LEVEL; n++) THRESHOLDS.push(need(n));   // THRESHOLDS[i] = XP for level i + 2
  const levelOf = xp => { let l = 1; while (l < MAX_LEVEL && xp >= THRESHOLDS[l - 1]) l++; return l; };
  // Coins for reaching level n, and the running total up to level L (level 1 gives nothing).
  const levelCoins = n => 25 + 5 * n;
  const cumCoins = L => L <= 1 ? 0 : 25 * (L - 1) + Math.round(2.5 * (L * (L + 1) - 2));

  // XP for one finished season. `s` is the server's own summary: { w, l, poW, poR (playoff rounds won), poL (playoff losses), champ, hard }, `games` = 82 or 38.
  function xpFor(s, games) {
    const pct = Math.max(0, Math.min(1, s.w / games));
    const parts = [['Record', Math.round(60 * pct * pct)], ['Season played', 10]];
    if (s.poR > 0) parts.push(['Playoff rounds won', 10 * s.poR]);
    if (s.champ) parts.push(['Title', 40]);
    if (s.champ && s.poL === 0) parts.push(['No playoff loss', 20]);
    if (s.w === games) parts.push(['Undefeated season', 100]);
    let total = parts.reduce((a, p) => a + p[1], 0);
    if (s.hard) { const bonus = Math.round(total * 0.5); parts.push(['Hard mode x1.5', bonus]); total += bonus; }
    return { xp: total, parts };
  }
  // Coins for one season (level-up coins are added on top, see progressAfter).
  const seasonCoins = xp => 10 + Math.round(xp / 10);

  // State for a given XP total.
  function stateOf(xp) {
    const level = levelOf(xp), lo = level === 1 ? 0 : THRESHOLDS[level - 2], hi = level >= MAX_LEVEL ? lo : THRESHOLDS[level - 1];
    return { xp, level, into: xp - lo, span: Math.max(1, hi - lo), max: level >= MAX_LEVEL };
  }
  // What a season gives to someone who has `xpBefore`: XP, level-ups and coins.
  function reward(xpBefore, s, games) {
    const x = xpFor(s, games), a = levelOf(xpBefore), b = levelOf(xpBefore + x.xp);
    const lvCoins = cumCoins(b) - cumCoins(a), coins = seasonCoins(x.xp) + lvCoins;
    return { xp: x.xp, parts: x.parts, coins, seasonCoins: seasonCoins(x.xp), levelCoins: lvCoins, from: a, to: b };
  }

  // ---- Cosmetics: appearance only, nothing here changes how a season plays. ----
  const SLOTS = [
    { id: 'court', name: 'Court', hint: 'Live court and shot chart' },
    { id: 'frame', name: 'Card frame', hint: 'Border of your player cards' },
    { id: 'title', name: 'Title', hint: 'Shown next to your name' },
    { id: 'namefx', name: 'Name style', hint: 'Color of your name' },
    { id: 'fx', name: 'Title celebration', hint: 'Plays when you win a title' }
  ];
  const ITEMS = [
    { id: 'court_midnight', slot: 'court', name: 'Midnight', price: 0, desc: 'The default dark court.', css: { bg: '#0d1422', line: '#4a5d82' } },
    { id: 'court_hardwood', slot: 'court', name: 'Hardwood', price: 500, desc: 'Warm parquet tones.', css: { bg: '#2a1a0c', line: '#b9844a' } },
    { id: 'court_street', slot: 'court', name: 'Streetball', price: 700, desc: 'Gray concrete, orange lines.', css: { bg: '#1c1f24', line: '#e8873a' } },
    { id: 'court_ice', slot: 'court', name: 'Ice', price: 900, desc: 'Cold blue arena.', css: { bg: '#0b1e2e', line: '#6cc4f0' } },
    { id: 'court_emerald', slot: 'court', name: 'Emerald', price: 1200, desc: 'Deep green floor.', css: { bg: '#0a2018', line: '#43c98a' } },
    { id: 'court_royal', slot: 'court', name: 'Royal', price: 1800, desc: 'Purple floor with gold lines.', css: { bg: '#1a1033', line: '#e9b949' } },
    { id: 'court_maple', slot: 'court', name: 'Maple', price: 1000, desc: 'Light maple with dark lines.', css: { bg: '#3a2914', line: '#f1d9a6' } },
    { id: 'court_sunset', slot: 'court', name: 'Sunset', price: 1300, desc: 'Dusk red floor, coral lines.', css: { bg: '#2a1220', line: '#ff8a5c' } },
    { id: 'court_neon', slot: 'court', name: 'Neon', price: 1600, lv: 10, desc: 'Black floor, pink neon lines.', css: { bg: '#0b0a18', line: '#ff4fd8' } },
    { id: 'court_retro', slot: 'court', name: 'Retro', price: 2000, lv: 15, desc: 'Teal floor, yellow lines. Pure 80s.', css: { bg: '#0d2a2c', line: '#f5c84b' } },
    { id: 'court_obsidian', slot: 'court', name: 'Obsidian', price: 3000, lv: 25, desc: 'Jet black floor, gold lines.', css: { bg: '#08080a', line: '#d4af37' } },
    { id: 'frame_none', slot: 'frame', name: 'Classic', price: 0, desc: 'The default border.', css: { c: '' } },
    { id: 'frame_amber', slot: 'frame', name: 'Amber', price: 300, desc: 'Amber border.', css: { c: '#ffb627' } },
    { id: 'frame_ice', slot: 'frame', name: 'Ice', price: 500, desc: 'Ice-blue border.', css: { c: '#6cc4f0' } },
    { id: 'frame_emerald', slot: 'frame', name: 'Emerald', price: 700, desc: 'Green border.', css: { c: '#43c98a' } },
    { id: 'frame_crimson', slot: 'frame', name: 'Crimson', price: 900, desc: 'Red border.', css: { c: '#ff5f6d' } },
    { id: 'frame_gold', slot: 'frame', name: 'Gold', price: 1500, desc: 'Bright gold border.', css: { c: '#ffd36b' } },
    { id: 'frame_silver', slot: 'frame', name: 'Silver', price: 400, desc: 'Clean silver border.', css: { c: '#c9d3e0' } },
    { id: 'frame_teal', slot: 'frame', name: 'Teal', price: 600, desc: 'Teal border.', css: { c: '#2dd4bf' } },
    { id: 'frame_violet', slot: 'frame', name: 'Violet', price: 800, desc: 'Violet border.', css: { c: '#a78bfa' } },
    { id: 'frame_rose', slot: 'frame', name: 'Rose', price: 1000, desc: 'Rose border.', css: { c: '#ff8fb1' } },
    { id: 'frame_platinum', slot: 'frame', name: 'Platinum', price: 2200, lv: 20, desc: 'Pale platinum border.', css: { c: '#e8e6df' } },
    { id: 'frame_diamond', slot: 'frame', name: 'Diamond', price: 3500, lv: 30, desc: 'Icy diamond border.', css: { c: '#b9f2ff' } },
    { id: 'title_none', slot: 'title', name: 'No title', price: 0, desc: 'Just your name.', text: '' },
    { id: 'title_rookie', slot: 'title', name: 'Rookie Coach', price: 150, desc: 'Everyone starts somewhere.', text: 'Rookie Coach' },
    { id: 'title_gaffer', slot: 'title', name: 'The Gaffer', price: 300, desc: 'Old-school boss.', text: 'The Gaffer' },
    { id: 'title_scout', slot: 'title', name: 'Master Scout', price: 500, desc: 'Sees talent early.', text: 'Master Scout' },
    { id: 'title_zone', slot: 'title', name: 'Zone Breaker', price: 700, desc: 'Always has an answer.', text: 'Zone Breaker' },
    { id: 'title_architect', slot: 'title', name: 'The Architect', price: 1000, desc: 'Builds rosters, not teams.', text: 'The Architect' },
    { id: 'title_sixth', slot: 'title', name: 'Sixth Man', price: 250, desc: 'Comes off the bench, changes the game.', text: 'Sixth Man' },
    { id: 'title_clipboard', slot: 'title', name: 'Clipboard Genius', price: 400, desc: 'Draws it up in the timeout.', text: 'Clipboard Genius' },
    { id: 'title_smallball', slot: 'title', name: 'Small Ball', price: 450, desc: 'Five shooters, no center.', text: 'Small Ball' },
    { id: 'title_defense', slot: 'title', name: 'Defense First', price: 450, desc: 'Wins it with stops.', text: 'Defense First' },
    { id: 'title_general', slot: 'title', name: 'Floor General', price: 600, desc: 'Runs the show.', text: 'Floor General' },
    { id: 'title_iron', slot: 'title', name: 'Iron Coach', price: 800, desc: 'Never misses a game.', text: 'Iron Coach' },
    { id: 'title_professor', slot: 'title', name: 'The Professor', price: 900, desc: 'Studies every matchup.', text: 'The Professor' },
    { id: 'title_mastermind', slot: 'title', name: 'Mastermind', price: 1500, lv: 15, desc: 'Three moves ahead.', text: 'Mastermind' },
    { id: 'title_hof', slot: 'title', name: 'Hall of Famer', price: 3000, lv: 30, desc: 'A career worth a plaque.', text: 'Hall of Famer' },
    // No longer sold: perfect-season titles are now earned (achievements below). Players who bought it keep it.
    { id: 'title_unbeaten', slot: 'title', name: 'Unbeaten', price: 2500, retired: true, desc: 'For the ones who dream of 82-0.', text: 'Unbeaten' },
    // Earned only through achievements (price null, never sold).
    { id: 'title_champion', slot: 'title', name: 'Champion', price: null, ach: 'first_title', desc: 'Win a title.', text: 'Champion' },
    { id: 'title_sweeper', slot: 'title', name: 'Sweeper', price: null, ach: 'sweep', desc: 'Win a title without a playoff loss.', text: 'Sweeper' },
    { id: 'title_70', slot: 'title', name: '70-Win Club', price: null, ach: 'win70', desc: 'A 70-win NBA or 32-win EuroLeague season.', text: '70-Win Club' },
    { id: 'title_rings', slot: 'title', name: 'Ring Collector', price: null, ach: 'titles10', desc: 'Win 10 titles.', text: 'Ring Collector' },
    { id: 'title_hardway', slot: 'title', name: 'The Hard Way', price: null, ach: 'hard_titles5', desc: 'Win 5 titles in Hard mode.', text: 'The Hard Way' },
    { id: 'title_dynasty', slot: 'title', name: 'Dynasty', price: null, ach: 'titles25', desc: 'Win 25 titles.', text: 'Dynasty' },
    { id: 'title_legend', slot: 'title', name: 'Coaching Legend', price: null, ach: 'seasons200', desc: 'Finish 200 seasons.', text: 'Coaching Legend' },
    { id: 'title_820', slot: 'title', name: '82-0', price: null, ach: 'perfect_nba', desc: 'Go 82-0 in an NBA season.', text: '82-0' },
    { id: 'title_380', slot: 'title', name: '38-0', price: null, ach: 'perfect_el', desc: 'Go 38-0 in a EuroLeague season.', text: '38-0' },
    { id: 'title_perfect', slot: 'title', name: 'Perfect', price: null, ach: 'perfect_year', desc: 'No loss all year, playoffs included.', text: 'Perfect' },
    { id: 'namefx_none', slot: 'namefx', name: 'White', price: 0, desc: 'The default name color.', css: { c: '' } },
    { id: 'namefx_amber', slot: 'namefx', name: 'Amber', price: 300, desc: 'Amber name.', css: { c: '#ffb627' } },
    { id: 'namefx_ice', slot: 'namefx', name: 'Ice', price: 500, desc: 'Ice-blue name.', css: { c: '#7fd0f5' } },
    { id: 'namefx_mint', slot: 'namefx', name: 'Mint', price: 700, desc: 'Mint-green name.', css: { c: '#5de3a5' } },
    { id: 'namefx_flame', slot: 'namefx', name: 'Flame', price: 1200, desc: 'Orange-to-gold gradient.', css: { c: 'linear-gradient(90deg,#ff7a1a,#ffd36b)' } },
    { id: 'namefx_violet', slot: 'namefx', name: 'Violet', price: 600, desc: 'Violet name.', css: { c: '#b69cff' } },
    { id: 'namefx_rose', slot: 'namefx', name: 'Rose', price: 700, desc: 'Rose name.', css: { c: '#ff8fb1' } },
    { id: 'namefx_silver', slot: 'namefx', name: 'Silver', price: 800, desc: 'Silver name.', css: { c: '#d7dee8' } },
    { id: 'namefx_ocean', slot: 'namefx', name: 'Ocean', price: 1400, lv: 10, desc: 'Blue-to-mint gradient.', css: { c: 'linear-gradient(90deg,#3ad1ff,#5de3a5)' } },
    { id: 'namefx_gold', slot: 'namefx', name: 'Gold', price: 2200, lv: 20, desc: 'Shining gold gradient.', css: { c: 'linear-gradient(90deg,#ffb627,#fff1b8,#ffb627)' } },
    { id: 'namefx_aurora', slot: 'namefx', name: 'Aurora', price: 3200, lv: 35, desc: 'Violet, teal and green.', css: { c: 'linear-gradient(90deg,#b69cff,#3ad1ff,#5de3a5)' } },
    { id: 'fx_confetti', slot: 'fx', name: 'Confetti', price: 0, desc: 'Light confetti in team colors.', css: { kind: 'confetti', colors: ['#ffb627', '#ff7a1a', '#ffffff', '#6cc4f0'] } },
    { id: 'fx_gold', slot: 'fx', name: 'Gold Rain', price: 800, desc: 'Gold flakes falling slowly.', css: { kind: 'confetti', colors: ['#ffd36b', '#ffb627', '#fff1b8', '#d4af37'] } },
    { id: 'fx_streamers', slot: 'fx', name: 'Streamers', price: 1200, desc: 'Long ribbons from the top.', css: { kind: 'streamers', colors: ['#ffb627', '#ff7a1a', '#43c98a', '#6cc4f0', '#ff5f6d'] } },
    { id: 'fx_fireworks', slot: 'fx', name: 'Fireworks', price: 2000, lv: 15, desc: 'Bursts of light over the screen.', css: { kind: 'fireworks', colors: ['#ffd36b', '#ff7a1a', '#6cc4f0', '#ff4fd8', '#5de3a5'] } }
  ];
  const byId = {}; ITEMS.forEach(i => { byId[i.id] = i; });
  const DEFAULTS = { court: 'court_midnight', frame: 'frame_none', title: 'title_none', namefx: 'namefx_none', fx: 'fx_confetti' };

  // ---- Achievements: earned once, from verified seasons only (the server counts them from its own runs). ----
  // `st` is the server's tally of the player's verified seasons (see achStats in lib/store.js), plus `sweep` (1 when a title
  // was won without a playoff loss). Each one gives coins once; some also give a title that is never sold.
  // EuroLeague win marks scale like the season awards: round(N * 38 / 82).
  const ELW = n => Math.round(n * 38 / 82);
  const best = (st, n) => Math.max(Math.min(1, st.nbaBest / n), Math.min(1, st.elBest / ELW(n)));
  const cnt = (v, n) => ({ cur: Math.min(v, n), max: n });
  const ACH = [
    { id: 'first_season', tier: 1, name: 'Opening Night', desc: 'Finish your first season.', coins: 50, prog: st => cnt(st.seasons, 1) },
    { id: 'playoffs', tier: 1, name: 'Playoff Bound', desc: 'Make the playoffs.', coins: 50, prog: st => cnt(st.playoffs, 1) },
    { id: 'hard_season', tier: 1, name: 'No Peeking', desc: 'Finish a season drafted in Hard mode.', coins: 75, prog: st => cnt(st.hardSeasons, 1) },
    { id: 'both_leagues', tier: 1, name: 'Globetrotter', desc: 'Finish a season in the NBA and one in the EuroLeague.', coins: 100, prog: st => cnt((st.nba > 0 ? 1 : 0) + (st.el > 0 ? 1 : 0), 2) },
    { id: 'first_title', tier: 1, name: 'Champion', desc: 'Win a title.', coins: 150, title: 'title_champion', prog: st => cnt(st.titles, 1) },
    { id: 'seasons10', tier: 2, name: 'Regular', desc: 'Finish 10 seasons.', coins: 150, prog: st => cnt(st.seasons, 10) },
    { id: 'win60', tier: 2, name: '60-Win Club', desc: 'Win 60 NBA games or 28 EuroLeague games in a season.', coins: 150, prog: st => ({ cur: Math.floor(100 * best(st, 60)), max: 100, pct: true }) },
    { id: 'titles3', tier: 2, name: 'Three Rings', desc: 'Win 3 titles.', coins: 250, prog: st => cnt(st.titles, 3) },
    { id: 'decades5', tier: 2, name: 'Time Traveler', desc: 'Finish seasons in 5 different decades (decade eras).', coins: 250, prog: st => cnt(st.decades, 5) },
    { id: 'hard_title', tier: 2, name: 'Blind Faith', desc: 'Win a title after a Hard mode draft.', coins: 300, prog: st => cnt(st.hardTitles, 1) },
    { id: 'sweep', tier: 2, name: 'Clean Sweep', desc: 'Win a title without losing a playoff game.', coins: 300, title: 'title_sweeper', prog: st => cnt(st.sweep, 1) },
    { id: 'win70', tier: 3, name: '70-Win Club', desc: 'Win 70 NBA games or 32 EuroLeague games in a season.', coins: 400, title: 'title_70', prog: st => ({ cur: Math.floor(100 * best(st, 70)), max: 100, pct: true }) },
    { id: 'seasons50', tier: 3, name: 'Lifer', desc: 'Finish 50 seasons.', coins: 500, prog: st => cnt(st.seasons, 50) },
    { id: 'titles10', tier: 3, name: 'Ring Collector', desc: 'Win 10 titles.', coins: 600, title: 'title_rings', prog: st => cnt(st.titles, 10) },
    { id: 'win78', tier: 3, name: 'Almost Perfect', desc: 'Win 78 NBA games or 36 EuroLeague games in a season.', coins: 800, prog: st => ({ cur: Math.floor(100 * best(st, 78)), max: 100, pct: true }) },
    { id: 'hard_titles5', tier: 3, name: 'The Hard Way', desc: 'Win 5 titles in Hard mode.', coins: 1000, title: 'title_hardway', prog: st => cnt(st.hardTitles, 5) },
    { id: 'titles25', tier: 4, name: 'Dynasty', desc: 'Win 25 titles.', coins: 1500, title: 'title_dynasty', prog: st => cnt(st.titles, 25) },
    { id: 'seasons200', tier: 4, name: 'Coaching Legend', desc: 'Finish 200 seasons.', coins: 1500, title: 'title_legend', prog: st => cnt(st.seasons, 200) },
    { id: 'perfect_el', tier: 4, name: '38-0', desc: 'Go 38-0 in a EuroLeague regular season.', coins: 1500, title: 'title_380', prog: st => cnt(st.elBest, 38) },
    { id: 'perfect_nba', tier: 4, name: '82-0', desc: 'Go 82-0 in an NBA regular season.', coins: 2500, title: 'title_820', prog: st => cnt(st.nbaBest, 82) },
    { id: 'perfect_year', tier: 4, name: 'Perfect Year', desc: 'Go undefeated in the regular season and the playoffs.', coins: 5000, title: 'title_perfect', prog: st => cnt(st.perfectYear, 1) }
  ];
  const TIERS = ['', 'Easy', 'Medium', 'Hard', 'Legendary'];
  const achItem = id => 'ach_' + id;
  const achDone = (a, st) => { const p = a.prog(st); return p.cur >= p.max; };
  // What a player with `owned` items and the tally `st` has newly earned: [{ ach, items: [ach_x, title?] }].
  function achNew(st, owned) {
    const have = new Set(owned || []);
    return ACH.filter(a => !have.has(achItem(a.id)) && achDone(a, st)).map(a => ({ ach: a, items: [achItem(a.id)].concat(a.title ? [a.title] : []) }));
  }
  const ACH_BY = {}; ACH.forEach(a => { ACH_BY[a.id] = a; });

  return { MAX_LEVEL, THRESHOLDS, levelOf, levelCoins, cumCoins, xpFor, seasonCoins, stateOf, reward, SLOTS, ITEMS, byId, DEFAULTS, ACH, ACH_BY, TIERS, achItem, achDone, achNew, ELW };
});
