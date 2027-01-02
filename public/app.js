/* Perfect Season: UI. Depends on Engine (engine.js) and League (league.js). */
(function () {
  'use strict';
  const E = Engine, LG = League;
  const app = document.getElementById('app');
  // On a wide screen the page is only the desktop frame (shell.js) around this game in an iframe: nothing to run here.
  if (window.__SHELL) return;
  // NATIVE: inside the Android app (Capacitor). APP: the phone layout, used everywhere now (app, phone browsers and, inside the
  // desktop frame, computers). ?web=1 still opens the old website layout as a fallback.
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const APP = NATIVE || !/[?&]web=1\b/.test(location.search);
  // FRAMED: running inside the desktop frame. Sign-in and outside links must open in the whole window (Google refuses iframes).
  const FRAMED = !NATIVE && window.top !== window && /[?&]framed=1\b/.test(location.search);
  // Extra re-spins and the extra trade for watching an ad. Off for now: everyone gets the 1 free re-spin and 1 trade only.
  // Turn back on to offer them again (the server and the replay still accept them).
  const AD_BONUS = false;
  if (APP) document.body.classList.add('app');
  if (APP && !window.__loaded) {
    window.__loaded = true;
    let ld = document.getElementById('appload');
    if (!ld) {
      ld = document.createElement('div'); ld.id = 'appload';
      ld.innerHTML = '<div class="alm"><svg class="alr" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="64" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="3"/><circle class="alarc" cx="70" cy="70" r="64" fill="none" stroke="url(#alg)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="120 300"/><defs><linearGradient id="alg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB020"/><stop offset="1" stop-color="#FF6A1A"/></linearGradient></defs></svg><svg class="alb" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="alball" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFD36B"/><stop offset=".55" stop-color="#FFA81C"/><stop offset="1" stop-color="#F2790A"/></radialGradient></defs><circle cx="32" cy="32" r="27" fill="url(#alball)"/><g stroke="#0B1220" stroke-width="2.4" fill="none" stroke-linecap="round"><circle cx="32" cy="32" r="27"/><path d="M32 5v54M5 32h54M14 12c8 7 8 33 0 40M50 12c-8 7-8 33 0 40"/></g></svg></div><div class="alt"><span>PERFECT <b>SEASON</b></span></div>';
      document.body.appendChild(ld);
    }
    const t0 = window.__ldT0 || Date.now(), hide = () => { ld.classList.add('out'); setTimeout(() => ld.remove(), 500); }, done = () => { const w = NATIVE ? Math.max(0, 2400 - (Date.now() - t0)) : 0; setTimeout(function chk() { if (window.__S && window.__S.screen === 'loading' && Date.now() - t0 < 6000) return setTimeout(chk, 150); hide(); }, w); };
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done);
    setTimeout(hide, 7000);
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MIN_POOL = 60;
  const COMPS = {
    nba: { id: 'nba', name: 'NBA', file: 'data.json', minY: 1950, maxY: 2026, from: 1950, to: 2026, ticks: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2026],
      presets: [['All-Time', 1950, 2026], ['1950s', 1950, 1959], ['1960s', 1960, 1969], ['1970s', 1970, 1979], ['1980s', 1980, 1989], ['1990s', 1990, 1999], ['2000s', 2000, 2009], ['2010s', 2010, 2019], ['2020s', 2020, 2026]] },
    el: { id: 'el', name: 'EuroLeague', file: 'data-el.json', minY: 2000, maxY: 2026, from: 2000, to: 2026, ticks: [2000, 2005, 2010, 2015, 2020, 2026],
      presets: [['All-Time', 2000, 2026], ['2000s', 2000, 2009], ['2010s', 2010, 2019], ['2020s', 2020, 2026]] }
  };
  const CF = () => COMPS[S.comp || 'nba'];
  const RL = () => E.RULES[S.comp || 'nba'];
  const TEMPO_I = { slow: ['Slow', 'Fewer possessions and less fatigue. More variance, which helps the underdog.'], normal: ['Normal', 'Balanced pace and fatigue.'], fast: ['Fast', 'More possessions, which favors the better team. Costs stamina and turnovers.'], push: ['Push', 'Maximum pace. Wears players down and risks turnovers. Use it when chasing a lead.'] };
  const OFF_I = { balanced: ['Balanced', 'No bonus and no penalty.'], inside: ['Inside', 'Feeds the post and cuts your threes. Pays off with strong rebounders and shot blockers.'], threes: ['Threes', 'More three-point attempts. Works only with real shooters on the floor.'], ballmove: ['Ball movement', 'Spreads shots and adds assists. Best with strong passers.'], iso: ['Isolation', 'Your star takes over. Only worth it with a truly dominant scorer; otherwise it costs you.'] };
  const DEF_I = { man: ['Man', 'Standard defense.'], zone: ['Zone', 'Protects the paint and cuts fouls, but gives up threes. Best with shot blockers.'], press: ['Press', 'More steals and turnovers. Pays off with active hands; tires your players and gives easier shots when beaten.'] };
  const AUTO_D = { auto: 'The coach manages rotations and fatigue for you, including foul trouble and garbage time.', forced: 'Players are only replaced when they foul out or are exhausted. You control everything else.', manual: 'No automatic substitutions at all. Fouled-out players are still removed.' };
  const AUTO_I = { auto: 'Automatic', forced: 'Forced only', manual: 'Manual' };

  const S = {
    screen: 'loading', comp: 'nba', cache: {}, from: 1950, to: 2026, hard: false, teams: [], pool: [], D: null, user: null, plan: null, L: null, G: null, live: null,
    acct: null, runs: [], board: [], saved: false, teamName: (() => { try { return (localStorage.getItem('ps_tname') || '').trim().slice(0, 24) || 'My Team'; } catch (e) { return 'My Team'; } })(), coachBack: 'hub', revealed: false
  };

  // ---------- helpers ----------
  const pct = v => (v == null || v === 0) ? '--' : (v * 100).toFixed(1);
  const dec = v => v == null ? '--' : v.toFixed(1);
  const od = v => Math.min(99, Math.round(55 + (v - 30) * 0.62));
  // Player rating = game-score rating plus a production bonus (points + rebounds + assists + stocks relative to
  // the season, and averaging a triple-double), applied once at load so the simulation and the number on screen
  // agree. The display adds a stretch at the top so MVP-level seasons reach the mid and high 90s.
  function dispRating(raw) {
    const el = S.comp === 'el';
    if (el) raw += 3;                  // rated against EuroLeague, not NBA, statistics: the typical rotation player lands in the low 70s
    let t = 55 + (raw - 30) * 0.62 + 0.30 * Math.max(0, raw - 78);
    if (t > 92) t = 92 + 8 * (1 - Math.exp(-(t - 92) / 9));
    if (el && t > 88) t = 88 + 7 * (1 - Math.exp(-(t - 88) / 7));   // the best EuroLeague seasons top out in the mid 90s
    return Math.max(0, Math.min(99, Math.round(t)));
  }
  const dp = p => dispRating(p.ovr0 != null ? p.ovr0 : p.ovr);
  const LEGACY = { 'Šampion': 'Champion', 'Sampion': 'Champion', 'Prvak': 'Champion', 'Nije u plejofu': 'Missed playoffs', 'Propustio plejof': 'Missed playoffs' };
  const trRes = s => { s = String(s == null ? '' : s); if (LEGACY[s]) return LEGACY[s]; return s.replace(/^Eliminisan:\s*/i, 'Eliminated: ').replace('Šampion', 'Champion'); };
  const ovrCls = v => v >= 90 ? 't4' : v >= 80 ? 't3' : v >= 68 ? 't2' : 't1';
  const rnd = n => Math.floor(Math.random() * n);
  const mmss = c => Math.floor(c / 60) + ':' + String(c % 60).padStart(2, '0');
  const eraLabel = () => (S.comp === 'el' ? 'EuroLeague ' : '') + ((S.from === CF().minY && S.to === CF().maxY) ? 'All-Time' : S.from + '-' + S.to);
  // Real club colours [primary, secondary] by franchise code. Colours only: no logos.
  const CLUB = {
    ATL: ['#E03A3E', '#C1D32F'], BOS: ['#007A33', '#BA9653'], BRK: ['#4A5568', '#FFFFFF'], NJN: ['#1F4E9E', '#CD1041'], NYN: ['#1F4E9E', '#CD1041'],
    CHA: ['#1D6FA5', '#F26B21'], CHH: ['#00778B', '#5B2C86'], CHO: ['#00788C', '#5B2C86'], CHI: ['#CE1141', '#111111'],
    CLE: ['#860038', '#FDBB30'], DAL: ['#00538C', '#B8C4CA'], DEN: ['#1B3A6B', '#FEC524'], DET: ['#C8102E', '#1D42BA'], FTW: ['#C8102E', '#1D42BA'],
    GSW: ['#1D428A', '#FFC72C'], SFW: ['#1D428A', '#FFC72C'], PHW: ['#1D428A', '#FFC72C'], HOU: ['#CE1141', '#C4CED4'], SDR: ['#CE1141', '#C4CED4'],
    IND: ['#002D62', '#FDBB30'], LAC: ['#C8102E', '#1D428A'], SDC: ['#C8102E', '#1D428A'], BUF: ['#2B6CB0', '#F58426'],
    LAL: ['#552583', '#FDB927'], MNL: ['#552583', '#FDB927'], MEM: ['#5D76A9', '#12173F'], VAN: ['#00A0A8', '#8B2332'],
    MIA: ['#98002E', '#F9A01B'], MIL: ['#00471B', '#EEE1C6'], MLH: ['#C8102E', '#1D428A'], MIN: ['#236192', '#78BE20'],
    NOH: ['#00A3AD', '#F9A01B'], NOK: ['#00A3AD', '#F9A01B'], NOP: ['#0C2340', '#C8102E'], NOJ: ['#4B2E83', '#F2B100'],
    NYK: ['#006BB6', '#F58426'], OKC: ['#007AC1', '#EF3B24'], ORL: ['#0077C0', '#C4CED4'], PHI: ['#006BB6', '#ED174C'], SYR: ['#1E5BA8', '#ED174C'],
    PHO: ['#1D1160', '#E56020'], POR: ['#E03A3E', '#111111'], SAC: ['#5A2D81', '#63727A'], KCK: ['#C8102E', '#1D428A'], KCO: ['#C8102E', '#1D428A'],
    CIN: ['#1D428A', '#C8102E'], ROC: ['#1D428A', '#C8102E'], SAS: ['#8A8D8F', '#1C1C1C'], SEA: ['#00653A', '#FFC200'], TOR: ['#CE1141', '#B4975A'],
    UTA: ['#3E2680', '#F9A01B'], WAS: ['#002B5C', '#E31837'], WSB: ['#CE1141', '#002B5C'], BAL: ['#C8102E', '#002B5C'], CAP: ['#C8102E', '#002B5C'],
    BLB: ['#8E1A2D', '#E5B73B'], CHP: ['#005EB8', '#C8102E'], CHZ: ['#005EB8', '#C8102E'], STL: ['#C8102E', '#1D428A']
  };
  // Real EuroLeague club colours [primary, secondary]. Colours only: no logos.
  const CLUB_EL = {
    AEK: ['#FFD500', '#111111'], ARI: ['#FFD200', '#111111'], ASV: ['#00A651', '#FFFFFF'], AVE: ['#0B6B3A', '#FFFFFF'], BAM: ['#C8102E', '#FFFFFF'],
    BAR: ['#A50044', '#004D98'], BAS: ['#0A2A6C', '#C8102E'], BER: ['#FFD500', '#0D2C6C'], BES: ['#2A2A2A', '#FFFFFF'], BIL: ['#0057A8', '#FFFFFF'],
    BUD: ['#0060AA', '#FFFFFF'], CAN: ['#FFD100', '#003A8F'], CED: ['#F58220', '#1A1A1A'], LJU: ['#00873E', '#FFFFFF'], CIB: ['#0A4DA2', '#FFFFFF'],
    CSK: ['#D5002B', '#003C7F'], DAR: ['#003A70', '#FFFFFF'], DYR: ['#00A3E0', '#1C2A5A'], FOR: ['#0A3D91', '#FFFFFF'], GAL: ['#A90432', '#FDB913'],
    HTA: ['#D71920', '#FFFFFF'], JER: ['#D71920', '#FFFFFF'], IST: ['#1B3F94', '#FFFFFF'], MAD: ['#F5F5F5', '#00529F'], MAL: ['#00843D', '#1F3A93'],
    MCO: ['#D6001C', '#FFFFFF'], MIL: ['#D6001C', '#FFFFFF'], MUN: ['#DC052D', '#0066B2'], OLY: ['#E2001A', '#FFFFFF'], PAM: ['#FF6A00', '#111111'],
    PAN: ['#0B6B3A', '#FFFFFF'], PAO: ['#2A2A2A', '#FFFFFF'], PAR: ['#2A2A2A', '#FFFFFF'], PRS: ['#0A2A5C', '#E30613'], RED: ['#E4002B', '#FFFFFF'],
    ROM: ['#2A2A2A', '#FFFFFF'], VIR: ['#2A2A2A', '#FFFFFF'], SIE: ['#0A7A3C', '#FFFFFF'], TEL: ['#FFD100', '#0057B8'], TRE: ['#00843D', '#FFFFFF'],
    ULK: ['#FFD100', '#0A2A6C'], UNK: ['#0B6B3A', '#FFFFFF'], ZAL: ['#00843D', '#FFFFFF'], SAS: ['#0A4DA2', '#FFFFFF'], PES: ['#C8102E', '#FFFFFF'],
    DYN: ['#0057B8', '#FFFFFF'], KHI: ['#0A3C7D', '#F9A01B']
  };
  const hashOf = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function hexHsl(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, sat = 0;
    if (d) { sat = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    return [Math.round(h), Math.round(sat * 100), Math.round(l * 100)];
  }
  const hslS = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
  // Returns { h, a: primary (hsl, never too dark), d: darker primary, b: secondary (hsl), hex: [primary, secondary] }
  const _cc = {};
  function clubCols(tm) {
    tm = String(tm || '?');
    const ck = S.comp + ':' + tm, TAB = S.comp === 'el' ? CLUB_EL : CLUB;
    if (_cc[ck]) return _cc[ck];
    let pri, sec;
    if (TAB[tm]) { pri = hexHsl(TAB[tm][0]); sec = hexHsl(TAB[tm][1]); }
    else { const h = hashOf(tm) % 360; pri = [h, 60, 40]; sec = [(h + 40) % 360, 75, 62]; }
    const L = Math.min(Math.max(pri[2], 30), 70), S2 = pri[1] < 10 ? pri[1] : Math.max(pri[1], 38);
    const o = { h: pri[0], a: hslS(pri[0], S2, L), d: hslS(pri[0], S2, Math.max(16, L - 14)), b: hslS(sec[0], sec[1], Math.max(sec[2], 34)), l: pri[2] };
    return (_cc[ck] = o);
  }
  const hueOf = key => clubCols(key).h;
  const clubStyle = tm => { const c = clubCols(tm); return `--c1:${c.a};--c2:${c.b};--c0:${c.d}`; };
  function crest(tm, size) {
    tm = String(tm || '?').slice(0, 4); size = size || 28;
    const cc = clubCols(tm), h = hashOf(tm), pat = h % 5;
    const c1 = cc.d, c2 = cc.a, c3 = cc.b, ed = cc.b;
    const id = 'cr' + h.toString(36) + size;
    const shield = 'M16 1 30 6v12c0 9-7 15-14 17C9 33 2 27 2 18V6z';
    const deco = [
      `<path d="M2 6 16 1l14 5v6H2z" fill="${c2}"/><path d="M2 12h28v3H2z" fill="${c3}"/>`,
      `<path d="M16 1 30 6v12c0 9-7 15-14 17z" fill="${c2}"/>`,
      `<path d="M2 14 16 8l14 6v4L16 12 2 18z" fill="${c3}"/><path d="M2 6 16 1l14 5v3L16 4 2 9z" fill="${c2}"/>`,
      `<circle cx="16" cy="19" r="11" fill="${c2}"/><path d="M5 19h22M16 8v22" stroke="${c3}" stroke-width="1.1" fill="none"/>`,
      `<path d="M2 6 16 1l14 5v5H2z" fill="${c3}"/><path d="M8 11l8 5 8-5v4l-8 5-8-5z" fill="${c2}"/>`
    ][pat];
    return `<svg class="crest" width="${size}" height="${Math.round(size * 1.12)}" viewBox="0 0 32 36" aria-hidden="true"><defs><clipPath id="${id}"><path d="${shield}"/></clipPath></defs><path d="${shield}" fill="${c1}"/><g clip-path="url(#${id})">${deco}</g><path d="${shield}" fill="none" stroke="${ed}" stroke-width="1.6"/><text x="16" y="${pat === 3 ? 23.5 : 26}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${tm.length > 3 ? 8.5 : 11}" fill="#fff" stroke="rgba(0,0,0,.6)" stroke-width=".9" paint-order="stroke">${esc(tm)}</text></svg>`;
  }
  // Well-known jersey numbers (a player's most iconic number; [number, {TM: number}] when it changed by team).
  // Everyone not listed gets a number generated from the name, because the dataset has no jersey numbers.
  const NUMS_SRC = {
    'Michael Jordan': 23, 'LeBron James': [23, { MIA: 6 }], 'Kobe Bryant': [24, { _to2006: 8 }], 'Kareem Abdul-Jabbar': 33, 'Magic Johnson': 32, 'Larry Bird': 33, 'Julius Erving': 6,
    'Wilt Chamberlain': 13, 'Bill Russell': 6, 'Oscar Robertson': [1, { CIN: 14 }], 'Jerry West': 44, 'Elgin Baylor': 22, 'John Havlicek': 17, 'Rick Barry': 24, 'Pete Maravich': [7, { ATL: 44 }],
    'Walt Frazier': 10, 'Willis Reed': 19, 'Dave Cowens': 18, 'Bob Cousy': 14, 'Bob Pettit': 9, 'Dolph Schayes': 4, 'George Mikan': 99, 'Nate Thurmond': 42, 'Elvin Hayes': 11, 'Wes Unseld': 41,
    'Moses Malone': 2, 'George Gervin': 44, 'David Thompson': 33, 'Bob McAdoo': 11, 'Bill Walton': 32, 'Artis Gilmore': 53, 'Bernard King': 30, 'Alex English': 2, 'Adrian Dantley': 4,
    'Isiah Thomas': 11, 'Joe Dumars': 4, 'Dennis Rodman': [10, { CHI: 91, LAL: 73, DAL: 70 }], 'Bill Laimbeer': 40, 'Clyde Drexler': 22, 'Patrick Ewing': 33, 'Hakeem Olajuwon': 34,
    'David Robinson': 50, 'Karl Malone': 32, 'John Stockton': 12, 'Charles Barkley': [34, { HOU: 4 }], 'Scottie Pippen': 33, "Shaquille O'Neal": [34, { ORL: 32, MIA: 32 }],
    'Tim Duncan': 21, 'Kevin Garnett': 21, 'Paul Pierce': 34, 'Ray Allen': 20, 'Allen Iverson': 3, 'Steve Nash': 13, 'Dirk Nowitzki': 41, 'Vince Carter': 15, 'Tracy McGrady': 1,
    'Grant Hill': 33, 'Jason Kidd': 5, 'Gary Payton': 20, 'Reggie Miller': 31, 'Chris Webber': 4, 'Dikembe Mutombo': 55, 'Alonzo Mourning': 33, 'Penny Hardaway': 1, 'Anfernee Hardaway': 1,
    'Shawn Kemp': 40, 'Dominique Wilkins': 21, 'Kevin McHale': 32, 'Robert Parish': '00', 'Dennis Johnson': 3, 'James Worthy': 42, 'Byron Scott': 4, 'Kevin Johnson': 7, 'Mark Price': 25,
    'Mitch Richmond': 2, 'Tim Hardaway': 10, 'Chris Mullin': 17, 'Detlef Schrempf': 11, 'Rod Strickland': 1, 'Brad Daugherty': 43, 'Ron Harper': 9, 'Toni Kukoc': 7, 'Horace Grant': 54,
    'Dwyane Wade': 3, 'Chris Bosh': 1, 'Carmelo Anthony': 7, 'Chris Paul': 3, 'Deron Williams': 8, 'Dwight Howard': 12, 'Kevin Durant': [35, { BRK: 7, PHO: 35, HOU: 7 }],
    'Russell Westbrook': 0, 'Stephen Curry': 30, 'Klay Thompson': 11, 'Draymond Green': 23, 'James Harden': 13, 'Kawhi Leonard': 2, 'Paul George': 13,
    'Anthony Davis': [3, { NOP: 23, NOH: 23 }], 'Damian Lillard': 0, 'Kyrie Irving': [11, { CLE: 2 }], 'Giannis Antetokounmpo': 34, 'Nikola Jokic': 15, 'Joel Embiid': 21, 'Luka Doncic': 77,
    'Jayson Tatum': 0, 'Jimmy Butler': 22, 'Devin Booker': 1, 'Donovan Mitchell': 45, 'Trae Young': 11, 'Ja Morant': 12, 'Zion Williamson': 1, 'Anthony Edwards': 5,
    'Shai Gilgeous-Alexander': 2, 'Jalen Brunson': [11, { DAL: 13 }], 'Karl-Anthony Towns': 32, 'Bam Adebayo': 13, 'Kevin Love': 0, 'LaMarcus Aldridge': 12, 'Blake Griffin': 32,
    'DeMar DeRozan': 10, 'Kyle Lowry': 7, 'Rudy Gobert': 27, 'Victor Wembanyama': 1, 'Tyrese Haliburton': 0, 'Domantas Sabonis': 11, "De'Aaron Fox": 5, 'Pascal Siakam': 43,
    'Ben Simmons': 25, 'Kemba Walker': 15, 'John Wall': 2, 'Derrick Rose': 1, 'Rajon Rondo': 9, 'Manu Ginobili': 20, 'Tony Parker': 9, 'Pau Gasol': 16, 'Marc Gasol': 33, 'Yao Ming': 11,
    "Amar'e Stoudemire": 1, 'Joe Johnson': 2, 'Gilbert Arenas': 0, 'Baron Davis': 1, 'Ben Wallace': 3, 'Chauncey Billups': 1, 'Rasheed Wallace': 30, 'Richard Hamilton': 32,
    'Tayshaun Prince': 22, 'Andre Iguodala': 9, 'Andrew Wiggins': 22, 'Vlade Divac': 21, 'Peja Stojakovic': 16, 'Drazen Petrovic': 3, 'Sidney Moncrief': 4, 'Maurice Cheeks': 10,
    'Larry Nance': 22, 'Terry Cummings': 34, 'Michael Cooper': 21, 'Jack Sikma': 43, 'Tom Chambers': 24, 'Dale Ellis': 3
  };
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const NUMS = {}; Object.keys(NUMS_SRC).forEach(k => { NUMS[norm(k)] = NUMS_SRC[k]; });
  function jerseyNum(name, tm, season) {
    const v = NUMS[norm(name)];
    if (v == null) return String(hashOf(name) % 100);
    if (!Array.isArray(v)) return String(v);
    const o = v[1] || {};
    if (o._to2006 != null && season && season <= 2006) return String(o._to2006);
    return String(o[tm] != null ? o[tm] : v[0]);
  }
  // Player card mark: a team-colour jersey with a number and a rarity trim driven by the displayed rating.
  // Geometric art only: no likeness of any real person.
  function avatar(name, tm, size, ovr, pos, season) {
    size = size || 40;
    const cc = clubCols(tm), h = hashOf(name), num = jerseyNum(name, tm, season), id = 'jr' + h.toString(36) + size + String(tm).slice(0, 3);
    const tier = ovr == null ? 0 : ovr >= 90 ? 4 : ovr >= 80 ? 3 : ovr >= 68 ? 2 : 1;
    const trim = ['#8a96a8', '#c9803a', '#d3dbe6', '#ffb627', '#ffe08a'][tier];
    const body = 'M14 3h5c0 6 10 6 10 0h5c2 6 4 11 4 17v25H10V20c0-6 2-11 4-17z';
    const stripe = h % 3 === 0 ? `<rect x="10" y="30" width="28" height="3" fill="${cc.b}" opacity=".95"/>` : h % 3 === 1 ? `<rect x="10" y="3" width="4.5" height="42" fill="${cc.b}" opacity=".8"/><rect x="33.5" y="3" width="4.5" height="42" fill="${cc.b}" opacity=".8"/>` : `<path d="M10 16h28M10 19h28" stroke="${cc.b}" stroke-width="1.4" opacity=".9"/>`;
    const glow = tier === 4 ? `<path d="${body}" fill="none" stroke="#ff8a1f" stroke-width="3.4" opacity=".55"/>` : '';
    const fs = num.length > 1 ? 17 : 20;
    return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cc.a}"/><stop offset="1" stop-color="${cc.d}"/></linearGradient></defs>${glow}<path d="${body}" fill="url(#${id}g)"/><g clip-path="url(#${id})">${stripe}</g><path d="M19 3c0 6 10 6 10 0" fill="rgba(0,0,0,.35)"/><text x="24" y="${num.length > 1 ? 34 : 35}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${fs}" fill="#fff" stroke="rgba(0,0,0,.6)" stroke-width="1" paint-order="stroke">${esc(num)}</text><path d="${body}" fill="none" stroke="${trim}" stroke-width="${tier >= 3 ? 2 : 1.5}" stroke-linejoin="round"/></svg>`;
  }
  // ---------- trophies (original vector art) ----------
  function trophy(kind, label, size) {
    size = size || 48;
    const G1 = '#ffd36b', G2 = '#ffb627', G3 = '#c47a10', EDGE = '#7a4a08';
    const base = `<rect x="15" y="39" width="18" height="4" rx="1.5" fill="${G3}" stroke="${EDGE}" stroke-width=".8"/><rect x="20" y="33" width="8" height="7" fill="${G2}" stroke="${EDGE}" stroke-width=".8"/>`;
    const shapes = {
      cup: `<path d="M13 8h22v10c0 8-5 13-11 13S13 26 13 18z" fill="${G2}" stroke="${EDGE}" stroke-width="1"/><path d="M13 12H8c0 8 3 11 7 12M35 12h5c0 8-3 11-7 12" fill="none" stroke="${G2}" stroke-width="2.6"/><path d="M17 10v9c0 4 2 7 5 9" stroke="${G1}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>${base}`,
      ball: `<circle cx="24" cy="15" r="11" fill="${G2}" stroke="${EDGE}" stroke-width="1"/><path d="M13 15h22M24 4v22M16 7c4 4 4 12 0 16M32 7c-4 4-4 12 0 16" stroke="${EDGE}" stroke-width="1.1" fill="none"/><path d="M19 27l-2 8h14l-2-8z" fill="${G3}" stroke="${EDGE}" stroke-width=".8"/>${base}`,
      shield: `<path d="M24 5l15 5v11c0 9-6 15-15 19C15 36 9 30 9 21V10z" fill="${G2}" stroke="${EDGE}" stroke-width="1"/><path d="M24 10l10 3.5V21c0 6-4.5 10.5-10 13-5.500-2.500-10-7-10-13v-7.500z" fill="none" stroke="${G1}" stroke-width="1.8"/><path d="M24 15v14M18 21h12" stroke="${G1}" stroke-width="2" stroke-linecap="round"/>`,
      star: `<circle cx="24" cy="22" r="17" fill="${G3}" stroke="${EDGE}" stroke-width="1"/><path d="M24 9l3.9 8 8.8 1.2-6.4 6.1 1.6 8.7-7.9-4.2-7.9 4.2 1.6-8.7-6.4-6.1 8.8-1.2z" fill="${G1}" stroke="${EDGE}" stroke-width=".8" stroke-linejoin="round"/>`,
      clip: `<rect x="11" y="7" width="26" height="34" rx="3" fill="${G2}" stroke="${EDGE}" stroke-width="1"/><rect x="18" y="4" width="12" height="7" rx="2" fill="${G3}" stroke="${EDGE}" stroke-width=".8"/><path d="M16 18h16M16 24h16M16 30h10" stroke="${G1}" stroke-width="2.2" stroke-linecap="round"/><path d="M33 29l2 2 4-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      medal: `<path d="M14 3h8l4 14h-8zM34 3h-8l-4 14h8z" fill="#e8523a" stroke="${EDGE}" stroke-width=".6"/><circle cx="24" cy="29" r="13" fill="${G2}" stroke="${EDGE}" stroke-width="1"/><circle cx="24" cy="29" r="9.5" fill="none" stroke="${G1}" stroke-width="1.4"/><text x="24" y="32.5" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${label && label.length > 2 ? 8.5 : 10}" fill="#4a2c05">${esc(label || '')}</text>`
    };
    return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${shapes[kind] || shapes.cup}</svg>`;
  }
  async function shopOp(op, item) {
    try {
      const r = await api('/api/shop', { method: 'POST', body: JSON.stringify({ op, item }) }); setProg({ ...r.prog, ach: S.prog && S.prog.ach });
      if (op === 'buy' && PG.byId[item]) toast(`${PG.byId[item].name} is yours. Equip it in My items.`);
    }
    catch (e) { /* not enough coins or already owned: the screen below shows the real state */ try { const me = await api('/api/me'); if (me.prog) setProg(me.prog); } catch (e2) { } }
    if (S.screen === 'profile') { const y = window.scrollY; render(); window.scrollTo(0, y); }
  }
  const tellFrame = () => { if (FRAMED) try { window.parent.postMessage({ ps: 'screen', screen: S.screen }, location.origin); } catch (e) { } };
  if (FRAMED) document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '';
    if (/^\/api\/auth\//.test(h) || /^mailto:/.test(h)) { e.preventDefault(); window.top.location.href = a.href; }
  }, true);
  // Computers: the game is drawn like the phone, so hide the scroll bars (the wheel and touchpad still scroll) and let the
  // mouse drag rows that scroll sideways (shop, trophy case), which a mouse wheel cannot move.
  if (FRAMED) document.documentElement.classList.add('framed');
  if (!NATIVE) (() => {
    let d = null;
    const side = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return el; return null; };
    document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; const el = side(e.target); if (el) d = { el, x: e.clientX, l: el.scrollLeft, moved: false }; }, true);
    document.addEventListener('pointermove', e => {
      if (!d) return; const dx = e.clientX - d.x;
      if (!d.moved) { if (Math.abs(dx) < 6) return; d.moved = true; d.el.classList.add('dragx'); }
      d.el.scrollLeft = d.l - dx; e.preventDefault();
    }, true);
    const up = () => {
      if (!d) return; const { el, moved } = d; d = null; el.classList.remove('dragx');
      if (!moved) return;   // a drag is not a tap: swallow the click that follows it
      const k = ev => { ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', k, true); setTimeout(() => document.removeEventListener('click', k, true), 60);
    };
    document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  })();
  if (FRAMED) window.addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || e.data.ps !== 'nav' || !ACTIONS.navtab) return;
    if (S.sheet) { S.sheet = null; refreshSheet(); }
    ACTIONS.navtab({ v: e.data.v });
  });
  function go(screen) { if (FRAMED) setTimeout(tellFrame, 0); S.screen = screen; if (S.sheet && (S.sheet.startsWith('h_') || (APP && S.sheet === 'account'))) S.sheet = null; if (screen === 'prep' || screen === 'coach') S.ctab = 'lineup'; if (screen === 'hub') S.htab = S.htab || 'games'; render(); window.scrollTo(0, 0); if (screen === 'menu') menuArrive(); }
  function render() {
    if (S.screen !== 'game') stopLive();
    if (S.screen !== 'end') document.body.classList.remove('endveil');
    const lst = APP && document.querySelector('.lyr-list'), lst0 = lst ? lst.scrollTop : 0;
    app.innerHTML = (SCREENS[S.screen] || SCREENS.menu)();
    if (AFTER[S.screen]) AFTER[S.screen]();
    if (APP) { const l2 = document.querySelector('.lyr-list'); if (l2 && lst0) l2.scrollTop = lst0; renderTabs(); refreshSheet(); }
    persist();
  }
  function setPool() { S.pool = S.teams.filter(t => t.season >= S.from && t.season <= S.to); }
  function posChips(p) {
    const base = (p.elig || p.pos || '').split(',');
    const all = E.eligible(p);
    return `<span class="pos">${all.map(x => base.includes(x) ? `<b>${x}</b>` : `<i>${x}</i>`).join('')}</span>`;
  }

  // ---------- account (Google sign-in via the server, session cookie is HttpOnly) ----------
  async function api(path, opts) {
    opts = opts || {};
    const r = await fetch(path, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Requested-With': '82-0-coach' } }, opts));
    if (!r.ok) { const err = new Error('http ' + r.status); err.status = r.status; try { const j = await r.json(); err.code = j.error; err.body = j; } catch (e) { } throw err; }
    return r.json();
  }
  // ---------- progression and cosmetics (the server awards XP and coins; the client only shows them) ----------
  const PG = window.Progress;
  const COIN = '<svg class="coin" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#ffb627" stroke="#b8790a" stroke-width="1.4"/><circle cx="8" cy="8" r="4.2" fill="none" stroke="#b8790a" stroke-width="1.2"/></svg>';
  const eqItem = (eq, slot) => PG.byId[(eq || {})[slot]] || PG.byId[PG.DEFAULTS[slot]];
  const fxStyle = id => { const c = ((PG.byId[id] || {}).css || {}).c; return !c ? '' : c.startsWith('linear') ? `background:${c};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${c}`; };
  const titleOf = id => (PG.byId[id] || {}).text || '';
  function applyCosmetics() {
    const eq = S.prog && S.prog.equipped, st = document.body.style, c = eqItem(eq, 'court').css, fr = eqItem(eq, 'frame').css.c;
    st.setProperty('--cc-bg', c.bg); st.setProperty('--cc-line', c.line);
    if (fr) { st.setProperty('--frm', fr); document.body.dataset.frame = '1'; } else { st.removeProperty('--frm'); delete document.body.dataset.frame; }
    if (eqItem(eq, 'court').id !== PG.DEFAULTS.court) document.body.dataset.court = '1'; else delete document.body.dataset.court;
  }
  function setProg(p) { S.prog = p; applyCosmetics(); renderAcct(); }
  function renderAcct() {
    const el = document.getElementById('acct');
    if (APP) {
      if (S.acct) {
        const p = S.prog, eq = p && p.equipped;
        el.innerHTML = (p ? `<button class="lvbtn" data-a="profile" aria-label="Level ${p.level}"><span class="lv">Lv ${p.level}</span><span class="lvbar"><i style="width:${p.max ? 100 : Math.round(100 * p.into / p.span)}%"></i></span></button><button class="cnchip" data-a="profile" aria-label="Coins">${COIN}<span class="num">${p.coins}</span></button>` : '')
          + `<button class="nmbtn" data-a="account"><span class="nmt" style="${fxStyle(eqItem(eq, 'namefx').id)}">${esc(S.acct.name)}</span></button>`;
      } else el.innerHTML = window.Ads && Ads.native ? '<button class="btn sm pri" data-a="nativelogin">Sign in</button>' : '<a class="btn sm pri" href="/api/auth/login">Sign in</a>';
      return;
    }
    if (S.acct) {
      const p = S.prog, eq = p && p.equipped;
      const chip = p ? `<button class="lvbtn" data-a="profile" title="Level, coins and shop"><span class="lv">Lv ${p.level}</span><span class="lvbar"><i style="width:${p.max ? 100 : Math.round(100 * p.into / p.span)}%"></i></span><span class="cn">${COIN}${p.coins}</span></button>` : '';
      el.innerHTML = chip + '<b style="' + fxStyle(eqItem(eq, 'namefx').id) + '">' + esc(S.acct.name) + '</b> <button class="btn sm" data-a="logout">Sign out</button>';
    } else el.innerHTML = window.Ads && Ads.native ? '<button class="btn sm pri" data-a="nativelogin">Sign in<span class="lg"> with Google</span></button>'
      : '<a class="btn sm pri" href="/api/auth/login">Sign in<span class="lg"> with Google</span></a>';
  }
  // The device key (Android app only): get, set (a new key) or clear (null).
  function devKey(v) {
    try { if (v === undefined) return localStorage.getItem('ps_dev'); if (v) localStorage.setItem('ps_dev', v); else localStorage.removeItem('ps_dev'); } catch (e) { }
    return null;
  }
  async function initAccount() {
    // The OAuth callback may leave ?login=failed in the address bar; show it only to guests and always clean the URL.
    let loginFailed = false;
    try {
      const u = new URL(location.href);
      if (u.searchParams.has('login')) { loginFailed = u.searchParams.get('login') === 'failed'; u.searchParams.delete('login'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); }
    } catch (e) { }
    try {
      let me = await api('/api/me');
      // Android app: the session cookie can be lost when the app is closed right after signing in. The device key brings the session back.
      if (me && !me.user && NATIVE && devKey()) {
        try { const r = await api('/api/auth/native', { method: 'POST', body: JSON.stringify({ device: devKey() }) }); devKey(r && r.device); me = await api('/api/me'); }
        catch (e) { if (e && e.status === 401) devKey(null); }
      }
      if (me && me.user) { S.acct = { id: me.user.id, name: me.user.name, nameSet: me.user.nameSet }; if (me.user.testAds && window.Ads && Ads.setTest) Ads.setTest(true); ranksReset(); if (me.prog) { S.prog = me.prog; const an = me.prog.achNew; if (an && an.length) setTimeout(() => achToast(an), 2800); } }
      if (me && me.user && NATIVE && !devKey()) api('/api/auth/native', { method: 'POST', body: JSON.stringify({ key: true }) }).then(r => devKey(r && r.device)).catch(() => { });
    } catch (e) { /* guest or no backend */ }
    applyCosmetics(); renderAcct();
    if (loginFailed && !S.acct) { const el = document.getElementById('acct'); if (el) el.insertAdjacentHTML('afterbegin', '<span class="lf">Sign-in failed, try again. </span>'); }
    loadProfile(true);                       // cached copy paints at once, fresh data replaces it when it arrives
    if (S.screen === 'menu') { render(); menuArrive(); }
  }
  // Small stale-while-revalidate cache for the leaderboard and the player's own runs, so the menu never waits on the network.
  const cget = k => { try { return JSON.parse(localStorage.getItem('ps_' + k)) } catch (e) { return null } };
  const cset = (k, v) => { try { localStorage.setItem('ps_' + k, JSON.stringify(v)) } catch (e) { } };
  async function loadProfile(bg) {
    const bk = 'board_' + S.comp, rk = 'runs_' + (S.acct ? S.acct.id : '') + '_' + S.comp;
    if (bg) { const cb = cget(bk); if (cb) S.board = cb; if (S.acct) { const cr = cget(rk); if (cr) S.runs = cr; } }
    const job = (async () => {
      try { S.board = (await api('/api/leaderboard?comp=' + S.comp)).board || []; cset(bk, S.board); } catch (e) { if (!S.board) S.board = []; }
      if (!S.acct) { S.runs = []; return; }
      try { S.runs = (await api('/api/runs')).runs || []; cset(rk, S.runs); } catch (e) { if (!S.runs) S.runs = []; }
    })();
    if (!bg) return job;
    job.then(() => { if (S.screen === 'menu' || S.screen === 'ranks' || S.screen === 'profile') render(); });
  }
  // Sends only the decisions made during the season. The server replays them and the result shown afterwards is the server's.
  async function submitRun() {
    if (!S.acct) return { state: 'guest' };
    if (!S.D || !S.D.id) return { state: 'local' };
    // A weak connection or a server hiccup should not cost the season: try a few times before giving up.
    // The server accepts a season only once, so an answer lost on the way back shows up as "dup" (already saved).
    const body = JSON.stringify({ id: S.D.id, log: S.SE.log });
    for (let k = 0; ; k++) {
      try {
        const r = await api('/api/runs', { method: 'POST', body });
        if (r.reward && S.prog) setProg({ ...S.prog, ...r.reward.state, coins: r.reward.coinsTotal });
        loadProfile(); refreshMe(); ranksReset();
        return { state: 'saved', summary: r.summary, reward: r.reward };
      } catch (e) {
        const st = e && e.status;
        if (st === 409) { if (e.code !== 'version') loadProfile(); return { state: e.code === 'version' ? 'version' : 'dup' }; }
        if (st === 400) return { state: 'invalid' };
        if (k >= 2 || (st && st < 500 && st !== 429)) return { state: 'error' };
        await new Promise(r => setTimeout(r, k ? 4000 : 1500));
      }
    }
  }
  // A finished season whose result could not be sent stays on the phone (snapshot with done: true) and is sent in the background
  // the next time the game opens or a new draft starts. Only answers that settle it (saved, already saved, refused) remove it.
  function dropDone(id) {
    try { const cur = JSON.parse(localStorage.getItem(RUN_KEY)); if (cur && cur.done && cur.d && cur.d.id === id) localStorage.removeItem(RUN_KEY); } catch (e) { }
    if (S.stored && S.stored.done && S.stored.d.id === id) S.stored = null;
  }
  function flushDone() {
    const st = S.stored;
    if (!st || !st.done || !st.d || !st.d.id || !S.acct || S.acct.id !== st.acct) return Promise.resolve();
    if (S.flushing) return S.flushing;
    S.flushing = (async () => {
      const log = (st.log || []).slice(); if (st.live) log.push(st.live);
      let r = null, settled = false;
      try { r = await api('/api/runs', { method: 'POST', body: JSON.stringify({ id: st.d.id, log }) }); settled = true; }
      catch (e) { settled = !!(e && (e.status === 400 || e.status === 404 || e.status === 409)); }
      if (!settled) return;
      dropDone(st.d.id);
      if (r && r.reward) {
        if (S.prog) setProg({ ...S.prog, ...r.reward.state, coins: r.reward.coinsTotal });
        toast(`Your last season was saved: +${r.reward.xp} XP, +${r.reward.coins} coins.`);
        if (r.reward.ach && r.reward.ach.length) setTimeout(() => achToast(r.reward.ach), 4800);
      }
      refreshMe(); ranksReset();
      loadProfile(true);
    })().catch(() => { }).finally(() => { S.flushing = null; });
    return S.flushing;
  }
  // The Start draft button keeps its label and shows a small spinner while the account or the server is being asked.
  function startBusy(on) {
    const b = document.querySelector('[data-a=start]'); if (!b) return;
    b.classList.toggle('busy', on); b.setAttribute('aria-busy', on ? 'true' : 'false');
    const sp = b.querySelector('.bspin');
    if (on && !sp) b.insertAdjacentHTML('beforeend', '<i class="bspin" aria-hidden="true"></i>'); else if (!on && sp) sp.remove();
  }
  // ---------- first-run tips (app only): three short cards on the first draft and the first game day ----------
  // Shown once each, at the top of the screen, and gone as soon as the player does the thing (or taps Got it).
  // Players who already finished a season never see them; Rules has "Show tips again".
  const TIP_KEY = 'ps_tips';
  const TIPS = [
    ['spin', () => S.screen === 'draft' && S.D && S.D.round === 0 && S.D.phase === 'idle', '[data-a=spin]',
      () => 'Spin for a random team and season from your era, then take one player from that roster. Ten spins, ten players.'],
    ['pick', () => S.screen === 'draft' && S.D && S.D.round === 0 && S.D.phase === 'choose', null,
      () => 'Tap a player, then an orange spot on the court. You need two players at every position. Not happy with the team? You have one free re-spin.'],
    ['coach', () => S.screen === 'hub' && S.L && S.L.rec && S.L.rec[0] && S.L.rec[0].w + S.L.rec[0].l === 0, '[data-a=play]',
      () => `Coach a game possession by possession, or quick sim straight to the result. One loss ends the ${RL().games}-0 chase, so coach the big ones.`]
  ];
  function tipsSeen() { try { return JSON.parse(localStorage.getItem(TIP_KEY)) || {}; } catch (e) { return {}; } }
  function tipsSave(o) { try { localStorage.setItem(TIP_KEY, JSON.stringify(o)); } catch (e) { } }
  function tipHide() {
    const el = document.getElementById('tipcard'); if (el) el.remove();
    document.querySelectorAll('.tipglow').forEach(x => x.classList.remove('tipglow'));
    S.tipShown = null;
  }
  function tipTick() {
    let seen = tipsSeen();
    if (!seen.all && !seen.again && S.prog && S.prog.xp > 0) { seen = { all: 1 }; tipsSave(seen); }
    if (seen.all || TIPS.every(t => seen[t[0]])) { tipHide(); return; }
    const k = TIPS.findIndex(t => !seen[t[0]] && t[1]()), cur = k >= 0 ? TIPS[k] : null;
    if (S.tipShown && (!cur || cur[0] !== S.tipShown)) { seen[S.tipShown] = 1; tipsSave(seen); tipHide(); }
    if (!cur) return;
    if (document.querySelector('.modal') || document.getElementById('xpov') || S.sheet) { if (S.tipShown) { const el = document.getElementById('tipcard'); if (el) el.hidden = true; } return; }
    if (S.tipShown === cur[0]) {
      const el = document.getElementById('tipcard'); if (el) el.hidden = false;
      const t = cur[2] && document.querySelector(cur[2]); if (t && !t.classList.contains('tipglow')) t.classList.add('tipglow');
      return;
    }
    tipHide(); S.tipShown = cur[0];
    const el = document.createElement('div'); el.id = 'tipcard'; el.className = 'tipcard'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="tipk">Tip ${k + 1} of ${TIPS.length}</div><p>${esc(cur[3]())}</p><button class="btn pri" data-a="tipok">Got it</button>`;
    document.body.appendChild(el);
    const t = cur[2] && document.querySelector(cur[2]); if (t) t.classList.add('tipglow');
  }
  // Fresh profile (owned items, achievement progress) without blocking anything.
  async function refreshMe() {
    if (!S.acct) return;
    try { const me = await api('/api/me'); if (me && me.user && me.prog && S.acct && me.user.id === S.acct.id) { setProg(me.prog); achToast(me.prog.achNew); if (S.screen === 'profile') { const y = window.scrollY; render(); window.scrollTo(0, y); } } } catch (e) { }
  }
  function achToast(list) {
    if (!list || !list.length) return;
    const c = list.reduce((a, x) => a + x.coins, 0);
    toast(list.length === 1 ? `Achievement unlocked: ${list[0].name} (+${c} coins)` : `${list.length} achievements unlocked (+${c} coins)`);
  }
  // Native plugins: the page comes from the website, so plugins are found by name (registerPlugin), and only when the installed
  // app really has them (isPluginAvailable), so an older app build simply skips the feature.
  function nativePlugin(name) {
    const c = window.Capacitor;
    if (!c || !c.isNativePlatform || !c.isNativePlatform() || !c.registerPlugin) return null;
    if (c.isPluginAvailable && !c.isPluginAvailable(name)) return null;
    try { return c.registerPlugin(name); } catch (e) { return null; }
  }
  // Usage stats (analytics.js, Aptabase): anonymous events only, never names, ids or results that point to a person.
  const T = (n, p, keep) => { try { if (window.Track) window.Track(n, p, keep); } catch (e) { } };
  let leftAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || Date.now() - leftAt < 600e3) return;
    leftAt = Date.now(); T('app_leave', { screen: S.screen || 'loading', comp: S.comp }, true);
  });
  // Google Play rating prompt (In-App Review plugin, app build 6 and newer). Marked only after a strong saved season, once the player
  // has finished at least 3, and at most once every 60 days from our side (Google also limits how often it really appears).
  // It opens when the player goes back to the menu, so it never lands on top of an ad or the season rewards.
  function reviewMark(v, good, champ) {
    if (!NATIVE || !v || (v.state !== 'saved' && v.state !== 'guest')) return;
    const R = cget('review') || { n: 0, at: 0 }; R.n = (R.n || 0) + 1;
    const gap = Date.now() - (R.at || 0) > 60 * 864e5;
    if (gap && (champ || (good && R.n >= 2))) R.due = 1;   // kept on the phone, so Back or closing the app does not lose it
    S.reviewNow = !!(champ && R.due);                       // a title: ask the moment the rewards are closed, while it feels good
    cset('review', R);
  }
  function reviewAsk() {
    const R = cget('review'); if (!R || !R.due) return false;
    const P = nativePlugin('InAppReview'); if (!P) return false;
    R.due = 0; R.at = Date.now(); cset('review', R); T('review_ask');
    setTimeout(() => { try { P.requestReview().then(() => T('review_done'), e => T('review_fail', { why: String((e && (e.message || e.code)) || 'error').slice(0, 60) })); } catch (e) { T('review_fail', { why: 'call' }); } }, 700);
    return true;
  }
  // A newer app build on Google Play (App Update plugin, build 6 and newer): a short notice on the menu, at most once a day.
  // Update opens Google's own update screen; the game itself keeps updating from the website as before.
  async function updateCheck() {
    if (S.updDone) return false;
    const U = nativePlugin('AppUpdate'); if (!U) { S.updDone = true; return false; }
    if (Date.now() - (cget('updAsk') || 0) < 864e5) { S.updDone = true; return false; }
    S.updDone = true;
    try {
      const i = await U.getAppUpdateInfo();
      if (!i || i.updateAvailability !== 2) return false;
      if (S.screen !== 'menu' || menuBusy()) { S.updDone = false; return false; }   // try again on the next visit to the menu
      cset('updAsk', Date.now()); S.updInfo = i; T('update_shown');
      document.body.insertAdjacentHTML('beforeend', APP ? dlg6({ ic: D6.dl, tone: 'g', title: 'Update available', body: 'A new version of Perfect Season is ready on Google Play.', acts: btn6('pri', 'appupdate', 'Update now') + btn6('ghost', 'closemodal', 'Later') })
        : '<div class="modal"><div class="box"><h2>Update available</h2><p>A new version of the Perfect Season app is ready on Google Play.</p><div class="ctrl"><button class="btn pri" data-a="appupdate">Update</button><button class="btn" data-a="closemodal">Later</button></div></div></div>');
      return true;
    } catch (e) { return false; }
  }
  // Something is already on top of the menu (a dialog, the rewards overlay, a sheet): the menu prompts wait for the next visit.
  const menuBusy = () => !!(document.querySelector('.modal') || document.getElementById('xpov') || S.sheet);
  // Arriving on the menu: at most one prompt, most important first (coach name, then the rating request, then an app update).
  function menuArrive() {
    clearTimeout(S.menuT);
    S.menuT = setTimeout(() => {
      if (S.screen !== 'menu' || menuBusy()) return;
      if (nameDue()) { S.prompted = true; nameSheet(true); return; }
      if (reviewAsk()) { S.prompted = true; return; }
      updateCheck().then(x => { if (x) S.prompted = true; });
    }, 600);
  }
  // ---------- coach name: the name on the leaderboard ----------
  // Signed-in players who never chose one (new accounts, and existing ones on their next start) are asked once per app start;
  // "Not now" waits until the next start. The server checks and stores it (api/me.js, lib/namelogic.js); these checks only give hints.
  const nameDue = () => !!(S.acct && S.acct.nameSet === false && !S.nameSkip);
  const NAME_ERR = { length: 'Use 3 to 16 characters.', chars: "Use letters, numbers, spaces and . _ - ' only, with at least two letters.", blocked: 'That name is not allowed. Try another.', taken: 'That name is taken. Try another one.', auth: 'You are signed out. Sign in again to choose a name.' };
  function nameLocal(v) {
    const n = String(v || '').replace(/\s+/g, ' ').trim(), len = [...n].length;
    if (!len) return { ok: false, error: '' };
    if (len < 3 || len > 16) return { ok: false, error: 'length' };
    if (!/^[\p{L}\p{M}0-9 ._'-]+$/u.test(n) || !/^[\p{L}0-9]/u.test(n) || /[._'-]{2,}|[._'-] [._'-]/.test(n) || (n.match(/\p{L}/gu) || []).length < 2) return { ok: false, error: 'chars' };
    return { ok: true, name: n };
  }
  const NM_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.4"/><path d="M5.8 16.2c.7-1.6 1.9-2.4 3.2-2.4s2.5.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/></svg>';
  function namePreview(v) {
    const eq = (S.prog && S.prog.equipped) || {}, t = titleOf(eqItem(eq, 'title').id), lb = lbOf(), me = lb && lb.me;
    const who = `<span style="${fxStyle(eqItem(eq, 'namefx').id)}">${esc(v || (S.acct && S.acct.name) || 'Coach')}</span>${t ? `<span class="lttl">${esc(t)}</span>` : ''}`;
    return rkRow(me ? me.rank : '#', who, me ? esc(trRes(me.res)) + (me.hard ? ' &middot; Hard' : '') : 'Your best season goes here', me ? me.w + '-' + me.l : '&ndash;', me ? me.score : '&ndash;', 'me');
  }
  function nameSheet(first) {
    if (!S.acct || document.querySelector('.nmw')) return;
    const cur = S.acct.nameSet ? S.acct.name : '';
    document.body.insertAdjacentHTML('beforeend', `<div class="modal nmw"><div class="nms" role="dialog" aria-labelledby="nmT">${APP ? '<div class="grab"></div>' : ''}
      <div class="nmh"><span class="bdg">${NM_IC}</span><div><div class="ey">Leaderboard</div><h2 id="nmT">${first ? 'Choose your coach name' : 'Change your coach name'}</h2></div></div>
      <p class="nmp">This is the name other coaches see next to your seasons on the leaderboard.</p>
      <label class="nmf"><input id="nmIn" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(S.acct.name)}" value="${esc(cur)}"><span class="cnt" id="nmCnt">${[...cur].length}/16</span></label>
      <div class="nmhint" id="nmHintW"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/></svg><span id="nmHint"><b>3–16 characters</b> &middot; letters, digits, spaces, . _ - '</span></div>
      <div class="nmpv"><div class="k">How it looks</div><div id="nmPv">${namePreview(cur)}</div></div>
      <div class="nmb"><button class="nmbt pri" data-a="namesave" id="nmSave" disabled>Save name</button><button class="nmbt" data-a="nameskip">${first ? 'Not now' : 'Cancel'}</button></div>
      <p class="nmfoot">You can change it later in your profile, once a day.</p></div></div>`);
    const inp = document.getElementById('nmIn'), upd = () => {
      const v = inp.value, c = nameLocal(v), h = document.getElementById('nmHint');
      document.getElementById('nmCnt').textContent = [...v].length + '/16';
      document.getElementById('nmPv').innerHTML = namePreview(c.ok ? c.name : v.trim());
      if (c.ok || !c.error) h.innerHTML = "<b>3–16 characters</b> &middot; letters, digits, spaces, . _ - '"; else h.textContent = NAME_ERR[c.error];
      document.getElementById('nmHintW').classList.toggle('bad', !!(!c.ok && c.error));
      document.getElementById('nmSave').disabled = !c.ok || (S.acct.nameSet && c.name === S.acct.name);
    };
    inp.addEventListener('input', upd);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !document.getElementById('nmSave').disabled) { e.preventDefault(); ACTIONS.namesave(); } });
    if (!APP || !first) setTimeout(() => { try { inp.focus(); } catch (e) { } }, 250);
    upd();
  }
  // Light tap on the phone when a spin lands (Android app with the Haptics plugin; nothing anywhere else).
  function tapFeel() {
    try {
      const H = nativePlugin('Haptics');
      if (H) H.vibrate({ duration: 35 }).catch(() => { });
      else if (APP && navigator.vibrate) navigator.vibrate(35);
    } catch (e) { }
  }
  // Title celebration: a short, light effect over the screen, in the style the player equipped.
  function celebrate() {
    try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { }
    const it = eqItem(S.prog && S.prog.equipped, 'fx'), kind = it.css.kind, cols = it.css.colors;
    const old = document.getElementById('celeb'); if (old) old.remove();
    const cv = document.createElement('canvas'); cv.id = 'celeb'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext && cv.getContext('2d'); if (!g) { cv.remove(); return; } g.scale(dpr, dpr);
    const R = (a, b) => a + Math.random() * (b - a), col = () => cols[Math.floor(Math.random() * cols.length)];
    let parts = [];
    if (kind === 'fireworks') {
      for (let b = 0; b < 5; b++) { const x = R(W * .2, W * .8), y = R(H * .15, H * .45), c = col(), t0 = b * 380;
        for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2, v = R(1.6, 3.4); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, t0, life: 1300, r: R(1.6, 2.6), fw: 1 }); } }
    } else {
      const n = kind === 'streamers' ? 36 : 110;
      for (let k = 0; k < n; k++) parts.push({ x: R(0, W), y: R(-H * .5, -10), vx: R(-.6, .6), vy: R(1.6, 3.4), c: col(), t0: R(0, 700), life: 3400, r: kind === 'streamers' ? R(3, 5) : R(4, 8), rot: R(0, 6.28), vr: R(-.15, .15), st: kind === 'streamers', ph: R(0, 6.28) });
    }
    const t0 = performance.now(), END = kind === 'fireworks' ? 3400 : 4200;
    const frame = now => {
      const t = now - t0; if (t > END || !cv.isConnected) { cv.remove(); return; }
      g.clearRect(0, 0, W, H);
      parts.forEach(p => {
        const age = t - p.t0; if (age < 0 || age > p.life) return;
        const f = age / 16.7, fade = Math.min(1, (p.life - age) / 600);
        g.globalAlpha = fade; g.fillStyle = p.c; g.strokeStyle = p.c;
        if (p.fw) { const dx = p.vx * f * (1 - age / p.life / 2), dy = p.vy * f * (1 - age / p.life / 2) + .0016 * age * age / 40; g.beginPath(); g.arc(p.x + dx, p.y + dy, p.r, 0, 6.28); g.fill(); return; }
        const y = p.y + p.vy * f, x = p.x + p.vx * f + Math.sin(p.ph + age / 300) * (p.st ? 14 : 8);
        if (p.st) { g.lineWidth = p.r; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 6; k++) g.lineTo(x + Math.sin(p.ph + age / 260 + k * .7) * 9, y - k * 12); g.stroke(); return; }
        g.save(); g.translate(x, y); g.rotate(p.rot + p.vr * f); g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore();
      });
      g.globalAlpha = 1; requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  function toast(text) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = text; el.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 4500);
  }

  // ---------- the run in progress survives closing the app ----------
  // A snapshot holds only what the server replay needs (draft picks as team id + roster slot, season seed, decision log) plus the plan.
  // Restoring replays the log through the same code the server uses, so the restored season is identical to the one that was left.
  const RUN_KEY = 'ps_run';
  function persist() {
    if (!S.run || !S.D) return;
    try {
      const D = S.D, SE = S.run === 'season' ? S.SE : null, rc = S.runCfg;
      if (!rc || rc.comp !== S.comp) return;   // the menu shows another league: the snapshot saved before leaving the run stays as it is
      const snap = {
        v: Core.VERSION, n: S.teams.length, comp: rc.comp, hard: rc.hard, from: rc.from, to: rc.to, name: S.teamName, acct: S.acct ? S.acct.id : null,
        stage: S.run, revealed: !!S.revealed, seed: S.seed == null ? null : S.seed, plan: S.plan ? Core.planOf(S.plan) : null,
        d: { id: D.id || null, round: D.round, skips: D.skips, bonus: D.bonus || 0, scouts: D.scouts || 0, scoutedId: D.scoutedId || null, dirty: !!D.dirty,
          phase: D.ghost ? 'choose' : D.phase, cur: D.cur ? D.cur.id : null, pend: D.pend || null, slot: D.ghost ? D.ghost.slot.slice() : D.slot ? D.slot.slice() : null, arranged: !!D.arranged, refs: (D.refs || []).slice(), el: (D.ghost ? D.picks.slice(0, -1) : D.picks).map(p => p._el ? p._el.slice() : null) },
        log: SE ? SE.log : null, live: SE && SE.cur ? [SE.cur.playoff ? 'lp' : 'lg', SE.cur.ops] : null,
        done: !!(SE && ['eliminated', 'champion', 'done'].includes(SE.L.phase))
      };
      localStorage.setItem(RUN_KEY, JSON.stringify(snap));
    } catch (e) { }
  }
  function clearRun() { S.run = null; S.resume = null; S.stored = null; try { localStorage.removeItem(RUN_KEY); } catch (e) { } }
  function readStored() {
    let st = null; try { st = JSON.parse(localStorage.getItem(RUN_KEY)); } catch (e) { }
    if (!st || !st.d || !st.stage) { S.stored = null; return; }
    if (st.v !== Core.VERSION) { try { localStorage.removeItem(RUN_KEY); } catch (e) { } S.stored = null; S.restoreMsg = 'The game was updated, so your unfinished run could not be kept.'; return; }
    S.stored = st;
  }
  // A signed-in run belongs to that account (the server holds its draft); a guest run can be picked up by anyone on this device.
  const storedUsable = () => { const st = S.stored; return !!st && !st.done && (!st.d.id || (!!S.acct && S.acct.id === st.acct)); };
  function resumable() { return (!!S.run && !!S.resume && !!S.D) || (!S.run && storedUsable()); }
  const resumeStage = () => S.run && S.resume ? S.run : S.stored ? S.stored.stage : null;
  function restoreFailed(msg) { clearRun(); S.restoreMsg = msg || 'Your unfinished run could not be restored.'; S.screen = 'menu'; render(); }
  async function restoreRun() {
    const st = S.stored; if (!st || S.restoring) return;
    S.restoring = true; S.restoreMsg = null;
    const rb = document.querySelector('[data-a=resumerun]'); if (rb) { rb.disabled = true; rb.textContent = st.stage === 'season' ? 'Loading your season...' : 'Loading...'; }
    await new Promise(r => setTimeout(r, 60));   // let the label paint before the replay keeps the page busy
    try {
      S.comp = st.comp; await ensureData();
      if (S.teams.length !== st.n) return restoreFailed();
      S.from = st.from; S.to = st.to; S.hard = st.hard; S.teamName = st.name || 'My Team'; setPool();
      S.runCfg = { comp: st.comp, hard: st.hard, from: st.from, to: st.to };
      const d = st.d, picks = [];
      if (!Array.isArray(d.refs) || d.refs.length !== d.round || !Array.isArray(d.el) || d.el.length !== d.round) return restoreFailed();
      for (let k = 0; k < d.refs.length; k++) {
        const [tid, i] = d.refs[k], t = S.byId.get(tid), p = t && t.players[i];
        if (!p) return restoreFailed();
        const np = Object.assign({}, p, { fromLabel: t.label, fromSeason: t.season, fromTm: t.tm });
        if (d.el[k]) np._el = d.el[k].slice();
        picks.push(np);
      }
      newDraft();
      const D = S.D;
      Object.assign(D, { id: d.id, round: d.round, picks, refs: d.refs.map(r => r.slice()), skips: d.skips, bonus: d.bonus, scouts: d.scouts, scoutedId: d.scoutedId, dirty: d.dirty, cur: d.cur ? S.byId.get(d.cur) || null : null, arranged: !!d.arranged });
      if (Array.isArray(d.slot) && d.slot.length === D.picks.length) D.slot = d.slot.slice();
      D.phase = D.cur ? 'choose' : 'idle';
      S.revealed = st.revealed; S.seed = st.seed; S.saved = false; S.lastRun = null; S.verdict = null; S.SE = null; S.L = null; S.G = null;
      let note = null;
      if (st.stage === 'draft') {
        // The app was closed while a spin or a pick was on its way to the server: ask the server where the draft stands (this never re-rolls).
        if (D.id && (d.phase === 'spinning' || d.pend)) {
          let r;
          try { r = await api('/api/draft', { method: 'POST', body: JSON.stringify({ op: 'spin', id: D.id }) }); }
          catch (e) { return restoreFailed(e && e.status === 409 ? 'Your unfinished draft could not be restored. Start a new one.' : null); }
          if (r.round === D.round + 1 && d.pend && D.cur) {          // the pick reached the server before the app closed
            const np = Core.makePick(D.picks, D.cur, d.pend.i, d.pend.pos || null); if (!np) return restoreFailed();
            D.picks.push(np); D.refs.push([D.cur.id, d.pend.i]); D.round++; D.dirty = false;
          } else if (r.round !== D.round) return restoreFailed();
          const f = S.byId.get(r.team); if (!f) return restoreFailed();
          D.cur = f; D.phase = 'choose'; D.skips = Core.MAX_SKIPS + (r.bonus || 0) - r.skips; D.bonus = r.bonus || 0;
        }
        S.run = 'draft'; S.stored = null; go('draft');
      } else if (st.stage === 'prep') {
        S.user = E.userTeam(D.picks, S.teamName); S.plan = E.defaultPlan(S.user, RL());
        if (st.plan && Core.validPlan(st.plan, S.user.players.length, RL())) Object.assign(S.plan, Core.planOf(st.plan)); else S.plan.starters = appBestFive(S.user.players);
        S.run = 'prep'; S.stored = null; go('prep');
      } else {
        // A game that was being coached when the app closed is finished the way the server would finish it: the moves made so far, then the staff.
        const log = (st.log || []).slice(); if (st.live) { log.push(st.live); note = 'The game you were coaching was finished by your staff.'; }
        let SE;
        try { SE = Core.replay({ picks: D.picks, pool: S.pool, seed: st.seed, hard: st.hard, name: S.teamName, comp: st.comp }, log, true); }
        catch (e) { return restoreFailed(); }
        SE.log = log; SE.user.name = SE.user.label = S.teamName;
        SE.planJ = JSON.stringify(Core.planOf(SE.plan));   // the plan the log ends with; a different current plan gets logged before the next game
        if (st.plan && Core.validPlan(st.plan, SE.user.players.length, SE.L.R)) Object.assign(SE.plan, Core.planOf(st.plan));
        S.SE = SE; S.L = SE.L; S.user = SE.user; S.plan = SE.plan;
        S.poSeen = {}; S.poSnap = null; if (SE.L.po) for (let ri = 0; ri < SE.L.po.round; ri++) S.poSeen[ri] = 1;   // series already won before the app was closed
        S.run = 'season'; S.stored = null; persist(); routeByPhase();
      }
      if (note) document.body.insertAdjacentHTML('beforeend', APP ? dlg6({ ic: D6.wave, title: 'Welcome back', body: esc(note), acts: btn6('pri', 'closemodal', 'Continue') }) : `<div class="modal"><div class="box"><h2>Welcome back</h2><p>${esc(note)}</p><div class="ctrl"><button class="btn pri" data-a="closemodal">Continue</button></div></div></div>`);
    } catch (e) { restoreFailed(); }
    finally { S.restoring = false; }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist(); });
  window.addEventListener('pagehide', persist);

  // ---------- screens ----------
  const IC_RS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.5-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.2L20 15"/><path d="M20 20v-5h-5"/></svg>';
  const IC_CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.500 7v10l-6-3.500"/></svg>';
  const SCREENS = {}, AFTER = {};
  SCREENS.loading = () => '<div class="loading">Loading player database…</div>';

  const EYE = 'M2 16C6 9 11 6 16 6s10 3 14 10c-4 7-9 10-14 10S6 23 2 16z';
  const ICON_OPEN = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${EYE}" fill="none" stroke="#ffb627" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="16" r="4.4" fill="#ffb627"/></svg>`;
  const ICON_BLIND = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${EYE}" fill="none" stroke="#ffb627" stroke-width="2" stroke-linejoin="round" opacity=".55"/><path d="M6 27 26 5" stroke="#ffb627" stroke-width="2.6" stroke-linecap="round"/></svg>`;

  function rangeHtml() {
    const pc = y => ((y - CF().minY) / (CF().maxY - CF().minY) * 100);
    const tk = APP ? CF().ticks.filter((y, i, t) => !(t[i + 1] && pc(t[i + 1]) - pc(y) < 10)) : CF().ticks;   // the phone is narrow: drop a tick that would touch the next one
    const ticks = tk.map(y => `<span style="left:${pc(y)}%">${y}</span>`).join('');
    return `<div class="range" id="range"><div class="track"><div class="fill" id="rfill" style="left:${pc(S.from)}%;right:${100 - pc(S.to)}%"></div></div>
      <input type="range" id="rf" min="${CF().minY}" max="${CF().maxY}" value="${S.from}" aria-label="From season">
      <input type="range" id="rt" min="${CF().minY}" max="${CF().maxY}" value="${S.to}" aria-label="To season"><div class="ticks">${ticks}</div></div>`;
  }
  function eraInfo() {
    const n = S.pool.length;
    const lim = S.comp === 'nba' && S.from < 1974;
    if (APP) return n < MIN_POOL ? '<b class="warn">Widen the range (at least ' + MIN_POOL + ' needed).</b>' : '';
    return `${n} team-seasons in the pool. ` + (n < MIN_POOL ? '<b class="warn">Widen the range (at least ' + MIN_POOL + ' needed).</b> ' : '') + (lim ? 'Before 1974 the database has no blocks, steals or turnovers, so those players have limited stats.' : S.comp === 'el' && S.from < 2016 ? 'Before 2016 a season is about 20 games (group stage and Top 16), so older ratings are estimated a little more cautiously. Players who changed clubs mid-season are left out.' : 'Full statistics for every player.');
  }
  // Google Play button for the website. PLAY_LIVE stays false until the app is public on Google Play.
  const PLAY_LIVE = true, PLAY_URL = 'https://play.google.com/store/apps/details?id=com.filipmitic.perfectseason';
  // The Google Play logo (four-colour triangle) in the standard black badge. Until the app is public the badge carries
  // a "Coming soon" tag and is not a link; with PLAY_LIVE it links to the store listing.
  const PLAY_LOGO = '<svg class="gpl" viewBox="0 0 40 44" aria-hidden="true"><path d="M2.2 1.3 23.6 22 2.2 42.7C1.5 42.2 1 41.3 1 40.2V3.8c0-1.1.5-2 1.2-2.5z" fill="#2196f3"/><path d="M2.2 1.3c.8-.5 1.9-.5 3 .1L30.4 15.6 23.6 22z" fill="#00d26a"/><path d="M2.2 42.7 23.6 22l6.8 6.4L5.2 42.6c-1.1.6-2.2.6-3 .1z" fill="#ff3d44"/><path d="m30.4 15.6 6.4 3.6c2.2 1.300 2.2 4.300 0 5.600l-6.4 3.600L23.6 22z" fill="#ffc400"/></svg>';
  const playBtn = () => {
    const inner = `${PLAY_LOGO}<span class="gpt"><small>GET IT ON</small><b>Google Play</b></span>`;
    return PLAY_LIVE ? `<a class="gplay" href="${PLAY_URL}" target="_blank" rel="noopener" aria-label="Get it on Google Play">${inner}</a>`
      : `<span class="gplay soon" title="The Android app is coming soon">${inner}<em class="gsoon">Coming soon</em></span>`;
  };
  if (!APP) { const t = document.getElementById('playTop'), f = document.getElementById('playFoot'); if (t) t.innerHTML = playBtn(); if (f) f.innerHTML = playBtn(); }
  SCREENS.menu = () => {
    if (APP) return appMenu();
    const runs = (S.runs || []).filter(r => (r.comp || 'nba') === S.comp);
    const best = runs.slice().sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    const titles = runs.filter(r => r.champ).length, perfect = runs.filter(r => r.l === 0).length;
    return `${resumeHtml()}
    <div class="hero">
      <div>
        <h1>Draft <em>10</em>.<br>Coach them to <em>${RL().games}-0</em>.</h1>
        <p>Spin a team and a season, pick one player from that roster, and fill two spots at every position. Then coach the season game by game, quarter by quarter: substitutions, tempo, defense, timeouts. Then ${S.comp === 'el' ? 'the playoffs and the Final Four' : 'the playoffs'}.</p>
      </div>
      <div class="board">
        <div class="muted" style="font-family:var(--display);letter-spacing:.14em;text-transform:uppercase">The target</div>
        <div class="led big num">${RL().games}&ndash;0</div>
        <div class="muted">${S.acct ? (best ? 'Your best: <b class="led">' + best.w + '-' + best.l + '</b> &middot; ' + esc(trRes(best.res)) + ' &middot; ' + titles + ' titles &middot; ' + perfect + ' perfect seasons' : 'No saved seasons yet.') : 'Playing as guest: results are not saved. Sign in with Google to keep your results and achievements.'}</div>
      </div>
    </div>
    <div class="comps seg" id="comps">${Object.values(COMPS).map(c => `<button class="${S.comp === c.id ? 'on' : ''}" data-a="comp" data-v="${c.id}">${c.name}</button>`).join('')}</div>
    <div class="panel setup">
      <section class="era">
        <div class="eyebrow">Era</div>
        <div class="yr"><span class="led num" id="yrtxt">${S.from === CF().minY && S.to === CF().maxY ? 'All-Time' : S.from + ' &ndash; ' + S.to}</span></div>
        ${rangeHtml()}
        <div class="presets" id="presets">${CF().presets.map(p => `<button class="pre ${S.from === p[1] && S.to === p[2] ? 'on' : ''} ${p[0] === 'All-Time' ? 'all' : ''}" data-a="preset" data-f="${p[1]}" data-t="${p[2]}"><b>${p[0]}</b><span>${p[1]} &ndash; ${p[2]}</span></button>`).join('')}</div>
        <div class="note" id="eranote" style="margin-top:12px">${eraInfo()}</div>
      </section>
      <section class="side">
        <div class="eyebrow">Draft mode</div>
        <div class="modes">
          <button class="mode ${!S.hard ? 'on' : ''}" data-a="hard" data-v="0"><span class="mi">${ICON_OPEN}</span><span class="mt"><span class="mh"><h3>Normal</h3><span class="tag">Full info</span></span><p>See every player's stats and overall before you pick.</p></span></button>
          <button class="mode ${S.hard ? 'on' : ''}" data-a="hard" data-v="1"><span class="mi">${ICON_BLIND}</span><span class="mt"><span class="mh"><h3>Hard</h3><span class="tag hot">Score x1.5</span></span><p>Stats and overalls are hidden. One Scout per draft reveals a full roll.</p></span></button>
        </div>
        <div class="note" style="margin:10px 0 18px">The season plays exactly the same in both modes. Hard only changes how you draft.</div>
        <button class="btn pri go${S.starting ? ' busy' : ''}" data-a="start" id="startbtn" ${S.pool.length < MIN_POOL ? 'disabled' : ''}>Start draft${S.starting ? '<i class="bspin" aria-hidden="true"></i>' : ''}</button><p class="note" id="startErr" role="alert"></p>
        <div class="note" style="margin-top:8px">${S.comp === 'el' ? 'Opponents are ' + (RL().teams - 1) + ' EuroLeague rosters from the same era. 38 games, then the top eight go to the playoffs.' : 'Opponents are 29 historical rosters from the same era.'}</div>
      </section>
    </div>
    <div class="two" style="margin-top:18px">
      <div class="panel"><div class="eyebrow">Leaderboard</div>${boardHtml()}</div>
      <div class="panel"><div class="eyebrow">Your seasons</div>${runsHtml()}</div>
    </div>`;
  };
  function boardHtml() {
    if (!S.board.length) return '<p class="note">No entries yet. Finish a season to get on the board.</p>';
    return '<div class="tw"><table><tr><th>#</th><th>Coach</th><th class="r">Record</th><th>Result</th><th class="r">Score</th></tr>' +
      S.board.map((b, i) => `<tr><td>${i + 1}</td><td><span style="${fxStyle(b.fx)}">${esc(b.name)}</span>${titleOf(b.title) ? ` <small class="ptl">${esc(titleOf(b.title))}</small>` : ''}</td><td class="r num">${b.w}-${b.l}</td><td>${esc(trRes(b.res))}${b.hard ? ' &middot; Hard' : ''}</td><td class="r num">${b.score}</td></tr>`).join('') + '</table></div>';
  }
  function runsHtml() {
    if (!S.acct) return '<p class="note">Sign in with Google to save your seasons and achievements.</p>';
    const mine = S.runs.filter(r => (r.comp || 'nba') === S.comp);
    if (!mine.length) return '<p class="note">No saved ' + CF().name + ' seasons yet.</p>';
    return '<div class="tw"><table><tr><th>Record</th><th>Result</th><th>Mode</th><th class="r">Score</th></tr>' +
      mine.slice(0, 8).map(r => `<tr><td class="num">${r.w}-${r.l}</td><td>${esc(trRes(r.res))}</td><td>${r.hard ? 'Hard' : 'Normal'} &middot; ${esc(r.eraLabel || '')}</td><td class="r num">${r.score}</td></tr>`).join('') + '</table></div>';
  }
  function updateRangeUI() {
    const pc = y => ((y - CF().minY) / (CF().maxY - CF().minY) * 100);
    const f = document.getElementById('rfill'); if (!f) return;
    f.style.left = pc(S.from) + '%'; f.style.right = (100 - pc(S.to)) + '%';
    document.getElementById('yrtxt').innerHTML = S.from === CF().minY && S.to === CF().maxY ? 'All-Time' : S.from + ' &ndash; ' + S.to;
    document.getElementById('eranote').innerHTML = eraInfo();
    document.getElementById('startbtn').disabled = S.pool.length < MIN_POOL;
    if (APP) { const era = S.from === CF().minY && S.to === CF().maxY ? 'All-Time' : S.from + '&ndash;' + S.to, n = document.querySelector('.ame .hd small'), g = document.querySelector('#startbtn small'); if (n) n.textContent = S.pool.length + ' teams'; if (g) g.innerHTML = `${CF().name} &middot; ${era} &middot; ${S.hard ? 'Hard' : 'Normal'}`; }
    document.querySelectorAll('#presets button').forEach(b => b.classList.toggle('on', +b.dataset.f === S.from && +b.dataset.t === S.to));
  }

  // ---------- DRAFT ----------
  function newDraft() {
    S.D = { round: 0, picks: [], cur: null, phase: 'idle', skips: Core.MAX_SKIPS, sel: null, reel: null, scouts: S.hard ? 1 : 0, scoutedId: null };
    S.revealed = false;
  }
  const newSeed = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; };
  function draftError(e) {
    S.D.phase = S.D.cur ? 'choose' : 'idle'; S.D.busy = false; S.D.err = e && e.status === 409 && e.code === 'version' ? 'A new version of the game is available. Reload the page to continue.'
      : e && e.status === 429 ? 'Too many drafts started. Try again in a little while.'
      : e && e.status === 401 ? 'Your session expired. Sign in again to continue.' : 'The server could not process that. Try again.';
    render();
  }
  // pre: the bonus re-spin being claimed (after a rewarded ad); the reel starts now and the respin waits for it.
  async function doSpin(isRespin, pre) {
    const D = S.D;
    // A spin may start while the last pick is still being confirmed (D.ghost): the reel turns at once and the server
    // spin is sent as soon as the pick has landed, so the player never waits on the round trip.
    if (D.phase === 'spinning' || D.round + (D.ghost ? 1 : 0) >= 10 || (D.ghost && isRespin)) return;
    if (isRespin && !pre && D.skips <= 0) return;
    D.phase = 'spinning'; D.sel = null; D.err = null; D.placing = false; D.layerMin = false; D.reel = null; render();
    let final = null, n = 0;
    // The reel starts turning at once; the real result (from the server when signed in) lands once it has arrived and the reel has run a while.
    const tick = () => {
      if (S.D !== D || D.phase !== 'spinning') return;
      n++; D.reel = S.pool[rnd(S.pool.length)]; updateReels();
      if (final && n >= 16) {
        D.cur = final; D.reel = final; D.phase = 'choose'; D.landed = true; D.fx = true; render(); D.fx = false; tapFeel();
        setTimeout(() => { D.landed = false; const el = document.getElementById('reelbox'); if (el) el.classList.remove('land'); }, 900);
      } else setTimeout(tick, Math.min(60 + n * 8, 150));
    };
    tick();
    if (pre) {
      try { await pre; }
      catch (e) { D.phase = 'choose'; D.reel = D.cur; D.err = 'Could not add the bonus re-spin' + (e && e.status ? ' (' + e.status + (e.code ? ' ' + e.code : '') + ')' : '') + '. Try again.'; render(); return; }
      if (D.skips <= 0) { D.phase = 'choose'; D.reel = D.cur; render(); return; }
    }
    if (D.id) {                                   // signed in: the server rolls with a secret only it knows
      if (D.pickWait && !(await D.pickWait)) return;   // the pick failed: confirm() already put the choice back
      if (S.D !== D || D.phase !== 'spinning') return;
      try {
        const r = await api('/api/draft', { method: 'POST', body: JSON.stringify({ op: isRespin ? 'respin' : 'spin', id: D.id }) });
        const f = S.byId.get(r.team); if (!f) throw new Error('team');
        D.skips = Core.MAX_SKIPS + (r.bonus || 0) - r.skips; D.bonus = r.bonus || 0; final = f;
      } catch (e) { return draftError(e); }
    } else {                                      // guest: local roll, nothing is saved anyway
      if (isRespin) D.skips--;
      final = Core.rollTeam(S.pool, D.picks, rnd);
    }
  }
  function updateReels() {
    const t = S.D.reel, a = document.getElementById('reelT'), y = document.getElementById('reelY'), c = document.getElementById('reelC');
    if (a && t) {
      a.textContent = t.name; y.textContent = t.season; c.innerHTML = crest(t.tm, 54);
      const rb = document.getElementById('reelbox'), cc = clubCols(t.tm);
      if (rb) { rb.style.setProperty('--c1', cc.a); rb.style.setProperty('--c2', cc.b); rb.style.setProperty('--c0', cc.d); }
    }
  }
  const statsVisible = () => !S.hard || S.revealed || (S.D && S.D.scoutedId && S.D.cur && S.D.scoutedId === S.D.cur.id);
  const svg = d => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const TRAIT_IC = {
    magnet: svg('<path d="M5 3v9a7 7 0 0 0 14 0V3"/><path d="M5 7h4M15 7h4"/>'),                                  // horseshoe magnet
    sniper: svg('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),   // crosshair
    eraser: svg('<path d="M4 15l9-9a2.5 2.5 0 0 1 3.5 0l3 3a2.5 2.5 0 0 1 0 3.5L12 20H7z"/><path d="M9 11l5 5M4 20h16"/>'),   // eraser
    lockdown: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.2" fill="currentColor"/>'),   // padlock
    maestro: svg('<circle cx="5" cy="17" r="2.2"/><circle cx="19" cy="17" r="2.2"/><circle cx="12" cy="5" r="2.2"/><path d="M7 15.5l3.5-8M17 15.5l-3.5-8M8 18h8"/>'),   // passing triangle
    glass: svg('<path d="M6 4h12l-1.5 15a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8z"/><path d="M8 9h8M10 3.5l-.5-1.5"/>'),   // glass
    scorer: svg('<path d="M12 3c.6 3 4.8 5 4.8 9.6A4.8 4.8 0 0 1 12 17.4a4.8 4.8 0 0 1-4.8-4.8c0-2 1.2-3.2 2.2-4.2 0 1.8.9 2.8 2 2.8C11.6 8 10.8 6 12 3z"/><path d="M9 21h6"/>')   // flame
  };
  const TRAIT_SIDE = { magnet: 'off', sniper: 'off', maestro: 'off', scorer: 'off', eraser: 'def', lockdown: 'def', glass: 'def' };
  function traitBadge(p, long) {
    const t = E.traitOf(p); if (!t) return '';
    const T = E.TRAITS[t.k];
    return `<span class="trait ${TRAIT_SIDE[t.k]}" title="${esc(T.desc)}"><i class="ti">${TRAIT_IC[t.k]}</i>${T.name}</span>${long ? `<span class="tdesc">${esc(T.desc)}</span>` : ''}`;
  }
  // Awards the player-season earned (data/honors): shown as small gold chips, never in Hard mode before the stats are revealed.
  const HON = { MVP: ['MVP', 'top'], DPOY: ['DPOY', 'top'], A1: ['All-NBA 1st', 'a'], A2: ['All-NBA 2nd', 'b'], A3: ['All-NBA 3rd', 'c'], D1: ['All-Def 1st', 'd'], D2: ['All-Def 2nd', 'd'], E1: ['All-EL 1st', 'a'], E2: ['All-EL 2nd', 'b'] };
  const HON_ORD = ['MVP', 'DPOY', 'A1', 'E1', 'A2', 'E2', 'A3', 'D1', 'D2'];
  function honBadges(p, max) {
    const h = typeof p.hon === 'string' && p.hon ? p.hon.split(',') : []; if (!h.length) return '';
    const l = HON_ORD.filter(k => h.includes(k)).slice(0, max || 3);
    return l.length ? `<span class="hons">${l.map(k => `<i class="hon ${HON[k][1]}">${HON[k][0]}</i>`).join('')}</span>` : '';
  }
  function playerCard(p, i) {
    const D = S.D, t = D.cur, hue = hueOf(t.tm);
    const taken = D.picks.some(x => x.name === p.name);
    const fits = !taken && E.canAdd(D.picks, p);
    const dis = taken || !fits;
    const vis = statsVisible();
    const st = (l, v) => `<div>${l}<b>${vis ? v : '&nbsp;'}</b></div>`;
    return `<button class="pcard ${D.sel === i ? 'sel' : ''} ${dis ? 'dis' : ''}" style="--h:${hue};${clubStyle(t.tm)}" data-a="sel" data-i="${i}" ${dis ? 'aria-disabled="true"' : ''}>
      <div class="hd">${crest(t.tm, 20)}<span>${t.season} ${esc(t.tm)}</span><span class="ovr ${vis ? ovrCls(dp(p)) : 'tq'}" style="font-size:24px">${vis ? dp(p) : '??'}</span></div>
      <div class="bd"><div class="who">${avatar(p.name, t.tm, 46, vis ? dp(p) : null, p.pos, t.season)}<div><div class="nm">${esc(p.name)}</div>${posChips(p)}</div></div>
        ${vis ? `<div class="trow">${traitBadge(p, true)}</div>${honBadges(p)}` : ''}
        <div class="stats ${vis ? '' : 'hid'}">${st('PTS', dec(p.ppg))}${st('REB', dec(p.rpg))}${st('AST', dec(p.apg))}${st('MIN', dec(p.mpg))}${st('STL', dec(p.spg))}${st('BLK', dec(p.bpg))}${st('FG%', pct(p.fg))}${st('3P%', pct(p.tp))}</div>
      </div>${fitBadge(p, taken, fits)}${needTag(p, fits)}</button>`;
  }
  const fitPositions = p => Core.fitPositions(S.D.picks, p);
  const IC_OK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IC_NO = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const IC_WARN = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8 15 14H1L8 1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 6.2v4M8 11.7v.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const IC_CHK = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 8.3 7.2 10.4 11 5.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IC_BAD = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  // ---------- team report: does the roster have everything a team needs ----------
  const poolKey = () => S.comp + ':' + S.from + '-' + S.to;
  function teamReport(players, title) {
    if (S.hard && !S.revealed) return `<div class="panel rp"><div class="eyebrow">${title}</div><div class="rp-lock">Hidden in Hard mode until the draft is over. The report would give away the stats.</div></div>`;
    const a = Report.analyze(players, S.pool, poolKey());
    if (!a) return `<div class="panel rp"><div class="eyebrow">${title}</div><div class="rp-lock">Draft three players and the report shows what your team has and what it is missing.</div></div>`;
    const sgn = v => (v > 0.05 ? '+' : v < -0.05 ? '\u2212' : '') + Math.abs(v).toFixed(1);
    const rows = a.list.map(c => `<div class="rp-row ${c.tier}"><span class="rp-n">${c.short}</span><span class="rp-bar"><b style="width:${Math.max(3, c.pct)}%"></b></span><span class="ovr">${sgn(c.pts)}</span><span class="rp-l">${c.leader ? esc(c.leader) + (c.leaderVal != null ? ' &middot; ' + c.leaderVal.toFixed(1) + ' ' + c.unit : '') : ''}</span></div>`).join('');
    const ic = { bad: IC_BAD, warn: IC_WARN, good: IC_CHK };
    const notes = a.notes.map(n => `<li class="${n.kind}">${ic[n.kind]}<span>${esc(n.text)}</span></li>`).join('');
    return `<div class="panel rp"><div class="eyebrow">${title}</div>
      <div class="rp-head"><div class="rp-score ${a.tier}"><b class="led num">${a.partial ? a.count + '/10' : a.wins}</b><span>${a.partial ? 'DRAFTED' : 'PROJ. WINS'}</span></div>
        <div><div class="rp-v">${a.verdict}</div><div class="rp-s">${a.partial ? 'The projection unlocks when the roster is complete. Bars compare each area with a typical draft.' : 'Projected from what each player does in the simulation (scoring, passing, rebounding, defense, shooting and traits). Bars show points per game against a typical draft in this era.'}</div></div></div>
      <div class="rp-rows">${rows}</div><ul class="rp-notes">${notes}</ul></div>`;
  }
  // On a draft card: does this player lift the weakest area of the roster?
  function needTag(p, fits) {
    const D = S.D;
    if (!fits || !D.rep || !statsVisible()) return '';
    const cat = D.rep.cats[D.rep.need];
    if (cat.pts > -0.8) return '';
    return Report.lift(D.picks, p, S.pool, poolKey(), D.rep.need) >= 0.6 ? `<div class="need">Fills your need: ${cat.name}</div>` : '';
  }
  const IC_TAKEN = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 7h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function fitBadge(p, taken, fits) {
    if (taken) return `<div class="fit tk">${IC_TAKEN}<span>On your roster</span></div>`;
    if (!fits) return `<div class="fit no">${IC_NO}<span>No open slot</span><em>${E.eligible(p).map(x => `<b>${x}</b>`).join('')} full</em></div>`;
    return `<div class="fit ok">${IC_OK}<span>Fits roster</span><em>fills ${fitPositions(p).map(x => `<b>${x}</b>`).join('')}</em></div>`;
  }
  // Spots on the half court, in percent of the court box (basket at the top).
  const SPOT = { PG: [50, 78], SG: [83, 61], SF: [17, 61], PF: [73, 27], C: [27, 27] };
  const shortName = n => { const t = String(n).split(' '); return t.length > 1 ? t.slice(1).join(' ') : n; };
  const JERSEY = 'M14 3h5c0 6 10 6 10 0h5c2 6 4 11 4 17v25H10V20c0-6 2-11 4-17z';
  // Empty spot: an outline of the same jersey that a drafted player will occupy.
  const emptyJersey = (pos, size) => `<svg class="avatar ej" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><path d="${JERSEY}" class="ejb"/><text x="24" y="34" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="15" class="ejt">${pos}</text></svg>`;
  function spotHtml(pos, p, st, ghost, bench, pi) {
    // st: '' | 'ok' (can be placed here) | 'lock' (selected player cannot play here) | 'pick' (chosen target)
    const vis = !S.hard || S.revealed;
    const act = st === 'mvok' ? `data-a="mvto" data-v="${pos}" data-k="${bench ? 1 : 0}"` : st === 'ok' || st === 'pick' ? `data-a="pickat" data-v="${pos}" data-k="${bench ? 1 : 0}"` : 'disabled';
    const tag = bench ? 'onbench' : 'oncourt', sz = bench ? 54 : 64;
    const pos0 = bench ? '' : `style="left:${SPOT[pos][0]}%;top:${SPOT[pos][1]}%"`;
    const lab = (pl, who) => `<span class="pp"><span class="pl">${pl}</span>${who && vis ? `<span class="ovr ${ovrCls(dp(who))}">${dp(who)}</span>` : ''}</span>`;
    if (p) {
      const fa = st === 'mv' ? `data-a="mvcancel" title="Click again to cancel"` : st === 'swap' ? `data-a="mvswap" data-i="${pi}" title="Swap positions"` : st === 'movable' || st === 'other' ? `data-a="mvsel" data-i="${pi}" title="Click to move him to another position"` : st === 'elig' ? `data-a="mvwhy" data-i="${pi}"` : 'disabled';
      const dg = S.screen === 'draft' && S.D && S.D.phase !== 'spinning' && !(S.D.placing) ? `data-drag="dc:${pi}" data-drop="dc:${pi}"` : '';
      if (APP) return `<button class="spot filled c2l ${tag} ${st}" ${pos0} ${fa} ${dg} aria-label="${esc(p.name)} at ${pos}"><span class="jw"><span class="g2pos">${pos}</span>${avatar(p.name, p.fromTm, 42, vis ? dp(p) : null, p.pos, p.fromSeason)}</span><span class="nm2"><span class="n">${esc(g2Last(p.name))}</span>${vis ? c2Ov(dp(p)) : ''}</span></button>`;
      return `<button class="spot filled ${tag} ${st}" ${pos0} ${fa} ${dg} aria-label="${esc(p.name)} at ${pos}">${avatar(p.name, p.fromTm, sz, vis ? dp(p) : null, p.pos, p.fromSeason)}<span class="nm">${esc(shortName(p.name))}</span>${lab(pos, p)}</button>`;
    }
    if (ghost) {
      if (APP) return `<button class="spot ghost c2l ${tag} ${st}" ${pos0} ${act} aria-label="Place ${esc(ghost.name)} at ${pos}"><span class="jw gh"><span class="g2pos">${pos}</span>${avatar(ghost.name, S.D.cur.tm, 42, vis ? dp(ghost) : null, ghost.pos, S.D.cur.season)}</span><span class="nm2"><span class="n">${esc(g2Last(ghost.name))}</span>${vis ? c2Ov(dp(ghost)) : ''}</span></button>`;
      return `<button class="spot ghost ${tag} ${st}" ${pos0} ${act} aria-label="Place ${esc(ghost.name)} at ${pos}"><span class="gh">${avatar(ghost.name, S.D.cur.tm, sz, vis ? dp(ghost) : null, ghost.pos, S.D.cur.season)}</span><span class="nm">${esc(shortName(ghost.name))}</span>${lab(pos, ghost)}</button>`;
    }
    const dz = S.screen === 'draft' && S.D && !S.D.placing ? `data-drop="dp:${pos}:${bench ? 1 : 0}"` : '';
    return `<button class="spot empty ${tag} ${st}" ${pos0} ${act} ${dz} aria-label="${pos} ${bench ? 'bench' : 'starter'} spot"><span class="ring">${emptyJersey(pos, sz)}</span><span class="pp"><span class="pl dim">${bench ? 'Bench' : 'Starter'}</span></span></button>`;
  }
  // Long club names: smaller type instead of breaking a word in the middle (SUPERSONIC/S)
  const nameLen = n => { const w = Math.max(...String(n).split(/\s+/).map(x => x.length)); return w >= 13 ? 'lw2' : w >= 10 ? 'lw1' : ''; };
  const COURT_SVG = `<svg class="court-art" viewBox="0 0 500 520" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a40"/><stop offset="1" stop-color="#121b2b"/></linearGradient></defs>
    <rect x="6" y="6" width="488" height="508" rx="10" fill="url(#wood)" stroke="#3b4e6e" stroke-width="3"/>
    <g fill="none" stroke="#6f86ad" stroke-width="2.4" opacity=".8">
      <rect x="170" y="6" width="160" height="196" fill="rgba(255,182,39,.07)"/>
      <path d="M190 202a60 60 0 0 0 120 0"/><path d="M190 202a60 60 0 0 1 120 0" stroke-dasharray="6 7"/>
      <path d="M218 42h64"/><circle cx="250" cy="54" r="9" stroke="#ff8a3d" stroke-width="2.6"/><path d="M250 42v-36"/>
      <path d="M210 62a40 40 0 0 0 80 0"/>
      <path d="M44 6v132"/><path d="M456 6v132"/><path d="M44 138A222 222 0 0 0 456 138"/>
      <path d="M170 74h-14M170 106h-14M170 138h-14M330 74h14M330 106h14M330 138h14"/>
    </g></svg>`;
  // Who stands where at each position on the draft court: D.slot[i] is 0 (court) or 1 (bench). Picks without one keep draft order.
  // Moves pick a to an empty spot at `pos`, or swaps picks a and b: exactly those two change places, nobody else moves.
  // pos + k: an empty spot (k 0 = court, 1 = bench). b: another player, and exactly the two of them trade places.
  function courtMove(a, pos, b, k) {
    const D = S.D, P = D.picks; if (D.busy || !P[a] || (b != null && (!P[b] || b === a))) return false;
    normSlots(D);
    const as = E.assign(P);
    if (b != null && as[a] === as[b]) { const t = D.slot[a]; D.slot[a] = D.slot[b]; D.slot[b] = t; }   // same position: court and bench trade places
    else if (b == null && pos === as[a]) { if (courtOrder(D, as)[pos][k]) { D.mv = null; render(); return false; } D.slot[a] = k; }   // same position, the other (empty) spot
    else {
      const to = b != null ? as[b] : pos;
      if (b == null && courtOrder(D, as)[to][k]) { D.mv = null; render(); return false; }
      const arr = b != null ? Core.rearrange(P, a, to, b) : Core.rearrange(P, a, to); if (!arr) { D.mv = null; render(); return false; }
      const sa = D.slot[a], sb = b != null ? D.slot[b] : k;
      Core.fixPicks(P, arr); D.dirty = true;
      D.slot[a] = sb; if (b != null) D.slot[b] = sa;
    }
    normSlots(D); D.arranged = true; D.mv = null; D.mvMsg = null; render(); return true;
  }
  // Each position has two spots, [court, bench]; either may be empty. D.slot[i] keeps where pick i stands (picks without one fill in draft order).
  function courtOrder(D, as) {
    const P = D.picks, sl = D.slot || [], by = {}, out = {};
    E.POS.forEach(x => { by[x] = []; out[x] = [null, null]; });
    P.forEach((p, i) => by[as[i] || E.eligible(p)[0]].push(i));
    E.POS.forEach(x => {
      const o = out[x], rest = [];
      by[x].forEach(i => { const v = sl[i]; if ((v === 0 || v === 1) && !o[v]) o[v] = P[i]; else rest.push(i); });
      rest.forEach(i => { const v = o[0] ? 1 : 0; if (!o[v]) o[v] = P[i]; });
    });
    return out;
  }
  function normSlots(D) {
    const P = D.picks; if (!P.length) { D.slot = []; return; }
    const by = courtOrder(D, E.assign(P) || P.map(p => E.eligible(p)[0])), sl = new Array(P.length).fill(0);
    E.POS.forEach(x => by[x].forEach((p, k) => { if (p) sl[P.indexOf(p)] = k; }));
    D.slot = sl;
  }
  // The draft court's starters (one per position), used as the opening lineup when the player arranged the court himself.
  function courtFive(D) {
    const by = courtOrder(D, E.assign(D.picks) || []), five = E.POS.map(x => by[x][0] ? D.picks.indexOf(by[x][0]) : -1);
    return five.every(i => i >= 0) ? five : null;
  }
  function rosterPanel() {
    const D = S.D, P = D.picks;
    const as = P.length ? E.assign(P) : [];
    const byPos = courtOrder(D, as);
    const vis = !S.hard || S.revealed;
    const mover = D.mv != null && P[D.mv] ? P[D.mv] : null, moverPos = mover ? as[D.mv] : null;
    const sp = !mover && D.phase === 'choose' && D.sel != null && (!APP || D.placing) ? D.cur.players[D.sel] : null;
    const fp = sp ? fitPositions(sp) : [];
    const mvT = mover ? Core.origElig(mover).filter(x => x !== moverPos) : [];
    const stOf = (pos, k) => !sp ? '' : (fp.includes(pos) ? (D.selPos === pos && (D.selSlot == null ? 0 : D.selSlot) === k ? 'pick' : 'ok') : 'lock');
    let nT = 0;   // spots the player being moved can go to
    const cell = (pos, k) => {
      const p = byPos[pos][k], pi = p ? P.indexOf(p) : -1;
      if (mover) {
        // While a player is being moved, only the places he can really go light up; everyone else is dimmed (tapping one moves him instead).
        if (p) {
          if (pi === D.mv) return spotHtml(pos, p, 'mv', null, k === 1, pi);
          if (pos === moverPos || (mvT.includes(pos) && Core.origElig(p).includes(moverPos) && Core.rearrange(P, D.mv, pos, pi))) { nT++; return spotHtml(pos, p, 'swap', null, k === 1, pi); }
          // a position he can play, but this player cannot take his place: not a target, so it stays dimmed; a tap says why
          if (mvT.includes(pos)) return spotHtml(pos, p, 'elig', null, k === 1, pi);
          return spotHtml(pos, p, 'other', null, k === 1, pi);
        }
        const free = pos === moverPos || (mvT.includes(pos) && Core.rearrange(P, D.mv, pos));
        if (free) nT++;
        return spotHtml(pos, null, free ? 'mvok' : 'lock', null, k === 1);
      }
      const st = stOf(pos, k);
      const target = sp && fp.includes(pos) && !p;   // any empty spot, court or bench, at a position he can play
      if (p) return spotHtml(pos, p, D.phase !== 'spinning' ? 'movable' : '', null, k === 1, pi);
      if (target) return spotHtml(pos, null, st, st === 'pick' ? sp : null, k === 1);
      return spotHtml(pos, null, sp ? 'lock' : '', null, k === 1);
    };
    const avg = P.length && vis ? (P.reduce((a, p) => a + dp(p), 0) / P.length).toFixed(1) : '--';
    const courtH = E.POS.map(pos => cell(pos, 0)).join(''), benchH = E.POS.map(pos => `<div class="bslot"><div class="bl">${pos}</div>${cell(pos, 1)}</div>`).join('');
    const tap = APP ? 'Tap' : 'Click', canMove = !sp && !mover && P.length > 0 && D.phase !== 'spinning';
    const hint = mover && D.mvMsg ? D.mvMsg : mover ? (nT ? `Moving <b>${esc(mover.name)}</b> (now ${moverPos}). ${tap} a glowing spot to move him there, or a glowing player to swap places. ${tap} him again to cancel.`
      : `<b>${esc(mover.name)}</b> (now ${moverPos}) has no other open spot right now. ${tap} him again to cancel.`) :
      canMove && APP ? `${tap} a player to move him to another open spot or swap him with a teammate. You can also drag him.` : sp ? `<b>${esc(sp.name)}</b> can play ${fp.length ? fp.map(x => `<b>${x}</b>`).join(', ') : 'nowhere (no open spot)'}. ${APP ? 'Tap' : 'Click'} a lit spot to choose where he goes.` : 'Draft two players at every position. Versatile players can fill more than one spot, so you cannot stack five centers.';
    return `<div class="panel courtp"><div class="eyebrow">Your team &middot; ${P.length}/10</div>
      <div class="court ${sp ? 'picking' : ''}">${COURT_SVG}${courtH}</div>
      <div class="bench-h"><span>Bench</span></div>
      <div class="bench ${sp ? 'picking' : ''}">${benchH}</div>
      <div class="note courthint">${hint}${vis ? ' Team average: <b>' + avg + '</b>' : ' Ratings are hidden until the draft ends.'}</div></div>`;
  }
  SCREENS.draft = () => {
    if (APP) return appDraft();
    const D = S.D;
    D.rep = Report.analyze(D.picks, S.pool, poolKey());
    const t = D.phase === 'choose' ? D.cur : D.reel;
    const reel = `<div class="reelbox ${D.phase === 'spinning' ? 'spin' : ''} ${D.landed ? 'land' : ''} ${D.fx ? 'fx' : ''}" id="reelbox" style="${t ? clubStyle(t.tm) : ''}"><div id="reelC">${t ? crest(t.tm, 54) : ''}</div><div class="t"><small>Team</small><div class="v ${t ? nameLen(t.name) : ''}" id="reelT">${t ? esc(t.name) : 'Spin to start'}</div></div><div class="y led num" id="reelY">${t ? t.season : '----'}</div></div>`;
    const acts = D.phase === 'choose'
      ? `<div class="actions"><div class="dhint ${D.sel == null ? '' : 'on'}">${D.sel == null ? 'Choose a player below' : `Click a glowing spot on the court for <b>${esc(shortName(D.cur.players[D.sel].name))}</b>`}</div>
         <button class="btn ghost" data-a="respin" ${D.skips <= 0 ? 'disabled' : ''}>Re-spin &middot; ${D.skips} left</button>
         ${AD_BONUS && D.skips <= 0 && (D.bonus || 0) < Core.MAX_BONUS_SPINS ? '<button class="btn sm" data-a="bonusspin">+1 re-spin &middot; watch an ad</button>' : ''}
         ${S.hard ? `<button class="btn sm" data-a="scout" ${(D.scouts <= 0 || D.scoutedId === D.cur.id) ? 'disabled' : ''}>Scout this roll &middot; ${D.scouts} left</button>` : ''}</div>`
      : D.phase === 'idle' ? `<div class="actions"><button class="btn pri" data-a="spin">Spin</button><button class="btn ghost" disabled>Re-spin &middot; ${D.skips} left</button></div>`
        : '<div class="actions"><div class="spinlbl">Spinning<span>.</span><span>.</span><span>.</span></div></div>';
    let cards = '';
    if (D.phase === 'choose') {
      // Players who can be drafted first; the ones whose positions are already full (or who are on your team) below them.
      const ok = [], no = [];
      rosterOrder(D).forEach(i => { const p = D.cur.players[i]; (!D.picks.some(x => x.name === p.name) && E.canAdd(D.picks, p) ? ok : no).push(playerCard(p, i)); });
      const note = no.length ? `<div class="plnote cardsnote">${ok.length ? 'Not available' : 'No one on this roster fits your team'}. Each position takes exactly two players, so a player whose positions are already full cannot be drafted.${!ok.length && D.skips > 0 ? ' Use a re-spin.' : ''}</div>` : '';
      cards = `<div class="eyebrow">${D.cur.season} ${esc(D.cur.name)} &middot; choose one player</div><div class="cards">${ok.join('')}</div>${note}${no.length ? `<div class="cards dimset">${no.join('')}</div>` : ''}`;
    }
    else if (D.phase === 'idle') cards = '<p class="note">Spin to get a random team and season, then pick one player from that roster.</p>';
    return `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="font-size:36px">Draft &middot; pick ${Math.min(D.round + 1, 10)} of 10</h2>
      <div class="row"><span class="pill">${S.hard ? 'Hard' : 'Normal'}</span><span class="pill">${eraLabel()}</span></div></div>
      ${D.err ? `<div class="banner" role="alert">${esc(D.err)}</div>` : ''}
      ${miniRoster()}<div class="grid2"><div><div class="stage">${reel}${acts}</div>${cards}</div><div>${rosterPanel()}${teamReport(D.picks, 'Team report')}</div></div>${draftBar()}`;
  };
  // Phone-only strip: who is on each position so far (tap the court below to move players).
  function miniRoster(tap) {
    const D = S.D, P = D.picks, as = P.length ? E.assign(P) : [], vis = !S.hard || S.revealed;
    return `<div class="mini" ${tap ? 'data-a="squad" role="button" aria-label="Open squad"' : ''}>${E.POS.map(pos => { const ps = P.filter((p, i) => as[i] === pos); return `<div class="mc"><b>${pos}</b>${[0, 1].map(k => ps[k] ? `<span class="mp">${esc(shortName(ps[k].name))}${vis ? ` <i>${dp(ps[k])}</i>` : ''}</span>` : '<span class="mp e">&ndash;</span>').join('')}</div>`; }).join('')}</div>`;
  }
  // Phone-only sticky bar: the chosen player, where he goes, and the Draft button, always in reach.
  function draftBar() {
    const D = S.D; if (D.phase !== 'choose') return '';
    const sp = D.sel != null ? D.cur.players[D.sel] : null, vis = statsVisible();
    if (!sp) return `<div class="dbar"><div class="dbi"><span class="dbh">Tap a player to select him</span></div></div>`;
    const fp = fitPositions(sp);
    return `<div class="dbar sel"><div class="dbi"><div class="dbn">${esc(shortName(sp.name))}${vis ? ` <span class="ovr ${ovrCls(dp(sp))}">${dp(sp)}</span>` : ''}</div>
      <div class="dbp">${fp.length > 1 ? fp.map(x => `<button class="pchip ${D.selPos === x ? 'on' : ''}" data-a="place" data-v="${x}">${x}</button>`).join('') : `<span class="pchip on">${esc(fp[0] || '')}</span>`}</div></div>
      <button class="btn pri" data-a="confirm">Draft</button></div>`;
  }

  // ---------- Android app layout: tabs, sheets, menu, ranks and a one-screen draft ----------
  const TAB_IC = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6c3.600 3.200 3.600 9.600 0 12.800M18.400 5.600c-3.600 3.200-3.600 9.600 0 12.800"/></svg>',
    ranks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    account: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'
  };
  const TAB_SCREENS = ['menu', 'ranks', 'profile', 'ach'];
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const HUB_IC = { games: sv('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'), table: sv('<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v18"/>'), stats: sv('<path d="M5 20V10M12 20V4M19 20v-7"/>'), report: sv('<path d="M9 4h6l1 2h3v14H5V6h3z"/><path d="M9 13l2 2 4-4"/>'), awards: TAB_IC.ranks, bracket: sv('<path d="M4 5h6v5H4zM4 14h6v5H4zM14 9.500h6v5h-6z"/><path d="M10 7.500h2v9h-2M12 12h2"/>'), pogames: sv('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'), run: sv('<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>') };
  function renderTabs() {
    let nav = document.getElementById('tabs');
    if (!nav) { nav = document.createElement('nav'); nav.id = 'tabs'; nav.setAttribute('aria-label', 'Main'); document.body.appendChild(nav); }
    const show = TAB_SCREENS.includes(S.screen) || (['hub', 'po', 'end'].includes(S.screen) && !!S.L);
    document.body.classList.toggle('hastabs', show);
    document.body.classList.toggle('ingame', S.screen === 'game');
    if (!show) { nav.innerHTML = ''; return; }
    if (['hub', 'po', 'end'].includes(S.screen)) {
      const done = S.L.phase === 'seasonDone', cur = S.sheet && S.sheet.startsWith('h_') ? S.sheet.slice(2) : null;
      const items = S.screen === 'po' ? [['bracket', 'Bracket'], ['pogames', 'Games'], ['stats', 'Stats'], ['report', 'Report']] : S.screen === 'end' ? [['run', 'Run'], ['stats', 'Stats'], ['awards', 'Awards']] : done ? [['awards', 'Awards'], ['table', 'Standings'], ['stats', 'Stats']] : [['games', 'Games'], ['table', 'Table'], ['stats', 'Stats'], ['report', 'Report']];
      nav.style.setProperty('--n', items.length + 1);
      nav.innerHTML = `<button class="${cur ? '' : 'on'}" data-a="hsheet" data-v="">${TAB_IC.menu}<span>${S.screen === 'po' ? 'Series' : S.screen === 'end' ? 'Result' : 'Season'}</span></button>` + items.map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" data-a="hsheet" data-v="${k}">${HUB_IC[k]}<span>${n}</span></button>`).join('');
      return;
    }
    nav.style.removeProperty('--n');
    const it = (id, act, label) => `<button class="${S.screen === id ? 'on' : ''}" data-a="${act}" data-v="${id}">${TAB_IC[id]}<span>${label}</span></button>`;
    nav.innerHTML = it('menu', 'navtab', 'Play') + it('ranks', 'navtab', 'Ranks') + it('profile', 'navtab', 'Shop') + it('account', 'account', 'Account');
  }
  const SHG = '<button class="shg" data-a="sheetclose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 9 7 7 7-7"/></svg></button>';
  function sheetHtml() {
    if (S.sheet === 'squad' && S.D) {
      return `${SHG}<div class="shh"><h2>Your squad &middot; ${S.D.picks.length}/10</h2></div>${rosterPanel()}${APP ? `<div class="c2">${c2Report(S.D.picks, true)}</div>` : teamReport(S.D.picks, 'Team report')}`;
    }
    if (S.sheet === 'report' && S.D) return `${SHG}${APP ? `<div class="shh"><h2>Team report</h2></div><div class="c2">${c2Report(S.D.picks, true)}</div>` : teamReport(S.D.picks, 'Team report')}`;
    if (S.sheet === 'traits' && (S.user || S.D)) return traitsSheet();
    if (S.sheet === 'starter' && S.user) {
      const P = S.user.players, plan = S.plan, k = S.pickK, cur = plan.starters[k];
      return `${SHG}<div class="shh"><h2>Choose a starter</h2><span class="pill">${esc(P[cur].slot)} spot</span></div><div class="pk">${P.map((p, i) => `<button class="pkr ${i === cur ? 'on' : ''}" data-a="setstarter" data-i="${i}"><span class="pill">${esc(p.slot)}</span>${crest(p.fromTm, 30)}<span class="stn"><b>${esc(sn(p.name))}</b><small>${p.fromSeason} ${esc(p.fromTm)}${injOf(i) ? ' &middot; out ' + injOf(i) : plan.starters.includes(i) && i !== cur ? ' &middot; starts at ' + esc(P[plan.starters[plan.starters.indexOf(i)]].slot) : ''}</small></span><span class="ovr ${ovrCls(dp(p))}">${dp(p)}</span></button>`).join('')}</div>`;
    }
    if (['hub', 'po', 'end'].includes(S.screen) && S.sheet && S.sheet.startsWith('h_') && S.L) {
      const L = S.L, k = S.sheet.slice(2), T = { games: 'Recent games', table: 'Standings', stats: 'Season stats', report: 'Team report', awards: 'Awards', bracket: 'Bracket', pogames: 'Playoff games', run: 'Playoff run' };
      const po = L.po && L.po.champ != null ? `<div class="eyebrow">Playoff awards</div>${poAwardsHtml(L)}` : '';
      const c = k === 'games' ? (APP ? c3Games() : lastGames()) : k === 'table' ? (APP ? c3Table() : standingsHtml()) : k === 'stats' ? (APP ? c3Stats() : statsHtml()) : k === 'bracket' ? (APP ? c4Bracket() : '<div class="bracket">' + bracketHtml(L) + '</div>') : k === 'pogames' ? (APP ? c4PoGames() : poGamesHtml(L)) : k === 'run' ? `${pathHtml(L)}<div class="eyebrow" style="margin-top:16px">Playoff games</div>${poGamesHtml(L)}` : k === 'awards' ? `${S.screen === 'end' ? '' : trophyCase(L)}${po}<div class="eyebrow" style="margin-top:14px">Regular season awards</div>${awardsHtml(L)}` : APP ? `<div class="c2">${c2Report(S.user.players, true)}</div>` : teamReport(S.user.players, 'Team report');
      const st0 = APP && k === 'table' ? LG.standings(L).filter(x => x.conf === L.conf[0]).findIndex(x => x.i === 0) + 1 : 0, ord = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
      const pgw = (L.poGames || []).filter(g => g.win).length;
      const sub = !APP ? '' : k === 'bracket' && L.po ? esc(LG.roundName(L.po.round, L.R)) : k === 'pogames' && (L.poGames || []).length ? `${pgw}&ndash;${L.poGames.length - pgw}` : k === 'games' && L.userGames.length ? `${L.rec[0].w}&ndash;${L.rec[0].l}` : k === 'table' && st0 ? `You are <b>${ord(st0)}</b>${L.R.po.conf >= 2 ? ' in the conference' : ''}` : k === 'stats' ? `${L.userGames.length} games &middot; per game` : '';
      return `${SHG}<div class="shh${APP ? ' c3hh' : ''}"><h2>${T[k] || ''}</h2>${sub ? `<span>${sub}</span>` : ''}</div>${APP && ['games', 'table', 'stats', 'bracket', 'pogames'].includes(k) ? `<div class="c3">${c}</div>` : c}`;
    }
    if (S.sheet && S.sheet.startsWith('g_') && S.G) {
      const k = S.sheet.slice(2), T = { rot: 'Substitutions', tac: 'Tactics', team: 'Team stats', box: 'Box score', skip: 'Simulate' };
      if (k === 'skip') return `${SHG}<div class="shh"><h2>Simulate</h2></div><div class="shl"><button class="btn pri" data-a="gskip" data-v="q">Sim to end of quarter</button><button class="btn" data-a="gskip" data-v="g">Sim to final</button></div><p class="note" style="margin-top:12px">You can still coach at quarter breaks. Sim to final plays the rest of the game at once.</p>`;
      return `${SHG}<div class="shh"><h2>${T[k]}</h2></div>${S.gbody || ''}`;
    }
    if (S.sheet === 'account' && APP) return acctApp();
    if (S.sheet === 'account') {
      const p = S.prog;
      const head = S.acct ? `<div class="shn"><span style="${fxStyle(eqItem(p && p.equipped, 'namefx').id)}">${esc(S.acct.name)}</span>${p ? `<small>Level ${p.level} &middot; ${p.coins} coins</small>` : ''}</div>`
        : `<div class="shn"><span>Guest</span><small>Results and progress are not saved.</small></div>`;
      const login = S.acct ? '' : (window.Ads && Ads.native ? '<button class="btn pri" data-a="nativelogin">Sign in with Google</button>' : '<a class="btn pri" href="/api/auth/login">Sign in with Google</a>');
      return `${SHG}<div class="shh"><h2>Account</h2></div>${head}
        <div class="shl">${login}<button class="btn" data-a="acctrules">Rules</button>${APP?'<button class="btn" data-a="acctprivacy">Privacy policy</button>':'<a class="btn" href="/privacy" target="_blank" rel="noopener">Privacy policy</a>'}
        ${S.acct ? '<button class="btn" data-a="acctlogout">Sign out</button><button class="btn danger" data-a="acctdel">Delete my account and data</button>' : ''}</div>`;
    }
    return '';
  }
  function acctApp() {
    const p = S.prog, li = (ic, t, sub, a, cls) => `<button class="d6li ${cls || ''}" data-a="${a}"><span class="ic">${ic}</span><span class="t">${t}${sub ? `<small>${sub}</small>` : ''}</span><span class="ch">${D6.chev}</span></button>`;
    const rate = NATIVE && nativePlugin('AppUpdate') ? li(D6.star, 'Rate Perfect Season', 'Leave a rating on Google Play', 'rateapp', 'rate') : '';
    const game = `<div class="d6grp"><div class="gh">Game</div>${rate}${li(D6.book, 'Rules', 'How the draft, season and playoffs work', 'acctrules')}${li(D6.bulb, 'Show tips again', 'The short hints on each screen', 'tipsreset')}</div>`;
    // Website only: a contact row and the Android app (the app itself already is the Android app).
    const mail = NATIVE ? '' : `<a class="d6li" href="mailto:perfectseasongames@gmail.com"><span class="ic">${D6.mail}</span><span class="t">Contact<small>perfectseasongames@gmail.com</small></span><span class="ch">${D6.chev}</span></a>`;
    const droid = NATIVE ? '' : `<div class="d6grp"><div class="gh">Android app</div><div class="d6app">${playBtn()}<span>Same account.<br>Play anywhere.</span></div></div>`;
    const priv = `<div class="d6grp"><div class="gh">Privacy</div>${li(D6.shield, 'Privacy policy', '', 'acctprivacy')}${window.Ads && Ads.privacyNeeded && Ads.privacyNeeded() ? li(D6.ad, 'Ad privacy choices', 'Change your consent for ads', 'adprivacy') : ''}${mail}</div>${droid}`;
    const foot = '<div class="d6foot">Perfect Season is an independent fan game, not affiliated with the NBA or Euroleague Basketball.</div>';
    const top = `<div class="d6shh"><h2>Account</h2><button class="d6x" data-a="sheetclose" aria-label="Close">${D6.x}</button></div>`;
    if (!S.acct) {
      const login = window.Ads && Ads.native ? `<button class="d6btn g" data-a="nativelogin">${D6.google}Sign in with Google</button>` : `<a class="d6btn g" href="/api/auth/login">${D6.google}Sign in with Google</a>`;
      return `${top}<div class="d6acc"><div class="d6guest"><b class="h">Playing as guest</b><p>Everything works, but nothing is kept. Sign in to keep your seasons.</p><ul>${['Your seasons and records saved', 'A place on the leaderboard', 'XP, levels, coins and the shop', 'Achievements and titles'].map(x => `<li>${D6.check}${x}</li>`).join('')}</ul>${login}</div>${game}${priv}${foot}</div>`;
    }
    const eq = p && p.equipped, title = p ? titleOf(eqItem(eq, 'title').id) : '', nd = p ? PG.ACH.filter(a => (p.owned || []).includes(PG.achItem(a.id))).length : 0;
    const nxt = p ? PG.ITEMS.filter(i => i.lv && i.lv > p.level).sort((a, b) => a.lv - b.lv)[0] : null, sl = nxt && PG.SLOTS.find(x => x.id === nxt.slot);
    const lv = p ? `<div class="d6lvc"><div class="top"><span class="l">Level<b class="num">${p.level}</b></span><span class="n">${p.max ? 'Max level' : `<b>${p.into}</b> / ${p.span} XP to level ${p.level + 1}`}</span></div><div class="d6bar"><i style="width:${p.max ? 100 : Math.round(100 * p.into / p.span)}%"></i></div><div class="ft"><span>${p.xp} XP total</span>${nxt ? `<span>Level ${nxt.lv} unlocks ${esc(nxt.name)}${sl ? ' ' + esc(sl.name.toLowerCase()) : ''}</span>` : ''}</div></div>
      <button class="d6achrow" data-a="achopen"><span class="ic">${D6.star}</span><span style="min-width:0"><span class="t">Achievements<span>${nd} / ${PG.ACH.length}</span></span><span class="bar"><i style="width:${Math.round(100 * nd / PG.ACH.length)}%"></i></span></span><span class="ch">${D6.chev}</span></button>` : '';
    return `${top}<div class="d6acc"><div class="d6acch"><div class="d6av">${esc(ini6(S.acct.name))}</div><div style="min-width:0"><div class="nm"><span style="${fxStyle(eqItem(eq, 'namefx').id)}">${esc(S.acct.name)}</span>${title ? `<span class="tt">${esc(title)}</span>` : ''}</div>${p ? `<div class="mt"><span class="d6coin">${COIN}<b class="num">${p.coins}</b></span></div>` : ''}</div></div>
      ${lv}${game}<div class="d6grp"><div class="gh">Account</div>${S.acct.nameSet != null ? li(D6.pen, 'Change coach name', 'Shown on the leaderboard', 'acctname') : ''}${li(D6.out, 'Sign out', '', 'acctlogout')}</div>${priv}
      <div class="d6grp">${li(D6.trash, 'Delete account and data', 'Removes every saved season, XP and item', 'acctdel', 'dang')}</div>${foot}</div>`;
  }
  function refreshSheet() {
    let el = document.getElementById('sheet');
    if (!el) { el = document.createElement('div'); el.id = 'sheet'; el.setAttribute('data-a', 'sheetclose'); el.innerHTML = '<div class="sh" data-a="noop"></div>'; document.body.appendChild(el); }
    if ((S.sheet === 'squad' || S.sheet === 'report') && S.screen !== 'draft') S.sheet = null;
    if ((S.sheet === 'starter' || S.sheet === 'traits') && !['prep', 'coach', 'hub', 'po', 'end'].includes(S.screen)) S.sheet = null;
    if (S.sheet && S.sheet.startsWith('h_') && !['hub', 'po', 'end'].includes(S.screen)) S.sheet = null;
    if (S.sheet && S.sheet.startsWith('g_') && S.screen !== 'game') S.sheet = null;
    const h = S.sheet ? sheetHtml() : '';
    el.classList.toggle('on', !!h);
    if (el.firstChild && !(S.sheet && S.sheet.startsWith('g_'))) { el.firstChild.style.transform = ''; el.firstChild.style.transition = ''; }
    if (h) { const sh = el.firstChild, y = sh._k === S.sheet ? sh.scrollTop : 0; if (sh._h !== h) { sh.innerHTML = h; sh._h = h; } sh._k = S.sheet; sh.scrollTop = y; }
  }
  const MODE_TXT = ['See every player\'s stats and overall before you pick. The season plays exactly the same in both modes.', 'Stats and overalls are hidden. One Scout per draft reveals a full roll. The season plays the same; your score is multiplied by 1.5.'];
  function resumeHtml() {
    const msg = S.restoreMsg ? `<p class="note rsmsg">${esc(S.restoreMsg)}</p>` : '';
    if (!resumable()) return msg;
    const rcomp = S.run ? S.runCfg && S.runCfg.comp : S.stored && S.stored.comp, lg = COMPS[rcomp] ? COMPS[rcomp].name + ' ' : '';
    return `${msg}<button class="btn amb go rsbtn" data-a="resumerun" ${S.restoring ? 'disabled' : ''}>Resume ${lg}${resumeStage() === 'draft' ? 'draft' : 'season'}</button>`;
  }
  // ---------- home (app) ----------
  const AMIC = {
    spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4"/><circle cx="12" cy="12" r="2"/></svg>',
    team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.3"/><path d="M16 14.6c2 .2 3.6 1.5 4.3 3.9"/></svg>',
    whistle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h11l3-3h3v5a6 6 0 1 1-11 3.3"/><circle cx="9" cy="15" r="2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>'
  };
  function amResume() {
    const msg = S.restoreMsg ? `<p class="note rsmsg">${esc(S.restoreMsg)}</p>` : '';
    if (!resumable()) return msg;
    const live = S.run && S.resume, st = S.stored || {}, rcomp = live ? S.runCfg && S.runCfg.comp : st.comp, stage = resumeStage();
    const nm = live ? S.teamName : st.name || S.teamName || 'My Team', from = live ? S.runCfg && S.runCfg.from : st.from, to = live ? S.runCfg && S.runCfg.to : st.to;
    const lg = COMPS[rcomp] ? COMPS[rcomp].name : '', L = live && S.L, r = L && L.rec && L.rec[0];
    const what = stage === 'draft' ? `Draft &middot; ${live && S.D ? S.D.picks.length : (st.d && st.d.round) || 0}/10 picked` : L && L.phase === 'playoffs' ? 'Playoffs' : r ? `Season &middot; ${r.w}-${r.l}` : 'Season in progress';
    return `${msg}<button class="amr" data-a="resumerun" ${S.restoring ? 'disabled' : ''}>${teamMono(nm, 38)}<span class="tx"><small>Continue where you left off</small><b>${esc(nm)}</b><em>${lg}${from ? ' &middot; ' + from + '&ndash;' + to : ''} &middot; ${what}</em></span><span class="rp">${AMIC.play}</span></button>`;
  }
  // The three tiles for a returning player (best season, seasons, rank), or how the game works for a new one.
  function amStats() {
    const runs = (S.runs || []).filter(r => (r.comp || 'nba') === S.comp);
    const best = runs.slice().sort((a, b) => (b.score || 0) - (a.score || 0))[0], lb = lbOf(), me = lb && lb.me;
    if (best && S.acct && !lb.loaded && !lb.busy && !lb.err) setTimeout(() => lbLoad('first'), 0);   // only for the rank tile
    const perfect = runs.filter(r => r.l === 0 && r.w >= RL().games).length;
    return best ? `<div class="ams" id="amstats"><div><span>Best season</span><b class="num">${best.w}-${best.l}</b><small>${esc(trRes(best.res))}</small></div><div><span>Seasons</span><b class="num">${runs.length}</b><small>${perfect ? perfect + ' perfect' : 'saved'}</small></div><div><span>Rank</span><b class="num">${me && me.rank ? '#' + me.rank : '&ndash;'}</b><small>${me && me.score ? me.score + ' pts' : 'leaderboard'}</small></div></div>`
      : `<div class="amst" id="amstats">${[[AMIC.spin, 'Spin', 'a random roster'], [AMIC.team, 'Draft 10', 'one player each'], [AMIC.whistle, 'Coach', RL().games + ' games']].map(([ic, t, d], k) => `<div><span class="ic">${ic}</span><b>${t}</b><small>${d}</small></div>${k < 2 ? '<i></i>' : ''}`).join('')}</div>`;
  }
  function appMenu() {
    const stats = amStats();
    const sub = S.acct ? '' : '<div class="amg">Playing as guest: sign in to save results and appear on the leaderboard.</div>';
    const pr = CF().presets, era = S.from === CF().minY && S.to === CF().maxY ? 'All-Time' : S.from + '&ndash;' + S.to;
    return `<div class="am am2">
      <div class="gotab amc" id="comps">${Object.values(COMPS).map(c => `<button class="${S.comp === c.id ? 'on' : ''}" data-a="comp" data-v="${c.id}">${c.name}</button>`).join('')}</div>
      ${amResume()}
      <div class="amh"><div class="am-t">Draft 10.<br>Coach them to <em>${RL().games}-0</em>.</div>${stats}${sub}</div>
      <section class="ame"><div class="hd"><span>Era</span><b class="num" id="yrtxt">${era}</b><small class="num">${S.pool.length} teams</small></div>
        <div class="amchips" id="presets">${pr.map(p => `<button class="${S.from === p[1] && S.to === p[2] ? 'on' : ''}" data-a="preset" data-f="${p[1]}" data-t="${p[2]}">${p[0] === 'All-Time' ? 'All-Time' : p[0].replace(/^(19|20)/, "'")}</button>`).join('')}</div>
        ${rangeHtml()}
        <div class="note" id="eranote">${eraInfo()}</div></section>
      <section class="amm">
        <button class="mode ${!S.hard ? 'on' : ''}" data-a="hard" data-v="0"><span class="mi">${ICON_OPEN}</span><span class="mt"><b>Normal</b><small>Every rating visible</small></span></button>
        <button class="mode ${S.hard ? 'on' : ''}" data-a="hard" data-v="1"><span class="mi">${ICON_BLIND}</span><span class="mt"><b>Hard <em>x1.5</em></b><small>Ratings hidden</small></span></button>
      </section>
      <div class="note am-minfo" id="modeinfo">${S.modeShown ? MODE_TXT[S.hard ? 1 : 0] : ''}</div>
      <button class="amgo${S.starting ? ' busy' : ''}" data-a="start" id="startbtn" ${S.pool.length < MIN_POOL ? 'disabled' : ''}><b>Start draft${S.starting ? '<i class="bspin" aria-hidden="true"></i>' : ''}</b><small>${CF().name || S.comp.toUpperCase()} &middot; ${era} &middot; ${S.hard ? 'Hard' : 'Normal'}</small></button><p class="note" id="startErr" role="alert"></p>
    </div>`;
  }
  const rkRow = (n, who, sub, rec, sc, cls) => `<div class="lrow ${n === '' ? 'nn' : ''} ${cls || ''}">${n === '' ? '' : `<span class="ln num">${n}</span>`}<span class="lw">${who}<small>${sub}</small></span><span class="lr num">${rec}</span><span class="ls num">${sc}</span></div>`;
  // ---------- Ranks: the board and My seasons load page by page ----------
  // Board: 25 coaches per page (each with their best verified season), "Show more" to the end, and the signed-in coach's own
  // row pinned at the bottom whenever it is not on screen (tap it to jump there). My seasons: 15 per page, Recent or Best.
  const lbOf = () => (S.lbs = S.lbs || {})[S.comp] || (S.lbs[S.comp] = { rows: [], start: 0, total: null, me: null, busy: false, err: false });
  const myKey = () => S.comp + '|' + (S.msort === 'best' ? 'best' : 'recent');
  const myOf = () => (S.mys = S.mys || {})[myKey()] || (S.mys[myKey()] = { rows: [], done: false, stats: null, busy: false, err: false });
  function ranksReset() { S.lbs = {}; S.mys = {}; }
  const lbFetch = (comp, offset) => api('/api/leaderboard?comp=' + comp + '&offset=' + offset);
  async function lbLoad(how) {
    const lb = lbOf(), comp = S.comp; if (lb.busy) return; lb.busy = true; lb.err = false; if (S.screen === 'ranks') render();
    try {
      if (how === 'first') {
        const [r, m] = await Promise.all([lbFetch(comp, 0), S.acct ? api('/api/leaderboard?comp=' + comp + '&me=1').catch(() => null) : null]);
        lb.rows = r.board || []; lb.start = 0; lb.total = r.total; lb.me = m && m.me; lb.loaded = true; S.lbShow = 10;
      } else if (how === 'more') {
        const r = await lbFetch(comp, lb.start + lb.rows.length);
        const last = lb.rows.length ? lb.rows[lb.rows.length - 1].rank : 0;
        lb.rows = lb.rows.concat((r.board || []).filter(x => x.rank > last)); lb.total = r.total;
      } else if (how === 'prev') {
        const from = Math.max(0, lb.start - 25), r = await lbFetch(comp, from);
        lb.rows = (r.board || []).filter(x => x.rank <= lb.start).concat(lb.rows); lb.start = from; lb.total = r.total;
      } else if (how === 'me' && lb.me) {
        const from = Math.max(0, lb.me.rank - 4), r = await lbFetch(comp, from);
        lb.rows = r.board || []; lb.start = from; lb.total = r.total; lb.jump = true; S.lbShow = 10;
      }
    } catch (e) { lb.err = true; }
    lb.busy = false;
    if (APP && S.screen === 'menu' && S.comp === comp) { const el = document.getElementById('amstats'); if (el) el.outerHTML = amStats(); }
    if (S.screen === 'ranks' && S.comp === comp) {
      const y = window.scrollY; render();
      if (lb.jump) { lb.jump = false; const el = document.querySelector('.llist .lrow.me, .d6row.me'); if (el) el.scrollIntoView({ block: 'center' }); }
      else if (how === 'more') window.scrollTo(0, y);
    }
  }
  async function myLoad(more) {
    const my = myOf(), key = myKey(), [comp, sort] = key.split('|'); if (my.busy || !S.acct) return;
    my.busy = true; my.err = false; if (S.screen === 'ranks') render();
    try {
      const r = await api('/api/runs?comp=' + comp + '&sort=' + sort + '&offset=' + (more ? my.rows.length : 0));
      const got = r.runs || [];
      my.rows = more ? my.rows.concat(got) : got; if (r.stats) my.stats = r.stats; my.done = got.length < (r.page || 15); my.loaded = true;
    } catch (e) { my.err = true; }
    my.busy = false;
    if (S.screen === 'ranks' && myKey() === key) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  }
  const nfmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // ---------- App ranks (v6) ----------
  const resKind = r => /champ/i.test(r) ? 'ch' : /missed|did not/i.test(r) ? 'miss' : /final/i.test(r) && !/conf|semi|four/i.test(r) ? 'fn' : 'out';
  const resShort = r => { const t = trRes(r).replace(/^Eliminated:\s*/i, ''); return /champ/i.test(t) ? 'Champion' : t.replace(/Conference/i, 'Conf.').replace(/semifinals?/i, 'semis'); };
  function resChip6(r) { const k = resKind(r); return k === 'ch' ? `<span class="d6chip ch">${D6.cup}Champion</span>` : `<span class="d6chip ${k === 'fn' ? 'fn' : k === 'miss' ? '' : 'out'}">${esc(resShort(r))}</span>`; }
  function ranksApp() {
    const mine = S.rk === 'mine';
    const segs = `<div class="d6seg">${Object.values(COMPS).map(c => `<button class="${S.comp === c.id ? 'on' : ''}" data-a="comp" data-v="${c.id}">${c.name}</button>`).join('')}</div>
      <div class="d6seg sub"><button class="${!mine ? 'on' : ''}" data-a="rk" data-v="board">Leaderboard</button><button class="${mine ? 'on' : ''}" data-a="rk" data-v="mine">My seasons</button></div>`;
    const empty = (t, d, act) => `<div class="d6empty"><div class="ic">${D6.ball}</div><b>${t}</b><p>${d}</p>${act}</div>`;
    const playBtn = `<button class="d6btn pri" data-a="navtab" data-v="menu">${D6.play}Play a season</button>`;
    const loginBtn = window.Ads && Ads.native ? `<button class="d6btn g" data-a="nativelogin">${D6.google}Sign in with Google</button>` : `<a class="d6btn g" href="/api/auth/login">${D6.google}Sign in with Google</a>`;
    let body = '';
    if (mine) {
      if (!S.acct) body = empty('Your seasons', 'Sign in with Google to save every season with its record and score.', loginBtn);
      else {
        const my = myOf(); if (!my.loaded && !my.busy && !my.err) setTimeout(() => myLoad(false), 0);
        const st = my.stats, best = S.msort === 'best';
        const sum = st && st.seasons ? `<div class="d6sum"><div><div class="kl">Seasons</div><div class="kv num">${nfmt(st.seasons)}</div></div><div class="hot"><div class="kl">Titles</div><div class="kv num">${st.titles}</div></div><div><div class="kl">Best</div><div class="kv num">${esc(st.best || '-')}</div></div></div>` : '';
        const sort = `<div class="d6seg sub"><button class="${best ? '' : 'on'}" data-a="msort" data-v="recent">Recent</button><button class="${best ? 'on' : ''}" data-a="msort" data-v="best">Best</button></div>`;
        const ic = k => k === 'ch' ? `<span class="ok">${D6.cup}</span>` : k === 'miss' ? `<span class="mi">${D6.dash}</span>` : `<span class="no">${D6.x}</span>`;
        const row = r => { const k = resKind(r.res); return `<div class="d6srow ${k === 'ch' ? 'ch' : k === 'miss' ? '' : 'out'}"><span class="ic">${ic(k)}</span><div style="min-width:0"><div class="r1">${esc(k === 'ch' ? CF().name + ' Champions' : trRes(r.res).replace(/^Eliminated:\s*/i, 'Out: '))}</div><div class="r2">${r.hard ? 'Hard' : 'Normal'} &middot; ${esc(r.eraLabel || '')}</div></div><div class="rt"><b class="num">${r.w}-${r.l}</b><span class="num">${r.score}</span></div></div>`; };
        body = !my.loaded ? `<p class="d6none">${my.err ? 'Could not load your seasons. <button class="btn sm" data-a="mymore">Try again</button>' : 'Loading...'}</p>`
          : !my.rows.length ? empty(`No ${CF().name} seasons yet`, 'Finish a season and it shows up here with your record and score.', playBtn)
          : sum + sort + `<div class="d6lb">${my.rows.map(row).join('')}</div>` + (my.err ? '<p class="d6none">Could not load more.</p>' : '') + (!my.done ? `<button class="d6more" data-a="mymore" ${my.busy ? 'disabled' : ''}>${my.busy ? 'Loading...' : 'Show more'}</button>` : '');
      }
    } else {
      const lb = lbOf(); if (!lb.loaded && !lb.busy && !lb.err) setTimeout(() => lbLoad('first'), 0);
      const meRank = lb.me ? lb.me.rank : 0, show = Math.min(lb.rows.length, S.lbShow || 10), rows = lb.rows.slice(0, show), end = lb.start + show;
      const who = b => `<span style="${fxStyle(b.fx)}">${esc(b.name)}</span>${titleOf(b.title) ? `<span class="tt">${esc(titleOf(b.title))}</span>` : ''}`;
      const row = b => `<div class="d6row ${b.rank <= 3 ? 'pd' + b.rank : ''} ${b.rank === meRank ? 'me' : ''}"><span class="n num">${b.rank}</span><div style="min-width:0"><div class="nm">${who(b)}</div><div class="sub">${resChip6(b.res)}${b.hard ? `<span class="d6chip hd">${D6.fire}Hard</span>` : ''}</div></div><div class="rt"><b class="num">${b.score}</b><span class="num">${b.w}-${b.l}</span></div></div>`;
      const me = lb.me ? `<button class="d6me" data-a="lbjump" aria-label="Show my place"><span class="rk num"><small>#</small>${nfmt(meRank)}</span><span><span class="k">Your rank</span><span class="t">Top <b>${Math.max(1, Math.ceil(100 * meRank / Math.max(1, lb.total || 1)))}%</b> of <b>${nfmt(lb.total || 0)}</b> coaches<br>Best season <b>${lb.me.w}-${lb.me.l}</b>${lb.me.hard ? ' &middot; Hard' : ''}</span></span><span class="sc"><b class="num">${lb.me.score}</b><span>Score</span></span></button>` : '';
      const more = lb.total != null && end < lb.total;
      body = !lb.loaded ? `<p class="d6none">${lb.err ? 'Could not load the leaderboard. <button class="btn sm" data-a="lbfirst">Try again</button>' : 'Loading...'}</p>`
        : !lb.rows.length && !lb.start ? empty('No entries yet', 'Finish a season to get on the board.', playBtn)
        : me + (lb.start > 0 ? `<button class="d6more" data-a="lbprev" ${lb.busy ? 'disabled' : ''}>Show higher ranks</button>` : '') + `<div class="d6lb">${rows.map(row).join('')}</div>`
          + (lb.err ? '<p class="d6none">Could not load more.</p>' : '')
          + `<div class="d6pg"><span>Showing <b>${nfmt(lb.start + 1)}-${nfmt(end)}</b> of <b>${nfmt(lb.total || end)}</b></span>${lb.total ? `<span>Page ${Math.ceil(end / 10)} of ${Math.max(1, Math.ceil(lb.total / 10))}</span>` : ''}</div>`
          + (more ? `<button class="d6more" data-a="lbnext" ${lb.busy ? 'disabled' : ''}>${lb.busy ? 'Loading...' : 'Show next 10'}</button>` : '');
    }
    return `<div class="d6">${segs}${body}</div>`;
  }
  SCREENS.ranks = () => {
    if (APP) return ranksApp();
    const mine = S.rk === 'mine';
    let list, pin = '';
    if (mine) {
      if (!S.acct) list = '<p class="note">Sign in with Google to save your seasons and achievements.</p>';
      else {
        const my = myOf(); if (!my.loaded && !my.busy && !my.err) setTimeout(() => myLoad(false), 0);
        const st = my.stats, best = S.msort === 'best';
        const head = st && st.seasons ? `<div class="lsum"><span><b>${nfmt(st.seasons)}</b> season${st.seasons === 1 ? '' : 's'}</span><span><b>${st.titles}</b> title${st.titles === 1 ? '' : 's'}</span>${st.best ? `<span>best <b>${esc(st.best)}</b></span>` : ''}</div>` : '';
        const sortSeg = `<div class="seg msort"><button class="${best ? '' : 'on'}" data-a="msort" data-v="recent">Recent</button><button class="${best ? 'on' : ''}" data-a="msort" data-v="best">Best</button></div>`;
        const rows = my.rows.map(r => rkRow('', esc(trRes(r.res)), (r.hard ? 'Hard' : 'Normal') + ' &middot; ' + esc(r.eraLabel || ''), r.w + '-' + r.l, r.score)).join('');
        list = head + sortSeg + (!my.loaded ? `<p class="note">${my.err ? 'Could not load your seasons. <button class="btn sm" data-a="mymore">Try again</button>' : 'Loading...'}</p>`
          : !my.rows.length ? '<p class="note">No saved ' + CF().name + ' seasons yet.</p>'
          : rows + (my.err ? '<p class="note">Could not load more.</p>' : '') + (!my.done ? `<button class="btn lmore" data-a="mymore" ${my.busy ? 'disabled' : ''}>${my.busy ? 'Loading...' : 'Show more'}</button>` : ''));
      }
    } else {
      const lb = lbOf(); if (!lb.loaded && !lb.busy && !lb.err) setTimeout(() => lbLoad('first'), 0);
      const meRank = lb.me ? lb.me.rank : 0, end = lb.start + lb.rows.length;
      const who = b => `<span style="${fxStyle(b.fx)}">${esc(b.name)}</span>${titleOf(b.title) ? `<span class="lttl">${esc(titleOf(b.title))}</span>` : ''}`;
      const sub = b => esc(trRes(b.res)) + (b.hard ? ' &middot; Hard' : '');
      list = !lb.loaded ? `<p class="note">${lb.err ? 'Could not load the leaderboard. <button class="btn sm" data-a="lbfirst">Try again</button>' : 'Loading...'}</p>`
        : !lb.rows.length && !lb.start ? '<p class="note">No entries yet. Finish a season to get on the board.</p>'
        : `<div class="lsum"><span><b>${nfmt(lb.total || 0)}</b> coach${lb.total === 1 ? '' : 'es'}</span>${meRank ? `<span>you are <b>#${nfmt(meRank)}</b></span>` : ''}</div>`
          + (lb.start > 0 ? `<button class="btn lmore" data-a="lbprev" ${lb.busy ? 'disabled' : ''}>Show higher ranks</button>` : '')
          + lb.rows.map(b => rkRow(b.rank, who(b), sub(b), b.w + '-' + b.l, b.score, b.rank === meRank ? 'me' : '')).join('')
          + (lb.err ? '<p class="note">Could not load more.</p>' : '')
          + (lb.total != null && end < lb.total ? `<button class="btn lmore" data-a="lbmore" ${lb.busy ? 'disabled' : ''}>${lb.busy ? 'Loading...' : 'Show more'}</button>` : '');
      if (lb.me && (meRank <= lb.start || meRank > end)) pin = `<button class="lpin" data-a="lbjump" aria-label="Jump to your place">${rkRow(meRank, who(lb.me), sub(lb.me), lb.me.w + '-' + lb.me.l, lb.me.score, 'me')}</button>`;
    }
    return `<div class="am">
      <div class="comps seg" id="comps">${Object.values(COMPS).map(c => `<button class="${S.comp === c.id ? 'on' : ''}" data-a="comp" data-v="${c.id}">${c.name}</button>`).join('')}</div>
      <div class="seg rk"><button class="${!mine ? 'on' : ''}" data-a="rk" data-v="board">Leaderboard</button><button class="${mine ? 'on' : ''}" data-a="rk" data-v="mine">My seasons</button></div>
      <div class="llist${pin ? ' pinned' : ''}">${list}</div>${pin}</div>`;
  };
  function playerRow(p, i) {
    const D = S.D, t = D.cur, sel = D.sel === i;
    const taken = D.picks.some(x => x.name === p.name), fits = !taken && E.canAdd(D.picks, p), dis = taken || !fits, vis = statsVisible();
    const why = taken ? '<span class="pw">On roster</span>' : !fits ? `<span class="pw">${E.eligible(p).join('/')} full</span>` : '';
    const quick = vis ? `<span class="pq"><b>${dec(p.ppg)}</b> PTS <b>${dec(p.rpg)}</b> REB <b>${dec(p.apg)}</b> AST</span>` : '<span class="pq">Stats hidden</span>';
    const st = (l, v) => `<span>${l}<b>${v}</b></span>`;
    const more = sel && vis ? `<span class="pex"><span class="pgrid">${st('MIN', dec(p.mpg))}${st('STL', dec(p.spg))}${st('BLK', dec(p.bpg))}${st('FG%', pct(p.fg))}${st('3P%', pct(p.tp))}</span>${traitBadge(p, true)}${honBadges(p)}</span>` : '';
    return `<button class="prow ${sel ? 'sel' : ''} ${dis ? 'dis' : ''}" style="--h:${hueOf(t.tm)};${clubStyle(t.tm)}" data-a="sel" data-i="${i}" ${dis ? 'aria-disabled="true"' : ''}>
      <span class="pav">${avatar(p.name, t.tm, 46, vis ? dp(p) : null, p.pos, t.season)}</span>
      <span class="pmn"><b class="pnm">${esc(sn(p.name))}</b><span class="pmt">${posChips(p)}${why}</span>${quick}</span>
      <span class="ovr ${vis ? ovrCls(dp(p)) : 'tq'}">${vis ? dp(p) : '??'}</span>${more}</button>`;
  }
  // Players you can draft come first; those whose positions are already full (or who are on your roster) are listed after a short explanation.
  // Normal mode lists the best players first. Hard mode shuffles the roster (the data order would give the best player away), and keeps
  // that order for as long as the same roll is on screen.
  function rosterOrder(D) {
    const P = D.cur.players, ix = P.map((_, i) => i);
    if (!S.hard) return ix.sort((a, b) => dp(P[b]) - dp(P[a]) || a - b);
    const key = D.cur.id + '|' + D.round + '|' + (D.id || '') + '|' + (D.skips || 0);
    if (D.ordKey !== key) {
      let h = 2166136261; for (let k = 0; k < key.length; k++) { h ^= key.charCodeAt(k); h = Math.imul(h, 16777619); }
      const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
      for (let k = ix.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); const t = ix[k]; ix[k] = ix[j]; ix[j] = t; }
      D.ordKey = key; D.ord = ix;
    }
    return D.ord.slice();
  }
  function draftList(D) {
    const ok = [], no = [];
    rosterOrder(D).forEach(i => { const p = D.cur.players[i], taken = D.picks.some(x => x.name === p.name); (!taken && E.canAdd(D.picks, p) ? ok : no).push(playerRow(p, i)); });
    const note = no.length ? `<div class="plnote">${ok.length ? 'Not available' : 'No one on this roster fits your team'}. Each position takes exactly two players, so a player whose positions are already full cannot be drafted.${!ok.length && D.skips > 0 ? ' Use a re-spin.' : ''}</div>` : '';
    return `<div class="plist">${ok.join('')}${note}${no.join('')}</div>`;
  }
  // The court stays in the background. A spin raises a layer with the roll; Draft lowers it so you tap the spot on the court.
  function appDraft() {
    const D = S.D;
    D.rep = Report.analyze(D.picks, S.pool, poolKey());
    const sp = D.phase === 'choose' && D.sel != null ? D.cur.players[D.sel] : null, vis = statsVisible();
    const placing = !!(sp && D.placing), t = D.phase === 'choose' ? D.cur : D.reel;
    const reel = `<div class="reelbox ${D.phase === 'spinning' ? 'spin' : ''} ${D.landed ? 'land' : ''} ${D.fx ? 'fx' : ''}" id="reelbox" style="${t ? clubStyle(t.tm) : ''}"><div id="reelC">${t ? crest(t.tm, 54) : ''}</div><div class="t"><small>Team</small><div class="v ${t ? nameLen(t.name) : ''}" id="reelT">${t ? esc(t.name) : 'Spin to start'}</div></div><div class="y led num" id="reelY">${t ? t.season : '----'}</div></div>`;
    const rd = D.round + (D.ghost ? 1 : 0);   // a pick being confirmed already counts
    const dots = '<div class="dots" aria-label="Pick ' + Math.min(rd + 1, 10) + ' of 10">' + Array.from({ length: 10 }, (_, k) => `<i class="${k < rd ? 'd' : k === rd ? 'c' : ''}"></i>`).join('') + '</div>';
    const chips = D.phase === 'choose' ? `<div class="rsp"><button class="rsp-b" data-a="respin" ${D.skips <= 0 ? 'disabled' : ''}>${IC_RS}<span><b>Re-spin</b><small>${D.skips} left</small></span></button>
      ${AD_BONUS && D.skips <= 0 && (D.bonus || 0) < Core.MAX_BONUS_SPINS ? `<button class="rsp-b ad" data-a="bonusspin">${IC_CAM}<span><b>Watch ad</b><small>+1 re-spin</small></span></button>` : ''}
      ${S.hard ? `<button class="rsp-b" data-a="scout" ${(D.scouts <= 0 || D.scoutedId === D.cur.id) ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5"/></svg><span><b>Scout</b><small>${D.scouts} left</small></span></button>` : ''}</div>` : '';
    let layer = '', bar = '';
    if (placing) {
      bar = `<div class="dbar sel dpl"><span class="pav">${avatar(sp.name, D.cur.tm, 40, vis ? dp(sp) : null, sp.pos, D.cur.season)}</span><div class="dbi"><div class="dbn">${esc(shortName(sp.name))}${vis ? ` <span class="ovr ${ovrCls(dp(sp))}">${dp(sp)}</span>` : ''}</div><span class="dbh">Tap a lit spot: ${fitPositions(sp).join(', ')}</span></div><button class="dbk" data-a="cancelplace"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button></div>`;
    } else if (D.phase === 'choose' || D.phase === 'spinning') {
      const min = D.phase === 'choose' && D.layerMin, ch = D.phase === 'choose';
      const foot = D.phase !== 'choose' ? '' : sp
        ? `<div class="lyr-f"><div class="dbi"><div class="dbn">${esc(shortName(sp.name))}${vis ? ` <span class="ovr ${ovrCls(dp(sp))}">${dp(sp)}</span>` : ''}</div><span class="dbh">Fits: ${fitPositions(sp).join(', ')}</span></div><button class="btn pri" data-a="startplace">Draft</button></div>`
        : '<div class="lyr-f"><span class="dbh">Tap a player to select him</span></div>';
      layer = `<div class="lyr ${min ? 'min' : ''} ${D.fx ? 'up' : ''}" id="lyr">
        <button class="lyr-h" ${ch ? 'data-a="lyrtoggle"' : 'disabled'} aria-label="${min ? 'Show players' : 'Hide players'}"><i class="chev"></i>${min ? `<span class="lyr-t">${esc(D.cur.season + ' ' + D.cur.name)}</span>` : ''}</button>
        <div class="lyr-b">${reel}${chips}${ch ? `<div class="lyr-list">${draftList(D)}</div>` : `<div class="lyr-list"><div class="plist skel">${'<div class="sk"><i></i><span><b></b><em></em></span><u></u></div>'.repeat(5)}</div></div>`}${foot}</div></div>`;
    } else {
      // how many more players of each position still fit (versatile picks can move, so this asks the same check the draft uses)
      const room = k => { const a = { name: '_o1', pos: k, _el: [k] }, b = { name: '_o2', pos: k, _el: [k] }; return !E.canAdd(D.picks, a) ? 0 : E.canAdd(D.picks.concat([a]), b) ? 2 : 1; };
      const open = ['PG', 'SG', 'SF', 'PF', 'C'].map(k => { const r = room(k); return `<i class="${r === 0 ? 'full' : r === 1 ? 'half' : ''}">${k}</i>`; }).join('');
      bar = `<div class="dbar dsp"><div class="opn"><span>Open spots</span><div>${open}</div></div><button class="dspin" data-a="spin"><span class="ic">${AMIC.spin}</span><span><b>Spin</b><small>Pick ${Math.min(rd + 1, 10)} of 10</small></span></button></div>`;
    }
    const avg = D.picks.length && vis ? Math.round(D.picks.reduce((a, p) => a + dp(p), 0) / D.picks.length) : null;
    const top = `<div class="dtop"><div class="pk"><span>Pick <b class="num">${Math.min(rd + 1, 10)}</b> of 10</span><div class="seg10">${Array.from({ length: 10 }, (_, k) => `<i class="${k < rd ? 'd' : k === rd ? 'c' : ''}"></i>`).join('')}</div></div>${avg != null ? `<div class="av"><b class="num ${ovrCls(avg)}">${avg}</b><span>Avg</span></div>` : ''}<button class="rp" data-a="report" aria-label="Team report">${C2IC.rep}<span>Report</span></button></div>`;
    return `<div class="adr ${placing ? 'placing' : ''} ${D.mv != null ? 'moving' : ''} ${D.phase === 'choose' && !placing ? 'lyrup' : ''}">${top}
      ${D.err ? `<div class="banner" role="alert">${esc(D.err)}</div>` : ''}${rosterPanel()}</div>${layer}${bar}`;
  }

  // ---------- Android app: roster setup (lineup, tactics, report) and the season hub ----------
  function appBestFive(P) {
    const used = new Set(), res = [];
    ['PG', 'SG', 'SF', 'PF', 'C'].forEach(pos => { let b = -1; P.forEach((p, i) => { if (p.slot === pos && !used.has(i) && (b < 0 || dp(p) > dp(P[b]))) b = i; }); if (b >= 0) { used.add(b); res.push(b); } });
    P.map((p, i) => i).filter(i => !used.has(i)).sort((a, b) => dp(P[b]) - dp(P[a])).slice(0, 5 - res.length).forEach(i => res.push(i));
    return res;
  }
  const tacticSec = (title, tbl, cur, act, F) => `<div class="tsec"><div class="th">${title}</div><div class="chips">${Object.keys(tbl).map(k => { const f = F && F.fit[k]; return `<button class="chip ${cur === k ? 'on' : ''}${f && f.rec ? ' best' : ''}${f && f.weak ? ' weak' : ''}" data-a="${act}" data-v="${k}">${Array.isArray(tbl[k]) ? tbl[k][0] : tbl[k]}</button>`; }).join('')}</div><div class="td">${Array.isArray(tbl[cur]) ? esc(tbl[cur][1]) : esc(AUTO_D[cur])}${F && F.fit[cur] && (F.fit[cur].rec || F.fit[cur].weak) ? ` <b class="fitnote ${F.fit[cur].rec ? 'yes' : 'no'}">${F.fit[cur].rec ? 'Best fit.' : 'Poor fit.'}</b> ${esc(F.fit[cur].why)}` : ''}</div></div>`;
  const lviewSeg = () => `<div class="seg lview"><button class="${S.lview !== 'court' ? 'on' : ''}" data-a="lview" data-v="list">List</button><button class="${S.lview === 'court' ? 'on' : ''}" data-a="lview" data-v="court">Court</button></div>`;
  // Lineup court: a and b trade places. A starter and a bench player swap roles; two starters swap spots on the court.
  function lineupSwap(a, b) {
    const plan = S.plan, on = plan.starters, ka = on.indexOf(a), kb = on.indexOf(b);
    if (a === b || (ka < 0 && kb < 0)) return false;
    if (ka >= 0 && kb >= 0) { on[ka] = b; on[kb] = a; }
    else if (ka >= 0) on[ka] = b; else on[kb] = a;
    return true;
  }
  // Starting five on the court and the bench under it: tap (or click) two players to swap them, or drag one onto the other.
  function lineupCourt() {
    const P = S.user.players, plan = S.plan;
    const sel = S.lsel, on = plan.starters, bench = P.map((_, i) => i).filter(i => !on.includes(i));
    const st = i => sel == null ? '' : i === sel ? 'mv' : (on.includes(i) !== on.includes(sel) || on.includes(i)) ? 'swap' : 'other';
    const spot = (i, k) => { const p = P[i], b = k == null;
      return `<button class="spot filled ${b ? 'onbench' : 'oncourt'} ${st(i)}" ${b ? '' : `style="left:${SPOT[E.POS[k]][0]}%;top:${SPOT[E.POS[k]][1]}%"`} data-a="lnsel" data-i="${i}" data-drag="ln:${i}" data-drop="ln:${i}" aria-label="${esc(p.name)}">${avatar(p.name, p.fromTm, b ? 54 : 64, dp(p), p.pos, p.fromSeason)}<span class="nm">${esc(shortName(p.name))}</span><span class="pp"><span class="pl">${esc(p.slot)}</span><span class="ovr ${ovrCls(dp(p))}">${dp(p)}</span></span>${injOf(i) ? '<span class="lninj">Out ' + injOf(i) + '</span>' : ''}</button>`; };
    const tap = APP ? 'Tap' : 'Click', hint = sel == null ? `${tap} a player, then the player he should swap with. You can also drag one onto the other.` : `<b>${esc(P[sel].name)}</b> selected. ${tap} a glowing player to swap them, or ${tap.toLowerCase()} him again to cancel.`;
    return `<div class="panel courtp lncourt"><div class="eyebrow">Starting five</div><div class="court">${COURT_SVG}${on.map((i, k) => spot(i, k)).join('')}</div>
        <div class="bench-h"><span>Bench</span></div><div class="bench lnbench">${bench.map(i => `<div class="bslot">${spot(i, null)}</div>`).join('')}</div>
        <div class="note courthint">${hint}</div></div>`;
  }
  // ---------- app: pre-season / tactics screen (same look as Coach mode) ----------
  const C2IC = {
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V10M10 20V4M15 20v-7M20 20v-4"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" fill="currentColor"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4.5h4.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };
  const C2SPOT = { PG: [50, 80], SG: [83, 59], SF: [17, 59], PF: [72, 23], C: [28, 23] };
  const c2Ov = v => `<em class="g2ov ${ovrCls(v)}">${v}</em>`;
  // A player's three-point spacing, the same measure the simulation uses (0 = never shoots, 1+ = a real shooter).
  const c2Spc = p => Math.max(0, Math.min(1, ((+p.r3 || 0) - 0.14) / 0.18)) * Math.max(0.3, Math.min(1.2, 0.5 + ((+p.p3 || 0) + 0.03) * 12));
  const c2Guard = p => p.guard || (E.traitOf(p) || {}).k === 'maestro';
  function c2Head(prep) {
    const rep = Report.analyze(S.user.players, S.pool, poolKey());
    const nm = prep ? `<label class="c2nm"><input type="text" id="tname" value="${esc(S.teamName)}" maxlength="24" aria-label="Team name" autocomplete="off" spellcheck="false">${C2IC.pen}</label>` : `<b class="c2nm">${esc(S.teamName)}</b>`;
    return `<div class="c2h"><div class="tn"><span>Your team</span>${nm}</div><div class="kp ov"><b>${Math.round(teamAvg())}</b><span>Overall</span></div>${rep && !rep.partial ? `<div class="kp"><b>${rep.wins}</b><span>Proj. wins</span></div>` : ''}</div>`;
  }
  const c2Tabs = tab => `<div class="c2t">${[['lineup', 'Lineup', G2IC.rot], ['minutes', 'Minutes', C2IC.clock], ['tactics', 'Tactics', G2IC.tac], ['report', 'Report', C2IC.rep]].map(([k, n, ic]) => `<button class="${tab === k ? 'on' : ''}" data-a="ctab" data-v="${k}">${ic}<span>${n}</span></button>`).join('')}</div>`;
  function c2Lineup() {
    const P = S.user.players, on = S.plan.starters, sel = S.lsel, bench = P.map((_, i) => i).filter(i => !on.includes(i));
    const selOn = sel != null && on.includes(sel), grp = p => c2Guard(p) ? 'g' : p.big ? 'b' : 'w';
    // Glow the players who fit the selected man's spot: same position first, then the same role (guard / big / wing).
    const tagOf = i => { if (sel == null || i === sel || on.includes(i) === selOn) return ''; const a = P[sel], b = P[i]; return a.slot === b.slot ? 'Same pos' : grp(a) === grp(b) ? (grp(a) === 'g' ? 'Guard' : grp(a) === 'b' ? 'Big' : 'Wing') : ''; };
    const cls = i => sel == null ? '' : i === sel ? 'sel' : tagOf(i) ? 'sug' : !selOn && !on.includes(i) ? 'dim' : '';
    const tok = (i, k) => { const p = P[i], b = k == null, tg = tagOf(i), xy = b ? null : C2SPOT[E.POS[k]];
      return `<button class="c2p ${cls(i)} ${b ? 'bn' : ''}" ${xy ? `style="left:${xy[0]}%;top:${xy[1]}%"` : ''} data-a="lnsel" data-i="${i}" data-drag="ln:${i}" data-drop="ln:${i}" aria-label="${esc(p.name)}"><span class="jw"><span class="g2pos">${esc(p.slot)}</span>${avatar(p.name, p.fromTm, 42, dp(p), p.pos, p.fromSeason)}</span><span class="nm"><span class="n">${esc(g2Last(p.name))}</span>${c2Ov(dp(p))}</span>${injOf(i) ? `<span class="inj">Out ${injOf(i)}</span>` : ''}${tg ? `<span class="tag">${tg}</span>` : ''}</button>`; };
    const five = on.map(i => P[i]), g = five.filter(c2Guard).length, bg = five.filter(p => p.big).length, sh = five.filter(p => c2Spc(p) >= 0.5).length, spc = five.reduce((a, p) => a + c2Spc(p), 0);
    const role = (n, one, many, w) => `<span class="${w ? 'w' : ''}">${w ? C2IC.warn : C2IC.ok}<b>${n}</b>${n === 1 ? one : many}</span>`;
    const hint = sel == null ? 'Tap two players to swap them: a starter and a bench player, or two starters to trade spots. Or drag one onto the other.' : `<b>${esc(g2Last(P[sel].name))}</b> selected. Tap a glowing player to sub${selOn ? ', or another starter to trade spots' : ''}.`;
    return `<div class="g2ph"><h3>Starting five</h3><span>${sel == null ? 'Position &middot; rating' : 'Pick his replacement'}</span></div>
      <div class="g2lc">${COURT_SVG}${on.map((i, k) => tok(i, k)).join('')}</div>
      <div class="c2roles">${role(g, 'Guard', 'Guards', !g)}${role(bg, 'Big', 'Bigs', !bg)}${role(sh, 'Shooter', 'Shooters', spc < 1.6)}</div>
      <div class="g2bh">Bench</div><div class="c2bn">${bench.map(i => tok(i, null)).join('')}</div><div class="g2hint">${hint}</div>`;
  }
  function c2Minutes() {
    const P = S.user.players, plan = S.plan, R = RL(), tot = plan.mins.reduce((a, b) => a + b, 0), sm = plan.starters.reduce((a, i) => a + plan.mins[i], 0);
    const row = (i, s) => { const p = P[i], pc = Math.round(100 * plan.mins[i] / R.maxMin);
      return `<div class="c2m ${s ? '' : 'bn'}"><span class="jw">${avatar(p.name, p.fromTm, 30, dp(p), p.pos, p.fromSeason)}</span><div class="mid"><div class="nm">${esc(g2Last(p.name))}${c2Ov(dp(p))}<span class="pp">${esc(p.slot)}</span>${injOf(i) ? `<span class="inj">Out ${injOf(i)}</span>` : ''}</div><input class="c2rng" type="range" min="0" max="${R.maxMin}" step="1" value="${plan.mins[i]}" data-a="mins" data-i="${i}" id="mr${i}" style="--p:${pc}%" aria-label="Minutes for ${esc(p.name)}"></div><div class="ctl"><button data-a="minstep" data-i="${i}" data-d="-1" aria-label="Less">${C2IC.minus}</button><b id="m${i}">${plan.mins[i]}<small>min</small></b><button data-a="minstep" data-i="${i}" data-d="1" aria-label="More">${C2IC.plus}</button></div></div>`; };
    const stS = plan.starters.slice().sort((a, b) => E.POS.indexOf(P[a].slot) - E.POS.indexOf(P[b].slot)), bench = P.map((_, i) => i).filter(i => !plan.starters.includes(i)).sort((a, b) => plan.mins[b] - plan.mins[a]);
    return `<div class="c2mt ${tot === R.mins ? 'ok' : tot > R.mins ? 'over' : ''}" id="mtotbox"><div class="top"><span>Minutes per game</span><b><span id="mtot">${tot}</span> <i>/ ${R.mins}</i></b></div><div class="bar"><i id="msb" style="width:${100 * sm / R.mins}%"></i><i class="b" id="mbb" style="width:${100 * (tot - sm) / R.mins}%"></i></div><div class="lg"><span><i></i>Starters <b id="mst">${sm}</b></span><span><i class="b"></i>Bench <b id="mbn">${tot - sm}</b></span></div></div>
      <div class="c2sh">Starters</div>${stS.map(i => row(i, 1)).join('')}<div class="c2sh">Bench</div>${bench.map(i => row(i, 0)).join('')}
      <button class="c2lnk" data-a="resetplan">${C2IC.reset}Reset to recommended</button><div class="c2note">Targets guide automatic subs. In close late-game spots your best players stay on.</div>`;
  }
  // How the current choice in one tactics group suits this roster, from the same fitted model as the BEST badge
  // (gain = points per game against Balanced / Man for this roster):
  // red = poor fit (-1 or worse), amber = a better option exists or a small minus, green = best or a plus, '' = no verdict.
  function tacState(g, cur, F) {
    if (!F || (g !== 'off' && g !== 'def')) return { k: '', html: '' };
    const T = g === 'off' ? OFF_I : DEF_I, f = F.fit[cur], best = F.best[g], base = g === 'off' ? 'balanced' : 'man';
    const pp = v => (v >= 0 ? '+' : '\u2212') + Math.abs(v).toFixed(1) + ' pts per game';
    const line = (k, t, why) => `<div class="c2fs ${k}">${k === 'fit' ? C2IC.ok : C2IC.warn}<b>${t}</b>${why ? `<span>${esc(why)}</span>` : ''}</div>`;
    if (f && f.weak) return { k: 'bad', html: line('bad', 'Poor fit', f.why + ' About ' + pp(f.gain) + '.') };
    if (best && best !== cur) return { k: 'alt', html: line('alt', T[best][0] + ' fits better', F.fit[best].why + ' About ' + pp(F.fit[best].gain - (f ? f.gain : 0)) + '.') };
    if (f && f.rec) return { k: 'fit', html: line('fit', 'Best fit', f.why + ' About ' + pp(f.gain) + '.') };
    if (f) return f.gain >= 0 ? { k: 'fit', html: line('fit', 'Fits your roster', 'About ' + pp(f.gain) + ' for this roster.') }
      : { k: 'alt', html: line('alt', 'Not ideal', FIT_NEG[cur] + ' About ' + pp(f.gain) + '; ' + T[base][0] + ' is safer.') };
    if (cur === base) return { k: 'fit', html: line('fit', 'Safe choice', 'No other option has a clear edge for this roster.') };
    return { k: '', html: '' };   // Isolation: no roster pattern to judge it by
  }
  const FIT_NEG = { inside: 'Not much rim presence for the post.', threes: 'Few true shooters for a volume of threes.', ballmove: 'Not enough passers to move the ball.', zone: 'Few shot blockers to hold a zone.', press: 'Few ball hawks for a press.' };
  const tacMisfits = F => F ? ['off', 'def'].filter(g => /^(alt|bad)$/.test(tacState(g, S.plan[g], F).k)).length : 0;
  function c2Tactics() {
    const plan = S.plan, F = fitOf();
    const bst = k => F && F.fit[k] && F.fit[k].rec ? '<span class="g2bst">BEST</span>' : F && F.fit[k] && F.fit[k].weak ? '<span class="g2bst poor">POOR</span>' : '';
    const head = (ic, n, v) => `<div class="g2tch"><span class="tci">${ic}</span><b>${n}</b><span class="tcv">${esc(v)}</span></div>`;
    const tk = Object.keys(TEMPO_I), ai = Math.max(0, tk.indexOf(plan.tempo));
    const tempo = `<div class="g2tc">${head(G2IC.tempo, 'Tempo', TEMPO_I[plan.tempo][0])}<div class="g2trk"><div class="l"><i style="width:${ai / (tk.length - 1) * 100}%"></i></div>${tk.map((k, j) => `<button class="nd ${j <= ai ? 'f' : ''} ${k === plan.tempo ? 'on' : ''}" style="left:${j / (tk.length - 1) * 100}%" data-a="tempo" data-v="${k}" aria-label="${TEMPO_I[k][0]}"></button>`).join('')}</div>
      <div class="g2trl">${tk.map(k => `<button class="${k === plan.tempo ? 'on' : ''}" data-a="tempo" data-v="${k}">${TEMPO_I[k][0]}</button>`).join('')}</div><div class="tcd">${esc(TEMPO_I[plan.tempo][1])}</div></div>`;
    const tiles = (tbl, g, ic, n) => { const cur = plan[g], st = tacState(g, cur, F);
      return `<div class="g2tc ${st.k}">${head(ic, n, tbl[cur][0])}<div class="g2tiles" style="grid-template-columns:repeat(${Object.keys(tbl).length},minmax(0,1fr))">${Object.keys(tbl).map(k => `<button class="g2tile ${k === cur ? 'on' : ''}" data-a="${g}" data-v="${k}">${bst(k)}<span class="ti">${G2OI[k] || ''}</span><span class="tl">${tbl[k][0]}</span></button>`).join('')}</div><div class="tcd">${esc(tbl[cur][1])}</div>${st.html}</div>`; };
    const subs = `<div class="g2tc">${head(G2IC.rot, 'Substitutions in games', AUTO_I[plan.auto])}<div class="g2seg">${Object.keys(AUTO_I).map(k => `<button class="${k === plan.auto ? 'on' : ''}" data-a="auto" data-v="${k}">${AUTO_I[k]}</button>`).join('')}</div><div class="tcd">${esc(AUTO_D[plan.auto])}</div></div>`;
    const n = tacMisfits(F);
    const ban = n ? `<div class="c2fix"><span class="ic">${C2IC.warn}</span><div><b>${n === 1 ? '1 setting doesn\'t fit' : n + ' settings don\'t fit'}</b><span>Apply the best fit for this roster.</span></div><button data-a="applyrec">Apply</button></div>` : '';
    return `${ban}<div class="g2tacs">${tempo}${tiles(OFF_I, 'off', G2IC.off, 'Offense')}${tiles(DEF_I, 'def', G2IC.def, 'Defense')}${subs}</div>`;
  }
  // Problems the report found, pinned to the category they belong to (one short tag each).
  const C2HOLE = { sc: 'Short on scoring', pm: 'Few playmakers', rb: 'Thin on the glass', rp: 'Weak rim protection', pd: 'No ball hawks', di: 'Turnovers and fouls' };
  function c2Tags(a) {
    const t = {};
    a.holes.forEach(c => { t[c.k] = C2HOLE[c.k]; });
    a.syn.forEach(s => { if (s.k === 'usage' && s.pts <= -0.8 && !t.sc) t.sc = 'Scorers share one ball'; if (s.k === 'handler' && !t.pm) t.pm = s.pts <= -0.8 ? 'No real ball handler' : 'Light on ball handling'; });
    a.list.forEach(c => { if (!t[c.k] && c.pts <= -0.5) t[c.k] = 'Soft spot'; });
    return t;
  }
  function c2Seg(v) {
    const n = 6, k = Math.abs(v) < 0.05 ? 0 : Math.max(1, Math.min(n, Math.round(Math.abs(v) / 2 * n)));
    const side = pos => Array.from({ length: n }, (_, j) => { const d = pos ? j + 1 : n - j, on = (pos ? v > 0 : v < 0) && d <= k; return `<i class="${on ? (pos ? 'p' : 'n') : ''}"${on ? ` style="opacity:${(0.55 + 0.45 * d / n).toFixed(2)}"` : ''}></i>`; }).join('');
    return `<span class="c2sg"><span class="sd">${side(false)}</span><span class="mid"></span><span class="sd">${side(true)}</span></span>`;
  }
  function c2Report(P, withHero) {
    if (S.hard && !S.revealed) return '<div class="c2lock">Hidden in Hard mode until the draft is over. The report would give away the stats.</div>';
    const a = Report.analyze(P, S.pool, poolKey());
    if (!a) return '<div class="c2lock">Draft three players and the report shows what your team has and what it is missing.</div>';
    const tags = c2Tags(a), nTag = Object.keys(tags).length, byName = n => P.find(p => p.name === n);
    const best = a.list.slice().sort((x, y) => y.pts - x.pts)[0];
    const lc = c => c.name.toLowerCase();
    // Headline: the biggest problem (with the main strength when it is a different area), or the strength when nothing is wrong.
    const tagged = a.list.filter(c => tags[c.k]).sort((x, y) => x.pts - y.pts)[0];
    const head = !tagged ? (best.pts >= 0.5 ? 'Strong ' + lc(best) + ', no weak spot' : 'No weak spot')
      : best.pts >= 0.5 && !tags[best.k] ? 'Strong ' + lc(best) + ', ' + tags[tagged.k].toLowerCase() : tags[tagged.k];
    const sgn = v => (v > 0.05 ? '+' : v < -0.05 ? '&minus;' : '') + Math.abs(v).toFixed(1);
    const row = c => { const L = byName(c.leader), t = tags[c.k];
      return `<div class="c2c"><span class="l">${c.short}</span>${c2Seg(c.pts)}<span class="v ${c.pts > 0.05 ? 'p' : c.pts < -0.05 ? 'n' : 'z'}">${sgn(c.pts)}</span><div class="r2"><span class="who">${L ? `<span class="mj">${avatar(L.name, L.fromTm, 24, null, L.pos, L.fromSeason)}</span><b>${esc(g2Last(L.name))}</b>${c.leaderVal != null ? ' &middot; ' + c.leaderVal.toFixed(1) + ' ' + c.unit : ''}` : ''}</span>${t ? `<span class="ch">${C2IC.warn}${t}</span>` : ''}</div></div>`; };
    const games = RL().games, w = a.partial ? a.count / 10 : Math.max(0, Math.min(1, a.wins / games)), r = 40, c = Math.PI * 2 * r * 0.75;
    const gauge = `<div class="c2g"><svg viewBox="0 0 104 104" aria-hidden="true"><defs><linearGradient id="c2gg" x1="0" x2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs><circle cx="52" cy="52" r="${r}" fill="none" stroke="#1e2a40" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)} 999" transform="rotate(135 52 52)"/><circle cx="52" cy="52" r="${r}" fill="none" stroke="url(#c2gg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(c * w).toFixed(1)} 999" transform="rotate(135 52 52)"/></svg><div><b>${a.partial ? a.count : a.wins}</b><span>${a.partial ? 'of 10' : 'wins'}</span></div></div>`;
    const tp = P.filter(p => E.traitOf(p));
    const hero = withHero ? `<div class="c2rh">${gauge}<div class="tx"><span class="vd">${esc(a.partial ? 'Roster not complete' : a.verdict)}</span><h4>${esc(a.partial ? 'Projection unlocks at 10 players' : head)}</h4>${nTag ? `<span class="c2pr">${C2IC.warn}${nTag === 1 ? '1 problem' : nTag + ' problems'}</span>` : `<span class="c2pr ok">${C2IC.ok}No problems</span>`}</div></div>` : '';
    const tbtn = tp.length ? `<button class="c2tb" data-a="traits"><span class="st">${C2IC.star}</span><span class="tx"><b>${tp.length === 1 ? '1 trait star' : tp.length + ' trait stars'}</b><span>${tp.map(p => esc(g2Last(p.name))).join(', ')}</span></span><span class="fc">${tp.slice(0, 4).map(p => `<span class="mj">${avatar(p.name, p.fromTm, 18, null, p.pos, p.fromSeason)}</span>`).join('')}</span><span class="chev">${C2IC.chev}</span></button>` : '';
    return `${hero}${tbtn}<div class="c2cat"><div class="sc">Points per game compared with a typical draft</div>${a.list.map(row).join('')}</div>`;
  }
  function traitsSheet() {
    const P = S.user ? S.user.players : S.D ? S.D.picks : [], tp = P.filter(p => E.traitOf(p));
    return `${SHG}<div class="c2ts"><div class="c2tsh"><span class="st">${C2IC.star}</span><div><b>Trait stars</b><span>Special skills that change games beyond the rating.</span></div></div>${tp.map(p => { const t = E.traitOf(p), T = E.TRAITS[t.k];
      return `<div class="c2trc"><span class="jw">${avatar(p.name, p.fromTm, 40, dp(p), p.pos, p.fromSeason)}<span class="g2pos">${esc(p.slot)}</span></span><div><div class="nm">${esc(p.name)}${c2Ov(dp(p))}</div><div class="tn">${C2IC.star}${esc(T.name)}</div><p>${esc(T.desc)}</p></div></div>`; }).join('')}<div class="c2note">Traits come from what the player did in his real season.</div></div>`;
  }
  function appCoach(prep) {
    const tab = S.ctab || 'lineup';
    const body = tab === 'lineup' ? c2Lineup() : tab === 'minutes' ? c2Minutes() : tab === 'tactics' ? c2Tactics() : c2Report(S.user.players, true);
    const bar = '<div class="pbsp"></div>' + (prep ? `<div class="pbar"><div class="h">You can change anything later, even during games.</div><button class="d6btn pri" data-a="beginSeason">${D6.play}Start season</button></div>`
      : `<div class="pbar"><div class="h">Saved for the next game.</div><button class="d6btn pri" data-a="coachBack">${D6.check}Done</button></div>`);
    return `<div class="c2">${c2Head(prep)}${S.hard && prep ? '<div class="banner">Hard mode: your players are revealed so you can set the rotation.</div>' : ''}${c2Tabs(tab)}<div class="c2b">${body}</div></div>${bar}`;
  }
  function appHub() {
    const L = S.L, r = L.rec[0], tab = S.htab || 'games';
    const tabs = list => `<div class="seg cp-tabs">${list.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-a="htab" data-v="${k}">${n}</button>`).join('')}</div>`;
    if (L.phase === 'seasonDone') return c4Done();
    return c3Hub();
  }

  // ---------- app: season hub and its sheets ----------
  const C3IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5v14l11-7z" fill="currentColor"/></svg>',
    fast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5l7 7-7 7M13 5l7 7-7 7"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
    away: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l18-7-7 18-2-8z"/></svg>',
    one: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5l8 7-8 7"/><path d="M17 5v14"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };
  // Action block shared by the season and the playoffs: Coach + Tactics on top, the ways to simulate below (the biggest one highlighted).
  const simTile = (a, ic, t, sub, all) => `<button class="${all ? 'all' : ''}" data-a="${a}" aria-label="${t}: ${sub}">${ic}<b>${t}</b></button>`;
  const actBlock = (play, sims, extra) => `<div class="c3ac"><button class="co" data-a="${play}"><span class="pi">${C3IC.play}</span><span><b>Coach this game</b><small>Possession by possession</small></span></button><button class="tc" data-a="gocoach">${IC.tact}<span>Tactics</span></button></div>
      <div class="c4t" style="grid-template-columns:repeat(${sims.length},1fr)">${sims.join('')}</div>${extra || ''}`;
  // The user's team has no club crest: an amber badge with its initials (a crest from the shop can replace it later).
  const teamIni = name => { const w = String(name || 'My Team').trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || 'MT').slice(0, 2)).toUpperCase(); };
  const teamMono = (name, size) => `<span class="c3mono" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px;border-radius:${Math.round(size * 0.27)}px">${esc(teamIni(name))}</span>`;
  const clubName = t => esc(String(t.label).replace(/^\d{4}(-\d{2})? /, ''));
  const recOf = (L, i) => { const x = LG.standings(L).find(s => s.i === i); return x ? x.w + '&ndash;' + x.l : ''; };
  function c3Hub() {
    const L = S.L, r = L.rec[0], N = L.R.games, UG = L.userGames, gp = r.w + r.l;
    const last10 = UG.slice(-10), dots = Array.from({ length: 10 }, (_, j) => { const g = last10[j]; return g ? `<i class="${g.win ? 'W' : 'L'}">${g.win ? 'W' : 'L'}</i>` : '<i class="e"></i>'; }).join('');
    let run = 0; const lw = UG.length ? UG[UG.length - 1].win : true; for (let k = UG.length - 1; k >= 0 && UG[k].win === lw; k--) run++;
    const stk = run ? `<span class="stk ${lw ? 'W' : 'L'}">${lw ? G2IC.flame + 'Won ' : 'Lost '}${run}</span>` : '';
    const season = `<div class="c3sn"><div class="r1"><div><div class="k">${esc(S.teamName)}</div><div class="rec num">${r.w}<i>&ndash;</i>${r.l}</div></div><div class="rt">${stk}<span class="gmn">Game <b>${Math.min(L.day + 1, N)}</b> of ${N}</span></div></div>
      <div class="form"><span>Last 10</span><div class="dots">${dots}</div></div><div class="prog"><i style="width:${100 * L.day / N}%"></i></div>
      <div class="msg">${r.l ? 'The ' + N + '-0 run is over. Play for seeding.' : 'Still undefeated. One loss ends the ' + N + '-0 chase.'}</div></div>`;
    const g = LG.nextUserGame(L), o = oppSummary(g.opp), myO = od(E.teamOvr(S.user, S.plan)), opO = od(o.ovr), dif = myO - opO;
    const next = `<div class="c3ng"><div class="hd">${g.userHome ? C3IC.home : C3IC.away}Next game &middot; ${g.userHome ? 'Home' : 'Away'}<span>Game ${L.day + 1}</span></div>
      <div class="mu"><div class="t">${teamMono(S.teamName, 44)}<b>${esc(S.teamName)}</b><small>${r.w}&ndash;${r.l}</small></div><span class="vs">VS</span><div class="t">${crest(o.t.tm, 44)}<b>${clubName(o.t)}</b><small>${esc(String(o.t.season))} &middot; ${recOf(L, g.opp)}</small></div></div>
      <div class="str"><div class="lb"><b class="me">${myO}</b><span>Roster strength</span><b>${opO}</b></div><div class="bar"><i style="flex:${myO}"></i><i class="o" style="flex:${opO}"></i></div><div class="note">${dif > 0 ? 'You are the stronger team by ' + dif + '.' : dif < 0 ? 'They are stronger by ' + -dif + '.' : 'An even matchup.'}</div></div>
      <div class="kh">Their key players</div><div class="kp">${o.top.map(p => `<div class="p"><span class="jw">${avatar(p.name, o.t.tm, 26, dp(p), p.pos, o.t.season)}</span><span class="tx"><b>${esc(g2Last(p.name))}</b>${c2Ov(dp(p))}</span></div>`).join('')}</div></div>`;
    const ts = Core.tradeState(S.SE);
    const left = N - L.day;
    const sims = [simTile('quick', C3IC.one, 'Sim next game', 'One game, result now'), left > 1 ? simTile('sim10', IC.ten, 'Next ' + Math.min(10, left), 'Sims ' + Math.min(10, left) + ' games') : '', simTile('simall', IC.end, 'Rest of season', 'To the end of the regular season', true)].filter(Boolean);
    const trade = ts.open ? `<button class="c3trade" data-a="gotrade">${IC.trade}<span>Trade window open</span><b>${ts.left} left</b>${C3IC.chev}</button>` : '';
    const acts = actBlock('play', sims, trade + tradeAdRow());
    return `${injBar()}<div class="c3">${season}${next}${acts}</div>`;
  }
  // One result row (Recent games and the live feed while the season is simulated).
  function c3Row(L, g, cls) {
    const t = L.teams[g.opp], P = S.user.players, top = g.top != null && P[g.top] ? `<span class="tp">${esc(g2Last(P[g.top].name))} ${g.tp} pts</span>` : '';
    return `<div class="c3gr${cls ? ' ' + cls : ''}"><span class="n">${g.day + 1}</span><span class="wl ${g.win ? 'W' : 'L'}">${g.win ? 'W' : 'L'}</span><span class="op">${crest(t.tm, 28)}<div><b>${clubName(t)}</b><small>${g.home ? 'Home' : 'Away'} &middot; ${esc(String(t.season))}${top ? ' &middot; ' : ''}${top}</small></div></span><span class="sc"><b class="num">${g.us}&ndash;${g.them}${g.ot ? ' OT' : ''}</b><small class="${g.win ? 'p' : 'm'}">${g.us >= g.them ? '+' : '&minus;'}${Math.abs(g.us - g.them)}</small></span></div>`;
  }
  function c3Games() {
    const L = S.L, r = L.rec[0], gs = L.userGames.slice().reverse(), gp = r.w + r.l, T = L.teams, P = S.user.players;
    if (!gs.length) return '<div class="c3empty"><b>No games yet</b><span>Your results show up here after the first game.</span></div>';
    const pf = r.pf / gp, pa = r.pa / gp, m = pf - pa;
    const sum = `<div class="c3sum"><div><b class="g">${r.w}&ndash;${r.l}</b><span>Record</span></div><div><b class="a">${m >= 0 ? '+' : '&minus;'}${Math.abs(m).toFixed(1)}</b><span>Avg margin</span></div><div><b>${pf.toFixed(1)}</b><span>Pts per game</span></div></div>`;
    return sum + `<div class="c3gl">${gs.map(g => c3Row(L, g)).join('')}</div>`;
  }
  function c3Table() {
    const L = S.L, multi = L.R.po.conf >= 2, all = S.standAll || !multi, seeds = L.R.po.seeds || 8, T = L.teams;
    const st = LG.standings(L).filter(x => all || x.conf === L.conf[0]), cnt = {};
    const seg = multi ? `<div class="c3seg"><button class="${all ? '' : 'on'}" data-a="stand" data-v="0">My conference</button><button class="${all ? 'on' : ''}" data-a="stand" data-v="1">Full league</button></div>` : '';
    const row = (x, k) => { const r = (cnt[x.conf] = (cnt[x.conf] || 0) + 1), me = x.i === 0, d = x.diff / Math.max(1, x.w + x.l);
      return `${(!all || !multi) && k === seeds ? '<div class="c3pol">Playoff line</div>' : ''}<div class="c3st ${me ? 'me' : ''} ${r <= seeds ? 'po' : ''}"><span class="rk">${all ? k + 1 : r}</span>${me ? teamMono(S.teamName, 22) : crest(T[x.i].tm, 22)}<span class="tm">${me ? '' : `<small>${esc(String(T[x.i].season))}</small>`}${me ? esc(S.teamName) : clubName(T[x.i])}</span><span class="v">${x.w}</span><span class="v">${x.l}</span><span class="v d ${d > 0.05 ? 'p' : d < -0.05 ? 'm' : ''}">${d > 0.05 ? '+' : d < -0.05 ? '&minus;' : ''}${Math.abs(d).toFixed(1)}</span></div>`; };
    return `${seg}<div class="c3st h"><span>#</span><span></span><span>Team</span><span>W</span><span>L</span><span>+/-</span></div><div class="c3tl">${st.map(row).join('')}</div><div class="c3lg"><i></i>Top ${seeds}${multi ? ' in each conference' : ''} make the playoffs</div>`;
  }
  const C3SORT = { pts: 'PTS', reb: 'REB', ast: 'AST', fg: 'FG%' };
  function c3Stats() {
    const L = S.L, P = S.user.players, A = L.agg, by = C3SORT[S.statSort] ? S.statSort : 'pts';
    const v = (i, k) => { const a = A[i], g = a.g || 0; return k === 'fg' ? (a.fga ? 100 * a.fgm / a.fga : null) : g ? a[k] / g : null; };
    const best = k => Math.max(...P.map((_, i) => (k === 'fg' && A[i].fga < 20) ? -1 : (v(i, k) == null ? -1 : v(i, k))));
    const tops = Object.fromEntries(Object.keys(C3SORT).map(k => [k, best(k)]));
    const order = P.map((_, i) => i).sort((a, b) => (v(b, by) ?? -1) - (v(a, by) ?? -1));
    const cell = (i, k) => { const x = v(i, k); return `<span class="v ${k === by ? 's' : ''} ${x != null && x === tops[k] && x > 0 ? 'top' : ''}">${x == null ? '&ndash;' : x.toFixed(1)}</span>`; };
    return `<div class="c3ps h"><span></span><span>Player</span>${Object.keys(C3SORT).map(k => `<button class="${k === by ? 'on' : ''}" data-a="statsort" data-v="${k}">${C3SORT[k]}${k === by ? ' &#9662;' : ''}</button>`).join('')}</div>
      <div class="c3pl">${order.map(i => { const p = P[i], a = A[i]; return `<div class="c3ps ${a.g ? '' : 'out'}"><span class="jw">${avatar(p.name, p.fromTm, 28, dp(p), p.pos, p.fromSeason)}</span><span class="nm"><b>${esc(g2Last(p.name))}</b><small>${esc(p.slot)} &middot; ${a.g} G &middot; ${a.g ? (a.sec / 60 / a.g).toFixed(1) : '0.0'} min</small></span>${Object.keys(C3SORT).map(k => cell(i, k)).join('')}</div>`; }).join('')}</div>`;
  }

  // ---------- app: end of the regular season, playoff series, bracket ----------
  const C4IC = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 13v4M9 20h6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    neutral: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17"/></svg>'
  };
  // One line on the playoff format, from the rules (NBA: 16 teams, best of 7, 4 rounds; EuroLeague: 8 teams, best of 5, then a Final Four).
  function poFormat(R) {
    const P = R.po, n = P.seeds * P.conf, rs = P.rounds, same = rs.every(r => r.need === rs[0].need);
    if (same) return `${n} teams &middot; best of ${2 * rs[0].need - 1} &middot; ${rs.length} rounds`;
    return `${n} teams &middot; best of ${2 * rs[0].need - 1}, then ${rs.slice(1).some(r => r.neutral) ? 'a Final Four' : 'single games'}`;
  }
  const poSeed = (L, i) => { const P = L.po; if (!P) return ''; for (const c of [0, 1]) { const k = (P.seeds[c] || []).indexOf(i); if (k >= 0 && k < L.R.po.seeds) return k + 1; } return ''; };
  function c4Done() {
    const L = S.L, r = L.rec[0], gp = Math.max(1, r.w + r.l), P = S.user.players, A = L.agg;
    const st = LG.standings(L).filter(x => x.conf === L.conf[0]), seed = st.findIndex(x => x.i === 0) + 1, inPo = seed > 0 && seed <= L.R.po.seeds;
    const pg = (k, i) => A[i].g ? A[i][k] / A[i].g : 0;
    const leaders = [['pts', 'Points'], ['reb', 'Rebounds'], ['ast', 'Assists']].map(([k, l]) => { const i = P.map((_, j) => j).sort((a, b) => pg(k, b) - pg(k, a))[0], p = P[i];
      return `<div><span class="jw">${avatar(p.name, p.fromTm, 32, dp(p), p.pos, p.fromSeason)}</span><em>${esc(g2Last(p.name))}</em><b class="num">${pg(k, i).toFixed(1)}</b><span>${l}</span></div>`; }).join('');
    const bw = L.userGames.filter(g => g.win).sort((a, b) => (b.us - b.them) - (a.us - a.them))[0];
    const conf = L.R.po.conf >= 2 ? ' in the conference' : '';
    return `<div class="c3">
      <div class="c4d"><div class="k">Regular season complete</div><div class="drec num">${r.w}<i>&ndash;</i>${r.l}</div>${r.l === 0 ? `<div class="unb">Undefeated. ${L.R.games}-0.</div>` : ''}<span class="seed ${inPo ? '' : 'out'}">${C4IC.trophy}${inPo ? 'No. ' + seed + ' seed' + conf : 'Finished ' + seed + (['th', 'st', 'nd', 'rd'][seed % 10 > 3 || (seed % 100 > 10 && seed % 100 < 14) ? 0 : seed % 10] || 'th') + conf}</span>
        <div class="chips"><div><b class="a num">${L.longestW || 0}</b><span>Longest streak</span></div><div><b class="g num">${(r.pf - r.pa) / gp >= 0 ? '+' : '&minus;'}${Math.abs((r.pf - r.pa) / gp).toFixed(1)}</b><span>Avg margin</span></div><div><b class="num">${(r.pf / gp).toFixed(1)}</b><span>Pts per game</span></div></div></div>
      <div class="c3ng"><div class="hd">${C4IC.trophy}Your season leaders<span>${r.w + r.l} games</span></div><div class="c4lead">${leaders}</div>${bw ? `<div class="c4bw"><div class="l"><span>Biggest win</span><b class="num">+${bw.us - bw.them}</b></div>${crest(L.teams[bw.opp].tm, 30)}<div class="o"><b>${clubName(L.teams[bw.opp])}</b><span>${bw.home ? 'Home' : 'Away'} &middot; game ${bw.day + 1}</span></div><div class="sc num">${bw.us}&ndash;${bw.them}</div></div>` : ''}</div>
      <div class="c3ac" style="grid-template-columns:1fr"><button class="co" data-a="startpo"><span class="pi">${C3IC.play}</span><span><b>${inPo ? 'Start playoffs' : 'Finish the season'}</b><small>${inPo ? poFormat(L.R) : 'The playoffs go on without you'}</small></span></button></div>
      <div class="c4sp">Awards, the standings and your stats are in the bar below.</div></div>`;
  }
  function c4Po() {
    const L = S.L, po = L.po, us = LG.seriesOfUser(L), ng = LG.nextPlayoffGame(L), RN = L.R.po.rounds;
    if (!us || !ng) return injBar() + '<div class="c3empty"><b>Playoffs</b><span>Waiting for the next round.</span></div>';
    const opp = us.a === 0 ? us.b : us.a, uw = us.a === 0 ? us.wa : us.wb, tw = us.a === 0 ? us.wb : us.wa, need = us.need, t = L.teams[opp], rd = po.round;
    const pips = (n, c) => `<div class="pips">${Array.from({ length: need }, (_, j) => `<i class="${j < n ? c : ''}"></i>`).join('')}</div>`;
    const nextName = RN[rd + 1] ? RN[rd + 1].name : null;
    const pw = (L.poGames || []).filter(g => g.win).length, pl = (L.poGames || []).length - pw;
    const status = need === 1 ? (nextName ? `One game. Win and you reach the <b>${esc(nextName)}</b>.` : 'One game for the title.')
      : uw === need - 1 && tw === need - 1 ? 'Winner takes the series.' : uw === need - 1 ? (nextName ? `One win from the <b>${esc(nextName)}</b>.` : 'One win from the title.') : tw === need - 1 ? 'Facing elimination.' : `First to ${need} wins.`;
    const where = us.neutral ? 'Neutral court' : ng.userHome ? 'Home' : 'Away';
    const series = `<div class="c4s"><div class="k">Playoffs &middot; ${esc(LG.roundName(rd, L.R))}<span>${need === 1 ? 'Single game' : 'Best of ' + (2 * need - 1)}</span></div>
      <div class="sbx"><div class="sdx">${teamMono(S.teamName, 46)}<b>${esc(S.teamName)}</b>${pips(uw, 'me')}</div><div class="scx num">${uw}<i>&ndash;</i>${tw}</div><div class="sdx">${crest(t.tm, 46)}<b>${clubName(t)}</b>${pips(tw, 'op')}</div></div>
      <div class="stx">${status} Playoff record ${pw}-${pl}.</div></div>`;
    const path = `<div class="c4p" style="grid-template-columns:repeat(${RN.length},1fr)">${RN.map((x, k) => { const won = k < rd, now = k === rd;
      return `<div class="${won ? 'won' : now ? 'now' : ''}"><span>${won ? C4IC.ok : now ? C3IC.play : k === RN.length - 1 ? C4IC.trophy : C4IC.lock}</span><b>${esc(x.name.replace('Conference ', 'Conf. ').replace(' semifinals', ' semis'))}</b></div>`; }).join('')}</div>`;
    const myO = od(E.teamOvr(S.user, S.plan)), opO = od(E.teamOvr(t, L.plans[opp])), dif = myO - opO;
    // Every game of the series in one strip: played games with W/L and the score, the next one marked, the rest "if needed".
    const pg = (L.poGames || []).filter(g => g.round === rd), played = us.games.length;
    const strip = need === 1 ? '' : `<div class="c4g7" style="grid-template-columns:repeat(${2 * need - 1},1fr)">${Array.from({ length: 2 * need - 1 }, (_, k) => { const g = pg[k];
      if (k < played && g) return `<div class="${g.win ? 'W' : 'L'}"><i>G${k + 1}</i><b>${g.win ? 'W' : 'L'}</b><small class="num">${g.us}-${g.them}</small></div>`;
      const h = us.neutral ? 'N' : LG.seriesHome(us, k) === 0 ? 'H' : 'A', nx = k === played, ifn = k >= played + (need - Math.max(uw, tw));
      return `<div class="${nx ? 'nx' : ifn ? 'if' : ''}"><i>G${k + 1}</i><b>${h}</b><small>${nx ? 'Next' : ifn ? 'If needed' : h === 'H' ? 'Home' : h === 'A' ? 'Away' : 'Neutral'}</small></div>`; }).join('')}</div>`;
    const next = `<div class="c4n"><div class="hd">${us.neutral ? C4IC.neutral : ng.userHome ? C3IC.home : C3IC.away}Next: game ${ng.gameNo + 1} &middot; ${where}<span>${dif > 0 ? 'Stronger by ' + dif : dif < 0 ? 'Weaker by ' + -dif : 'Even matchup'}</span></div>
      <div class="lb"><b class="me">${myO}</b><span>Roster strength</span><b>${opO}</b></div><div class="bar"><i style="flex:${myO}"></i><i class="o" style="flex:${opO}"></i></div>${strip}</div>`;
    const sims = [simTile('quickpo', C3IC.one, 'Sim next game', 'One game, result now'), need > 1 ? simTile('simseries', C3IC.fast, 'Finish series', 'Sims only this round') : '', simTile('simallpo', IC.end, 'Sim all playoffs', 'Until the title or elimination', true)].filter(Boolean);
    return `${injBar()}<div class="c3 c4po">${series}${path}${next}${actBlock('playpo', sims)}</div>`;
  }
  // Bracket: one tree per conference (columns = rounds), lines show who meets whom; the NBA Finals sit between the two trees.
  function c4Bracket() {
    const L = S.L, P = L.R.po, po = L.po; if (!po) return '<div class="c3empty"><b>No bracket yet</b><span>It appears when the playoffs start.</span></div>';
    const R = po.rounds, RN = P.rounds, two = P.conf >= 2, depth = two ? RN.length - 1 : RN.length, myConf = L.conf[0];
    const confOf = s => L.conf[s.a];
    const code = i => esc(i === 0 ? teamIni(S.teamName) : L.teams[i].tm);
    const row = (i, s, txt) => { if (i == null) return `<div class="r t"><b>${txt}</b></div>`;
      const w = s.done && s.winner === i, out = s.done && s.winner !== i, n = s.a === i ? s.wa : s.wb;
      return `<div class="r ${w ? 'w' : ''} ${out ? 'out' : ''} ${i === 0 ? 'u' : ''}"><i>${poSeed(L, i)}</i>${i === 0 ? teamMono(S.teamName, 16) : crest(L.teams[i].tm, 16)}<b>${code(i)}</b><em class="num">${n}</em></div>`; };
    const lbl = s => s ? poSeed(L, s.a) + '/' + poSeed(L, s.b) : '?';
    function tree(conf) {
      const rounds = Array.from({ length: depth }, (_, ri) => (R[ri] || []).filter(s => !two || confOf(s) === conf));
      const n1 = P.seeds / 2, slot = 41, H = n1 * slot, gap = 3.5, W = (100 - gap * (depth - 1)) / depth;
      const ys = [Array.from({ length: n1 }, (_, k) => slot * (k + 0.5))];
      for (let ri = 1; ri < depth; ri++) ys.push(ys[ri - 1].filter((_, k) => k % 2 === 0).map((y, k) => (y + ys[ri - 1][2 * k + 1]) / 2));
      const X = ri => ri * (W + gap), hot = s => s && (s.a === 0 || s.b === 0);
      let ln = '';
      for (let ri = 0; ri < depth - 1; ri++) ys[ri].forEach((y, k) => { const xa = X(ri) + W, xb = X(ri + 1), yb = ys[ri + 1][k >> 1], h = hot(rounds[ri][k]);
        ln += `<path d="M${xa.toFixed(2)} ${y} H${((xa + xb) / 2).toFixed(2)} V${yb} H${xb.toFixed(2)}" fill="none" stroke="${h ? '#ffb627' : '#2b3954'}" stroke-width="${h ? 2 : 1.5}" vector-effect="non-scaling-stroke"/>`; });
      const cards = ys.map((col, ri) => col.map((y, k) => { const s = rounds[ri][k];
        const feed = j => ri === 0 ? 'To be decided' : ri === 1 ? lbl(rounds[0][2 * k + j]) + ' winner' : 'Semi ' + (2 * k + j + 1) + ' winner';
        return `<div class="bc ${hot(s) ? 'me' : ''}" style="left:${X(ri).toFixed(2)}%;width:${W.toFixed(2)}%;top:${y}px">${s ? row(s.a, s) + row(s.b, s) : row(null, null, feed(0)) + row(null, null, feed(1))}</div>`; }).join('')).join('');
      const head = `<div class="bth">${RN.slice(0, depth).map(x => `<span style="width:${W.toFixed(2)}%">${esc(x.name.replace('Conference ', 'Conf. ').replace(' semifinals', ' semis'))}</span>`).join('')}</div>`;
      return `${head}<div class="bt" style="height:${H}px"><svg class="ln" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${ln}</svg>${cards}</div>`;
    }
    if (!two) return `<div class="c4br">${tree(0)}</div>`;
    const F = R[depth] && R[depth][0];
    // The Finals get the whole card: both teams large, the series score in the middle, one status line.
    const fside = (k, ph) => { if (!F) return `<div class="fs ph"><span class="q">?</span><b>${ph}</b></div>`; const i = k ? F.b : F.a, won = F.done && F.winner === i, out = F.done && F.winner !== i;
      return `<div class="fs ${i === 0 ? 'u' : ''} ${won ? 'w' : ''} ${out ? 'out' : ''}">${i === 0 ? teamMono(S.teamName, 32) : crest(L.teams[i].tm, 32)}<b>${i === 0 ? esc(S.teamName) : clubName(L.teams[i])}</b></div>`; };
    const fnd = RN[depth].need;
    const fin = `<div class="fin ${F && (F.a === 0 || F.b === 0) ? 'me' : ''}"><div class="fh"><span class="tr">${C4IC.trophy}</span><b>${esc(RN[depth].name)}</b><em>Best of ${2 * fnd - 1}</em></div>
      <div class="fm">${fside(0, 'Your conf. champion')}<div class="fsc num ${F ? '' : 'vs'}">${F ? `${F.wa}<i>&ndash;</i>${F.wb}` : 'vs'}</div>${fside(1, 'Other conf. champion')}</div></div>`;
    return `<div class="c4br"><div class="btc">Your conference</div>${tree(myConf)}${fin}<div class="btc o">Other conference</div>${tree(1 - myConf)}</div>`;
  }
  function c4PoGames() {
    const L = S.L, g = L.poGames || [], P = S.user.players; if (!g.length) return '<div class="c3empty"><b>No playoff games yet</b><span>Results show up here after the first game.</span></div>';
    const out = []; let last = -1, n = 0;
    g.forEach(x => {
      if (x.round !== last) { last = x.round; n = 0; out.push(`<div class="c4pgh">${esc(LG.roundName(x.round, L.R))}</div>`); }
      n++; const t = L.teams[x.opp], top = x.top != null && P[x.top] ? ` &middot; <span class="tp">${esc(g2Last(P[x.top].name))} ${x.tp} pts</span>` : '';
      out.push(`<div class="c3gr"><span class="n">G${n}</span><span class="wl ${x.win ? 'W' : 'L'}">${x.win ? 'W' : 'L'}</span><span class="op">${crest(t.tm, 28)}<div><b>${clubName(t)}</b><small>${x.home ? 'Home' : 'Away'}${top}</small></div></span><span class="sc"><b class="num">${x.us}&ndash;${x.them}</b><small class="${x.win ? 'p' : 'm'}">${x.win ? '+' : '&minus;'}${Math.abs(x.us - x.them)}</small></span></div>`);
    });
    return `<div class="c3gl">${out.join('')}</div>`;
  }

  // ---------- coach panel ----------
  const fitOf = () => (S.hard && !S.revealed) || !S.user ? null : Report.tacticFit(S.user.players, S.plan);
  function tiles(obj, cur, act, F) {
    return `<div class="tiles">${Object.keys(obj).map(k => {
      const f = F && F.fit[k], cls = f ? (f.rec ? ' best' : f.weak ? ' weak' : '') : '';
      return `<button class="tile ${cur === k ? 'on' : ''}${cls}" data-a="${act}" data-v="${k}"><b>${obj[k][0]}</b><span>${obj[k][1]}</span>${f && (f.rec || f.weak) ? `<em class="fit ${f.rec ? 'yes' : 'no'}">${f.rec ? 'Best fit' : 'Poor fit'}</em><span class="why">${esc(f.why)}</span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const recMissing = F => F && ['tempo', 'off', 'def'].some(g => F.best[g] && S.plan[g] !== F.best[g]);
  function coachPanel() {
    const P = S.user.players, plan = S.plan, tot = plan.mins.reduce((a, b) => a + b, 0);
    const rows = P.map((p, i) => `<tr><td><div class="rn">${crest(p.fromTm, 20)}<div><b>${esc(sn(p.name))}</b><span>${p.fromSeason} ${esc(p.fromTm)}</span>${traitBadge(p)}${honBadges(p, 2)}${injOf(i) ? '<span class="inj">Out ' + injOf(i) + '</span>' : ''}</div></div></td>
      <td><span class="pill">${esc(p.slot)}</span></td><td class="r"><span class="ovr ${ovrCls(dp(p))}" style="font-size:20px">${dp(p)}</span></td>
      <td class="r num">${dec(p.ppg)}</td><td class="r num">${dec(p.rpg)}</td><td class="r num">${dec(p.apg)}</td>
      <td><div class="mrow"><input class="mins" type="range" min="0" max="${RL().maxMin}" step="1" value="${plan.mins[i]}" data-a="mins" data-i="${i}" aria-label="Minutes for ${esc(p.name)}"><span class="num mv" id="m${i}">${plan.mins[i]}</span></div></td></tr>`).join('');
    const F = fitOf();
    const recBar = F ? `<div class="recbar"><div><b>Tactics that fit your roster</b><span>${F.best.off || F.best.def ? 'The green-framed options are the ones this roster is built for. They update when you change minutes or starters.' : 'No tactic stands out for this roster right now. Balanced and Man are a safe choice. This updates when you change minutes or starters.'}</span></div>${F.best.off || F.best.def ? `<button class="btn sm pri" data-a="applyrec" ${recMissing(F) ? '' : 'disabled'}>${recMissing(F) ? 'Apply recommended' : 'Applied'}</button>` : ''}</div>` : '';
    return `<div class="coach-grid">
      <div class="cl">
        ${lineupCourt()}
        <div class="panel" style="margin-top:16px"><div class="eyebrow">Rotation and minutes</div>
          <div class="tw"><table class="rot-t"><tr><th>Player</th><th>Slot</th><th class="r">OVR</th><th class="r">PTS</th><th class="r">REB</th><th class="r">AST</th><th>Target minutes</th></tr>${rows}</table></div>
          <div class="mtotal ${tot === RL().mins ? 'ok' : tot > RL().mins ? 'over' : ''}"><span>Total target minutes</span><b class="num"><span id="mtot">${tot}</span> / ${RL().mins}</b></div>
          <div class="note">Targets steer automatic substitutions. In close late-game situations your best players stay on regardless.</div>
          <div style="margin-top:10px"><button class="btn sm" data-a="resetplan">Reset rotation to recommended</button></div></div>
      </div>
      <div class="cr">
        ${recBar}
        <div class="panel"><div class="eyebrow">Tempo</div>${tiles(TEMPO_I, plan.tempo, 'tempo')}<div class="note" style="margin-top:8px">Tempo is a small lever: it trades fatigue and turnovers for possessions, with no clear roster fit.</div></div>
        <div class="panel" style="margin-top:16px"><div class="eyebrow">Offense</div>${tiles(OFF_I, plan.off, 'off', F)}</div>
        <div class="panel" style="margin-top:16px"><div class="eyebrow">Defense</div>${tiles(DEF_I, plan.def, 'def', F)}</div>
        <div class="panel" style="margin-top:16px"><div class="eyebrow">Substitutions in games</div>
          <div class="tiles">${Object.keys(AUTO_I).map(k => `<button class="tile ${plan.auto === k ? 'on' : ''}" data-a="auto" data-v="${k}"><b>${AUTO_I[k]}</b><span>${k === 'auto' ? 'The assistant coach rotates by your minute targets, fatigue and fouls.' : k === 'forced' ? 'Only fouled-out players are replaced. You do the rest.' : 'No automatic changes. Quick sims still rotate automatically.'}</span></button>`).join('')}</div></div>
      </div></div>`;
  }
  const teamAvg = () => (S.user.players.reduce((a, p) => a + dp(p), 0) / S.user.players.length).toFixed(1);
  SCREENS.prep = () => APP ? appCoach(true) : `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="font-size:36px">Roster complete</h2>
      <div class="row"><input type="text" id="tname" value="${esc(S.teamName)}" maxlength="24" aria-label="Team name"><button class="btn pri" data-a="beginSeason">Start season</button></div></div>
      ${S.hard ? '<div class="banner">Hard mode: your players are revealed so you can set the rotation.</div>' : ''}
      <p class="note">Team average overall <b>${teamAvg()}</b>. Set your starting five, minutes and tactics. You can change all of this during the season, and live in games during quarter breaks and timeouts.</p>${teamReport(S.user.players, 'Team report')}${coachPanel()}`;
  SCREENS.coach = () => APP ? appCoach(false) : `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="font-size:36px">Tactics</h2><button class="btn pri" data-a="coachBack">Back</button></div>${coachPanel()}`;

  // ---------- season hub ----------
  function oppSummary(idx) { const t = S.L.teams[idx], top = t.players.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 3); return { t, top, ovr: E.teamOvr(t, S.L.plans[idx]) }; }
  function standingsHtml() {
    const L = S.L, all = S.standAll || L.R.po.conf < 2, st = LG.standings(L).filter(x => all || x.conf === L.conf[0]);
    const tg = L.R.po.conf < 2 ? '' : `<div class="tabs" style="margin-bottom:8px"><button class="chip ${all ? '' : 'on'}" data-a="stand" data-v="0">My conference</button><button class="chip ${all ? 'on' : ''}" data-a="stand" data-v="1">Full league</button></div>`;
    const seeds = L.R.po.seeds || 8, cnt = {};
    const rows = st.map((x, i) => { const r = (cnt[x.conf] = (cnt[x.conf] || 0) + 1); return `<tr class="${x.i === 0 ? 'me' : ''} ${r <= seeds ? 'inpo' : ''} ${r === seeds ? 'lastpo' : ''}"><td class="num"><span class="rk">${i + 1}</span></td><td>${x.i === 0 ? '<b>' + esc(S.teamName) + '</b>' : esc(x.team.label)}</td><td class="r num">${x.w}</td><td class="r num">${x.l}</td><td class="r num">${x.w + x.l ? (x.diff / (x.w + x.l)).toFixed(1) : '0.0'}</td></tr>`; }).join('');
    return tg + `<div class="tw"><table class="stand"><tr><th>#</th><th>Team</th><th class="r">W</th><th class="r">L</th><th class="r">+/-</th></tr>` + rows + '</table></div>' + `<div class="standlg"><i></i>Playoff spots (top ${seeds}${L.R.po.conf >= 2 ? ' in each conference' : ''})</div>`;
  }
  function statsHtml() {
    const L = S.L, P = S.user.players;
    return `<div class="tw"><table><tr><th>Player</th><th class="r">G</th><th class="r">MIN</th><th class="r">PTS</th><th class="r">REB</th><th class="r">AST</th><th class="r">FG%</th></tr>` +
      P.map((p, i) => { const a = L.agg[i], g = a.g || 1; return `<tr><td>${esc(sn(p.name))}</td><td class="r num">${a.g}</td><td class="r num">${(a.sec / 60 / g).toFixed(1)}</td><td class="r num">${(a.pts / g).toFixed(1)}</td><td class="r num">${(a.reb / g).toFixed(1)}</td><td class="r num">${(a.ast / g).toFixed(1)}</td><td class="r num">${a.fga ? (100 * a.fgm / a.fga).toFixed(1) : '--'}</td></tr>`; }).join('') + '</table></div>';
  }
  const IC = {
    tact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg>',
    trade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
    ten: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l7 7-7 7M13 5l7 7-7 7"/></svg>',
    end: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5l7 7-7 7M13 5v14M18 5v14"/></svg>'
  };
  // Season form strip: one cell per game, grouped in tens so the progress is easy to read
  function pipsHtml() {
    const L = S.L, N = L.R.games, cur = L.userGames.length; let h = '';
    for (let g0 = 0; g0 < N; g0 += 10) {
      let c = '';
      let w = 0, l = 0; const n = Math.min(N, g0 + 10) - g0;
      for (let i = g0; i < g0 + n; i++) { const g = L.userGames[i]; if (g) g.win ? w++ : l++; c += `<i class="${g ? (g.win ? 'w' : 'l') : (i === cur ? 'n' : '')}" title="${g ? 'Game ' + (i + 1) + ': ' + (g.win ? 'W' : 'L') + ' ' + g.us + '-' + g.them : 'Game ' + (i + 1)}"></i>`; }
      // Ten games per block, with the block's record under it once games are played (a perfect block is green).
      const rec = w + l ? `<b class="${l === 0 && w === n ? 'p' : l === 0 ? 'u' : ''}">${w}-${l}</b>` : '<b class="e">&ndash;</b>';
      h += `<div class="fgrp ${n < 5 ? 'sh' : ''}" style="flex:${n} 1 0"><div class="fg">${c}</div><div class="fgl">${rec}<span>${g0 + 1}&ndash;${g0 + n}</span></div></div>`;
    }
    return `<div class="strip">${h}</div>`;
  }
  function lastGames() {
    const L = S.L, gs = L.userGames.slice().reverse();
    if (!gs.length) return '<p class="note">No games played yet.</p>';
    return '<div class="tw hist"><table>' + gs.map(g => `<tr><td class="num">${g.day + 1}</td><td><span class="res ${g.win ? 'W' : 'L'}">${g.win ? 'W' : 'L'}</span></td><td class="num">${g.us}-${g.them}${g.ot ? ' (OT)' : ''}</td><td>${g.home ? 'vs' : '@'} ${esc(L.teams[g.opp].label)}</td></tr>`).join('') + '</table></div>';
  }

  // ---------- awards ----------
  function awardsHtml(L) {
    const A = L.awards || LG.computeAwards(L), f = v => v.toFixed(1);
    const card = (t, x, sub, ic, lb) => x ? `<div class="awc ${x.isUser ? 'me' : ''}">${trophy(ic, lb, 54)}<div class="awx">${x.isUser ? '<div class="yours">Yours</div>' : ''}<div class="al">${t}</div><div class="an">${esc(sn(x.name))}</div><div class="at">${x.isUser ? esc(S.teamName) : esc(x.team)}</div><div class="as">${sub}</div></div></div>` : '';
    const lead = (t, x, k, lb) => x ? card(t, x, f(x[k]) + ' per game', 'medal', lb) : '';
    const teams = (arr, names) => arr.map((tm, i) => `<div class="awt"><div class="al">${trophy('star', '', 18)} ${names[i]}</div>${tm.map(x => `<div class="awp ${x.isUser ? 'me' : ''}"><span class="pill">${x.grp}</span><b>${esc(sn(x.name))}</b><em>${x.isUser ? esc(S.teamName) : esc(x.team)}</em></div>`).join('')}</div>`).join('');
    return `<div class="awg big">${card('Most Valuable Player', A.mvp, f(A.mvp.ppg) + ' pts &middot; ' + f(A.mvp.rpg) + ' reb &middot; ' + f(A.mvp.apg) + ' ast', 'cup')}
      ${card('Defensive Player of the Year', A.dpoy, f(A.dpoy.spg) + ' stl &middot; ' + f(A.dpoy.bpg) + ' blk', 'shield')}
      ${A.sixth ? card('Sixth Man of the Year', A.sixth, f(A.sixth.ppg) + ' pts off the bench', 'star') : ''}
      <div class="awc ${A.coach.isUser ? 'me' : ''}">${trophy('clip', '', 54)}<div class="awx">${A.coach.isUser ? '<div class="yours">Yours</div>' : ''}<div class="al">Coach of the Year</div><div class="an">${A.coach.isUser ? esc((S.acct && S.acct.name) || 'You') : esc(A.coach.team)}</div><div class="at">${A.coach.w}&ndash;${A.coach.l}</div></div></div></div>
      <div class="awg" style="margin-top:10px">${lead('Scoring leader', A.leaders.pts, 'ppg', 'PTS')}${lead('Rebounding leader', A.leaders.reb, 'rpg', 'REB')}${lead('Assists leader', A.leaders.ast, 'apg', 'AST')}${lead('Steals leader', A.leaders.stl, 'spg', 'STL')}${lead('Blocks leader', A.leaders.blk, 'bpg', 'BLK')}</div>
      <div class="eyebrow" style="margin-top:16px">All-League</div><div class="awts">${teams(A.allLeague, ['First Team', 'Second Team', 'Third Team'])}</div>
      <div class="eyebrow" style="margin-top:16px">All-Defensive</div><div class="awts">${teams(A.allDef, ['First Team', 'Second Team'])}</div>`;
  }
  function poAwardsHtml(L) {
    const P = L.poAwards || LG.poAwards(L); if (!P || !P.finals) return '';
    const f = v => v.toFixed(1), c = P.champ === 0 ? S.teamName : L.teams[P.champ].label;
    const card = (t, x, ic) => x ? `<div class="awc ${x.isUser ? 'me' : ''}">${trophy(ic, '', 54)}<div class="awx">${x.isUser ? '<div class="yours">Yours</div>' : ''}<div class="al">${t}</div><div class="an">${esc(sn(x.name))}</div><div class="at">${x.isUser ? esc(S.teamName) : esc(x.team)}</div><div class="as">${f(x.ppg)} pts &middot; ${f(x.rpg)} reb &middot; ${f(x.apg)} ast</div></div></div>` : '';
    return `<div class="awg big"><div class="awc champ ${P.champ === 0 ? 'me' : ''}">${trophy('ball', '', 64)}<div class="awx">${P.champ === 0 ? '<div class="yours">Yours</div>' : ''}<div class="al">Champions</div><div class="an">${esc(c)}</div><div class="at">${P.champ === 0 ? 'That is you' : ''}</div></div></div>${card('Finals MVP', P.finals.mvp, 'cup')}${P.confs.map(x => card('Conference Finals MVP', x.mvp, 'star')).join('')}</div>`;
  }
  // Big showcase of the honours the user earned this season
  const sn = n => { if (!APP) return n; const s = String(n || '').trim(), m = s.match(/^(\S+)\s+(.+)$/); return m && !/\./.test(m[1]) && m[1].length > 2 ? m[1][0] + '. ' + m[2] : s; };
  function trophyCase(L) {
    const mine = ((L.awards && L.awards.mine) || []).concat((L.poAwards && L.poAwards.mine) || []);
    if (L.phase === 'champion') mine.unshift(L.R.id === 'el' ? 'EuroLeague Champions' : 'NBA Champions');
    if (!mine.length) return '';
    const icon = s => /Champions/.test(s) ? ['ball', ''] : /Finals MVP|^MVP/.test(s) ? ['cup', ''] : /Defensive Player/.test(s) ? ['shield', ''] : /Coach/.test(s) ? ['clip', ''] : /Scoring/.test(s) ? ['medal', 'PTS'] : /Rebound/.test(s) ? ['medal', 'REB'] : /Assist/.test(s) ? ['medal', 'AST'] : /Steal/.test(s) ? ['medal', 'STL'] : /Block/.test(s) ? ['medal', 'BLK'] : ['star', ''];
    const A = L.awards || {}, P = L.poAwards || {}, me = (S.acct && S.acct.name) || S.teamName;
    const who = s => {
      const nm = x => x ? sn(x.name) : '';
      if (/Champions/.test(s)) return S.teamName;
      if (s === 'MVP') return nm(A.mvp); if (/^Defensive Player/.test(s)) return nm(A.dpoy); if (/^Sixth/.test(s)) return nm(A.sixth);
      if (/^Coach/.test(s)) return me;
      if (A.leaders) { const k = /Scoring/.test(s) ? 'pts' : /Rebound/.test(s) ? 'reb' : /Assist/.test(s) ? 'ast' : /Steal/.test(s) ? 'stl' : /Block/.test(s) ? 'blk' : null; if (k) return nm(A.leaders[k]); }
      if (s === 'Finals MVP') return nm(P.finals && P.finals.mvp);
      if (s === 'Conference Finals MVP') { const c = (P.confs || []).find(x => x.mvp && x.mvp.isUser); return nm(c && c.mvp); }
      return '';
    };
    const items = mine.map(s => { const i = s.indexOf(': '), ic = icon(s); return { n: i > 0 ? s.slice(0, i) : s, w: i > 0 ? sn(s.slice(i + 2)) : who(s), ic, champ: /Champions/.test(s) }; });
    // App: one row of cards that swipes sideways, so the screen is the same length with 2 trophies or 20.
    if (APP) return `<div class="e5card"><div class="e5h">Trophy case<span class="r">${items.length} ${items.length === 1 ? 'trophy' : 'trophies'}</span></div><div class="e5car">${items.map(t => `<div class="t ${t.champ ? 'ch' : ''}">${trophy(t.ic[0], t.ic[1], 40)}<div class="n">${esc(t.n)}</div>${t.w ? `<div class="p">${esc(t.w)}</div>` : ''}</div>`).join('')}</div></div>`;
    return `<div class="tcase"><div class="eyebrow">Trophy case</div><div class="tc-row">${items.map(t => `<div class="tc">${trophy(t.ic[0], t.ic[1], 76)}<div class="tcn">${esc(t.n)}</div>${t.w ? `<div class="tcp">${esc(t.w)}</div>` : ''}</div>`).join('')}</div></div>`;
  }
  const injOf = i => (S.L && S.L.inj && S.L.inj.i === i ? S.L.inj.g : 0);
  const IC_INJ = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>';
  const injBar = () => {
    const L = S.L; if (!L || !L.inj) return '';
    const p = S.user.players[L.inj.i], g = L.inj.g;
    return `<div class="injbar"><i>${IC_INJ}</i><div><b>Injury report: ${esc(sn(p.name))} is out</b><span>Misses the next ${g === 1 ? 'game' : g + ' games'}. The assistant coach plays the rest of your rotation; you can change the lineup in Tactics.</span></div></div>`;
  };
  const tradeAdOk = () => { if (!AD_BONUS) return false; const st = Core.tradeState(S.SE), L = S.SE.L; return !st.open && !S.SE.bt && !S.SE.cur && L.phase === 'season' && st.left <= 0 && st.played <= st.lastGame; };
  const tradeBtn = () => {
    const st = Core.tradeState(S.SE);
    if (st.open) return `<button data-a="gotrade">${IC.trade}Trade <em>${st.left} left</em></button>`;
    // all trades used but the deadline has not passed: one more can be earned with a rewarded ad (the phone app puts it on its own row)
    return !APP && tradeAdOk() ? `<button data-a="bonustrade">${IC.trade}+1 trade <em>watch an ad</em></button>` : '';
  };
  const tradeAdRow = () => APP && tradeAdOk() ? `<div class="segb one"><button class="rsp-b ad" data-a="bonustrade">${IC_CAM}<span><b>Watch ad</b><small>+1 trade</small></span></button></div>` : '';
  // Trade screen: every player shows his season averages, and each offer shows how it compares with the man going out.
  const TST = [['PTS', 'ppg', 1], ['REB', 'rpg', 1], ['AST', 'apg', 1], ['STL', 'spg', 1], ['BLK', 'bpg', 1], ['FG%', 'fg', 100], ['MIN', 'mpg', 1]];
  const sval = (p, k, m) => { const v = p[k]; return v == null ? '--' : (v * m).toFixed(1); };
  function tradeCard(p, i, out) {
    const vis = !S.hard || S.revealed, hue = hueOf(p.fromTm);
    const cell = ([l, k, m]) => {
      const a = (p[k] || 0) * m, b = (out[k] || 0) * m, d = a - b, c = Math.abs(d) < 0.05 ? 'eq' : d > 0 ? 'up' : 'dn';
      return `<div class="tcs"><span>${l}</span><b class="num">${vis ? sval(p, k, m) : '&nbsp;'}</b>${vis ? `<em class="${c}">${c === 'eq' ? '=' : (d > 0 ? '+' : '') + d.toFixed(1)}</em>` : ''}</div>`;
    };
    const dOvr = dp(p) - dp(out);
    return `<button class="tcard" style="--h:${hue};${clubStyle(p.fromTm)}" data-a="toffer" data-i="${i}">
      <div class="tch">${crest(p.fromTm, 22)}<span>${p.fromSeason} ${esc(p.fromTm)}</span><span class="ovr ${vis ? ovrCls(dp(p)) : 'tq'}">${vis ? dp(p) : '??'}</span></div>
      <div class="tcb"><div class="who">${avatar(p.name, p.fromTm, 46, vis ? dp(p) : null, p.pos, p.fromSeason)}<div><div class="nm">${esc(p.name)}</div>${posChips(p)}</div></div>
        ${vis ? `<div class="trow">${traitBadge(p, true)}</div>${honBadges(p)}` : ''}
        <div class="tcg">${TST.map(cell).join('')}</div></div>
      <div class="tcf"><span>Replaces ${esc(out.name)}</span>${vis ? `<em class="${dOvr > 0 ? 'up' : dOvr < 0 ? 'dn' : 'eq'}">OVR ${dOvr > 0 ? '+' : ''}${dOvr}</em>` : ''}</div></button>`;
  }
  // App trade (v6): pick on the court, then a position, then compare three offers with the player you give.
  function appTrade() {
    const st = Core.tradeState(S.SE), P = S.user.players, T = S.tr || (S.tr = { give: null }), vis = !S.hard || S.revealed;
    const n = T.give == null ? 1 : T.pos == null ? 2 : 3;
    const head = `<div class="d6ph"><button class="bk" data-a="${n === 1 ? 'tback' : 'tstep'}" data-v="${n - 1}" aria-label="Back">${D6.chev}</button><h1>Trade</h1></div>
      <div class="stp">${['Player', 'Position', 'Offer'].map((t, i) => `<div class="${i + 1 < n ? 'done' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? D6.check : i + 1}</i>${t}</div>`).join('')}</div>
      <div class="meta"><span class="d6chip ch">${st.left} trade${st.left === 1 ? '' : 's'} left</span><span class="d6chip">Deadline game ${st.lastGame}</span><span class="d6chip">Played ${st.played}</span></div>`;
    const ov = p => vis ? `<span class="ovr ${ovrCls(dp(p))}">${dp(p)}</span>` : '<span class="ovr tq">??</span>';
    const line3 = p => vis ? `${sval(p, 'ppg', 1)} / ${sval(p, 'rpg', 1)} / ${sval(p, 'apg', 1)}` : 'Stats hidden';
    if (n === 1) {
      const on = S.plan.starters, bench = P.map((_, i) => i).filter(i => !on.includes(i)), cand = T.cand;
      const tok = (i, k) => { const p = P[i], b = k == null, xy = b ? null : C2SPOT[E.POS[k]];
        return `<button class="c2p ${cand === i ? 'out' : cand != null ? 'dim' : ''} ${b ? 'bn' : ''}" ${xy ? `style="left:${xy[0]}%;top:${xy[1]}%"` : ''} data-a="tcand" data-i="${i}" aria-label="${esc(p.name)}"><span class="jw"><span class="g2pos">${esc(p.slot)}</span>${avatar(p.name, p.fromTm, 42, vis ? dp(p) : null, p.pos, p.fromSeason)}</span><span class="nm"><span class="n">${esc(g2Last(p.name))}</span>${vis ? c2Ov(dp(p)) : ''}</span>${injOf(i) ? `<span class="inj">Out ${injOf(i)}</span>` : ''}</button>`; };
      const c = cand != null && P[cand];
      return `<div class="trd">${head}<div class="q">Who do you give up?</div><div class="g2lc">${COURT_SVG}${on.map((i, k) => tok(i, k)).join('')}</div><div class="bh">Bench</div><div class="c2bn">${bench.map(i => tok(i, null)).join('')}</div></div>
        ${c ? `<div class="tpick"><span class="jw">${avatar(c.name, c.fromTm, 46, vis ? dp(c) : null, c.pos, c.fromSeason)}</span><div style="min-width:0"><div class="k">Giving up</div><div class="nm">${esc(c.name)}</div><div class="s">${c.fromSeason} ${esc(c.fromTm)} &middot; ${esc(c.slot)} &middot; <b>${line3(c)}</b></div></div><button class="go" data-a="tgive" data-i="${cand}">Next${D6.chev}</button></div>` : ''}`;
    }
    const out = P[T.give], poss = Core.tradePositions(S.SE, T.give), locks = Core.tradeLocks(S.SE, T.give);
    if (T.pos != null && !poss.includes(T.pos)) T.pos = null;
    const gv = right => `<div class="tgv"><span class="jw">${avatar(out.name, out.fromTm, 52, vis ? dp(out) : null, out.pos, out.fromSeason)}</span><div style="min-width:0"><div class="k">Giving up</div><div class="nm">${esc(sn(out.name))}${ov(out)}</div><div class="s">${out.fromSeason} ${esc(out.fromTm)} &middot; ${esc(out.slot)} &middot; ${line3(out)}</div></div>${right}</div>`;
    if (n === 2) {
      return `<div class="trd">${head}${gv('<button class="ch" data-a="tstep" data-v="1">Change</button>')}<div class="q">Which position do you want back?</div>
        <div class="tpos">${['PG', 'SG', 'SF', 'PF', 'C'].map(x => `<button class="${poss.includes(x) ? '' : 'no'}" data-a="tpos" data-p="${x}" ${poss.includes(x) ? '' : 'disabled'}><b>${x}</b></button>`).join('')}</div>
        <p class="tfoot"><b>*</b> ${locks.length ? esc(sn(out.name)) + ' is your only natural ' + locks.join('/') + ', so he can only be swapped for another natural ' + locks.join('/') + '.' : 'Your roster must keep at least one natural player at every position.'}</p></div>`;
    }
    const offs = Core.tradeOffers(S.SE, T.give, T.pos), sel = Math.min(offs.length - 1, Math.max(0, T.sel || 0)), SL = TST.slice(0, 6);
    const cells = (p, base) => `<div class="tst">${SL.map(([l, k, m]) => { const a = (p[k] || 0) * m, b = (out[k] || 0) * m, d = a - b, c = Math.abs(d) < 0.05 ? 'eq' : d > 0 ? 'up' : 'dn';
      return `<div class="${base ? '' : c}"><div class="l">${l}</div><div class="v num">${vis ? sval(p, k, m) : '?'}</div>${base || !vis ? '' : `<div class="d">${c === 'eq' ? '=' : (d > 0 ? '+' : '') + d.toFixed(1)}</div>`}</div>`; }).join('')}</div>`;
    const card = (p, i) => { const dv = dp(p) - dp(out);
      return `<button class="toc ${i === sel ? 'on' : ''}" style="--h:${hueOf(p.fromTm)};${clubStyle(p.fromTm)}" data-a="tsel" data-i="${i}">${i === sel ? `<span class="ck">${D6.check}</span>` : ''}<div class="top"><span class="jw">${avatar(p.name, p.fromTm, 46, vis ? dp(p) : null, p.pos, p.fromSeason)}</span><div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="s">${crest(p.fromTm, 16)}${p.fromSeason} ${esc(p.fromTm)} &middot; ${esc((p.pos || []).join ? p.pos.join('/') : p.pos || T.pos)}</div>${vis ? `<div class="tags">${traitBadge(p)}</div>` : ''}</div><div class="r">${ov(p)}${vis ? `<span class="dv ${dv > 0 ? 'up' : dv < 0 ? 'dn' : ''}">${dv === 0 ? 'Same OVR' : (dv > 0 ? '+' : '') + dv + ' OVR'}</span>` : ''}</div></div>${cells(p)}</button>`; };
    const pk = offs[sel];
    return `<div class="trd">${head}${gv(`<button class="ch" data-a="tstep" data-v="2">${esc(T.pos)}</button>`)}<div class="q">Pick one of three offers</div>
      ${offs.length ? `<div class="tcmp"><div class="tbase"><span class="jw">${avatar(out.name, out.fromTm, 30, vis ? dp(out) : null, out.pos, out.fromSeason)}</span><div style="min-width:0"><div class="k">Compared with ${esc(sn(out.name))}${vis ? ' &middot; ' + dp(out) : ''}</div>${cells(out, true)}</div></div>${offs.map(card).join('')}</div>` : `<p class="tfoot">Nobody on the market is close enough to ${esc(out.name)}. Change the position or the player.</p>`}</div>
      ${pk ? `<div class="tpick gold"><div style="min-width:0"><div class="k">Your pick</div><div class="nm">${esc(pk.name)}</div><div class="s">${pk.fromSeason} ${esc(pk.fromTm)}${vis ? ' &middot; OVR ' + dp(pk) : ''}</div></div><button class="go" data-a="toffer" data-i="${sel}">Choose${D6.chev}</button></div>` : ''}`;
  }
  SCREENS.trade = () => {
    if (APP) return appTrade();
    const st = Core.tradeState(S.SE), P = S.user.players, T = S.tr || (S.tr = { give: null }), vis = !S.hard || S.revealed;
    const head = `<div class="trh"><span></span><span>Player</span>${['PTS', 'REB', 'AST', 'FG%', 'MIN'].map(x => `<span class="r">${x}</span>`).join('')}<span class="r">OVR</span></div>`;
    const rows = P.map((p, i) => `<button class="trrow2 ${T.give === i ? 'on' : ''}" data-a="tgive" data-i="${i}">${crest(p.fromTm, 24)}
      <div class="trn"><b>${esc(sn(p.name))}</b><span>${p.fromSeason} ${esc(p.fromTm)} &middot; ${esc(p.slot)}${injOf(i) ? ' &middot; out ' + injOf(i) : ''}</span>${traitBadge(p)}</div>
      ${[['ppg', 1], ['rpg', 1], ['apg', 1], ['fg', 100], ['mpg', 1]].map(([k, m]) => `<span class="num r st">${vis ? sval(p, k, m) : ''}</span>`).join('')}
      <span class="ovr ${vis ? ovrCls(dp(p)) : 'tq'}">${vis ? dp(p) : '??'}</span></button>`).join('');
    let offers = '';
    if (T.give != null) {
      const out = P[T.give], poss = Core.tradePositions(S.SE, T.give), locks = Core.tradeLocks(S.SE, T.give);
      if (T.pos != null && !poss.includes(T.pos)) T.pos = null;
      const offs = T.pos != null ? Core.tradeOffers(S.SE, T.give, T.pos) : [];
      const pbar = `<div class="eyebrow" id="trPos" style="margin-top:22px">Which position do you want back?</div><p class="note" style="margin-bottom:10px">Any position is allowed. ${locks.length ? esc(out.name) + ' is your only natural ' + locks.join('/') + ', so he can only be swapped for another natural ' + locks.join('/') + '.' : 'Your roster keeps a natural player at every position it has now.'} Greyed out: nobody suitable is available.</p><div class="posbar">${['PG', 'SG', 'SF', 'PF', 'C'].map(x => `<button class="posb ${T.pos === x ? 'on' : ''}" data-a="tpos" data-p="${x}" ${poss.includes(x) ? '' : 'disabled'}>${x}</button>`).join('')}</div>`;
      offers = T.pos == null ? pbar : pbar + (offs.length ? `<div class="eyebrow" id="trOff" style="margin-top:22px">Offers at ${T.pos} for ${esc(out.name)}</div><p class="note" style="margin-bottom:10px">Three players of similar quality from your era. The small numbers show the difference from ${esc(out.name.split(' ').slice(-1)[0])}: green is better, red is worse.</p><div class="tcards">${offs.map((p, i) => tradeCard(p, i, out)).join('')}</div>` : `<p class="note" style="margin-top:16px">Nobody on the market is close enough to ${esc(out.name)}. Pick someone else.</p>`);
    }
    return `<div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="font-size:36px">Trade</h2><button class="btn pri" data-a="tback">Back</button></div>
      <p class="note" style="margin-bottom:14px">Trades left: <b>${st.left}</b> &middot; deadline: game ${st.lastGame} (you have played ${st.played}). Pick the player to give up, the position you want back, then one of three offers. A trade cannot be undone.</p>
      <div class="panel"><div class="eyebrow">Who goes?</div><div class="trtab">${head}${rows}</div></div>${offers}`;
  };
  SCREENS.hub = () => {
    if (APP) return appHub();
    const L = S.L, r = L.rec[0];
    if (L.phase === 'seasonDone') {
      return `<div class="panel" style="text-align:center;padding:40px 16px"><div class="muted" style="font-family:var(--display);letter-spacing:.14em;text-transform:uppercase">Regular season complete</div>
        <div class="rec led num">${r.w}&ndash;${r.l}</div>${r.l === 0 ? '<h2 style="color:var(--good)">Undefeated. ' + L.R.games + '-0.</h2>' : ''}
        <p class="note">Conference seed: ${LG.standings(L).filter(x => x.conf === L.conf[0]).findIndex(x => x.i === 0) + 1}</p>${pipsHtml()}
        <div style="margin-top:20px"><button class="btn pri" data-a="startpo">Start playoffs</button></div></div>
        ${trophyCase(L)}<div class="panel" style="margin-top:16px"><div class="eyebrow">Regular season awards</div>${awardsHtml(L)}</div>
        ${fold('d_stand', 'Standings', standingsHtml())}${fold('d_stats', 'Season stats', statsHtml(), 'your players')}`;
    }
    const g = LG.nextUserGame(L), o = oppSummary(g.opp);
    return `${injBar()}<div class="grid2">
      <div class="panel"><div class="row" style="justify-content:space-between;align-items:flex-end">
        <div><div class="muted" style="font-family:var(--display);letter-spacing:.14em;text-transform:uppercase">${esc(S.teamName)} &middot; game ${L.day + 1} of ${L.R.games}</div><div class="rec led num">${r.w}&ndash;${r.l}</div></div>
        <div style="text-align:right"><div class="muted">Win streak</div><div class="led num" style="font-size:46px">${L.streak}</div></div></div>${pipsHtml()}
        <p class="note" style="margin-top:12px">${r.l > 0 ? 'The undefeated run is over. Keep winning for seeding and the playoffs.' : 'Still undefeated. One loss ends the ' + L.R.games + '-0 chase.'}</p></div>
      <div class="panel opp"><div class="vs">${g.userHome ? 'Home vs' : 'Away at'}</div>
        <div class="row" style="flex-wrap:nowrap">${crest(o.t.tm, 44)}<div class="t">${esc(o.t.label)}</div></div>
        <div class="note">${o.top.map(p => esc(sn(p.name)) + ' (' + dp(p) + ')').join(' &middot; ')}</div>
        <div class="note">Roster strength <b>${od(o.ovr).toFixed(0)}</b> &middot; yours <b>${od(E.teamOvr(S.user, S.plan)).toFixed(0)}</b></div>
        <div class="acts"><div class="arow"><button class="abtn main" data-a="play"><b>Coach this game</b><span>Play it possession by possession</span></button><button class="abtn" data-a="quick"><b>Quick sim</b><span>Get the result now</span></button></div>
        <div class="arow2"><div class="segb"><button data-a="sim10">${IC.ten}Next 10 games</button><button data-a="simall">${IC.end}Rest of season</button></div><div class="segb"><button data-a="gocoach">${IC.tact}Tactics</button>${tradeBtn()}</div>${tradeAdRow()}</div></div></div></div>
      <div class="two" style="margin-top:16px"><div class="panel"><div class="eyebrow">Recent games</div>${lastGames()}</div><div class="panel"><div class="eyebrow">${S.L.R.po.conf < 2 ? 'Standings' : 'Conference standings'}</div>${standingsHtml()}</div></div>
      ${fold('h_stats', 'Season stats', statsHtml(), 'your players')}
      ${fold('h_rep', 'Team report', teamReport(S.user.players, 'Team report').replace(/^<div class="panel rp"><div class="eyebrow">[^<]*<\/div>/, '<div class="rp">'), 'strengths and weaknesses')}`;
  };

  // ---------- playoffs ----------
  function bracketHtml(L) {
    const po = L.po;
    const nm = i => i === 0 ? esc(S.teamName) : esc(L.teams[i].label);
    const ser = s => `<div class="ser ${s.a === 0 || s.b === 0 ? 'me' : ''}"><div><span>${nm(s.a)}</span><span class="${s.done && s.winner === s.a ? 'w' : ''} num">${s.wa}</span></div><div><span>${nm(s.b)}</span><span class="${s.done && s.winner === s.b ? 'w' : ''} num">${s.wb}</span></div></div>`;
    const tbd = '<div class="ser tbd"><div><span>To be decided</span><span class="num">&ndash;</span></div><div><span>To be decided</span><span class="num">&ndash;</span></div></div>';
    return L.R.po.rounds.map((_, ri) => (L.R.po.seeds * L.R.po.conf / 2) >> ri).map((n, ri) => `<div class="bcol"><div class="eyebrow">${LG.roundName(ri, L.R)}</div><div class="bcells">${Array.from({ length: n }, (_, i) => { const s = po.rounds[ri] && po.rounds[ri][i]; return `<div class="bcell ${i % 2 ? 'odd' : 'even'}">${s ? ser(s) : tbd}</div>`; }).join('')}</div></div>`).join('');
  }
  SCREENS.po = () => {
    if (APP) return c4Po();
    const L = S.L, po = L.po, us = LG.seriesOfUser(L), ng = LG.nextPlayoffGame(L);
    const pw = (L.poGames || []).filter(g => g.win).length, pl = (L.poGames || []).filter(g => !g.win).length;
    return `${injBar()}<div class="grid2"><div class="panel"><div class="muted" style="font-family:var(--display);letter-spacing:.14em;text-transform:uppercase">Playoffs &middot; ${LG.roundName(po.round, L.R)}</div>
      <div class="rec led num">${us ? (us.a === 0 ? us.wa : us.wb) + '&ndash;' + (us.a === 0 ? us.wb : us.wa) : ''}</div>
      <div class="note">Playoff record ${pw}-${pl} &middot; regular season ${L.rec[0].w}-${L.rec[0].l}</div></div>
      <div class="panel opp"><div class="vs">${ng ? 'Game ' + (ng.gameNo + 1) + ' &middot; ' + (ng.series && ng.series.neutral ? 'neutral court vs' : ng.userHome ? 'home vs' : 'away at') : ''}</div>
      <div class="row" style="flex-wrap:nowrap">${ng ? crest(L.teams[ng.opp].tm, 44) : ''}<div class="t">${ng ? esc(L.teams[ng.opp].label) : ''}</div></div>
      <div class="acts"><div class="arow"><button class="abtn main" data-a="playpo"><b>Coach this game</b><span>Play it possession by possession</span></button><button class="abtn" data-a="quickpo"><b>Quick sim</b><span>Get the result now</span></button></div>
      <div class="arow2"><div class="segb"><button data-a="simseries">${IC.ten}Sim the series</button><button data-a="gocoach">${IC.tact}Tactics</button></div></div></div></div></div>
      ${APP ? '' : `<div class="panel" style="margin-top:16px"><div class="bracket">${bracketHtml(L)}</div></div>`}`;
  };

  // ---------- season end ----------
  const resultLabel = L => Core.resultLabel(L);
  // Android app: leaving a run in progress (logo tap or the system Back button) asks first, so a stray tap cannot lose a draft or a season.
  function askLeave() {
    if (document.querySelector('.modal')) return;
    document.body.insertAdjacentHTML('beforeend', APP ? dlg6({ ic: D6.door, title: 'Leave this run?', body: 'Your run is saved. Pick it up again from Play, even after closing the app.', extra: runCard6(), acts: btn6('pri', 'closemodal', 'Keep playing') + btn6('ghost', 'leaverun', 'Leave for now') })
      : '<div class="modal"><div class="box"><h2>Leave this run?</h2><p>You can pick it up again from Play, even after closing the app. Starting a new draft replaces it.</p><div class="ctrl"><button class="btn pri" data-a="closemodal">Stay</button><button class="btn" data-a="leaverun">Leave</button></div></div></div>');
  }
  // One place decides what Back does. It returns false only when there is nothing left to close (the main menu), and then the native listener exits the app.
  function handleBack() {
    if (document.querySelector('.modal')) { if (S.screen !== 'game') closeModal(); return true; }
    if (document.getElementById('xpov')) { ACTIONS.xpclose(); return true; }     // season rewards overlay: Back closes it like Continue
    if (S.sheet) { S.sheet = null; refreshSheet(); renderTabs(); return true; }
    if (S.screen === 'game') { locked(); return true; }
    if (S.screen === 'ach') { ACTIONS.achback(); return true; }
    // Trade: Back goes to the list of players first (a chosen player or position is dropped), then back to the season.
    if (S.screen === 'trade') { if (S.tr && S.tr.give != null) ACTIONS.tstep({ v: '1' }); else ACTIONS.tback(); return true; }
    if (['draft', 'prep', 'coach', 'hub', 'po'].includes(S.screen)) { askLeave(); return true; }
    if (S.screen !== 'menu' && S.screen !== 'loading') { go('menu'); return true; }
    return false;
  }
  if (APP) {
    // Native Back: the Capacitor App plugin (needs the rebuilt app). Without it, the history trick below still catches Back.
    let nativeBack = false;
    try {
      const cp = window.Capacitor && window.Capacitor.registerPlugin && window.Capacitor.registerPlugin('App');
      if (cp && cp.addListener) {
        const r = cp.addListener('backButton', () => { if (!handleBack()) { try { cp.exitApp(); } catch (e) { } } });
        if (r && r.then) r.then(() => { nativeBack = true; }, () => { });
      }
    } catch (e) { }
    // Browsers ignore history entries a page adds before any tap, so one more entry is added on the first touch.
    const push = () => { try { history.pushState({ ps: 1 }, ''); } catch (e) { } };
    push();
    document.addEventListener('pointerdown', push, { once: true, passive: true });
    window.addEventListener('popstate', () => {
      if (nativeBack) return;
      if (NATIVE) { push(); handleBack(); return; }
      // Website: Back steps through the game like in the app; on the menu it leaves the site as usual.
      if (handleBack()) push(); else { try { history.back(); } catch (e) { } }
    });
  }
  function seedOf(L) { const st = LG.standings(L).filter(x => x.conf === L.conf[0]); return st.findIndex(x => x.i === 0) + 1; }
  function pathHtml(L) {
    const po = L.po; if (!po || !L.userInPlayoffs) return '<p class="note">The team did not qualify for the playoffs.</p>';
    return `<div class="path">` + L.R.po.rounds.map((_, ri) => {
      const R = po.rounds[ri]; const s = R && R.find(x => x.a === 0 || x.b === 0);
      if (!s) return `<div class="step na"><div class="sn">${LG.roundName(ri, L.R)}</div><div class="sv">Not reached</div></div>`;
      const us = s.a === 0 ? s.wa : s.wb, them = s.a === 0 ? s.wb : s.wa, opp = s.a === 0 ? s.b : s.a;
      const state = !s.done ? 'na' : us > them ? 'win' : 'loss';
      return `<div class="step ${state}"><div class="sn">${LG.roundName(ri, L.R)}</div><div class="sv num">${state === 'win' ? 'Won' : state === 'loss' ? 'Lost' : ''} ${us}-${them}</div><div class="so">vs ${esc(L.teams[opp].label)}</div></div>`;
    }).join('') + '</div>';
  }
  // Milestones: the achievements that are not already a trophy (those are shown in the trophy case)
  function milestonesHtml(L, ach) {
    const A = ((L.awards && L.awards.mine) || []).concat((L.poAwards && L.poAwards.mine) || []).map(x => { const i = x.indexOf(': '); return i > 0 ? x.slice(0, i) : x; });
    const m = ach.filter(x => x[0] !== 'Champion' && !A.includes(x[0]));
    if (!m.length) return '';
    return `<div class="panel" style="margin-top:16px"><div class="eyebrow">Milestones</div><div class="mstones">${m.map(x => `<div class="ms"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div></div>`;
  }
  // Every playoff game with its final score, grouped by round
  function poGamesHtml(L) {
    const g = L.poGames || []; if (!g.length) return '<p class="note">No playoff games were played.</p>';
    const out = []; let last = -1, n = 0;
    g.forEach(x => {
      if (x.round !== last) { last = x.round; n = 0; out.push(`<div class="pgh">${LG.roundName(x.round, L.R)}</div>`); }
      n++;
      out.push(`<div class="pgr"><span class="res ${x.win ? 'W' : 'L'}">${x.win ? 'W' : 'L'}</span><span class="pgg">Game ${n}</span><span class="pgo">${x.home ? 'vs' : '@'} ${esc(L.teams[x.opp].label)}</span><b class="num">${x.us}&ndash;${x.them}</b></div>`);
    });
    return `<div class="pglist">${out.join('')}</div>`;
  }
  const SAVE_MSG = { saved: 'Result verified and saved to your account.', guest: 'Sign in with Google to save results.', version: 'The game was updated while you played, so this result cannot be saved. Reload to play the new version.',
    dup: 'This season is already saved to your account.', local: 'This draft was started before your account finished loading, so the result could not be saved. Your next season will count.', invalid: 'The server could not verify this season, so it was not saved.',
    error: 'Could not reach the server. Your result is kept on this phone and will be sent automatically.' };
  const verdictRw = v => v.reward || (v.state === 'error' ? 'error' : false);
  function showVerdict(v) {
    const el = document.getElementById('saveInfo'); if (el) el.textContent = SAVE_MSG[v.state];
    const rt = document.getElementById('retryBtn'); if (rt) { rt.hidden = v.state !== 'error'; rt.disabled = false; }
    const sr = document.getElementById('saveRow'); if (sr) sr.classList.toggle('ok', v.state === 'saved' || v.state === 'dup');
    const rb = document.getElementById('rewardBox'); if (rb) rb.innerHTML = v.reward ? (APP ? rewardApp(v.reward) : rewardHtml(v.reward, null)) : S.acct ? '' : rb.innerHTML;
  }
  // ---------- Android app: result screen and season rewards (v5) ----------
  const E5 = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity=".16" stroke="none"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/></svg>',
    out: '<svg viewBox="0 0 64 64" fill="none" stroke="#ff5468" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="32" cy="32" r="23"/><path d="M9 32h46M32 9v46M16 16c8 9 8 23 0 32M48 16c-8 9-8 23 0 32" opacity=".45"/><path d="M20 20l24 24M44 20L20 44" stroke-width="5"/></svg>',
    // where the season's XP came from (labels as progress.js names them)
    src: {
      'Record': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="12" width="4" height="9" rx="1.2"/><rect x="10" y="7" width="4" height="14" rx="1.2"/><rect x="17" y="3" width="4" height="18" rx="1.2"/></svg>',
      'Season played': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
      'Playoff rounds won': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h5v6H3M3 19h5v-6M8 8h4v8H8M12 12h4M16 12h5"/></svg>',
      'Title': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1.4 1.9A6 6 0 0 1 7 8V7zm11 0v1c0 .7-.1 1.3-.4 1.9A2 2 0 0 0 18 8V7z"/></svg>',
      'No playoff loss': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/></svg>',
      'Undefeated season': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
      'Hard mode x1.5': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 11 11c0-4 1-9 1-9z"/></svg>'
    }
  };
  // The series that decided the season: who it was against and how it ended (a one-game final shows the game score).
  function endSeries(L) {
    const last = lastSeries(L); if (!last) return null;
    const s = last.s, us = s.a === 0 ? s.wa : s.wb, them = s.a === 0 ? s.wb : s.wa, opp = s.a === 0 ? s.b : s.a;
    let sc = us + '-' + them;
    if (us + them === 1) { const g = (L.poGames || []).filter(x => x.round === last.ri && x.opp === opp).pop(); if (g) sc = g.us + '-' + g.them; }
    return { opp: L.teams[opp].label, sc, round: LG.roundName(last.ri, L.R), kind: last.kind };
  }
  function endSubApp(L) {
    const e = endSeries(L);
    if (L.phase === 'champion') return e ? `Beat <b>${esc(e.opp)}</b> ${e.sc} in the ${esc(e.round)}` : 'Won it all';
    if (e && e.kind === 'lost') return `Lost <b>${esc(e.sc)}</b> to <b>${esc(e.opp)}</b> in the ${esc(e.round)}`;
    return `Finished <b>#${seedOf(L)}</b> in the ${L.R.po.conf < 2 ? 'league' : 'conference'}`;
  }
  // Playoff run: one tile per round (won, lost, not reached).
  function pathApp(L) {
    const po = L.po; if (!po || !L.userInPlayoffs) return '';
    const n = L.R.po.rounds.length;
    return `<div class="e5card"><div class="e5h">Playoff run</div><div class="e5path" style="grid-template-columns:repeat(${n},1fr)">` + L.R.po.rounds.map((_, ri) => {
      const R = po.rounds[ri], s = R && R.find(x => x.a === 0 || x.b === 0), nm = esc(LG.roundName(ri, L.R).replace(/Conference/i, 'Conf.').replace(/semifinals?/i, 'semis'));
      if (!s) return `<div class="s na"><div class="r">${nm}</div><div class="sc">&ndash;</div><div class="o">Not reached</div></div>`;
      const us = s.a === 0 ? s.wa : s.wb, them = s.a === 0 ? s.wb : s.wa, opp = s.a === 0 ? s.b : s.a;
      let sc = us + '-' + them;
      if (us + them === 1) { const g = (L.poGames || []).filter(x => x.round === ri && x.opp === opp).pop(); if (g) sc = g.us + '-' + g.them; }
      const st = !s.done ? 'na' : us > them ? 'w' : 'l';
      const t = L.teams[opp];
      return `<div class="s ${st}"><div class="r">${nm}</div><div class="sc num">${sc}</div><div class="o">vs ${esc(t.season && t.tm ? t.season + ' ' + t.tm : t.label)}</div></div>`;
    }).join('') + '</div></div>';
  }
  // XP and coins earned (the full breakdown was on the rewards overlay just before).
  function rewardApp(rw, preview) {
    const tile = (cls, ic, lb, v) => `<div class="v ${cls}"><span class="ic">${ic}</span><span><span class="kl">${lb}</span><b class="num">${v}</b></span></div>`;
    if (rw) return `<div class="e5rw3">${tile('', E5.star, 'XP earned', '+' + rw.xp)}${tile('cn', COIN, 'Coins earned', '+' + (rw.coins + achCoins(rw)))}</div>`;
    if (preview && !S.acct) return `<div class="e5rw3 one">${tile('', E5.star, 'XP this season (not saved)', preview.xp)}</div>`;
    if (S.acct && S.D && S.D.id && !S.verdict) return '<p class="e5rwn">Saving your result...</p>';
    return '';
  }
  function endApp(L, r, champ, score) {
    const pw = (L.poGames || []).filter(g => g.win).length, pl = (L.poGames || []).filter(g => !g.win).length;
    const res = champ ? (L.R.id === 'el' ? 'EuroLeague Champions' : 'NBA Champions') : L.userInPlayoffs ? 'Eliminated' : 'Missed the playoffs';
    const v = S.verdict, guestPrev = !S.acct ? PG.xpFor(Core.summarize(S.SE), L.R.games) : null;
    const saved = v && (v.state === 'saved' || v.state === 'dup');
    const msg = v ? SAVE_MSG[v.state] : S.acct && S.D && S.D.id ? 'Verifying and saving result...' : 'Playing as guest: this result is not saved. Sign in with Google to keep results and achievements.';
    return `<div class="e5">
      <div class="e5hero ${champ ? 'champ' : 'out'}">${champ ? '<div class="rays"></div>' : ''}
        <div class="e5top"><span class="t">${esc(S.teamName)}</span><span>${S.hard ? "Hard" : "Normal"} &middot; ${eraLabel()}</span></div>
        <div class="e5ic">${champ ? trophy('ball', '', 62) : E5.out}</div>
        <div class="e5res">${res}</div>
        <div class="e5rec num">${r.w}<i>&ndash;</i>${r.l}</div>
        <div class="e5sub">${endSubApp(L)}</div>
      </div>
      <div class="e5acts"><button class="pri" data-a="newgame">${E5.play}New game</button><button data-a="share" aria-label="Share card">${E5.share}</button><button data-a="copy" aria-label="Copy result">${E5.copy}</button></div>
      <div class="e5save ${saved ? 'ok' : ''}" id="saveRow"><span class="ico">${E5.ok}</span><span id="saveInfo">${msg}</span></div>
      <button class="btn e5retry" data-a="resubmit" id="retryBtn" ${v && v.state === 'error' ? '' : 'hidden'}>Try again</button>
      <div id="rewardBox">${v ? (v.reward ? rewardApp(v.reward) : S.acct ? '' : rewardApp(null, guestPrev)) : rewardApp(null, guestPrev)}</div>
      <div class="e5k3"><div class="hot"><div class="kl">Score</div><div class="kv num">${score}</div></div><div><div class="kl">${L.R.po.conf < 2 ? 'Position' : 'Seed'}</div><div class="kv num">#${seedOf(L)}</div></div><div><div class="kl">Playoffs</div><div class="kv num">${L.userInPlayoffs ? pw + '-' + pl : '&ndash;'}</div></div></div>
      ${pathApp(L)}
      ${trophyCase(L)}
    </div>`;
  }
  SCREENS.end = () => {
    const L = S.L; if (!L.awards) LG.computeAwards(L); if (L.po && L.po.champ != null && !L.poAwards) LG.poAwards(L);
    const r = L.rec[0], ach = Core.achievements(L, S.hard), score = Core.calcScore(L, S.hard), res = resultLabel(L);
    const G = Math.max(1, r.w + r.l), champ = L.phase === 'champion', pw0 = (L.poGames || []).filter(g => g.win).length, pl0 = (L.poGames || []).filter(g => !g.win).length;
    if (!S.saved) {
      S.saved = true; persist(); const endRun = S.run; S.run = null; S.resume = null;
      T('season_end', { comp: S.comp, mode: S.hard ? 'hard' : 'normal', result: champ ? 'champion' : L.userInPlayoffs ? 'playoffs' : 'missed', wins: r.w });
      // The series that ended the season comes first; the XP and coin reveal waits until it is closed (app and website).
      const last = lastSeries(L);
      const gate = last ? new Promise(res => { S.seriesGate = res; }) : Promise.resolve();
      // The result screen stays hidden behind the last series card and the rewards overlay, so the outcome is not given away.
      if (last || S.acct) { document.body.classList.add('endveil'); if (!S.acct) gate.then(() => document.body.classList.remove('endveil')); }
      if (window.Ads && Ads.warm) Ads.warm();
      S.xpClosed = false;
      if (!S.acct) gate.then(() => sharePrepSoon(1500));
      if (last) setTimeout(() => { closeModal(); document.body.insertAdjacentHTML('beforeend', seriesCard(L, last.s, last.ri, last.kind, '', 'seriesok')); }, 0);
      if (champ) gate.then(() => setTimeout(() => { try { celebrate(); } catch (e) { } }, 200));
      if (S.acct) gate.then(() => xpOv(S.verdict ? verdictRw(S.verdict) : null, `<div class="xpc"><div class="xpk">${esc(S.teamName)}</div><div class="xprec led num">${r.w}&ndash;${r.l}</div><h2 class="xpres ${champ ? 'champ' : ''}">${esc(champ ? 'Champions' : res.replace('Eliminated: ', 'Eliminated in the '))}</h2><div class="xpk">${champ ? 'Playoff record ' + pw0 + '-' + pl0 : L.userInPlayoffs ? 'Playoff record ' + pw0 + '-' + pl0 : 'Finished ' + seedOf(L) + ' in the conference'}</div><button class="btn pri xpgo" data-a="xpnext">Continue</button></div>`));
      const runId = S.D && S.D.id;
      submitRun().then(v => {
        S.verdict = v;
        if (v.state === 'error') { /* the finished season stays on the phone until it is sent */ }
        else if (endRun && !S.run) { if (runId) dropDone(runId); else clearRun(); }
        if (S.acct) gate.then(() => xpOv(verdictRw(v)));
        showVerdict(v);
        reviewMark(v, champ || r.w >= G * 0.6, champ);
        // In the app the ad waits until the rewards overlay is closed; if it was closed before the server answered, it comes now.
        if (v.state === 'saved' || v.state === 'guest') { if (APP && v.reward && !S.xpClosed) S.pendingAd = true; else setTimeout(() => window.Ads && Ads.interstitial(), 1200); }
      });
    }
    if (APP) return endApp(L, r, champ, score);
    const margin = (r.pf - r.pa) / G, pw = (L.poGames || []).filter(g => g.win).length, pl = (L.poGames || []).filter(g => !g.win).length;
    const tile = (lb, v, sub, cls) => `<div class="kpi ${cls || ''}"><div class="kl">${lb}</div><div class="kv led num">${v}</div><div class="ks">${sub || ''}</div></div>`;
    const guestPrev = !S.acct ? PG.xpFor(Core.summarize(S.SE), L.R.games) : null;
    // New game, share and save status: at the bottom in the app, right under the result on the website (no long scroll).
    const acts = `<div class="panel endacts" ${APP ? '' : 'style="margin-top:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"'}><button class="btn pri" data-a="newgame">New game</button><button class="btn" data-a="share">Share card</button><button class="btn" data-a="copy">Copy result</button><span class="note" id="saveInfo">${S.verdict ? SAVE_MSG[S.verdict.state] : S.acct && S.D && S.D.id ? 'Verifying and saving result...' : 'Playing as guest: this result is not saved. Sign in with Google to keep results and achievements.'}</span><button class="btn" data-a="resubmit" id="retryBtn" ${S.verdict && S.verdict.state === 'error' ? '' : 'hidden'}>Try again</button></div>`;
    return `<div class="final ${champ ? 'champ' : ''}">
        <div class="fh"><span>${esc(S.teamName)}</span><span>${S.hard ? 'Hard' : 'Normal'} &middot; ${eraLabel()}</span></div>
        <div class="fm"><div class="rec led num">${r.w}&ndash;${r.l}</div><div class="fr"><div class="frl">${champ ? 'League champions' : r.w === 0 ? '' : (L.userInPlayoffs ? 'Season over' : 'Season over')}</div><h2>${esc(champ ? 'Champion' : res.replace('Eliminated: ', 'Eliminated in the '))}</h2><div class="fs">${champ ? 'Playoff record ' + pw + '-' + pl : (L.userInPlayoffs ? 'Playoff record ' + pw + '-' + pl : 'Finished ' + seedOf(L) + ' in the conference')}</div></div></div>
      </div>
      ${APP ? '' : acts}
      <div id="rewardBox" class="reward">${S.verdict ? (S.verdict.reward ? rewardHtml(S.verdict.reward, null) : S.acct ? '' : rewardHtml(null, guestPrev)) : rewardHtml(null, guestPrev)}</div>
      <div class="kpis">
        ${tile('Score', score, S.hard ? 'Hard bonus x1.5 included' : 'Wins, playoffs and titles', 'hot')}
        ${tile('Longest win streak', L.longestW, 'games in a row')}
        ${tile('Average margin', (margin > 0 ? '+' : '') + margin.toFixed(1), 'points per game')}
        ${tile('Scoring', (r.pf / G).toFixed(1), 'allowed ' + (r.pa / G).toFixed(1))}
        ${tile(L.R.po.conf < 2 ? 'League position' : 'Conference seed', '#' + seedOf(L), 'out of ' + (L.R.po.conf < 2 ? L.R.teams : L.R.teams / 2) + ' teams')}
        ${tile('Playoff record', pw + '-' + pl, L.userInPlayoffs ? (L.R.id === 'el' ? 'playoffs and Final Four' : 'best of 7 series') : 'did not qualify')}
      </div>
      ${APP ? milestonesHtml(L, ach) + trophyCase(L) : `      <div class="panel" style="margin-top:16px"><div class="eyebrow">Playoff run</div>${pathHtml(L)}</div>
      ${milestonesHtml(L, ach)}
      ${trophyCase(L)}
      ${(L.poGames || []).length ? fold('e_pog', 'Playoff games', poGamesHtml(L), (L.poGames || []).length + ' games') : ''}
      ${fold('e_stats', 'Season stats', statsHtml(), 'your players')}
      ${L.po && L.po.champ != null ? fold('e_poaw', 'Playoff awards', poAwardsHtml(L)) : ''}
      ${fold('e_aw', 'Regular season awards', awardsHtml(L), 'MVP, All-NBA and more')}
`}
      ${APP ? acts : ''}`;
  };

  // Android app: full-screen XP and coin reveal right after the season is saved; the result screen is behind it.
  // Website: long sections fold away under a title with an arrow; the open/closed state survives re-renders (S.folds).
  function fold(key, title, html, sub) {
    const open = (S.folds || {})[key];
    return `<details class="panel fold" data-fold="${key}" ${open ? 'open' : ''} style="margin-top:16px"><summary><span class="eyebrow">${title}</span>${sub ? `<span class="fsub">${sub}</span>` : ''}<span class="fchev" aria-hidden="true"></span></summary><div class="fbody">${html}</div></details>`;
  }
  document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.fold) (S.folds || (S.folds = {}))[d.dataset.fold] = d.open; }, true);
  function scrollToEl(id) { const el = document.getElementById(id); if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } }
  function xpDone() {
    window.scrollTo(0, 0); S.xpClosed = true; document.body.classList.remove('endveil');
    if (S.reviewNow) { S.reviewNow = false; if (reviewAsk()) { S.pendingAd = false; S.prompted = true; } }   // no ad on top of the rating card
    if (S.pendingAd) { S.pendingAd = false; setTimeout(() => window.Ads && Ads.interstitial(), 250); }
    sharePrepSoon(1500);
  }
  function xpOv(rw, splash) {
    const X = S.xp || (S.xp = { stage: 1, rw: null });
    let el = document.getElementById('xpov');
    if (splash) { X.stage = 1; X.rw = null; if (el) el.remove(); el = null; }
    if (rw !== undefined && !splash) X.rw = rw;
    if (!el) { if (!splash && X.stage === 1) return; el = document.createElement('div'); el.id = 'xpov'; document.body.appendChild(el); }
    if (X.stage === 1) { if (splash) { el.classList.remove('x5'); el.innerHTML = splash; } return; }
    rw = X.rw;
    if (rw === false) { el.remove(); xpDone(); return; }
    if (rw === 'error') { el.classList.remove('x5'); el.innerHTML = `<div class="xpc"><div class="xpk">Season rewards</div><h2 class="xpres">Not sent yet</h2><p class="xpnote">Could not reach the server. Your result is kept on this phone and will be sent automatically.</p><button class="btn pri xpgo" data-a="resubmit">Try again</button><button class="btn xpgo xplater" data-a="xpclose">Later</button></div>`; return; }
    if (!rw) { el.classList.remove('x5'); el.innerHTML = '<div class="xpc"><div class="xps">Saving your result...</div></div>'; return; }
    const a = PG.stateOf(Math.max(0, rw.state.xp - rw.xp));
    el.classList.toggle('x5', APP);
    if (APP) el.innerHTML = `<div class="x5c"><div class="x5k">Season rewards</div>
      <div class="x5hero"><div class="xp"><b class="num" id="xpn">+0</b><small>XP</small></div><div class="cn">${COIN}<b class="num" id="xpcn">+0</b><small>COINS</small></div></div>
      <div class="x5lv"><div class="top"><span class="l">Level<b class="num" id="xplv">${a.level}</b></span><span class="n" id="xpt"></span></div><div class="bar"><i id="xpb" style="width:${a.max ? 100 : Math.round(100 * a.into / a.span)}%"></i></div></div>
      <div class="x5src2">${rw.parts.map(p => `<div class="r ${/^Hard/.test(p[0]) ? 'hard' : ''}"><span class="ic">${E5.src[p[0]] || E5.star}</span><span class="t">${esc(p[0])}</span><span class="v num">+${p[1]}<small>XP</small></span></div>`).join('')}<div class="r tot"><span></span><span class="t">Total</span><span class="v num">+${rw.xp}<small>XP</small></span></div></div>
      ${achApp(rw.ach)}</div><div class="x5foot"><button class="btn pri xpgo" data-a="xpclose">Continue</button></div>`;
    else el.innerHTML = `<div class="xpc"><div class="xpk">Season rewards</div><div class="xpbig"><b class="led num" id="xpn">+0</b><span>XP</span></div>
      <div class="xpcoin">${COIN}<b class="num" id="xpcn">+0</b><span>coins</span></div>
      <div class="xplv"><div class="xpl"><span>Level</span><b class="led num" id="xplv">${a.level}</b></div><div class="xpbar"><i id="xpb" style="width:${a.max ? 100 : Math.round(100 * a.into / a.span)}%"></i></div><div class="xpt" id="xpt"></div></div>
      <div class="xpparts">${rw.parts.map(p => `<span><em>${esc(p[0])}</em> +${p[1]}</span>`).join('')}</div>${achBlock(rw.ach, true)}
      <button class="btn pri xpgo" data-a="xpclose">Continue</button></div>`;
    const t0 = performance.now() + 500, D = 2400, up = rw.to > rw.from;
    let lastLv = a.level;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const frame = now => {
      if (!document.getElementById('xpov')) return;
      const t = Math.min(1, Math.max(0, (now - t0) / D)), e = ease(t), x = Math.round(rw.xp * e);
      const st = PG.stateOf(a.xp + x);
      const q = id => document.getElementById(id);
      q('xpn').textContent = '+' + x; q('xpcn').textContent = '+' + Math.round((rw.coins + achCoins(rw)) * e);
      q('xplv').textContent = st.level; q('xpb').style.width = (st.max ? 100 : Math.round(100 * st.into / st.span)) + '%';
      if (APP) q('xpt').innerHTML = st.max ? 'Max level' : '<b>' + st.into + '</b> / ' + st.span + ' XP to level ' + (st.level + 1);
      else q('xpt').textContent = st.max ? 'Max level' : st.into + ' / ' + st.span + ' XP to next level';
      if (st.level !== lastLv) { lastLv = st.level; q('xplv').classList.add('pop'); setTimeout(() => { const n = q('xplv'); n && n.classList.remove('pop'); }, 700); }
      if (t < 1) requestAnimationFrame(frame); else if (up) el.classList.add('lvup');
    };
    requestAnimationFrame(frame);
  }
  const achCoins = rw => (rw.ach || []).reduce((a, x) => a + x.coins, 0);
  // App overlay: one compact row per achievement; a title it unlocks is a small tag in that row.
  function achApp(list) {
    if (!list || !list.length) return '';
    const desc = a => { const d = (PG.ACH || []).find(x => x.id === a.id); return d && d.desc ? d.desc.replace(/\.$/, '') : ''; };
    return `<div class="e5card x5ach"><div class="e5h"><b>${list.length}</b>&nbsp;${list.length === 1 ? 'achievement unlocked' : 'achievements unlocked'}</div><div class="e5ach">${list.map(a => `<div class="a ${a.title ? 'ttl' : ''}"><span class="ic">${a.title ? E5.tag : E5.star}</span><span class="t">${esc(a.name)}${a.title ? `<span class="tchip">${E5.tag}NEW TITLE <em>${esc(a.title)}</em></span>` : desc(a) ? `<small>${esc(desc(a))}</small>` : ''}</span><span class="c">${a.coins ? COIN + '+' + a.coins : ''}</span></div>`).join('')}</div></div>`;
  }
  function achBlock(list, late) {
    if (!list || !list.length) return '';
    return `<div class="xpach${late ? ' late' : ''}"><div class="xpk">${list.length === 1 ? 'Achievement unlocked' : list.length + ' achievements unlocked'}</div>${list.map(a => `<div class="xpa"><b>${esc(a.name)}</b><span>${COIN}+${a.coins}${a.title ? ` &middot; new title <em>${esc(a.title)}</em>` : ''}</span></div>`).join('')}</div>`;
  }
  // XP and coins from the season the server verified; guests only see what they would have earned.
  function rewardHtml(rw, preview) {
    if (rw) {
      const up = rw.to > rw.from, st = rw.state;
      return `<div class="rwh"><div class="rwt"><b>+${rw.xp} XP</b><span class="rwc">${COIN}+${rw.coins + achCoins(rw)} coins</span>${up ? `<span class="rwup">Level ${rw.from} to ${rw.to}</span>` : ''}</div>
        <div class="lvbar big"><i style="width:${st.max ? 100 : Math.round(100 * st.into / st.span)}%"></i></div>
        <div class="rwl">Level ${st.level} &middot; ${st.max ? 'max level' : st.into + ' / ' + st.span + ' XP to next level'}</div>
        <div class="rwp">${rw.parts.map(p => `<span><em>${esc(p[0])}</em> +${p[1]}</span>`).join('')}</div>${achBlock(rw.ach)}</div>`;
    }
    if (preview && !S.acct) return `<div class="rwh"><div class="rwt"><b>${preview.xp} XP</b><span>this season</span></div><div class="rwl">Sign in with Google to keep XP, level up and unlock cosmetics.</div></div>`;
    return `<div class="rwh"><div class="rwl">Saving your result...</div></div>`;
  }

  // ---------- profile and shop ----------
  function itemPreview(it) {
    if (it.slot === 'court') return `<svg viewBox="0 0 100 56" aria-hidden="true"><rect width="100" height="56" rx="6" fill="${it.css.bg}"/><g fill="none" stroke="${it.css.line}" stroke-width="2"><rect x="3" y="3" width="94" height="50" rx="4"/><path d="M50 3v50"/><circle cx="50" cy="28" r="9"/><rect x="3" y="17" width="20" height="22"/><rect x="77" y="17" width="20" height="22"/></g></svg>`;
    if (it.slot === 'frame') return `<div class="fprev" style="border-color:${it.css.c || '#2c3a52'}"><span>Player</span></div>`;
    if (it.slot === 'title') return `<div class="tprev">${esc(it.text || 'No title')}</div>`;
    if (it.slot === 'fx') {
      const n = it.css.kind === 'streamers' ? 8 : 14, cs = it.css.colors;
      return `<div class="cxprev ${it.css.kind}">${Array.from({ length: n }, (_, k) => {
        const c = cs[k % cs.length], a = k / n * 6.283;
        const pos = it.css.kind === 'fireworks' ? `left:${50 + Math.cos(a) * 22}%;top:${50 + Math.sin(a) * 34}%` : `left:${4 + (k * 37) % 92}%;top:${it.css.kind === 'streamers' ? 6 + (k * 23) % 30 : 8 + (k * 53) % 78}%;transform:rotate(${(k * 47) % 180}deg)`;
        return `<i style="background:${c};${pos}"></i>`;
      }).join('')}</div>`;
    }
    return `<div class="nprev" style="${fxStyle(it.id)}">${esc((S.acct && S.acct.name) || 'Coach')}</div>`;
  }
  // Profile / Shop screen: three tabs. Shop sells only what the player does not own yet (cheapest first), My items holds
  // everything owned (defaults, bought and earned) to equip, Achievements shows one difficulty at a time.
  const owns = (p, it) => it.price === 0 || (!!p && (p.owned || []).includes(it.id));
  const byPrice = (a, b) => (a.price == null ? 1e9 : a.price) - (b.price == null ? 1e9 : b.price) || (a.lv || 0) - (b.lv || 0);
  function profTabs(p) {
    const t = S.ptab || 'shop';
    const b = (k, label) => `<button class="${t === k ? 'on' : ''}" data-a="ptab" data-v="${k}">${label}</button>`;
    return `<div class="seg cp-tabs ptabs">${b('shop', 'Shop')}${b('mine', 'My items')}${b('ach', 'Achievements')}</div>`;
  }
  // Difficulty chips, then only that difficulty's achievements.
  function achList(p) {
    const st = p && p.ach, owned = new Set((p && p.owned) || []), done = a => owned.has(PG.achItem(a.id));
    const tiers = [1, 2, 3, 4];
    if (!S.atier) S.atier = tiers.find(k => PG.ACH.some(a => a.tier === k && !done(a))) || 1;
    const k = S.atier, list = PG.ACH.filter(a => a.tier === k).sort((a, b) => (done(a) - done(b)) || a.coins - b.coins);
    const chips = `<div class="achtiers">${tiers.map(t => { const all = PG.ACH.filter(a => a.tier === t), d = all.filter(done).length;
      return `<button class="achtier${t === k ? ' on' : ''}${d === all.length ? ' full' : ''}" data-a="atier" data-v="${t}"><b>${PG.TIERS[t]}</b><span>${d}/${all.length}</span></button>`; }).join('')}</div>`;
    const row = a => {
      const ok = done(a), pr = st ? a.prog(st) : null, t = a.title ? PG.byId[a.title].text : '';
      const pct = ok ? 100 : pr ? Math.min(100, Math.round(100 * pr.cur / pr.max)) : 0;
      const ptxt = ok ? 'Unlocked' : !pr ? '' : pr.pct ? pr.cur + '%' : pr.cur + ' / ' + pr.max;
      return `<div class="achr${ok ? ' done' : ''}"><div class="acht"><b>${esc(a.name)}</b>${ok ? '<span class="achok" aria-label="Unlocked">&#10003;</span>' : ''}<span class="achw">${COIN}+${a.coins}</span></div>
        <div class="achd">${esc(a.desc)}${t ? ` <span class="achtt">Title: <em>${esc(t)}</em></span>` : ''}</div>
        ${pr || ok ? `<div class="achp"><div class="lvbar"><i style="width:${pct}%"></i></div><span>${ptxt}</span></div>` : ''}</div>`;
    };
    return chips + `<div class="panel achs">${list.map(row).join('')}</div>`;
  }
  function slotPanels(p, eq, mine) {
    return PG.SLOTS.map(sl => {
      const cur = eqItem(eq, sl.id).id;
      const items = PG.ITEMS.filter(i => i.slot === sl.id && (mine ? owns(p, i) : !owns(p, i) && i.price != null && !i.retired)).sort(byPrice);
      if (mine) items.sort((a, b) => (b.id === cur) - (a.id === cur));         // what is equipped comes first
      const body = items.length ? items.map(it => {
        const on = eqItem(eq, sl.id).id === it.id, can = p.coins >= it.price, lock = !mine && it.lv && p.level < it.lv;
        const btn = mine ? (on ? '<button class="btn sm" disabled>Equipped</button>' : `<button class="btn sm pri" data-a="shopequip" data-i="${it.id}">Equip</button>`)
          : lock ? `<button class="btn sm" disabled>Level ${it.lv}</button>`
          : `<button class="btn sm buyb ${can ? 'pri' : 'poor'}" data-a="shopbuy" data-i="${it.id}" ${can ? '' : 'disabled'}>${can ? 'Buy' : 'Need'} ${COIN}${it.price}</button>`;
        const tag = mine && it.price == null ? '<span class="sitag">Earned</span>' : '';
        return `<div class="sitem ${on && mine ? 'on' : ''}">${itemPreview(it)}<div class="sn">${esc(it.name)}${tag}</div><div class="sd">${esc(it.desc)}${lock ? ` <i>Unlocks at level ${it.lv}.</i>` : ''}</div>${btn}</div>`;
      }).join('') : `<p class="note sempty">${mine ? 'Nothing here yet.' : 'You own everything here.'}</p>`;
      return `<div class="panel" style="margin-top:16px"><div class="eyebrow">${esc(sl.name)}<span class="eh">${esc(sl.hint)}</span></div><div class="shop">${body}</div></div>`;
    }).join('');
  }
  // ---------- App shop (v6): coins, Shop | My items, one swipe row per kind ----------
  const ini6 = n => String(n || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  function shopCard6(it, mode, p, on) {
    const lock = mode === 'shop' && it.lv && p && p.level < it.lv;
    let b = '';
    if (mode === 'shop') b = lock ? `<button class="b lock" disabled>${D6.lock}Level ${it.lv}</button>` : `<button class="b ${p && p.coins >= it.price ? 'buy' : 'poor'}" data-a="shopbuy" data-i="${it.id}">${COIN}${it.price}</button>`;
    else if (mode === 'mine') b = on ? `<button class="b on" disabled>${D6.check}Equipped</button>` : `<button class="b eq" data-a="shopequip" data-i="${it.id}">Equip</button>`;
    return `<div class="d6it ${on ? 'sel' : ''} ${lock ? 'dim' : ''}"><div class="pv">${itemPreview(it)}${on ? `<span class="badge">${D6.check}</span>` : ''}</div><div class="n">${esc(it.name)}</div>${mode !== 'pv' ? `<div class="d">${esc(it.desc)}</div>` : ''}${b}</div>`;
  }
  function shopApp(p, eq) {
    const mine = S.ptab === 'mine', nOwned = PG.ITEMS.filter(i => owns(p, i)).length;
    const tabs = `<div class="d6seg sub"><button class="${mine ? '' : 'on'}" data-a="ptab" data-v="shop">Shop</button><button class="${mine ? 'on' : ''}" data-a="ptab" data-v="mine">My items <small>${nOwned}</small></button></div>`;
    const secs = PG.SLOTS.map(sl => {
      const cur = eqItem(eq, sl.id).id, all = PG.ITEMS.filter(i => i.slot === sl.id && (owns(p, i) || (i.price != null && !i.retired)));
      const items = all.filter(i => mine ? owns(p, i) : !owns(p, i) && i.price != null && !i.retired).sort(byPrice);
      if (mine) items.sort((a, b) => (b.id === cur) - (a.id === cur));
      const cnt = mine ? `${items.length} owned` : `${all.filter(i => owns(p, i)).length} of ${all.length} owned`;
      const body = items.length ? `<div class="d6car">${items.map(it => shopCard6(it, mine ? 'mine' : 'shop', p, mine && it.id === cur)).join('')}</div>` : `<p class="d6none">${mine ? 'Nothing here yet.' : 'You own everything here.'}</p>`;
      return `<div class="d6card"><div class="d6h">${esc(sl.name)}<span class="r">${cnt}</span></div><div class="d6sh">${esc(sl.hint)}</div>${body}</div>`;
    }).join('');
    return `<div class="d6"><div class="d6bal"><div><div class="k">Your coins</div><div class="v num">${COIN}${p.coins}</div></div></div>${tabs}${secs}</div>`;
  }
  // App: achievements on their own page (opened from Account), difficulty in its own color.
  SCREENS.ach = () => {
    const p = S.prog, owned = new Set((p && p.owned) || []), done = a => owned.has(PG.achItem(a.id)), st = p && p.ach;
    const tiers = [1, 2, 3, 4]; if (!S.atier) S.atier = tiers.find(k => PG.ACH.some(a => a.tier === k && !done(a))) || 1;
    const k = S.atier, list = PG.ACH.filter(a => a.tier === k).sort((a, b) => (done(a) - done(b)) || a.coins - b.coins), nd = PG.ACH.filter(done).length;
    const tb = tiers.map(t => { const all = PG.ACH.filter(a => a.tier === t), d = all.filter(done).length;
      return `<button class="t${t} ${t === k ? 'on' : ''}" data-a="atier" data-v="${t}"><b>${PG.TIERS[t]}</b><span class="st">${D6.star.repeat(t)}</span><span>${d} / ${all.length}</span><i><em style="width:${all.length ? Math.round(100 * d / all.length) : 0}%"></em></i></button>`; }).join('');
    const row = a => { const ok = done(a), pr = st ? a.prog(st) : null, t = a.title ? PG.byId[a.title].text : '', pct = pr ? Math.min(100, Math.round(100 * pr.cur / pr.max)) : 0;
      return `<div class="d6a ${ok ? 'done' : ''}"><span class="ic">${ok ? D6.check : D6.star}</span><div style="min-width:0"><div class="t">${esc(a.name)}</div><div class="ds">${esc(a.desc)}</div>${!ok && pr ? `<div class="pg"><span class="bar"><i style="width:${pct}%"></i></span><span>${pr.pct ? pr.cur + '%' : pr.cur + ' / ' + pr.max}</span></div>` : ''}</div><div class="rw">${ok ? '<span class="c">Done</span>' : `<span class="c">${COIN}+${a.coins}</span>`}${t ? `<span class="tchip">${D6.tag}${esc(t)}</span>` : ''}</div></div>`; };
    return `<div class="d6"><div class="d6ph"><button class="bk" data-a="achback" aria-label="Back">${D6.chev}</button><h1>Achievements</h1></div>
      <div class="d6card"><div class="d6ap"><div class="big num">${nd}<small>/${PG.ACH.length}</small></div><div><div class="l">Achievements unlocked</div><div class="d6bar"><i style="width:${Math.round(100 * nd / PG.ACH.length)}%"></i></div></div></div></div>
      <div class="d6tiers">${tb}</div><div class="d6ach">${list.map(row).join('')}</div>${p ? '' : '<p class="d6none">Sign in with Google to unlock achievements.</p>'}</div>`;
  };
  SCREENS.profile = () => {
    const p = S.prog;
    if (APP && S.acct && p) return shopApp(p, p.equipped || {});
    if (APP) { const login = window.Ads && Ads.native ? `<button class="d6btn g" data-a="nativelogin">${D6.google}Sign in with Google</button>` : `<a class="d6btn g" href="/api/auth/login">${D6.google}Sign in with Google</a>`;
      return `<div class="d6"><div class="d6empty"><div class="ic">${D6.coins}</div><b>The shop</b><p>Courts, card frames, titles and name styles. Sign in with Google to earn coins and spend them here.</p>${login}</div></div>`; }
    if (!S.acct || !p) {
      const gate = '<div class="panel' + (APP ? ' shopgate' : '') + '"><p class="note">Sign in with Google to earn XP, achievements and cosmetics.</p>' + (APP ? (window.Ads && Ads.native ? '<button class="btn pri" data-a="nativelogin">Sign in with Google</button>' : '<a class="btn pri" href="/api/auth/login">Sign in with Google</a>') : '<button class="btn" data-a="profback">Back</button>') + '</div>';
      return (APP ? '<div class="phead"><h2>Shop</h2></div>' : '') + profTabs(null) + gate + (S.ptab === 'ach' ? achList(null) : '');
    }
    const eq = p.equipped || {}, pct = p.max ? 100 : Math.round(100 * p.into / p.span), title = titleOf(eqItem(eq, 'title').id);
    const head = `<div class="phead"><h2>${APP ? "Shop" : "Profile"}</h2><button class="btn pri" data-a="profback">Back</button></div>
      <div class="panel prof"><div class="pn"><b style="${fxStyle(eqItem(eq, 'namefx').id)}">${esc(S.acct.name)}</b>${title ? `<span class="ptl">${esc(title)}</span>` : ''}${S.acct.nameSet != null ? '<button class="btn sm nmed" data-a="namechange">Change name</button>' : ''}</div>
        <div class="plv"><div class="pl1">Level <b>${p.level}</b></div><div class="pcoins">${COIN}<b>${p.coins}</b> coins</div></div>
        <div class="lvbar big"><i style="width:${pct}%"></i></div>
        <div class="rwl">${p.max ? 'Max level' : p.into + ' / ' + p.span + ' XP to level ' + (p.level + 1)} &middot; ${p.xp} XP total</div>
        <p class="note">Finish seasons to earn XP and coins. Hard mode, titles and perfect seasons pay more. Cosmetics change how the game looks, never how it plays.</p><button class="btn sm" data-a="logout">Sign out</button></div>`;
    if (S.ptab === 'ach') return head + profTabs(p) + achList(p);
    return head + profTabs(p) + slotPanels(p, eq, S.ptab === 'mine');
  };

  // ---------- GAME ----------
  function stopLive() { if (S.live && S.live.timer) clearTimeout(S.live.timer); if (S.live && S.live.defer) clearTimeout(S.live.defer); if (S.live) { clearInterval(S.live.cint); S.live.cl = null; } }
  function beginGame(G) {
    S.G = G;
    S.boxT = 0;
    S.live = { timer: null, playing: false, speed: g2Speed(), tab: 'rot', sel: null, fed: 0, run: { t: -1, pts: 0 }, alert: '', window: true, winLabel: 'Pre-game', runAlerted: false, foulAlerted: {}, gt: 'game', dism: {}, fseen: {}, kmp: g2Kmp(), card: null, pop: null, pf: 'all', stv: 'box', spots: {}, kmDone: null };
    S.screen = 'game'; render(); window.scrollTo(0, 0);
  }
  const mySide = () => S.G.userSide;
  const canCoach = () => S.live.window && S.G.coachOpen && !S.G.over;
  // In the app, substitutions also open whenever the coach pauses between possessions (a dead ball); tactics need a timeout or a break.
  const canSub = () => !S.G.over && (canCoach() || (APP && !S.live.playing && S.G.np > 0 && !(S.G.mo && S.G.mo.pending)));
  const canFeedNow = () => !S.G.over && (APP ? Core.canFeed(S.G) : canCoach());
  SCREENS.game = () => APP ? `<div class="g2"><div id="sb" class="g2sb"></div>
    <div class="g2mid" id="gmid"><div id="gview"><div id="kmc"></div><div class="ctcourt g2court" id="court">${courtSvg()}<div class="ctft" id="ctft"></div></div><div class="g2tick" id="tick"></div></div>
    <div id="gtab" class="g2tabc" hidden></div><div id="gplays" hidden><div class="g2flt" id="gflt"></div><div class="feed g2feed" id="feed"></div></div></div>
    <div id="gbar" class="g2bar"><div id="ctrl" class="g2ctrl"></div><nav id="gnav" class="g2nav"></nav></div><div id="g2pop"></div></div>` : `<div id="alerts"></div><div id="sb" class="sb"></div>
    <div class="gm"><div class="panel"><div class="eyebrow">Court <button class="chip" data-a="ctoggle" style="margin-left:auto">Show / hide</button></div><div class="ctcourt" id="court">${courtSvg()}<div class="ctft" id="ctft"></div></div><div class="eyebrow" style="margin-top:14px">Play by play</div><div class="feed" id="feed"></div><div class="ctrl" id="ctrl"></div></div>
    <div class="panel"><div id="sidetabs"></div><div id="sidebody"></div><div class="ctrl" id="sidectl"></div></div></div>`;
  AFTER.game = () => { S.live.fed = 0; ctInit(); updateGame(true); };

  // App: one play per row with a badge for what happened, the player in bold, details below and the score after a basket.
  const EVX = { x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    sub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    to: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>',
    coach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18 14 8M14 8h-5M14 8v5"/><circle cx="18" cy="6" r="2.2"/></svg>' };
  function evHtmlApp(G, e) {
    const side = mySide(), T = G.teams, nm = (t, i) => (i != null && i >= 0 && T[t].players[i]) ? esc(sn(T[t].players[i].name)) : '?';
    const clk = `<div class="et"><i>${e.q > 4 ? 'OT' : 'Q' + e.q}</i>${mmss(e.c)}</div>`;
    if (e.k === 'qend') return `<div class="ev ev2 qe"><span>${esc(E.describe(G, e))}</span><b class="num">${e.sc[side]}&ndash;${e.sc[1 - side]}</b></div>`;
    const me = e.t === side, scoring = e.k === 'make' || (e.k === 'ft' && e.m > 0);
    let bd, bc = '', main, det = '';
    switch (e.k) {
      case 'make': bd = e.is3 ? '+3' : '+2'; bc = 'pt'; main = `<b>${nm(e.t, e.p)}</b> ${e.is3 ? 'hits a three' : 'scores'}`; det = [e.a >= 0 ? 'Assist ' + nm(e.t, e.a) : '', e.and1 ? 'And one' : ''].filter(Boolean).join(' &middot; '); break;
      case 'ft': bd = e.m > 0 ? '+' + e.m : 'FT'; bc = e.m > 0 ? 'pt' : ''; main = `<b>${nm(e.t, e.p)}</b> ${e.m}/${e.n} from the line`; break;
      case 'miss': bd = EVX.x; main = `<b>${nm(e.t, e.p)}</b> misses ${e.is3 ? 'a three' : 'the shot'}`; break;
      case 'block': bd = 'BLK'; main = `<b>${nm(1 - e.t, e.b)}</b> blocks ${nm(e.t, e.p)}`; break;
      case 'reb': bd = 'REB'; main = `<b>${nm(e.t, e.p)}</b> ${e.off ? 'offensive rebound' : 'rebound'}`; break;
      case 'tov': bd = 'TO'; bc = 'bad'; main = `<b>${nm(e.t, e.p)}</b> turns it over`; det = e.s >= 0 ? 'Stolen by ' + nm(1 - e.t, e.s) : ''; break;
      case 'foul': bd = 'PF'; main = `Foul on <b>${nm(e.t, e.p)}</b>`; det = e.n + (e.n === 1 ? ' foul' : ' fouls'); break;
      case 'sfoul': case 'bonus': bd = 'FT'; main = `<b>${nm(e.t, e.p)}</b> goes to the line`; det = e.k === 'bonus' ? 'Bonus' : e.n + ' shots'; break;
      case 'sub': bd = EVX.sub; main = `<b>${nm(e.t, e.p)}</b> in, ${nm(e.t, e.o)} out`; det = e.forced ? 'Forced' : ''; break;
      case 'out': bd = '6F'; bc = 'bad'; main = `<b>${nm(e.t, e.p)}</b> fouls out`; break;
      case 'to': bd = EVX.to; bc = 'sys'; main = `<b>Timeout</b> ${me ? esc(S.teamName) : esc(T[e.t].label)}`; det = e.left + ' left'; break;
      case 'feed': bd = EVX.coach; bc = 'sys'; main = `Coach: feed <b>${nm(e.t, e.p)}</b>`; break;
      case 'dbl': bd = EVX.coach; bc = 'sys'; main = `Coach: double-team <b>${nm(1 - e.t, e.p)}</b>`; break;
      default: bd = '&middot;'; main = esc(E.describe(G, e));
    }
    const cls = ['ev', 'ev2', me ? 'me' : 'op'];
    if (e.k === 'miss' || e.k === 'reb' || e.k === 'foul' || e.k === 'sub') cls.push('dim');
    if (scoring) cls.push('scr'); if (scoring && me) cls.push('big');
    const sc = scoring ? `<div class="es num"><b class="${me ? 'u' : ''}">${e.sc[side]}</b><i>&ndash;</i><b class="${me ? '' : 'u'}">${e.sc[1 - side]}</b></div>` : '<div class="es"></div>';
    return `<div class="${cls.join(' ')}">${clk}<span class="eb ${bc}">${bd}</span><div class="ex"><div class="em">${main}</div>${det ? `<div class="ed">${det}</div>` : ''}</div>${sc}</div>`;
  }
  function evHtml(G, e) {
    if (APP) return evHtmlApp(G, e);
    const side = mySide();
    if (e.k === 'qend') return `<div class="ev sys"><div class="tm"></div><div class="tx">${esc(E.describe(G, e))} &middot; ${e.sc[side]}-${e.sc[1 - side]}</div><div></div></div>`;
    const cls = [e.t === side ? 'me' : 'op'];
    if (e.k === 'miss' || e.k === 'reb' || e.k === 'foul' || e.k === 'sub') cls.push('dim');
    const scoring = e.k === 'make' || (e.k === 'ft' && e.m > 0);
    if (scoring && e.t === side) cls.push('big');
    if (scoring) cls.push('scr');
    const sc = scoring ? `${e.sc[side]}-${e.sc[1 - side]}` : '';
    return `<div class="ev ${cls.join(' ')}"><div class="tm">${e.q > 4 ? 'OT' : 'Q' + e.q} ${mmss(e.c)}</div><div class="tx">${esc(E.describe(G, e))}</div><div class="sc">${sc}</div></div>`;
  }
  // Only touch the DOM when the markup really changed, so a button is never replaced between mousedown and mouseup.
  function setHTML(id, html) { const el = document.getElementById(id); if (el && el._h !== html) { el.innerHTML = html; el._h = html; } }
  function updateGame(full) {
    const G = S.G, live = S.live, side = mySide();
    const sb = document.getElementById('sb'); if (!sb) return;
    const T = G.teams;
    const tm = (t, align) => `<div class="tm ${t === side ? 'me' : 'opp'} ${align}"><div class="tn">${t === side ? esc(S.teamName) : esc(T[t].label)}</div><div class="sc led num">${G.score[t]}</div><div class="qs num">${(G.qs[t] || []).join(' &middot; ')}&nbsp;</div><div class="qs">Timeouts ${G.to[t]} &middot; Team fouls ${G.tf[t]}</div></div>`;
    if (APP) sb.innerHTML = g2Sb(); else sb.innerHTML = tm(1, '') + `<div class="mid"><div class="qn">${G.over ? 'Final' : (G.q > 4 ? 'Overtime ' + (G.q - 4) : 'Quarter ' + G.q)}</div><div class="clk led num" id="clk">${mmss(Math.max(0, Math.round(shownClock())))}</div><div class="qs">${G.playoff ? 'Playoffs' : 'Regular season'} &middot; away @ home</div></div>` + tm(0, 'r');
    const feed = document.getElementById('feed');
    if (full) feed.innerHTML = '';
    const log = G.log; let h = '';
    const fresh = log.slice(live.fed), base0 = live.fed;
    for (let i = live.fed; i < log.length; i++) h = evHtml(G, log[i]) + h;
    if (h) feed.insertAdjacentHTML('afterbegin', h);
    live.fed = log.length;
    { const cf = Math.max(base0, live.cd || 0); courtFeed(log.slice(cf), cf, full); live.cd = log.length; }
    const spd = G2SP.map(s => `<button class="chip ${live.speed === s ? 'on' : ''}" data-a="speed" data-v="${s}" title="${s}x real time">${s}x</button>`).join('');
    if (APP) setHTML('ctrl', g2Ctrl());
    else setHTML('ctrl', G.over ? '<button class="btn pri" data-a="finish">Continue</button>' :
      `${live.playing ? '<button class="btn pri" data-a="pause">Pause</button>' : '<button class="btn pri" data-a="resume">' + (!G.np ? 'Start game' : live.window ? 'Resume game' : 'Resume') + '</button>'}${spd}
       <button class="btn" data-a="skipq">Sim to end of quarter</button><button class="btn" data-a="skipg">Sim to final</button>`);
    if (APP) { renderSide(); return; }
    let banner = '';
    if (live.window && !G.over) banner += `<div class="banner win">Coaching window open (${esc(live.winLabel)}). Make your changes, then ${G.np ? "resume" : "start"} the game.</div>`;
    else if (!G.over) banner += '<div class="banner lockb" style="background:#141b27;border-color:var(--line2);color:var(--mute)">Changes are locked while the clock runs. You can coach at quarter breaks or by calling a timeout.</div>';
    if (live.alert) banner += `<div class="banner">${esc(live.alert)}</div>`;
    setHTML('alerts', banner);
    renderSide();
  }
  // ---------- APP COACH MODE (v2 layout) ----------
  // Display only: nothing here changes the simulation. Hot and cold come from the play-by-play of this game, scaled to the league's scoring.
  const G2SP = [4, 8, 16];
  const G2SPOT = { PG: [50, 82], SG: [83, 62.5], SF: [17, 62.5], PF: [72, 24.5], C: [28, 24.5] };
  const G2IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l7 6-7 6zM11 6l7 6-7 6z" fill="currentColor"/><path d="M20 5v14"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 2.5c.6 3.4-1.9 5-1.9 7.6 0 1.4 1 2.4 2.2 2.4 1.5 0 2.4-1.2 2.2-3 2.4 1.7 3.6 4.1 3.6 6.4A6.6 6.6 0 0 1 12 22.5 6.6 6.6 0 0 1 5.4 15.9c0-4.6 4-7.2 7.1-13.4z" fill="currentColor"/></svg>',
    ice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="M9.3 4.2 12 6l2.7-1.8M9.3 19.8 12 18l2.7 1.8M4.2 10.6l2.9-.4-.9-3M19.8 13.4l-2.9.4.9 3M4.2 13.4l2.9.4-.9 3M19.8 10.6l-2.9-.4.9-3"/></svg>',
    run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    whistle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="14" r="5"/><path d="M13 11l8-4M14 15h7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.6"/></svg>',
    rot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 4v14M4 15l3 3 3-3"/><path d="M17 20V6M14 9l3-3 3 3"/></svg>',
    tac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    plays: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>',
    tempo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-5"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/></svg>',
    def: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/></svg>',
    focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>',
  };
  const G2OI = {
    balanced: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M16 6v20M8 26h16M6 12h20"/><path d="M6 12l-3 7h6zM26 12l-3 7h6z"/></svg>',
    inside: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="10" y="4" width="12" height="16" rx="1"/><path d="M16 29v-6M13 26l3 3 3-3"/><circle cx="16" cy="8" r="1.6" fill="currentColor"/></svg>',
    threes: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6v6a12 12 0 0 0 24 0V6"/><circle cx="16" cy="27" r="2.2" fill="currentColor"/><circle cx="16" cy="8" r="1.6" fill="currentColor"/></svg>',
    ballmove: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="6" r="3"/><circle cx="6" cy="24" r="3"/><circle cx="26" cy="24" r="3"/><path d="M13.5 8.5 8 21M18.5 8.5 24 21M9 24h14" stroke-dasharray="2.5 3"/></svg>',
    iso: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="20" r="4" fill="currentColor"/><path d="M16 14V5M12 9l4-4 4 4"/><circle cx="6" cy="10" r="2"/><circle cx="26" cy="10" r="2"/></svg>',
    man: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="10" r="3"/><circle cx="23" cy="10" r="3"/><circle cx="9" cy="22" r="3" fill="currentColor"/><circle cx="23" cy="22" r="3" fill="currentColor"/><path d="M9 13v6M23 13v6"/></svg>',
    zone: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="4" y="6" width="24" height="20" rx="2" stroke-dasharray="3 3"/><circle cx="11" cy="12" r="2.5" fill="currentColor"/><circle cx="21" cy="12" r="2.5" fill="currentColor"/><circle cx="8" cy="21" r="2.5" fill="currentColor"/><circle cx="16" cy="21" r="2.5" fill="currentColor"/><circle cx="24" cy="21" r="2.5" fill="currentColor"/></svg>',
    press: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 24l10-10 10 10M6 16l10-10 10 10"/></svg>',
  };
  function g2Speed() { let v = 8; try { v = +localStorage.getItem('ps_speed') || 8; } catch (e) { } return G2SP.includes(v) ? v : 8; }
  function g2Kmp() { try { return localStorage.getItem('ps_kmp') !== '0'; } catch (e) { return true; } }
  // Seconds of game time since tip-off, overtime included.
  function g2At(G, e) { const R = G.R, q = e.q || 1; return q <= 4 ? (q - 1) * R.q + (R.q - e.c) : 4 * R.q + (q - 5) * R.ot + (R.ot - e.c); }
  // Recent form of every player of side t: hot = 3 of his last 4 shots, or 8+ points in the last three minutes (NBA; scaled
  // by the league's scoring, 6 in the EuroLeague); cold = his last 4 shots missed, or 2+ turnovers in the last three minutes.
  function g2Form(G, t) {
    const live = S.live, key = t + ':' + G.log.length;
    if (live.fk && live.fk[t] === key) return live.fv[t];
    const P = G.teams[t].players, k = (G.R.avgPts || 112) / 112, need = Math.round(8 * k);
    const o = P.map(() => ({ shots: [], pts: 0, tov: 0 }));
    const now = G.log.length ? g2At(G, G.log[G.log.length - 1]) : 0;
    for (const e of G.log) {
      if (e.t !== t || e.p == null || !o[e.p]) continue;
      const x = o[e.p];
      if (e.k === 'make' || e.k === 'miss') x.shots.push(e.k === 'make');
      if (now - g2At(G, e) <= 180) { if (e.k === 'make') x.pts += e.pts || 0; else if (e.k === 'ft') x.pts += e.m || 0; else if (e.k === 'tov') x.tov++; }
    }
    const res = o.map(x => {
      const l4 = x.shots.slice(-4), m4 = l4.filter(Boolean).length;
      const hp = x.pts >= need, hs = l4.length === 4 && m4 >= 3 && l4[3];
      const hot = hp || hs, cold = !hot && ((l4.length === 4 && m4 === 0) || x.tov >= 2);
      return { hot, cold, why: hot ? (hp ? x.pts + ' points in the last 3 minutes' : m4 + ' of his last 4 shots') : cold ? (x.tov >= 2 ? x.tov + ' turnovers in the last 3 minutes' : 'Missed his last 4 shots') : '' };
    });
    live.fk = live.fk || []; live.fv = live.fv || []; live.fk[t] = key; live.fv[t] = res;
    return res;
  }
  // Energy colour: green, yellow-green, yellow, orange, red, blended in between.
  function g2En(e) {
    const st = [[100, [34, 197, 94]], [75, [163, 214, 52]], [60, [250, 204, 21]], [42, [251, 146, 60]], [25, [239, 68, 68]], [0, [200, 30, 30]]];
    e = Math.max(0, Math.min(100, e));
    for (let k = 0; k < st.length - 1; k++) { const [a, ca] = st[k], [b, cb] = st[k + 1]; if (e <= a && e >= b) { const u = (a - e) / (a - b); return 'rgb(' + ca.map((v, j) => Math.round(v + (cb[j] - v) * u)).join(',') + ')'; } }
    return 'rgb(34,197,94)';
  }
  const g2Ov = v => `<em class="g2ov ${ovrCls(v)}">${v}</em>`;
  const g2Fouls = (pf, fo) => `<span class="g2fd ${pf >= fo - 1 ? 'dang' : ''}">${Array.from({ length: fo }, (_, i) => `<i class="${i < pf ? 'f' : ''}"></i>`).join('')}</span>`;
  const g2Last = n => { const t = String(n).split(' '); return t.length > 1 ? t.slice(1).join(' ') : n; };
  function g2Avatar(t, i, size) {
    const G = S.G, p = G.teams[t].players[i], f = g2Form(G, t)[i], en = Math.round(G.en[t][i]), col = g2En(en), r = 29, c = 2 * Math.PI * r;
    const st = f.hot ? `<span class="g2st hot">${G2IC.flame}</span>` : f.cold ? `<span class="g2st cold">${G2IC.ice}</span>` : '';
    return `<span class="g2av" style="--sz:${size}px"><span class="g2pos">${esc(p.slot || p.pos || '')}</span><svg class="g2ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="rgba(10,16,28,.55)" stroke="#26314a" stroke-width="4"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(c * en / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>${avatar(p.name, p.fromTm, Math.round(size * 0.75), dp(p), p.pos, p.fromSeason)}${st}<span class="g2en" style="color:${col}">${en}</span></span>`;
  }
  function g2Sb() {
    const G = S.G, side = mySide(), op = 1 - side, R = G.R;
    const dots = n => `<span class="g2dots">${Array.from({ length: R.to }, (_, i) => `<i class="${i < n ? '' : 'u'}"></i>`).join('')}</span>`;
    const bon = t => G.tf[1 - t] >= 5 && !G.over ? '<span class="g2bonus">BONUS</span>' : '';
    const q = G.over ? 'FINAL' : G.q > 4 ? 'OT' + (G.q > 5 ? G.q - 4 : '') : 'Q' + G.q;
    const lbl = G.playoff ? 'Playoffs' : R.id === 'el' ? 'EuroLeague' : 'Regular season';
    return `<div class="t me"><div class="nm">${esc(S.teamName)}</div><div class="sc num">${G.score[side]}</div><div class="meta">${dots(G.to[side])}${bon(side)}</div></div>
      <div class="mid"><div class="q">${q}</div><div class="clk num" id="clk">${mmss(Math.max(0, Math.round(shownClock())))}</div><div class="lbl">${lbl}</div></div>
      <div class="t op"><div class="nm">${esc(G.teams[op].season + ' ' + G.teams[op].tm)}</div><div class="sc num">${G.score[op]}</div><div class="meta">${bon(op)}${dots(G.to[op])}</div></div>`;
  }
  // The card under the scoreboard: an alert that stopped play, or a hot or cold player on the floor.
  function g2Km() {
    const G = S.G, live = S.live, side = mySide(), P = G.teams[side].players, open = canCoach(), toLeft = G.to[side] > 0;
    if (G.over) return '';
    const card = (cls, ic, title, sub, btn, key) => `<div class="g2km ${cls}"><span class="ic">${ic}</span><div class="tx"><b>${title}</b><span>${sub}</span></div>${btn || ''}${key ? `<button class="no" data-a="g2dism" data-k="${key}" aria-label="Dismiss">${G2IC.x}</button>` : ''}</div>`;
    const kd = live.kmDone, tob = (lbl, a, i) => a === 'g2feed' ? (kd && kd.i === i ? `<button class="go done" disabled>${G2IC.check}Feeding</button>` : canFeedNow() ? `<button class="go" data-a="g2feed" data-i="${i}">${lbl}</button>` : '') : `<button class="go" data-a="${a}" data-i="${i}">${lbl}</button>`;
    if (live.alert && live.alertK === 'run' && !live.dism['run']) return card('runk', G2IC.run, 'They are on a ' + live.run.pts + '-0 run', 'A timeout stops it and opens a coaching window.', toLeft && !open ? '<button class="go" data-a="timeout">Timeout</button>' : '', 'run');
    if (live.alert && live.alertK === 'foul' && live.alertP != null && G.on[side].includes(live.alertP) && !live.dism['f' + live.alertP]) { const i = live.alertP; return card('foulk', G2IC.whistle, esc(g2Last(P[i].name)) + ' has ' + G.st[side][i].pf + ' fouls', 'One more and he fouls out.', tob('Sub out', 'g2sub', i), 'f' + i); }
    const F = g2Form(G, side), on = G.on[side];
    // Right after "Feed him" the card stays on that player for a moment to confirm it, whatever his form does next.
    if (kd && on.includes(kd.i)) return card('hotk' + (kd.fade ? ' fade' : ''), G2IC.flame, esc(g2Last(P[kd.i].name)) + (F[kd.i].hot ? ' is on fire' : ''), 'Gets the ball for the next ' + Math.max(1, G.feedLeft[side] || 8) + ' possessions', tob('Feed him', 'g2feed', kd.i), '');
    const pick = on.find(i => F[i].cold && !live.dism['c' + i]) ?? on.find(i => F[i].hot && !live.dism['h' + i]);
    if (pick == null) return '';
    const f = F[pick], nm = esc(g2Last(P[pick].name));
    return f.hot ? card('hotk', G2IC.flame, nm + ' is on fire', esc(f.why), tob('Feed him', 'g2feed', pick), 'h' + pick)
      : card('coldk', G2IC.ice, nm + ' is ice cold', esc(f.why), tob('Sub out', 'g2sub', pick), 'c' + pick);
  }
  function g2Tick() {
    const G = S.G, ev = G.log.slice(-Math.min(G.log.length, 30)).filter(e => e.k !== 'feed' && e.k !== 'dbl').slice(-4).reverse();
    return ev.map(e => evHtml(G, e)).join('') + '<button class="more" data-a="g2tab" data-v="plays">All plays</button>';
  }
  function g2Ctrl() {
    const G = S.G, live = S.live, side = mySide(), open = canCoach();
    if (G.over) return '<div class="g2strip">Final</div><div class="g2row one"><button class="btn pri g2cont" data-a="finish">Continue</button></div>';
    const strip = open ? `<div class="g2strip win">Coaching window &middot; ${esc(live.winLabel || 'make your changes')}</div>`
      : live.playing ? `<div class="g2strip">Pause to sub &middot; timeout for tactics</div>` : `<div class="g2strip subs">Paused &middot; substitutions open</div>`;
    return `${strip}<div class="g2row"><button class="g2b to" data-a="timeout" ${G.to[side] <= 0 ? 'disabled' : ''}>Timeout</button>
      ${live.playing ? `<button class="g2play" data-a="pause" aria-label="Pause">${G2IC.pause}</button>` : `<button class="g2play" data-a="resume" aria-label="${G.np ? 'Resume' : 'Start'}">${G2IC.play}</button>`}
      <div class="g2rt"><button class="g2b spd" data-a="g2speed">x${live.speed}<small>speed</small></button><button class="g2b skp ${live.pop === 'skip' ? 'on' : ''}" data-a="g2pop" data-v="skip" aria-label="Skip ahead">${G2IC.skip}</button></div></div>`;
  }
  function g2Nav() {
    const gt = S.live.gt || 'game';
    return [['game', 'Game'], ['rot', 'Lineup'], ['tac', 'Tactics'], ['stats', 'Stats'], ['plays', 'Plays']].map(([k, n]) => `<button class="${gt === k ? 'on' : ''}" data-a="g2tab" data-v="${k}"><span>${G2IC[k]}</span>${n}</button>`).join('');
  }
  function g2Lock(what) {
    const G = S.G, side = mySide();
    return `<div class="g2lockbar"><span class="ic">${G2IC.lock}</span><div><b>${S.live.playing ? 'Locked while the clock runs' : 'Tactics need a timeout'}</b>${S.live.playing ? 'Call a timeout to change ' + what + ' now.' : 'Subs and feeds work on a pause; tactics need a timeout or a break.'}</div>${G.to[side] > 0 ? '<button class="g2b to" data-a="timeout">Timeout</button>' : ''}</div>`;
  }
  function g2Lineup() {
    const G = S.G, live = S.live, side = mySide(), P = G.teams[side].players, on = G.on[side], st = G.st[side], fo = G.R.fo, open = canSub();
    const bench = P.map((_, i) => i).filter(i => !on.includes(i));
    const sel = live.sel != null && P[live.sel] ? live.sel : null, selOn = sel != null && on.includes(sel);
    let sug = [], tags = {};
    if (sel != null && selOn) {
      const grp = s => ({ PG: 'g', SG: 'g', SF: 'f', PF: 'f', C: 'b' }[s] || 'f'), F = g2Form(G, side);
      const c = bench.filter(i => st[i].pf < fo && !(G.out && G.out[side][i])).map(i => { const same = grp(P[i].pos || P[i].slot) === grp(P[sel].slot || P[sel].pos), en = G.en[side][i];
        return { i, s: (same ? 30 : 0) + (F[i].hot ? 25 : 0) + en / 4 - (F[i].cold ? 30 : 0), tag: F[i].hot ? 'HOT' : same ? 'SAME POS' : en >= 90 ? 'FRESH' : 'FRESH' }; }).sort((a, b) => b.s - a.s).slice(0, 2);
      sug = c.map(x => x.i); c.forEach(x => tags[x.i] = x.tag);
    }
    const cls = i => sel == null ? '' : i === sel ? 'sel' : sug.includes(i) ? 'sug' : (selOn ? !on.includes(i) : on.includes(i)) ? 'can' : selOn ? '' : 'dim';
    const SP = g2Spots(), spotOf = i => G2SPOT[SP[i]] || G2SPOT.PG;
    const order = on.slice().sort((a, b) => E.POS.indexOf(SP[a]) - E.POS.indexOf(SP[b]));
    const pj = (i, xy) => { const s = st[i], out = s.pf >= fo, hurt = !!(G.out && G.out[side][i]);
      return `<button class="g2pj ${cls(i)} ${out || hurt ? 'out' : ''}" ${xy ? `style="left:${xy[0]}%;top:${xy[1]}%"` : ''} data-a="pl" data-i="${i}" data-hold="${i}" ${open ? `data-drag="gl:${i}" data-drop="gl:${i}"` : ''} aria-label="${esc(P[i].name)}">${g2Avatar(side, i, xy ? 64 : 54)}<span class="nm"><i class="nt">${esc(g2Last(P[i].name))}</i>${g2Ov(dp(P[i]))}</span><span class="ln">${hurt ? 'Injured' : out ? 'Fouled out' : s.pts + ' PTS ' + g2Fouls(s.pf, fo)}</span>${tags[i] ? `<span class="tag">${tags[i]}</span>` : ''}</button>`; };
    const hint = !open ? 'Tap a player and the game pauses so you can sub. Hold a player for his stats.' : sel == null ? 'Tap a player on the floor, then a bench player to swap. Hold a player for his stats.'
      : `<b>${esc(g2Last(P[sel].name))}</b> selected. ${selOn ? 'Glowing players are the best fits. Tap one to sub, or another man on the floor to trade spots.' : 'Tap the player he should replace.'}`;
    return `<div class="g2ph"><h3>On the floor</h3><span>${sel != null ? (selOn ? 'Pick his replacement' : 'Pick who sits') : 'Energy ring &middot; fouls &middot; form'}</span></div>
      <div class="g2lc">${COURT_SVG}${order.map(i => pj(i, spotOf(i))).join('')}</div>${g2Warn(on, P)}
      <div class="g2bh">Bench</div><div class="g2bn">${bench.map(i => pj(i, null)).join('')}</div>${hint ? `<div class="g2hint">${hint}</div>` : ''}`;
  }
  // What the five on the floor are missing, as the simulation sees it (roles come from the draft slot).
  function g2Warn(on, P) {
    const live = on.filter(i => !(S.G.out && S.G.out[mySide()][i]));
    const hnd = live.some(i => P[i].guard || (E.traitOf(P[i]) || {}).k === 'maestro'), big = live.some(i => P[i].big);
    const w = [];
    if (!hnd) w.push('No guard on the floor: more turnovers and slightly worse shooting.');
    if (!big && S.plan.off === 'inside') w.push('No big man on the floor: your inside offense loses most of its punch.');
    return w.length ? `<div class="g2warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/></svg><div>${w.join('<br>')}</div></div>` : '';
  }
  function g2Tactics() {
    const G = S.G, side = mySide(), opp = 1 - side, plan = S.plan, open = canCoach(), F = fitOf();
    const P = G.teams[side].players, oppP = G.teams[opp].players;
    const bst = k => F && F.fit[k] && F.fit[k].rec ? '<span class="g2bst">BEST</span>' : F && F.fit[k] && F.fit[k].weak ? '<span class="g2bst poor">POOR</span>' : '';
    const note = cur => F && F.fit[cur] && (F.fit[cur].rec || F.fit[cur].weak) ? ` <b class="fitnote ${F.fit[cur].rec ? 'yes' : 'no'}">${F.fit[cur].rec ? 'Best fit.' : 'Poor fit.'}</b> ${esc(F.fit[cur].why)}` : '';
    const head = (ic, n, v) => `<div class="g2tch"><span class="tci">${ic}</span><b>${n}</b><span class="tcv">${esc(v)}</span></div>`;
    const tk = Object.keys(TEMPO_I), ai = Math.max(0, tk.indexOf(plan.tempo));
    const tempo = `<div class="g2tc">${head(G2IC.tempo, 'Tempo', TEMPO_I[plan.tempo][0])}<div class="g2trk"><div class="l"><i style="width:${ai / (tk.length - 1) * 100}%"></i></div>${tk.map((k, j) => `<button class="nd ${j <= ai ? 'f' : ''} ${k === plan.tempo ? 'on' : ''}" style="left:${j / (tk.length - 1) * 100}%" data-a="tempo" data-v="${k}" aria-label="${TEMPO_I[k][0]}"></button>`).join('')}</div>
      <div class="g2trl">${tk.map(k => `<button class="${k === plan.tempo ? 'on' : ''}" data-a="tempo" data-v="${k}">${TEMPO_I[k][0]}${bst(k)}</button>`).join('')}</div><div class="tcd">${esc(TEMPO_I[plan.tempo][1])}${note(plan.tempo)}</div></div>`;
    const tiles = (tbl, cur, act, ic, n) => { const st = tacState(act, cur, F); return `<div class="g2tc ${st.k}">${head(ic, n, tbl[cur][0])}<div class="g2tiles" style="grid-template-columns:repeat(${Object.keys(tbl).length},minmax(0,1fr))">${Object.keys(tbl).map(k => `<button class="g2tile ${k === cur ? 'on' : ''}" data-a="${act}" data-v="${k}">${bst(k)}<span class="ti">${G2OI[k] || ''}</span><span class="tl">${tbl[k][0]}</span></button>`).join('')}</div><div class="tcd">${esc(tbl[cur][1])}</div>${st.html}</div>`; };
    const subs = `<div class="g2tc">${head(G2IC.rot, 'Substitutions', AUTO_I[plan.auto])}<div class="g2seg">${Object.keys(AUTO_I).map(k => `<button class="${k === plan.auto ? 'on' : ''}" data-a="auto" data-v="${k}">${AUTO_I[k]}</button>`).join('')}</div><div class="tcd">${esc(AUTO_D[plan.auto])}</div></div>`;
    const feedOk = canFeedNow();
    const mj = i => `<button class="g2mj ${G.feed[side] === i && G.feedLeft[side] > 0 ? 'on' : ''} ${feedOk ? '' : 'off'}" data-a="feed" data-i="${i}">${avatar(P[i].name, P[i].fromTm, 30, dp(P[i]), P[i].pos, P[i].fromSeason)}<span>${esc(g2Last(P[i].name))}</span></button>`;
    const oc = i => { const n = oppP[i].name.split(' '); return `<button class="g2mj ${G.dbl[side] === i ? 'on' : ''} ${open ? '' : 'off'}" data-a="dbl" data-i="${i}"><span class="oc">${esc(((n[0] || '')[0] || '') + ((n[n.length - 1] || '')[0] || '')).toUpperCase()}</span><span>${esc(g2Last(oppP[i].name))}</span></button>`; };
    const focus = `<div class="g2tc">${head(G2IC.focus, 'Focus', '')}<div class="fl">Feed the ball to</div><div class="g2mjr">${G.on[side].map(mj).join('')}</div><div class="fl">Double-team</div><div class="g2mjr">${G.on[opp].map(oc).join('')}</div><div class="tcd">Lasts 8 possessions. Feed any time, no timeout needed; a double-team is a tactic and needs a timeout or a break.${G.feedLeft[side] > 0 && G.feed[side] != null ? ' <b class="fitnote yes">' + esc(g2Last(P[G.feed[side]].name)) + ': ' + G.feedLeft[side] + ' left.</b>' : ''}</div></div>`;
    return `${open ? '' : g2Lock('tactics')}<div class="g2tacs">${focus}<div class="g2tacs ${open ? '' : 'lock'}">${tempo}${tiles(OFF_I, plan.off, 'off', G2IC.off, 'Offense')}${tiles(DEF_I, plan.def, 'def', G2IC.def, 'Defense')}${subs}</div></div>`;
  }
  // Both teams side by side, one bar per stat (post-game Summary and the in-game Team tab). full adds free throws, offensive rebounds, blocks and fouls.
  function teamCmpRows(G, side, full) {
    const opp = 1 - side;
    const sum = t => G.st[t].reduce((a, x) => { Object.keys(a).forEach(k => a[k] += x[k] || 0); return a; }, { fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, reb: 0, oreb: 0, ast: 0, stl: 0, blk: 0, tov: 0, pf: 0 });
    const A = sum(side), B = sum(opp), pct = (m, a) => a ? Math.round(100 * m / a) : 0;
    const rows = [['Field goals', pct(A.fgm, A.fga), pct(B.fgm, B.fga), '%', `${A.fgm}/${A.fga}`, `${B.fgm}/${B.fga}`], ['Three pointers', pct(A.tpm, A.tpa), pct(B.tpm, B.tpa), '%', `${A.tpm}/${A.tpa}`, `${B.tpm}/${B.tpa}`]];
    if (full) rows.push(['Free throws', pct(A.ftm, A.fta), pct(B.ftm, B.fta), '%', `${A.ftm}/${A.fta}`, `${B.ftm}/${B.fta}`]);
    rows.push(['Rebounds', A.reb, B.reb]);
    if (full) rows.push(['Offensive rebounds', A.oreb, B.oreb]);
    rows.push(['Assists', A.ast, B.ast], ['Steals', A.stl, B.stl]);
    if (full) rows.push(['Blocks', A.blk, B.blk]);
    rows.push(['Turnovers', A.tov, B.tov, '', '', '', 1]);
    if (full) rows.push(['Fouls', A.pf, B.pf, '', '', '', 1]);
    return rows.map(([lb, a, b, u = '', sa = '', sb = '', low]) => { const tot = a + b || 1, better = low ? a < b : a > b, worse = low ? a > b : a < b;
      return `<div class="gcr"><div class="gcv"><b class="num ${better ? 'up' : ''}">${a}${u}</b><span>${lb}${sa ? `<small>${sa} &middot; ${sb}</small>` : ''}</span><b class="num ${worse ? 'up o' : ''}">${b}${u}</b></div><div class="gcb"><i style="flex:${a / tot}"></i><i class="o" style="flex:${b / tot}"></i></div></div>`; }).join('');
  }
  function g2TeamStats() {
    if (APP) { const G = S.G, side = mySide(); return `<div class="gcmp g2cmp"><div class="gch"><span class="me">${esc(S.teamName)}</span><span>Team stats</span><span>${esc(G.teams[1 - side].season + ' ' + G.teams[1 - side].tm)}</span></div>${teamCmpRows(G, side, true)}</div>`; }
    const G = S.G, side = mySide(), opp = 1 - side;
    const sum = t => { const o = { fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, reb: 0, oreb: 0, ast: 0, stl: 0, blk: 0, tov: 0, pf: 0, pts: 0 }; G.st[t].forEach(x => Object.keys(o).forEach(k => o[k] += x[k] || 0)); return o; };
    const a = sum(side), b = sum(opp), pc = (m, n) => n ? (100 * m / n).toFixed(1) + '%' : '-';
    const row = (lb, x, y, hi) => `<tr><td class="r num ${hi === 1 ? 'lead' : ''}">${x}</td><td class="c">${lb}</td><td class="num ${hi === 2 ? 'lead' : ''}">${y}</td></tr>`;
    const cmp = (x, y, inv) => x === y ? 0 : ((x > y) !== !!inv ? 1 : 2);
    const pct = (m1, n1, m2, n2) => cmp(n1 ? m1 / n1 : 0, n2 ? m2 / n2 : 0);
    return `<div class="tw"><table class="ts"><tr><th class="r">${esc(S.teamName.length > 14 ? S.teamName.slice(0, 13) + '.' : S.teamName)}</th><th class="c"></th><th>${esc(G.teams[opp].season + ' ' + G.teams[opp].tm)}</th></tr>` +
      row('Points', a.pts, b.pts, cmp(a.pts, b.pts)) + row('Field goals', a.fgm + '/' + a.fga, b.fgm + '/' + b.fga) + row('FG%', pc(a.fgm, a.fga), pc(b.fgm, b.fga), pct(a.fgm, a.fga, b.fgm, b.fga)) +
      row('3P', a.tpm + '/' + a.tpa + ' &middot; ' + pc(a.tpm, a.tpa), b.tpm + '/' + b.tpa + ' &middot; ' + pc(b.tpm, b.tpa), pct(a.tpm, a.tpa, b.tpm, b.tpa)) +
      row('FT', a.ftm + '/' + a.fta + ' &middot; ' + pc(a.ftm, a.fta), b.ftm + '/' + b.fta + ' &middot; ' + pc(b.ftm, b.fta), pct(a.ftm, a.fta, b.ftm, b.fta)) +
      row('Rebounds', a.reb, b.reb, cmp(a.reb, b.reb)) + row('Offensive reb.', a.oreb, b.oreb, cmp(a.oreb, b.oreb)) + row('Assists', a.ast, b.ast, cmp(a.ast, b.ast)) +
      row('Steals', a.stl, b.stl, cmp(a.stl, b.stl)) + row('Blocks', a.blk, b.blk, cmp(a.blk, b.blk)) + row('Turnovers', a.tov, b.tov, cmp(a.tov, b.tov, true)) + row('Fouls', a.pf, b.pf, cmp(a.pf, b.pf, true)) + '</table></div>';
  }
  function g2Stats() {
    const G = S.G, live = S.live, side = mySide(), opp = 1 - side, v = live.stv || 'box';
    const seg = `<div class="g2seg2"><button class="${v === 'team' ? 'on' : ''}" data-a="g2stv" data-v="team">Team</button><button class="${v === 'box' ? 'on' : ''}" data-a="g2stv" data-v="box">Box score</button></div>`;
    if (APP) {
      const seg2 = `<div class="gotab g2sts">${[['team', 'Team'], ['box', 'Box score']].map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-a="g2stv" data-v="${k}">${l}</button>`).join('')}</div>`;
      if (v === 'team') return seg2 + g2TeamStats();
      const bt = S.boxT === 1 ? 1 : 0, t = bt ? opp : side, P = G.teams[t].players, s = G.st[t], F = g2Form(G, t), fo = G.R.fo;
      const ids = P.map((_, i) => i).filter(i => s[i].sec > 0).sort((a, b) => G.on[t].includes(b) - G.on[t].includes(a) || s[b].pts - s[a].pts);
      const mi = i => F[i].hot ? `<span class="g2mi hot">${G2IC.flame}</span>` : F[i].cold ? `<span class="g2mi cold">${G2IC.ice}</span>` : '';
      const tm = `<div class="gteam">${[0, 1].map(k => `<button class="${bt === k ? 'on' : ''}" data-a="boxteam" data-v="${k}" style="--c:${k ? '#9fb2d1' : 'var(--amber)'}">${k ? crest(G.teams[opp].tm, 24) : teamMono(S.teamName, 24)}<span>${k ? esc(G.teams[opp].season + ' ' + G.teams[opp].tm) : esc(S.teamName)}</span></button>`).join('')}</div>`;
      const on = ids.filter(i => G.on[t].includes(i)), off = ids.filter(i => !G.on[t].includes(i));
      const row = i => `<div class="bxr2 ${G.on[t].includes(i) ? 'oc' : ''}"><span class="nm"><em>${esc(g2Last(P[i].name))}</em>${mi(i)}</span><span class="num">${Math.round(s[i].sec / 60)}</span><b class="num">${s[i].pts}</b><span class="num">${s[i].reb}</span><span class="num">${s[i].ast}</span><span class="num sm">${s[i].fgm}/${s[i].fga}</span><span class="num sm">${s[i].tpm}/${s[i].tpa}</span><span class="num ${s[i].pf >= fo - 1 ? 'bad' : ''}">${s[i].pf}</span></div>`;
      return seg2 + tm + `<div class="bx bx2"><div class="bxh2"><span class="nm">Player</span><span>MIN</span><span>PTS</span><span>REB</span><span>AST</span><span>FG</span><span>3P</span><span>PF</span></div>${on.length ? `<div class="bxg">On the floor</div>${on.map(row).join('')}` : ''}${off.length ? `<div class="bxg">Bench</div>${off.map(row).join('')}` : ''}</div>`;
    }
    if (v === 'team') return seg + g2TeamStats();
    const bt = S.boxT === 1 ? 1 : 0, t = bt ? opp : side, P = G.teams[t].players, s = G.st[t], F = g2Form(G, t), fo = G.R.fo;
    const ids = P.map((_, i) => i).filter(i => s[i].sec > 0).sort((a, b) => G.on[t].includes(b) - G.on[t].includes(a) || s[b].pts - s[a].pts);
    const mi = i => F[i].hot ? `<span class="g2mi hot">${G2IC.flame}</span>` : F[i].cold ? `<span class="g2mi cold">${G2IC.ice}</span>` : '';
    return seg + `<div class="g2seg2"><button class="${bt === 0 ? 'on' : ''}" data-a="boxteam" data-v="0">${esc(S.teamName)} <b class="num">${G.score[side]}</b></button><button class="${bt === 1 ? 'on' : ''}" data-a="boxteam" data-v="1">${esc(G.teams[opp].season + ' ' + G.teams[opp].tm)} <b class="num">${G.score[opp]}</b></button></div>
      <table class="g2bx"><tr><th>Player</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>FG</th><th>3P</th><th>PF</th></tr>${ids.map(i => `<tr class="${G.on[t].includes(i) ? 'oc' : ''}"><td><span class="bxn">${esc(g2Last(P[i].name))}${mi(i)}</span></td><td>${Math.round(s[i].sec / 60)}</td><td><b>${s[i].pts}</b></td><td>${s[i].reb}</td><td>${s[i].ast}</td><td>${s[i].fgm}/${s[i].fga}</td><td>${s[i].tpm}/${s[i].tpa}</td><td class="${s[i].pf >= fo - 1 ? 'bad' : ''}">${s[i].pf}</td></tr>`).join('')}</table>`;
  }
  function g2Card(i) {
    const G = S.G, side = mySide(), p = G.teams[side].players[i], s = G.st[side][i], f = g2Form(G, side)[i], en = Math.round(G.en[side][i]), col = g2En(en), on = G.on[side].includes(i), open = canCoach();
    const pc = (m, a) => a ? Math.round(100 * m / a) + '%' : '-', hurt = !!(G.out && G.out[side][i]), out = s.pf >= G.R.fo;
    const st = f.hot || f.cold ? `<div class="g2cs ${f.hot ? 'hot' : 'cold'}"><span class="ic">${f.hot ? G2IC.flame : G2IC.ice}</span><div><b>${f.hot ? 'On fire' : 'Ice cold'}</b><span>${esc(f.why)}.</span></div></div>` : '';
    const act = hurt || out ? '' : on ? `<button class="g2b pri" data-a="g2cardsub" data-i="${i}">Sub him out</button><button class="g2b ${canFeedNow() ? '' : 'off'}" data-a="feed" data-i="${i}">Feed him the ball</button>` : `<button class="g2b pri" data-a="g2cardsub" data-i="${i}">Sub him in</button><span></span>`;
    return `<div class="g2dim" data-a="g2close"></div><div class="g2sheet"><div class="grab"></div><div class="g2ch">${g2Avatar(side, i, 64)}<div><b>${esc(p.name)}</b><small>${esc(p.slot || p.pos)} &middot; ${dp(p)} OVR &middot; ${esc(p.fromSeason + ' ' + p.fromTm)} &middot; ${hurt ? 'injured' : out ? 'fouled out' : on ? 'on the floor' : 'on the bench'}</small></div><button class="x" data-a="g2close" aria-label="Close">${G2IC.x}</button></div>${st}
      <div class="g2cg"><div><b>${Math.round(s.sec / 60)}</b><span>Min</span></div><div><b>${s.pts}</b><span>Pts</span></div><div><b>${s.reb}</b><span>Reb</span></div><div><b>${s.ast}</b><span>Ast</span></div>
      <div><b>${s.fgm}/${s.fga}</b><span>FG ${pc(s.fgm, s.fga)}</span></div><div><b>${s.tpm}/${s.tpa}</b><span>3PT</span></div><div><b>${s.ftm}/${s.fta}</b><span>FT</span></div><div><b>${s.tov}</b><span>TO</span></div></div>
      <div class="g2cb">Energy <span class="b"><i style="width:${en}%;background:${col}"></i></span><b style="color:${col}">${en}</b></div>
      <div class="g2cb">Fouls ${g2Fouls(s.pf, G.R.fo)} <b>${s.pf} of ${G.R.fo}</b></div>
      ${act ? `<div class="g2ca">${act}</div>` : ''}${!canSub() && S.live.playing && act ? '<div class="g2hint">Subbing pauses the game.</div>' : ''}</div>`;
  }
  function g2Pop() {
    const G = S.G, live = S.live;
    if (live.card != null && G.teams[mySide()].players[live.card]) return g2Card(live.card);
    if (live.pop !== 'skip' || G.over) return '';
    const late = G.q > 4 || (G.q === 4 && G.clock <= 120);
    return `<div class="g2dim" data-a="g2close"></div><div class="g2skipm"><div class="h">Speed</div><div class="g2spd">${G2SP.map(s => `<button class="${live.speed === s ? 'on' : ''}" data-a="speed" data-v="${s}">x${s}</button>`).join('')}</div>
      <div class="h">Skip ahead</div>
      <button class="o main" data-a="g2skip" data-v="q"><span class="ic">${G2IC.skip}</span><div><b>To the next break</b><span>End of ${G.q > 4 ? 'overtime' : 'Q' + G.q} &middot; coaching window opens</span></div></button>
      <button class="o" data-a="g2skip" data-v="late" ${late ? 'disabled' : ''}><span class="ic">${G2IC.skip}</span><div><b>To the last 2 minutes</b><span>${late ? 'Already there' : 'Q4 2:00 &middot; play the finish yourself'}</span></div></button>
      <button class="o" data-a="g2skip" data-v="g"><span class="ic">${G2IC.skip}</span><div><b>To the final</b><span>Sims the rest of the game at once</span></div></button>
      <button class="tg2" data-a="g2kmp"><div><b>Pause on key moments</b><span>Opponent runs and foul trouble</span></div><span class="g2sw ${live.kmp ? 'on' : ''}"></span></button></div>`;
  }
  function g2Render() {
    const G = S.G, live = S.live, gt = live.gt || 'game';
    const v = document.getElementById('gview'), tb = document.getElementById('gtab'), pl = document.getElementById('gplays');
    if (!v) return;
    v.hidden = gt !== 'game'; pl.hidden = gt !== 'plays'; tb.hidden = gt === 'game' || gt === 'plays';
    if (gt === 'game') { setHTML('kmc', g2Km()); setHTML('tick', g2Tick()); }
    else if (gt === 'rot') setHTML('gtab', g2Lineup());
    else if (gt === 'tac') setHTML('gtab', g2Tactics());
    else if (gt === 'stats') setHTML('gtab', g2Stats());
    else if (gt === 'plays') { const f = document.getElementById('feed'); if (f) f.className = 'feed g2feed f-' + (live.pf || 'all'); setHTML('gflt', [['all', 'All'], ['sc', 'Scoring'], ['me', 'My team']].map(([k, n]) => `<button class="${(live.pf || 'all') === k ? 'on' : ''}" data-a="g2pf" data-v="${k}">${n}</button>`).join('')); }
    setHTML('gnav', g2Nav());
    setHTML('g2pop', g2Pop());
  }
  // Swap two players by the same rules as tapping one, then the other.
  // Where each man on the floor stands in the Lineup view. A sub takes the exact spot of the man he replaced; anyone new
  // (auto-subs, injuries) takes his own position if it is free, otherwise the first free one. Display only.
  function g2Spots() {
    const G = S.G, side = mySide(), P = G.teams[side].players, on = G.on[side], sp = S.live.spots || (S.live.spots = {});
    Object.keys(sp).forEach(k => { if (!on.includes(+k)) delete sp[k]; });
    const used = {};
    on.forEach(i => { if (sp[i] && !used[sp[i]]) used[sp[i]] = 1; else delete sp[i]; });
    on.slice().sort((a, b) => E.POS.indexOf(P[a].slot) - E.POS.indexOf(P[b].slot)).forEach(i => {
      if (sp[i]) return; let k = P[i].slot; if (!G2SPOT[k] || used[k]) k = E.POS.find(x => !used[x]) || 'PG'; used[k] = 1; sp[i] = k;
    });
    return sp;
  }
  // Swap one man on the floor for one on the bench. Two men on the floor (or two on the bench) cannot be swapped.
  function g2Sub(a, b) {
    const G = S.G, side = mySide(), on = G.on[side], live = S.live;
    const aOn = on.includes(a), bOn = on.includes(b);
    if (aOn && bOn) { const sp = g2Spots(), t = sp[a]; sp[a] = sp[b]; sp[b] = t; live.sel = null; renderSide(); return; }   // trade spots on the drawn court only
    if (!aOn && !bOn) { live.sel = null; renderSide(); return toast('Both are on the bench. Pick a player on the floor to take out.'); }
    const outP = aOn ? a : b, inP = aOn ? b : a, sp = g2Spots(), k = sp[outP];
    if (Core.lineup(S.SE, G, on.map(x => x === outP ? inP : x), !canCoach())) { delete sp[outP]; sp[inP] = k; }
    live.sel = null; updateGame();
  }
  function g2Swap(a, b) {
    if (!canSub()) return locked();
    const G = S.G, side = mySide(), on = G.on[side];
    if (G.st[side][a].pf >= G.R.fo || G.st[side][b].pf >= G.R.fo) return;
    if (a === b) return;
    g2Sub(a, b);
  }
  const GIC = { rot: sv('<path d="M7 4v14M4 15l3 3 3-3"/><path d="M17 20V6M14 9l3-3 3 3"/>'), tac: sv('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'), team: HUB_IC.stats, box: HUB_IC.games, skip: sv('<path d="m5 5 7 7-7 7M13 5l7 7-7 7"/>') };
  function renderSide() {
    if (APP) { g2Render(); return; }
    const G = S.G, live = S.live, side = mySide(), opp = 1 - side, plan = S.plan;
    const P = G.teams[side].players, st = G.st[side], on = G.on[side], en = G.en[side];
    const open = canCoach();
    const tabs = `<div class="tabs">${[['rot', 'Rotation'], ['tac', 'Tactics'], ['team', 'Team stats'], ['box', 'Box score']].map(([k, l]) => `<button class="chip ${live.tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${l}</button>`).join('')}</div>`;
    let body = '';
    if (live.tab === 'rot') {
      const order = P.map((_, i) => i).sort((a, b) => (on.includes(b) - on.includes(a)) || (P[b].ovr - P[a].ovr));
      body = `<div class="note" style="margin-bottom:8px">${open ? 'Click a bench player, then a player on the floor to swap them.' : 'Locked until the next break or timeout.'}</div><div class="rot ${open ? '' : 'lock'}">` + order.map(i => {
        const p = P[i], s = st[i], e = Math.round(en[i]), out = s.pf >= G.R.fo, hurt = !!(G.out && G.out[side][i]);
        return `<div class="pl ${on.includes(i) ? 'on' : ''} ${live.sel === i ? 'pick' : ''} ${out ? 'out' : ''}" data-a="pl" data-i="${i}">
          <div class="a"><span>${esc(sn(p.name))}</span><span class="pill">${esc(p.slot)}</span>${hurt ? '<span class="inj">Injured</span>' : ''}</div><div class="b">${s.pts} pts</div>
          <div class="c"><div class="bar ${e < 35 ? 'low' : e < 60 ? 'mid' : ''}"><i style="width:${e}%"></i></div><span>${Math.round(s.sec / 60)}' &middot; ${s.reb}r ${s.ast}a &middot; ${hurt ? 'out for this game' : `<span class="${s.pf >= 4 ? 'fl' : ''}">${s.pf}pf</span>`}</span></div></div>`;
      }).join('') + '</div>';
    } else if (live.tab === 'tac') {
      const oppP = G.teams[opp].players, oppOn = G.on[opp];
      const F = fitOf();
      const sec = (title, tbl, cur, act) => `<div class="tsec"><div class="th">${title}</div><div class="chips">${Object.keys(tbl).map(k => { const f = F && F.fit[k]; return `<button class="chip ${cur === k ? 'on' : ''}${f && f.rec ? ' best' : ''}" data-a="${act}" data-v="${k}" ${f && f.rec ? 'title="Best fit for your roster"' : ''}>${Array.isArray(tbl[k]) ? tbl[k][0] : tbl[k]}</button>`; }).join('')}</div><div class="td">${Array.isArray(tbl[cur]) ? esc(tbl[cur][1]) : esc(AUTO_D[cur])}${F && F.fit[cur] && (F.fit[cur].rec || F.fit[cur].weak) ? ` <b class="fitnote ${F.fit[cur].rec ? 'yes' : 'no'}">${F.fit[cur].rec ? 'Best fit.' : 'Poor fit.'}</b> ${esc(F.fit[cur].why)}` : ''}</div></div>`;
      body = `<div class="opt ${open ? '' : 'lock'}">
        ${sec('Tempo', TEMPO_I, plan.tempo, 'tempo')}
        ${sec('Offense', OFF_I, plan.off, 'off')}
        ${sec('Defense', DEF_I, plan.def, 'def')}
        ${sec('Substitutions', AUTO_I, plan.auto, 'auto')}
        <div class="tsec"><div class="th">Feed the ball to</div><div class="chips">${on.map(i => `<button class="chip ${G.feed[side] === i && G.feedLeft[side] > 0 ? 'on' : ''}" data-a="feed" data-i="${i}">${esc(P[i].name.split(' ').slice(-1)[0])}</button>`).join('')}</div><div class="td">The chosen player gets more shots for the next 8 possessions.</div></div>
        <div class="tsec"><div class="th">Double-team</div><div class="chips">${oppOn.map(i => `<button class="chip ${G.dbl[side] === i ? 'on' : ''}" data-a="dbl" data-i="${i}">${esc(oppP[i].name.split(' ').slice(-1)[0])}</button>`).join('')}</div><div class="td">Cuts that player's shooting and forces turnovers for the next 8 possessions, but opens shots for everyone else.</div></div></div>
        <div class="note">A timeout stops play, restores energy to the players on the floor, kills the opponent's run and opens a coaching window.</div>`;
    } else if (live.tab === 'team') {
      const sum = t => { const o = { fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, reb: 0, oreb: 0, ast: 0, stl: 0, blk: 0, tov: 0, pf: 0, pts: 0 }; G.st[t].forEach(x => Object.keys(o).forEach(k => o[k] += x[k] || 0)); return o; };
      const a = sum(side), b = sum(opp), pc = (m, n) => n ? (100 * m / n).toFixed(1) + '%' : '-';
      const row = (lb, x, y, hi) => `<tr><td class="r num ${hi === 1 ? 'lead' : ''}">${x}</td><td class="c">${lb}</td><td class="num ${hi === 2 ? 'lead' : ''}">${y}</td></tr>`;
      const cmp = (x, y, inv) => x === y ? 0 : ((x > y) !== !!inv ? 1 : 2);
      const pct = (m1, n1, m2, n2) => cmp(n1 ? m1 / n1 : 0, n2 ? m2 / n2 : 0);
      body = `<div class="tw"><table class="ts"><tr><th class="r">${esc(S.teamName.length > 14 ? S.teamName.slice(0, 13) + '.' : S.teamName)}</th><th class="c"></th><th>${esc(G.teams[opp].season + ' ' + G.teams[opp].tm)}</th></tr>` +
        row('Points', a.pts, b.pts, cmp(a.pts, b.pts)) + row('Field goals', a.fgm + '/' + a.fga, b.fgm + '/' + b.fga) + row('FG%', pc(a.fgm, a.fga), pc(b.fgm, b.fga), pct(a.fgm, a.fga, b.fgm, b.fga)) +
        row('3P', a.tpm + '/' + a.tpa + ' &middot; ' + pc(a.tpm, a.tpa), b.tpm + '/' + b.tpa + ' &middot; ' + pc(b.tpm, b.tpa), pct(a.tpm, a.tpa, b.tpm, b.tpa)) +
        row('FT', a.ftm + '/' + a.fta + ' &middot; ' + pc(a.ftm, a.fta), b.ftm + '/' + b.fta + ' &middot; ' + pc(b.ftm, b.fta), pct(a.ftm, a.fta, b.ftm, b.fta)) +
        row('Rebounds', a.reb, b.reb, cmp(a.reb, b.reb)) + row('Offensive reb.', a.oreb, b.oreb, cmp(a.oreb, b.oreb)) + row('Assists', a.ast, b.ast, cmp(a.ast, b.ast)) +
        row('Steals', a.stl, b.stl, cmp(a.stl, b.stl)) + row('Blocks', a.blk, b.blk, cmp(a.blk, b.blk)) + row('Turnovers', a.tov, b.tov, cmp(a.tov, b.tov, true)) + row('Fouls', a.pf, b.pf, cmp(a.pf, b.pf, true)) + '</table></div>';
    } else {
      const box = t => { const Pt = G.teams[t].players, s = G.st[t]; return `<div class="tw"><table${APP ? ' class="bxt"' : ''}><tr><th>${APP ? 'Player' : t === side ? esc(S.teamName) : esc(G.teams[t].label)}</th><th class="r">MIN</th><th class="r">PTS</th><th class="r">REB</th><th class="r">AST</th><th class="r">FG</th><th class="r">3P</th><th class="r">FT</th><th class="r">PF</th></tr>` +
        Pt.map((p, i) => s[i].sec > 0 ? `<tr><td>${esc(sn(p.name))}</td><td class="r num">${Math.round(s[i].sec / 60)}</td><td class="r num">${s[i].pts}</td><td class="r num">${s[i].reb}</td><td class="r num">${s[i].ast}</td><td class="r num">${s[i].fgm}/${s[i].fga}</td><td class="r num">${s[i].tpm}/${s[i].tpa}</td><td class="r num">${s[i].ftm}/${s[i].fta}</td><td class="r num">${s[i].pf}</td></tr>` : '').join('') + '</table></div>'; };
      if (APP) {
        const bt = S.boxT === 1 ? 1 : 0, tn = [esc(S.teamName), esc(G.teams[opp].label)], tt = [side, opp];
        body = `<div class="bxtabs">${[0, 1].map(k => `<button class="${bt === k ? 'on' : ''}" data-a="boxteam" data-v="${k}"><span>${tn[k]}</span><b class="num">${G.score[tt[k]]}</b></button>`).join('')}</div>` + box(tt[bt]);
      } else body = box(side) + '<div style="height:12px"></div>' + box(opp);
    }
    if (APP) {
      S.gbody = body;
      const items = [['rot', 'Subs', GIC.rot], ['tac', 'Tactics', GIC.tac], ['team', 'Stats', GIC.team], ['box', 'Box', GIC.box], ['skip', 'Sim', GIC.skip]], cur = S.sheet && S.sheet.startsWith('g_') ? S.sheet.slice(2) : null;
      setHTML('gnav', G.over ? '' : items.map(([k, n, ic]) => `<button class="${cur === k ? 'on' : ''}" data-a="gsheet" data-v="${k}">${ic}<span>${n}</span></button>`).join(''));
      if (cur) refreshSheet();
      return;
    }
    setHTML('sidetabs', tabs); setHTML('sidebody', body);
    setHTML('sidectl', G.over ? '' : `<button class="btn amb" data-a="timeout" ${G.to[side] <= 0 ? 'disabled' : ''}>Call timeout (${G.to[side]} left)</button> <span class="note">Space pauses / resumes</span>`);
  }


  // ---------- COURT (cosmetic only: drawn from the play-by-play, it never touches the simulation) ----------
  // The engine only records the outcome of each possession, so positions are illustrative: shot spots come from a hash of the event index.
  const CT = { W: 940, H: 500, hx: 888, hy: 250 }, CTNS = 'http://www.w3.org/2000/svg';
  const OFFP = [[590, 250], [690, 110], [690, 390], [800, 165], [835, 330]];
  function ctHash(a, b) { let h = (Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 40503) ^ 0x9e3779b9) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  function svgEl(tag, at, parent) { const e = document.createElementNS(CTNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  const ctDir = t => (t === mySide() ? 1 : -1);
  const ctReal = (t, x, y) => ctDir(t) === 1 ? [x, y] : [CT.W - x, CT.H - y];
  const ctHoop = t => ctReal(t, CT.hx, CT.hy);
  function courtSvg(plain) {
    const ln = 'fill="none" stroke="#4a5d82" stroke-width="3"';
    const half = (m) => { const X = x => m ? CT.W - x : x, sw = m ? 0 : 1;
      return `<rect x="${m ? CT.W - 190 : 0}" y="170" width="190" height="160" ${ln}/><circle cx="${X(190)}" cy="250" r="60" ${ln}/><path d="M${X(0)} 30H${X(141.5)}A237.5 237.5 0 0 ${sw} ${X(141.5)} 470H${X(0)}" ${ln}/><path d="M${X(52)} 210A40 40 0 0 ${sw} ${X(52)} 290" ${ln}/><path d="M${X(40)} 220V280" stroke="#9fb2d1" stroke-width="5"/><circle cx="${X(52)}" cy="250" r="8" fill="none" stroke="#f97316" stroke-width="4"/>`; };
    return `<svg viewBox="0 0 ${CT.W} ${CT.H}" role="img" aria-label="Court"><rect x="1.5" y="1.5" width="${CT.W - 3}" height="${CT.H - 3}" rx="10" fill="none" stroke="#4a5d82" stroke-width="3"/><path d="M470 0V500" ${ln}/><circle cx="470" cy="250" r="60" ${ln}/>${half(0)}${half(1)}${plain ? '<g id="scMarks"></g>' : '<g id="ctTrail"></g><g id="ctDots"></g><g id="ctBall"><circle r="9" fill="#f59e0b" stroke="#fff" stroke-width="2"/><path d="M-9 0H9M0 -9V9" stroke="#7c3a05" stroke-width="1.4"/></g><g id="ctTxt"></g>'}</svg>`;
  }
  const ctOrd = (G, t) => G.on[t].slice().sort((a, b) => E.POS.indexOf(G.teams[t].players[a].slot) - E.POS.indexOf(G.teams[t].players[b].slot));
  const ctLay = (G, off) => {
    const out = {}, d = 1 - off, A = ctOrd(G, off), D = ctOrd(G, d), h = ctHoop(off);
    A.forEach((i, k) => { const q = OFFP[k] || OFFP[4]; out[off * 100 + i] = ctReal(off, q[0], q[1]); });
    D.forEach((i, k) => { const a = out[off * 100 + (A[k] != null ? A[k] : A[0])] || [470, 250]; out[d * 100 + i] = [a[0] + (h[0] - a[0]) * 0.28, a[1] + (h[1] - a[1]) * 0.28]; });
    return out;
  };
  function ctSpot(t, e, idx) {
    const r1 = ctHash(idx, 1), r2 = ctHash(idx, 2), th = (r1 - 0.5) * 2 * (e.is3 ? 1.25 : 1.4), near = !e.is3 && r2 < 0.38;
    const rad = e.is3 ? 246 : near ? 30 + r2 * 90 : 75 + r2 * 120;
    return ctReal(t, CT.hx - rad * Math.cos(th), Math.max(28, Math.min(472, CT.hy + rad * Math.sin(th))));
  }
  function ctColor(t) {
    const G = S.G;
    if (t === mySide()) return { f: '#fbbf24', t: '#1a1100' };
    const c = clubCols(G.teams[t].tm), hue = c.h;
    return { f: hue > 30 && hue < 64 ? c.d : c.a, t: '#fff' };
  }
  function ctInit() {
    const live = S.live; let on = true; if (!APP) try { on = localStorage.getItem('ps_court') !== '0'; } catch (e) { }
    live.ct = { on, off: mySide(), els: {}, pos: {}, ball: [CT.W / 2, CT.H / 2], basket: ctHoop(mySide()), tm: [] };
    const box = document.getElementById('court'); if (!box) return;
    box.classList.toggle('off', !on);
    const svg = document.getElementById('ctDots'); if (!svg) return;
    ctSync(); ctApply(ctLay(S.G, live.ct.off), 0, null);
  }
  function ctSync() {
    const G = S.G, ct = S.live.ct, layer = document.getElementById('ctDots'); if (!layer) return;
    const want = {};
    for (const t of [0, 1]) for (const i of G.on[t]) want[t * 100 + i] = [t, i];
    for (const k of Object.keys(ct.els)) if (!want[k]) { ct.els[k].remove(); delete ct.els[k]; delete ct.pos[k]; }
    for (const k of Object.keys(want)) {
      if (ct.els[k]) continue;
      const [t, i] = want[k], col = ctColor(t), nm = G.teams[t].players[i].name.split(' ');
      const g = svgEl('g', { class: 'ctd' }, layer);
      svgEl('circle', { r: 25, class: 'ring' }, g); svgEl('circle', { r: 18, fill: col.f, stroke: '#0b1220', 'stroke-width': 3 }, g);
      const tx = svgEl('text', { 'text-anchor': 'middle', dy: '.35em', fill: col.t, 'font-size': 14, 'font-weight': 700 }, g); tx.textContent = (nm[0][0] + (nm[nm.length - 1][0] || '')).toUpperCase();
      g.style.transform = 'translate(470px,-30px)'; ct.els[k] = g; ct.pos[k] = [470, -30];
    }
  }
  function ctApply(pos, ms, actor, ease) {
    const ct = S.live.ct;
    for (const k of Object.keys(pos)) {
      const g = ct.els[k]; if (!g) continue;
      g.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.3,.7,.3,1)') : 'none';
      g.style.transform = 'translate(' + Math.round(pos[k][0]) + 'px,' + Math.round(pos[k][1]) + 'px)'; ct.pos[k] = pos[k];
      g.classList.toggle('act', String(k) === String(actor));
    }
  }
  function ctBall(xy, ms, ease) {
    const ct = S.live.ct, b = document.getElementById('ctBall'); if (!b) return;
    b.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.35,.1,.3,1)') : 'none';
    b.style.transform = 'translate(' + Math.round(xy[0]) + 'px,' + Math.round(xy[1]) + 'px)'; ct.ball = xy;
  }
  function ctPop(txt, xy, cls) {
    const layer = document.getElementById('ctTxt'); if (!layer) return;
    const t = svgEl('text', { x: Math.round(xy[0]), y: Math.round(xy[1] - 30), 'text-anchor': 'middle', class: 'ctpop ' + (cls || '') }, layer); t.textContent = txt;
    setTimeout(() => t.remove(), 1400);
  }
  function ctTrail(a, b) {
    const layer = document.getElementById('ctTrail'); if (!layer) return;
    const l = svgEl('line', { x1: Math.round(a[0]), y1: Math.round(a[1]), x2: Math.round(b[0]), y2: Math.round(b[1]), class: 'cttr' }, layer);
    setTimeout(() => l.remove(), 1200);
  }
  // One list of stages per play: { f: ms at 1x, dots: moves, ball, pop, trail, mark, rim, lin: constant speed, bms: ball pass time }.
  // `D` is the game time (in ms at 1x) the play has to fill, so the players keep moving all possession long and the shot lands at its end.
  function ctPlan(e, idx, D) {
    const G = S.G, ct = S.live.ct, key = (t, i) => t * 100 + i, st = [];
    const off = e.k === 'qend' || e.k === 'sub' ? (e.k === 'qend' ? mySide() : ct.off) : e.k === 'foul' || e.k === 'out' ? 1 - e.t : e.t, lay = ctLay(G, off), h = ctHoop(off);
    const shotK = e.k === 'make' || e.k === 'miss' || e.k === 'block' || e.k === 'tov';
    const changed = ct.off !== off && shotK;
    ct.off = off;
    const dir = ctDir(off), A = ctOrd(G, off), Df = ctOrd(G, 1 - off), lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const front = x => dir === 1 ? Math.max(520, Math.min(900, x)) : Math.min(420, Math.max(40, x));
    const handBall = (pos, k) => [pos[key(off, A[k])][0] + 9 * dir, pos[key(off, A[k])][1] + 7];
    // the build-up: bring the ball up, then pass and cut around the defence until it is time to shoot
    let cur = lay, hb = 0;
    function buildUp(R) {
      const from = ct.pos;
      if (changed) {
        const tr = Math.min(4200, Math.max(900, R * 0.4));
        st.push({ f: tr, dots: lay, ball: handBall(lay, 0), lin: true, act: key(off, A[0]) }); R -= tr;
      }
      const nw = Math.floor(R / 1500);
      if (nw < 1) { if (R > 150) st.push({ f: R, dots: cur, ball: handBall(cur, hb), lin: true }); return; }
      let prev = cur;
      for (let w = 0; w < nw; w++) {
        const pos = {}, f = R / nw;
        A.forEach((i, k) => {
          const b = lay[key(off, i)] || [470, 250], cut = (w % 3 === 2 && k === (w + idx) % 5);
          const q = cut ? ctReal(off, CT.hx - 90 - ctHash(idx, 400 + w) * 40, CT.hy + (ctHash(idx, 410 + w) - 0.5) * 120) : [front(b[0] + (ctHash(idx, 200 + w * 13 + k) - 0.5) * 80), Math.max(40, Math.min(460, b[1] + (ctHash(idx, 300 + w * 17 + k) - 0.5) * 100))];
          pos[key(off, i)] = q;
        });
        Df.forEach((i, k) => { const o = prev[key(off, A[k] != null ? A[k] : A[0])] || [470, 250]; pos[key(1 - off, i)] = lerp(o, h, 0.3); });
        const nb = (hb + 1 + Math.floor(ctHash(idx, 500 + w) * 4)) % 5, pass = nb !== hb;
        hb = nb; cur = pos; prev = pos;
        st.push({ f, dots: pos, ball: handBall(pos, hb), lin: true, bms: pass ? 420 : undefined, act: key(off, A[hb]) });
      }
    }
    switch (e.k) {
      case 'make': case 'miss': case 'block': {
        const spot = ctSpot(e.t, e, idx), me = key(e.t, e.p), assist = e.k === 'make' && e.a >= 0 && lay[key(e.t, e.a)];
        const fin = (assist ? 600 : 0) + 700 + (e.k === 'block' ? 500 + 800 : 900 + (e.k === 'make' ? 600 : 800));
        buildUp((D > 0 ? D : fin + (changed ? 1800 : 600)) - fin);
        const mv = Object.assign({}, cur);
        if (mv[me]) mv[me] = spot;
        let dk = null, bd = 1e9; for (const k of Object.keys(mv)) if (Math.floor(k / 100) === 1 - e.t) { const dd = Math.hypot(mv[k][0] - spot[0], mv[k][1] - spot[1]); if (dd < bd) { bd = dd; dk = k; } }
        if (dk) mv[dk] = [spot[0] + (h[0] - spot[0]) * 0.1, spot[1] + (h[1] - spot[1]) * 0.1 - 16];
        if (assist) {
          const ap = cur[key(e.t, e.a)] || lay[key(e.t, e.a)];
          st.push({ f: 600, dots: cur, ball: ap, bms: 450, act: key(e.t, e.a) });
          st.push({ f: 700, dots: mv, ball: spot, bms: 500, act: me, trail: [ap, spot] });
        } else st.push({ f: 700, dots: mv, ball: spot, act: me });
        if (e.k === 'block') {
          const bk = key(1 - e.t, e.b), bp = mv[bk] ? [spot[0] + (h[0] - spot[0]) * 0.12, spot[1]] : spot, away = ctReal(e.t, CT.hx - 340, 250 + (ctHash(idx, 3) - 0.5) * 300);
          if (mv[bk]) mv[bk] = bp;
          st.push({ f: 500, dots: mv, ball: bp, act: bk, pop: ['BLOCK', bp, 'blk'] });
          st.push({ f: 800, dots: mv, ball: away, mark: [spot, false, e.t] });
        } else if (e.k === 'make') {
          st.push({ f: 900, dots: mv, ball: h, act: me, trail: [spot, h] });
          st.push({ f: 600, dots: mv, ball: [h[0], h[1] + 16], act: me, rim: 'swish', mark: [spot, true, e.t], pop: [e.is3 ? '3 PT' : e.and1 ? '+2 AND ONE' : '+2', spot, 'mk'] });
        } else {
          st.push({ f: 900, dots: mv, ball: h, act: me, trail: [spot, h] });
          const rb = [h[0] + (dir > 0 ? -1 : 1) * (40 + ctHash(idx, 4) * 40), h[1] + (ctHash(idx, 5) - 0.5) * 110];
          st.push({ f: 800, dots: mv, ball: rb, act: me, rim: 'clank', mark: [spot, false, e.t] });
        }
        ct.basket = h; break;
      }
      case 'reb': {
        const mv = Object.assign({}, lay), bk = ct.basket || h, k = key(e.t, e.p), px = [bk[0] + (bk[0] > CT.W / 2 ? -1 : 1) * (34 + ctHash(idx, 6) * 30), bk[1] + (ctHash(idx, 7) - 0.5) * 90];
        if (mv[k]) mv[k] = px;
        for (const x of Object.keys(lay)) { if (x === String(k)) continue; const c = ct.pos[x]; if (c) mv[x] = [c[0] + (bk[0] - c[0]) * 0.18, c[1] + (bk[1] - c[1]) * 0.18]; }
        st.push({ f: Math.max(700, D || 1000), dots: mv, ball: px, act: k, pop: [e.off ? 'OFF. REBOUND' : 'REBOUND', px, 'rb'] }); break;
      }
      case 'tov': {
        const me = key(e.t, e.p), stl = e.s >= 0 && lay[key(1 - e.t, e.s)];
        buildUp((D > 0 ? D : 2000) - 900);
        const mv = Object.assign({}, cur), bp = cur[me] || lay[me] || [470, 250];
        if (stl) { const sp = [bp[0] + (h[0] - bp[0]) * -0.06, bp[1] + 12]; mv[key(1 - e.t, e.s)] = sp; st.push({ f: 900, dots: mv, ball: sp, act: key(1 - e.t, e.s), pop: ['STEAL', sp, 'stl'] }); }
        else st.push({ f: 900, dots: mv, ball: [bp[0], bp[1] < 250 ? -10 : 510], act: me, pop: ['TURNOVER', bp, 'stl'] });
        break;
      }
      case 'foul': case 'out': {
        const k = key(e.t, e.p), c = ct.pos[k] || lay[k] || [470, 250]; st.push({ f: 800, dots: lay, ball: lay[key(off, G.on[off][0])] || c, act: k, pop: [e.k === 'out' ? 'FOULED OUT' : 'FOUL', c, 'fl'] }); break;
      }
      case 'sub': st.push({ f: 400, dots: lay, ball: ct.ball, act: null }); break;
      case 'qend': st.push({ f: 900, dots: ctLay(G, mySide()), ball: [CT.W / 2, CT.H / 2], act: null }); break;
      default: break;
    }
    return st;
  }
  function ctNet(kind) { const b = document.getElementById('court'); if (!b) return; b.classList.remove('swish', 'clank'); void b.offsetWidth; b.classList.add(kind); }
  // Free throws: a side view of the shooter, the rim and the net. Each shot lasts 2 s at 1x (the clock is stopped, so this is extra time).
  const FT_MS = 2000, ftMs = () => Math.max(240, Math.round(FT_MS / S.live.speed));
  function ftSvg(col) {
    const xt = [176, 184, 192, 200, 208, 216, 224], xb = [187, 192, 196, 200, 204, 208, 213];
    const net = xt.map((x, k) => `M${x} 128 ${xb[k]} 192`).join('') + [144, 160, 176].map(y => { const f = (y - 128) / 64, a = 24 - 11 * f; return `M${200 - a} ${y}Q200 ${y + 5} ${200 + a} ${y}`; }).join('') + xt.slice(0, -1).map((x, k) => `M${x} 128 ${xb[k + 1]} 192`).join('') + xt.slice(1).map((x, k) => `M${x} 128 ${xb[k]} 192`).join('');
    const ball = `<g transform="translate(200,292)"><g class="ftx"><g class="fty"><g class="ftz"><g class="fts"><circle r="17" fill="url(#ftbl)" stroke="#6d2a05" stroke-width="1.6"/><path d="M-17 0H17M0 -17V17M-12 -12Q0 0 -12 12M12 -12Q0 0 12 12" stroke="#4d1c04" stroke-width="1.4" fill="none"/><ellipse cx="-6" cy="-7" rx="5" ry="3" fill="#fff" opacity=".28" transform="rotate(-30)"/></g></g></g></g></g>`;
    const bokeh = [[40, 40, 14], [90, 150, 9], [330, 60, 16], [360, 160, 10], [20, 230, 12], [380, 250, 14], [70, 270, 8], [320, 210, 9]].map(([x, y, r], k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k % 3 ? '#8fb2ff' : '#ffcf7a'}"/>`).join('');
    return `<svg class="ftsc" viewBox="0 0 400 300" role="img" aria-label="Free throw"><defs>
      <linearGradient id="ftbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b16"/><stop offset="1" stop-color="#152036"/></linearGradient>
      <radialGradient id="ftsp" cx=".5" cy=".38" r=".55"><stop offset="0" stop-color="#7ea2e6" stop-opacity=".38"/><stop offset="1" stop-color="#7ea2e6" stop-opacity="0"/></radialGradient>
      <linearGradient id="ftgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d5e6ff" stop-opacity=".34"/><stop offset=".5" stop-color="#9db8e6" stop-opacity=".14"/><stop offset="1" stop-color="#d5e6ff" stop-opacity=".26"/></linearGradient>
      <linearGradient id="ftpo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#121a2b"/><stop offset=".5" stop-color="#2a3a58"/><stop offset="1" stop-color="#121a2b"/></linearGradient>
      <radialGradient id="ftbl" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffc472"/><stop offset=".55" stop-color="#e2731c"/><stop offset="1" stop-color="#8f3607"/></radialGradient>
      <filter id="ftblur"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <rect width="400" height="300" fill="url(#ftbg)"/><g filter="url(#ftblur)" opacity=".42">${bokeh}</g><rect width="400" height="300" fill="url(#ftsp)"/>
      <rect x="188" y="128" width="24" height="180" fill="url(#ftpo)"/>
      <rect x="100" y="14" width="200" height="117" rx="6" fill="url(#ftgl)" stroke="#c4d3ee" stroke-width="4"/><path d="M112 22 150 22 112 62Z" fill="#fff" opacity=".1"/><path d="M258 120 288 120 288 90Z" fill="#fff" opacity=".07"/>
      <rect x="168" y="64" width="64" height="50" fill="none" stroke="#f2f6ff" stroke-width="3.5"/>
      <rect x="193" y="116" width="14" height="12" fill="#f97316"/>
      <g class="ftrim"><path d="M176 126A24 6.5 0 0 1 224 126" fill="none" stroke="#b3470d" stroke-width="4.5"/></g>
      <g class="bB">${ball}</g>
      <g class="ftnet"><path d="${net}" stroke="#f3f7ff" stroke-width="1.5" fill="none" opacity=".8"/></g>
      <g class="ftrim ftfront"><path d="M176 126A24 6.5 0 0 0 224 126" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round"/><path d="M177 127A23 5.6 0 0 0 223 127" fill="none" stroke="#ffb066" stroke-width="1.4" opacity=".7"/></g><g class="bF">${ball}</g></svg>`;
  }
  function ctFT(e, idx) {
    const box = document.getElementById('ctft'), ct = S.live.ct, G = S.G; if (!box || !e.n) return 0;
    const u = ftMs(), pl = G.teams[e.t].players[e.p], nm = pl ? sn(pl.name) : '', col = ctColor(e.t).f;
    const order = Array.from({ length: e.n }, (_, k) => k < e.m);
    for (let k = e.n - 1; k > 0; k--) { const j = Math.floor(ctHash(idx, k + 50) * (k + 1)); const x = order[k]; order[k] = order[j]; order[j] = x; }
    box.className = 'ctft on';
    box.innerHTML = `<div class="ftw"><div class="ftl"></div>${ftSvg(col)}<div class="ftdots">${order.map(() => '<i></i>').join('')}</div><div class="ftbig"></div></div>`;
    const lab = box.querySelector('.ftl'), sc = box.querySelector('.ftsc'), dots = box.querySelectorAll('.ftdots i'), big = box.querySelector('.ftbig'), net = box.querySelector('.ftnet'), rims = box.querySelectorAll('.ftrim');
    sc.style.setProperty('--ftd', Math.round(u * 0.8) + 'ms');
    order.forEach((mk, k) => {
      const kind = mk ? 'make' : (ctHash(idx, k + 70) < 0.5 ? 'miss' : 'miss2');
      ctLater(ct, () => {
        lab.textContent = nm + ' · free throw ' + (k + 1) + ' of ' + e.n;
        sc.setAttribute('class', 'ftsc'); net.setAttribute('class', 'ftnet'); rims.forEach(r => r.setAttribute('class', 'ftrim' + (r.classList.contains('ftfront') ? ' ftfront' : ''))); big.textContent = ''; big.className = 'ftbig'; void sc.getBoundingClientRect();
        sc.setAttribute('class', 'ftsc go ' + kind);
      }, k * u + 60);
      ctLater(ct, () => {
        if (mk) { net.setAttribute('class', 'ftnet swish'); box.classList.add('good'); setTimeout(() => box.classList.remove('good'), 450); } else rims.forEach(r => r.setAttribute('class', 'ftrim shake' + (r.classList.contains('ftfront') ? ' ftfront' : '')));
        dots[k].className = mk ? 'ok' : 'no'; big.textContent = mk ? 'Good' : 'No good'; big.className = 'ftbig ' + (mk ? 'ok' : 'no');
      }, k * u + Math.round(u * 0.62));
    });
    const total = e.n * u + 420;
    ctLater(ct, () => { box.className = 'ctft'; }, total);
    return total;
  }
  // Court animation steps are timed records, so a speed change can re-time the steps that have not started yet.
  function ctLater(ct, fn, ms) { const r = { fn, due: Date.now() + ms, done: false }; r.id = setTimeout(() => { r.done = true; fn(); }, ms); ct.tm.push(r); }
  function ctClear(ct) { ct.tm.forEach(r => clearTimeout(r.id)); ct.tm = []; }
  function ctRescale(ct, k) {
    const now = Date.now();
    ct.tm.forEach(r => { if (r.done) return; clearTimeout(r.id); const w = Math.max(0, Math.round((r.due - now) * k)); r.due = now + w; r.id = setTimeout(() => { r.done = true; r.fn(); }, w); });
  }
  // Draws the new events and returns { total, lead } in ms: how long the animation takes, and when the result (score, feed) should show.
  function courtFeed(evs, base, full, dtMs) {
    const live = S.live, ct = live.ct, none = { total: 0, lead: 0 }; if (!ct || !ct.on || !document.getElementById('ctDots')) return none;
    if (!evs.length) { ctSync(); return none; }
    ctClear(ct);
    const ftb = document.getElementById('ctft'); if (ftb) ftb.className = 'ctft';
    ctSync();
    const spd = live.speed || 1, batch = full || evs.length > 4, relevant = ['make', 'miss', 'block', 'reb', 'tov', 'foul', 'out', 'sub', 'qend'], list = [], skip = Math.max(0, evs.length - 70);
    evs.forEach((e, n) => {
      if (n < skip) return;
      if (e.k === 'ft') { list.push({ ft: e, idx: base + n }); return; }
      if (relevant.includes(e.k)) list.push({ e, idx: base + n });
    });
    // the game time of the step is shared out between its plays; shots and turnovers get most of it
    const WT = { make: 1, miss: 1, block: 1, tov: 1, reb: 0.2, foul: 0.08, out: 0.08, sub: 0.03, qend: 0.05 };
    const wsum = list.reduce((a, it) => a + (it.e ? WT[it.e.k] || 0 : 0), 0);
    for (const it of list) if (it.e) it.plan = ctPlan(it.e, it.idx, !batch && dtMs > 0 && wsum > 0 ? dtMs * (WT[it.e.k] || 0) / wsum : 0);
    if (batch) {
      let lastDots = null, lastBall = null;
      for (const it of list) { if (!it.plan) continue; for (const s of it.plan) { if (s.dots) lastDots = s.dots; if (s.ball) lastBall = s.ball; } }
      if (lastDots) ctApply(lastDots, 0, null);
      if (lastBall) ctBall(lastBall, 0);
      return none;
    }
    let at = 0, lead = 0;
    for (const it of list) {
      if (it.ft) { const tt = (() => { const d = ctFT(it.ft, it.idx); return d; })(); at += tt; lead = at; continue; }
      for (const s of it.plan) {
        const ms = Math.max(60, Math.round(s.f / spd)), t0 = Math.round(at);
        ctLater(ct, () => {
          if (!S.live || S.live.ct !== ct) return;
          const sp = S.live.speed || 1, m2 = Math.max(60, Math.round(s.f / sp));   // the speed now, which may have changed since this was planned
          ctSync(); ctApply(s.dots, m2, s.act, s.lin ? 'linear' : null); ctBall(s.ball, s.bms ? Math.min(m2, Math.round(s.bms / sp)) : m2, s.lin && !s.bms ? 'linear' : null);
          if (s.trail) ctTrail(s.trail[0], s.trail[1]);
          if (s.pop) ctPop(s.pop[0], s.pop[1], s.pop[2]);
          if (s.rim) ctNet(s.rim);
        }, t0);
        at += ms;
        if (s.mark || s.rim || s.pop) lead = at;
      }
    }
    return { total: Math.round(at), lead: list.some(x => x.ft || (x.e && ['make', 'miss', 'block', 'tov', 'reb'].includes(x.e.k))) ? Math.round(lead) : 0 };
  }

  // The game clock runs down second by second while a play is drawn (at 2x, 4x and 8x it runs that much faster).
  function shownClock() {
    const live = S.live, c = live && live.cl; if (!c) return S.G.clock;
    return Math.max(c.to, c.from - (Date.now() - c.t0) / 1000 * c.sp);
  }
  function startClock(from, to, dt) {
    const live = S.live; clearInterval(live.cint);
    live.cl = { from, to: dt > 0 ? from - dt : to, t0: Date.now(), sp: live.speed || 1 };
    live.cint = setInterval(() => {
      if (S.live !== live || S.screen !== 'game') { clearInterval(live.cint); return; }
      const v = shownClock(), el = document.getElementById('clk');
      if (el) el.textContent = mmss(Math.max(0, Math.round(v)));
      if (live.cl && v <= live.cl.to) { clearInterval(live.cint); live.cl = null; }
    }, Math.max(50, Math.round(500 / (live.speed || 1))));
  }

  // live loop
  const delay = () => 900 / (S.live.speed || 1);
  function runTrack(evs) {
    const live = S.live;
    for (const e of evs) {
      const pts = e.k === 'make' ? e.pts : e.k === 'ft' ? e.m : 0;
      if (!pts) continue;
      if (live.run.t === e.t) live.run.pts += pts; else { live.run.t = e.t; live.run.pts = pts; live.runAlerted = false; }
    }
  }
  function checkAlerts() {
    const G = S.G, live = S.live, side = mySide();
    if (live.run.t === 1 - side && live.run.pts >= 10 && !live.runAlerted && G.to[side] > 0 && !(G.mo && G.mo.n < Core.MO.max)) { live.runAlerted = true; live.alertK = 'run'; live.alert = 'The opponent is on a ' + live.run.pts + '-0 run. Call a timeout to stop it and make changes.'; return true; }
    for (const i of G.on[side]) { if (G.st[side][i].pf === G.R.fo - 1 && !live.foulAlerted[i]) { live.foulAlerted[i] = 1; live.alertK = 'foul'; live.alertP = i; live.alert = G.teams[side].players[i].name + ' has ' + (G.R.fo - 1) + ' fouls. Call a timeout to sub him out, or leave it to the auto-subs.'; return true; } }
    return false;
  }
  // A player turning hot or cold on the floor: true once per streak (the card under the scoreboard shows it).
  function g2NewForm() {
    const G = S.G, live = S.live, side = mySide(), F = g2Form(G, side); let fresh = false;
    F.forEach((f, i) => {
      if (!f.hot) { delete live.fseen['h' + i]; delete live.dism['h' + i]; }
      if (!f.cold) { delete live.fseen['c' + i]; delete live.dism['c' + i]; }
      const k = f.hot ? 'h' + i : f.cold ? 'c' + i : null;
      if (k && G.on[side].includes(i) && !live.fseen[k]) { live.fseen[k] = 1; fresh = true; }
    });
    return fresh;
  }
  function stepOnce() { const G = S.G, b = G.log.length; Core.step(S.SE, G); runTrack(G.log.slice(b)); }
  function openWindow(label) { S.live.window = true; S.live.winLabel = label; S.live.sel = null; }
  function loop() {
    const G = S.G, live = S.live;
    if (!live.playing) return;
    const q = G.q, c0 = G.clock, b0 = G.log.length;
    stepOnce(); live.alert = '';
    const dt = G.q === q ? Math.max(0, c0 - G.clock) : Math.max(0, c0);
    if (G.over) { live.playing = false; updateGame(); gameOverModal(); return; }
    if (G.q !== q) { live.playing = false; openWindow('end of ' + (q <= 4 ? 'Q' + q : 'overtime')); updateGame(); return; }
    if (G.mo && G.mo.pending) { live.playing = false; updateGame(); showMoment(); return; }
    // the other coach called a timeout: the game stops and the player may coach too
    if (G.aiToNow && G.coachOpen) { live.playing = false; openWindow('opponent timeout'); updateGame(); return; }
    if (checkAlerts() && (!APP || live.kmp)) { live.playing = false; updateGame(); return; }
    if (APP) g2NewForm();
    startClock(c0, G.clock, dt); const info = courtFeed(G.log.slice(b0), b0, false, dt * 1000); live.cd = G.log.length;
    // the play is written up when the game clock reaches the moment it happened, never before
    const lead = Math.max(info.lead, Math.round(dt * 1000 / (live.speed || 1)));
    if (lead > 60) { clearTimeout(live.defer); live.dDue = Date.now() + lead; live.defer = setTimeout(deferDone, lead); } else updateGame();
    const wait = Math.max(Math.round(dt * 1000 / (live.speed || 1)), info.total + 80);
    live.tDue = Date.now() + wait; live.timer = setTimeout(loop, wait);
  }
  function deferDone() { const live = S.live; if (!live) return; live.defer = null; if (S.screen === 'game') updateGame(); }
  // A new speed applies at once: the waits already scheduled at the old speed are shortened (or stretched) to match.
  function setSpeed(nw) {
    const live = S.live, old = live.speed || 1; if (!nw || nw === old) return;
    const now = Date.now(), k = old / nw;
    const c = live.cl; if (c) { const v = shownClock(); live.speed = nw; startClock(v, c.to, 0); } else live.speed = nw;
    if (live.playing && live.timer && live.tDue) { clearTimeout(live.timer); const w = Math.round(Math.max(0, live.tDue - now) * k); live.tDue = now + w; live.timer = setTimeout(loop, w); }
    if (live.ct && live.ct.tm.length) ctRescale(live.ct, k);
    if (live.defer && live.dDue) { clearTimeout(live.defer); const w = Math.round(Math.max(0, live.dDue - now) * k); live.dDue = now + w; live.defer = setTimeout(deferDone, w); }
  }
  function simUntil(cond) {
    const G = S.G, live = S.live; let n = 0; const q = G.q;
    live.window = false;
    while (!G.over && !cond() && n++ < 3000) stepOnce();
    live.alert = '';
    if (!G.over && G.q !== q) openWindow('end of ' + (q <= 4 ? 'Q' + q : 'overtime'));
    if (APP) g2NewForm();
    updateGame();
    if (G.over) gameOverModal();
  }
  // ---------- interactive moments ----------
  const MO_ICON = {
    duel: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect x="3" y="6" width="11" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="18" y="10" width="11" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(8 23 18)"/><path d="M8 11h2M8 15h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    call: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M5 24c4-10 9-14 20-15M20 5l6 4-5 5M7 9l4 4M11 9l-4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const MO_TXT = {
    late: ['Crunch time', 'Under two minutes left in a close game.'],
    ot: ['Overtime', 'Five more minutes. How do you want to start?'],
    dry: ['Cold spell', 'You have not scored in four minutes.'],
    run: ['Opponent run', 'They are on a big run and you have to answer.']
  };
  // [what it does, what it needs]
  const MO_HELP = {
    iso: ['Your best scorer gets the ball and goes one-on-one.', 'Works best with a clear superstar on the floor.'],
    pnr: ['The ball handler and a big man run a two-man game.', 'Works best with good passers and a lob or roll threat.'],
    three: ['Space the floor and take open threes.', 'Works best with several real three-point shooters.'],
    foul: ['Drive at the rim and try to get to the free-throw line.', 'Works best with players who draw fouls.'],
    timeout: ['Stop play, rest your players, and reset.', 'Costs one timeout. Always a safe choice.'],
    press: ['Pressure the ball the full length of the court.', 'Works best with quick hands and steals.'],
    zone: ['Pack the paint and make them shoot from outside.', 'Works best with shot blockers and rebounders.'],
    double: ['Send two defenders at their best scorer.', 'Stops him, but opens a shot for someone else.'],
    hfeed: ['Run the next plays through him.', 'Works best with a real star who is still fresh.'],
    hspread: ['Move the ball and let the defense chase.', 'Works best with a tired or ordinary scorer and good passers.'],
    hrest: ['Stop play and let everyone catch their breath.', 'Costs one timeout. Helps when he is running out of gas.'],
    fsit: ['He goes to the bench for the rest of the quarter.', 'Right for role players, or when he is deep in trouble.'],
    fshort: ['A quick breather, then the staff decides again.', 'A middle road when it is not clear-cut.'],
    fride: ['No restrictions: he stays in unless he fouls out.', 'Right for a real star who is just at the limit.']
  };
  function momentSb() {
    const G = S.G, u = G.userSide;
    return `<div class="mo-sb2"><div class="mo-sbn"><span class="me">${esc(S.teamName)}</span><span class="op">${esc(G.teams[1 - u].label)}</span></div><div class="mo-sbs num"><b>${G.score[u]}</b><i>&ndash;</i><b>${G.score[1 - u]}</b></div><div class="mo-sbc">${G.q > 4 ? 'OT' : 'Q' + G.q} &middot; ${mmss(Math.max(0, Math.round(G.clock)))}</div></div>`;
  }
  const statCell = (p, st) => { const v = st[3](p); return v == null || isNaN(v) ? '-' : (Math.round(v * 10) / 10).toFixed(1); };
  function duelHtml(pd, done) {
    const G = S.G, u = G.userSide, a = G.teams[u].players[pd.mine], b = G.teams[1 - u].players[pd.theirs];
    const att = pd.mode === 'attack', res = done && done.type === 'duel' ? done : null;
    const row = (st, i) => {
      const chosen = res && res.idx === i;
      return `<button class="mo-row ${chosen ? 'chosen' : ''}" data-a="mochoice" data-i="${i}" ${res ? 'disabled' : ''}><span>${st[1]}<i>${st[2]}</i></span><b class="num">${statCell(a, st)}</b></button>`;
    };
    const orow = (st, i) => `<div class="mo-orow ${res && res.idx === i ? 'chosen' : ''}"><span>${st[1]}<i>${st[2]}</i></span><b class="num">${res ? statCell(b, st) : '??'}</b></div>`;
    const verdict = res ? (res.res.win > 0 ? `<div class="mo-verdict win">You win the matchup</div><p class="note">${att ? 'Easier looks' : 'Tougher shots for them'} for the next few possessions.</p>` : res.res.win < 0 ? `<div class="mo-verdict lose">They win the matchup</div><p class="note">${att ? 'Harder looks' : 'Easier shots for them'} for the next few possessions.</p>` : `<div class="mo-verdict">Dead even</div><p class="note">No change.</p>`) : '';
    return `<div class="mo-head"><span class="mo-ic">${MO_ICON.duel}</span><div><h2>Matchup: ${att ? 'attack' : 'defend'}</h2><p class="note">${att ? 'Pick the category where your player beats the man guarding him.' : 'Pick the category where your defender beats the scorer he is guarding.'}</p></div></div>${momentSb()}
      <div class="mo-duel"><div class="mo-card me"><div class="mo-tag">${att ? 'Your attacker' : 'Your defender'}</div><h3>${esc(sn(a.name))}</h3><div class="note">${esc(a.pos)} &middot; ${esc(a.fromSeason + ' ' + a.fromTm)}</div><div class="mo-rows">${STATS_.map(row).join('')}</div></div>
      <div class="mo-vs">VS</div>
      <div class="mo-card op"><div class="mo-tag">${att ? 'His defender' : 'The scorer'}</div><h3>${esc(sn(b.name))}</h3><div class="note">${esc(b.pos || '')} &middot; ${esc(G.teams[1 - u].label)}</div><div class="mo-rows">${STATS_.map(orow).join('')}</div></div></div>${verdict}
      <div class="ctrl">${res ? '<button class="btn pri" data-a="mocont">Continue</button>' : '<button class="btn" data-a="moauto">Skip: let the staff decide</button>'}</div>`;
  }
  const STATS_ = Core.STATS;
  function callHtml(pd, done) {
    const G = S.G, P = G.teams[G.userSide].players, res = done && done.type === 'call' ? done : null;
    const pn = pd.player != null && P[pd.player] ? P[pd.player] : null, fl = pn ? G.st[G.userSide][pd.player].pf : 0;
    const T = pd.kind === 'hot' && pn ? ['Hot hand: ' + pn.name, pn.name + ' has scored ' + pd.pts + ' points in the last few minutes.']
      : pd.kind === 'foul' && pn ? ['Foul trouble: ' + pn.name, pn.name + ' has ' + fl + ' fouls and it is still early. Sit him or ride the risk?'] : MO_TXT[pd.kind];
    const opt = (o, i) => `<button class="mo-opt ${res && res.idx === i ? 'chosen' : ''}" data-a="mochoice" data-i="${i}" ${res || o.off ? 'disabled' : ''}><b>${o.label}</b><span>${MO_HELP[o.id][0]}</span><span class="mo-need">${MO_HELP[o.id][1]}</span>${o.who && o.who.length ? `<em>On your floor: ${o.who.map(i => esc(P[i].name.split(' ').slice(-1)[0])).join(', ')}</em>` : o.off ? '<em>No timeouts left</em>' : ''}</button>`;
    let verdict = '';
    if (res) {
      const b = res.res.b;
      verdict = pd.kind === 'hot' || pd.kind === 'foul' ? (b > 0.03 ? '<div class="mo-verdict win">Good read</div>' : b < -0.03 ? '<div class="mo-verdict lose">Poor read for this player</div>' : '<div class="mo-verdict">Decision made</div>') : pd.kind === 'run' ? '<div class="mo-verdict">Play called</div>' : b > 0.03 ? '<div class="mo-verdict win">Good read: this lineup suits it</div>' : b < -0.03 ? '<div class="mo-verdict lose">Poor fit for this lineup</div>' : '<div class="mo-verdict">Play called</div>';
      verdict += '<p class="note">The next few possessions will show how it works out.</p>';
    }
    return `<div class="mo-head"><span class="mo-ic">${MO_ICON.call}</span><div><h2>${T[0]}</h2><p class="note">${T[1]}</p></div></div>${momentSb()}
      ${res ? '' : '<p class="mo-how">' + (pd.kind === 'foul' ? 'Pick one. The right call depends on how much better he is than your bench and how deep in trouble he is.' : pd.kind === 'hot' ? 'Pick one. It affects the next ten possessions, and the right call depends on how good and how fresh he is.' : 'Pick one play. It affects the next ten possessions, and the best choice depends on who is on your floor right now.') + '</p>'}<div class="mo-opts">${pd.opts.map(opt).join('')}</div>${verdict}
      <div class="ctrl">${res ? '<button class="btn pri" data-a="mocont">Continue</button>' : '<button class="btn" data-a="moauto">Skip: let the staff decide</button>'}</div>`;
  }
  // ---------- app: moments as a bottom sheet ----------
  const MO2IC = {
    duel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 6.5 21 18v3h-3L6.5 9.5M11 5l-6 6M8 8 4 4M5 3 3 5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  // [label, what it does, neutral tag] - the tag says what a choice needs, never whether it fits.
  const MO2 = {
    iso: ['Feed the star', 'Your best scorer goes one-on-one.', 'Needs a superstar'],
    pnr: ['Pick and roll', 'Ball handler and a big run a two-man game.', 'Needs passers'],
    three: ['Spot-up threes', 'Space the floor and take open threes.', 'Needs shooters'],
    foul: ['Attack and draw fouls', 'Drive at the rim and get to the line.', 'Needs slashers'],
    timeout: ['Timeout and reset', 'Stop play, rest your players. Costs one timeout.', 'Always safe'],
    press: ['Full-court press', 'Pressure the ball the length of the court.', 'Needs quick hands'],
    zone: ['Pack the paint (zone)', 'Make them shoot from outside.', 'Needs shot blockers'],
    double: ['Double their star', 'Two defenders on their best scorer. Opens a shot for someone else.', 'Risky'],
    hfeed: ['Keep feeding him', 'Run the next plays through him.', 'Needs a fresh star'],
    hspread: ['Spread the ball', 'Move it around and let the defense chase.', 'Needs passers'],
    hrest: ['Timeout: calm things down', 'Rest everyone and reset. Costs one timeout.', 'Costs a timeout'],
    fsit: ['Sit him until the next quarter', 'He goes to the bench for the rest of the quarter.', 'For role players'],
    fshort: ['Short rest, four minutes', 'A quick breather, then the staff decides again.', 'Middle road'],
    fride: ['Ride with him', 'No limits: he stays in unless he fouls out.', 'For a real star']
  };
  const g2Ini = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const MO2N = ['', 'One', 'Two', 'Three', 'Four'];
  function mo2Head(k, ey, title, sub, ic) {
    const G = S.G, ctx = (G.q > 4 ? 'OT' : 'Q' + G.q) + ' &middot; ' + mmss(Math.max(0, Math.round(G.clock)));
    return `<div class="mo2h ${k}"><span class="bdg">${ic}</span><div class="hx"><div class="ey">${ey}<span>${ctx}</span></div><h2>${title}</h2><p>${sub}</p></div></div>`;
  }
  const mo2Foot = (res, note) => res ? '<div class="mo2f"><button class="cont" data-a="mocont">Continue</button></div>'
    : '<div class="mo2f"><button class="skip" data-a="moauto">Let the staff decide</button></div>' + (note ? '<div class="mo2n">Pick one. It shapes the next 10 possessions.</div>' : '');
  const mo2Verdict = (cls, title, txt) => ({ cls, title, txt });
  // The outcome screen: one result, clearly not another choice. The options are gone; the pick is repeated small underneath.
  function mo2Result(v, call, extra) {
    const ic = v.cls === 'win' ? MO2IC.check : v.cls === 'lose' ? G2IC.x : G2IC.whistle;
    return `<div class="mo2r ${v.cls}"><span class="ri">${ic}</span><div class="rl">Outcome</div><div class="rt">${v.title}</div><div class="rx">${v.txt}</div>${extra || ''}<div class="rc"><span>Your call</span><b>${call}</b></div></div>`;
  }
  function mo2Duel(pd, done) {
    const G = S.G, u = G.userSide, o = 1 - u, a = G.teams[u].players[pd.mine], b = G.teams[o].players[pd.theirs];
    const att = pd.mode === 'attack', res = done && done.type === 'duel' ? done : null, an = esc(g2Last(a.name)), bn = esc(g2Last(b.name));
    const head = att ? mo2Head('k-amb', 'Matchup &middot; attack', 'Win the matchup', 'Pick the category where your scorer beats the man guarding him.', MO2IC.duel)
      : mo2Head('k-amb', 'Matchup &middot; defend', 'Stop their scorer', 'Pick the category where your defender beats the scorer he is guarding.', MO2IC.duel);
    const face = `<div class="duel2"><div class="dp me"><span class="tg">${att ? 'Your scorer' : 'Your defender'}</span>${avatar(a.name, a.fromTm, 46, dp(a), a.pos, a.fromSeason)}<b>${an}</b><small>${esc(a.slot || a.pos || '')} &middot; ${esc(a.fromSeason + ' ' + a.fromTm)}</small></div><span class="vs">VS</span><div class="dp op"><span class="tg">${att ? 'His defender' : 'The scorer'}</span><span class="oav">${esc(g2Ini(b.name))}</span><b>${bn}</b><small>${esc(b.pos || '')} &middot; ${esc(G.teams[o].season + ' ' + G.teams[o].tm)}</small></div></div>`;
    const rows = STATS_.map((st, i) => {
      const x = st[3](a) || 0, y = st[3](b) || 0, ch = res && res.idx === i, w = x > y ? 'w' : x < y ? 'l' : 'e';
      return `<button class="dr ${ch ? 'chosen' : ''} ${res && !ch ? 'faded' : ''}" data-a="mochoice" data-i="${i}" ${res ? 'disabled' : ''}><span>${st[1]}<i>${st[2]}</i></span><b class="v ${ch ? w : 'me'}">${statCell(a, st)}</b><b class="v ${ch ? (w === 'w' ? 'l' : w === 'l' ? 'w' : 'e') : res ? 'op2' : 'op'}">${res ? statCell(b, st) : '?'}</b></button>`;
    }).join('');
    let v = null;
    if (res) {
      const r = res.res.win;
      v = r > 0 ? mo2Verdict('win', 'You win the matchup', att ? an + ' gets easier looks for the next few possessions.' : bn + ' gets tougher shots for the next few possessions.')
        : r < 0 ? mo2Verdict('lose', 'They win the matchup', att ? an + ' gets harder looks for the next few possessions.' : bn + ' gets easier shots for the next few possessions.')
        : mo2Verdict('neu', 'Dead even', 'No change for the next few possessions.');
    }
    if (res) {
      const st = STATS_[res.idx], x = st[3](a) || 0, y = st[3](b) || 0;
      const line = `<div class="rs"><div><small>${an}</small><b class="${x > y ? 'w' : x < y ? 'l' : ''}">${statCell(a, st)}</b></div><em>${st[1]}<i>${st[2]}</i></em><div><small>${bn}</small><b class="${y > x ? 'w' : y < x ? 'l' : ''}">${statCell(b, st)}</b></div></div>`;
      return head + `<div class="mo2b">${mo2Result(v, st[1], line)}</div>` + mo2Foot(res, false);
    }
    return head + `<div class="mo2b">${face}<div class="dh"><span>Category</span><em>${an}</em><em>${bn}</em></div><div class="drs">${rows}</div></div>` + mo2Foot(res, false);
  }
  function mo2Call(pd, done) {
    const G = S.G, u = G.userSide, o = 1 - u, P = G.teams[u].players, res = done && done.type === 'call' ? done : null;
    const pn = pd.player != null && P[pd.player] ? P[pd.player] : null, diff = G.score[u] - G.score[o];
    let head;
    if (pd.kind === 'hot' && pn) head = mo2Head('k-hot', 'Hot hand', esc(pn.name) + ' is rolling', (pd.pts ? pd.pts + ' points in the last few minutes. ' : '') + 'How do you play it?', G2IC.flame);
    else if (pd.kind === 'foul' && pn) {
      const pf = G.st[u][pd.player].pf, left = Math.max(1, G.R.fo - pf);
      head = mo2Head('k-amb', 'Foul trouble', esc(pn.name) + ' has ' + pf + ' fouls', g2Fouls(pf, G.R.fo) + '&nbsp; Still the ' + ['', 'first', 'second', 'third', 'fourth'][Math.min(4, G.q)] + ' quarter. ' + MO2N[Math.min(4, left)] + ' more and he fouls out.', G2IC.whistle);
    } else if (pd.kind === 'run') head = mo2Head('k-run', 'Opponent run', S.live.run && S.live.run.t === o && S.live.run.pts >= 6 ? 'They are on a ' + S.live.run.pts + '-0 run' : 'They are on a big run', 'You have to answer before it gets away from you.', G2IC.run);
    else if (pd.kind === 'dry') head = mo2Head('k-ice', 'Cold spell', 'No points in four minutes', 'Your offense has stalled. Pick a way to get going.', G2IC.ice);
    else if (pd.kind === 'ot') head = mo2Head('k-amb', 'Overtime', 'Five more minutes', 'Pick the play your team starts with.', MO2IC.clock);
    else head = mo2Head('k-amb', 'Crunch time', (diff > 0 ? 'Up ' + diff : diff < 0 ? 'Down ' + -diff : 'Tied') + ', under two minutes', 'Pick the play your team runs on the next possessions.', MO2IC.clock);
    const star = pd.kind === 'run' ? G.on[o].map(i => G.teams[o].players[i]).sort((x, y) => (y.usg || 0) * y.ovr - (x.usg || 0) * x.ovr)[0] : null;
    const opt = (op, i) => {
      const t = MO2[op.id] || [op.label, '', ''], ch = res && res.idx === i;
      let d = t[1];
      if (op.id === 'timeout') d = 'Stop play, rest your players. Costs one timeout (' + G.to[u] + ' left).';
      if (op.id === 'double' && star) d = 'Two defenders on ' + esc(star.name) + '. Opens a shot for someone else.';
      const who = op.who && op.who.length ? `<span class="who">${op.who.map(j => `<span><i>${esc(g2Ini(P[j].name))}</i>${esc(g2Last(P[j].name))}</span>`).join('')}</span>` : '';
      return `<button class="mo2o ${ch ? 'chosen' : ''} ${res && !ch ? 'faded' : ''} ${op.off ? 'off' : ''}" data-a="mochoice" data-i="${i}" ${res || op.off ? 'disabled' : ''}>${ch ? `<span class="ck">${MO2IC.check}</span>` : ''}<span class="t"><b>${esc(t[0])}</b>${!ch && t[2] ? `<span class="fit">${t[2]}</span>` : ''}</span><span class="d">${d}</span>${who}${op.off ? '<span class="d off">No timeouts left</span>' : ''}</button>`;
    };
    let v = null;
    if (res) {
      const b = res.res.b || 0, nx = 'The next few possessions will show how it works out.';
      v = pd.kind === 'hot' || pd.kind === 'foul' ? (b > 0.03 ? mo2Verdict('win', 'Good read', nx) : b < -0.03 ? mo2Verdict('lose', 'Poor read for this player', nx) : mo2Verdict('neu', 'Decision made', nx))
        : pd.kind === 'run' ? mo2Verdict('neu', 'Play called', nx)
        : b > 0.03 ? mo2Verdict('win', 'Good read', 'This lineup suits it. ' + nx) : b < -0.03 ? mo2Verdict('lose', 'Poor fit for this lineup', nx) : mo2Verdict('neu', 'Play called', nx);
    }
    if (res) { const o = pd.opts[res.idx] || {}; return head + `<div class="mo2b">${mo2Result(v, esc((MO2[o.id] || [o.label])[0]))}</div>` + mo2Foot(res, true); }
    return head + `<div class="mo2b">${pd.opts.map(opt).join('')}</div>` + mo2Foot(res, true);
  }
  function showMoment(done) {
    const m = S.G.mo, pd = m && m.pending;
    closeModal();
    if (!pd && !done) return;
    const src = pd || S.live.moShown;
    S.live.moShown = src;
    if (APP) { document.body.insertAdjacentHTML('beforeend', `<div class="modal mo2wrap"><div class="mo2"><div class="grab"></div>${src.type === 'duel' ? mo2Duel(src, done) : mo2Call(src, done)}</div></div>`); return; }
    document.body.insertAdjacentHTML('beforeend', `<div class="modal moment"><div class="box">${src.type === 'duel' ? duelHtml(src, done) : callHtml(src, done)}</div></div>`);
  }
  function momentDone() {
    const live = S.live, G = S.G; closeModal(); live.moShown = null;
    updateGame();
    if (G.over) return;
    if (G.coachOpen && G.mo.res && G.mo.res.kind === 'run' && G.mo.res.idx === 0) { openWindow('timeout'); updateGame(); return; }
    live.playing = true; live.window = false; live.timer = setTimeout(loop, 300);
  }


  // Share card: a 1080x1920 story image (Instagram/WhatsApp story size) drawn on a canvas. The top and bottom 220px stay
  // free of key content, because story apps put their own buttons there.
  // The share image is drawn, compressed (JPEG, a fraction of a PNG's size) and, in the app, written to a file in the background
  // a moment after the season ends, so tapping Share opens the share menu at once. One image per finished season.
  function sharePrep() {
    if (S.shareP && S.shareP.L === S.L) return S.shareP.p;
    const L = S.L, rec = { L, done: false };
    rec.p = (async () => {
      const cv = await shareCanvas();
      const blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.9));
      let uri = null;
      const FS = APP && nativePlugin('Filesystem');
      if (FS && nativePlugin('Share')) {
        const b64 = await new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
        await FS.writeFile({ path: 'perfect-season.jpg', data: b64, directory: 'CACHE' });
        uri = (await FS.getUri({ path: 'perfect-season.jpg', directory: 'CACHE' })).uri;
      }
      rec.done = true;
      return { blob, uri };
    })();
    rec.p.catch(() => { if (S.shareP === rec) S.shareP = null; });
    S.shareP = rec;
    return rec.p;
  }
  const sharePrepSoon = ms => setTimeout(() => { if (S.screen === 'end' && S.L) sharePrep().catch(() => { }); }, ms);
  async function shareCanvas() {
    const L = S.L, r = L.rec[0], G = Math.max(1, r.w + r.l), champ = L.phase === 'champion', P = S.user.players, GAMES = RL().games;
    const FD = '"Barlow Condensed", "Arial Narrow", Impact, sans-serif', FB = 'Barlow, "Segoe UI", Arial, sans-serif';
    try { await Promise.race([Promise.all(['800 100px "Barlow Condensed"', '700 40px "Barlow Condensed"', '600 30px Barlow', '500 30px Barlow'].map(f => document.fonts.load(f))), new Promise(res => setTimeout(res, 1500))]); } catch (e) { }
    const svgImg = svg => new Promise(res => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    });
    const five = (S.plan && S.plan.starters ? S.plan.starters.map(i => P[i]) : P.slice(0, 5)).filter(Boolean);
    const bench = P.filter(p => !five.includes(p));
    const imgs = await Promise.all(five.map(p => svgImg(avatar(p.name, p.fromTm, 160, p.ovr, p.pos, p.fromSeason))));
    const cup = champ ? await svgImg(trophy('cup', '', 150)) : null;

    const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const AMB = '#ffb627', ORG = '#ff6b2c', TXT = '#e8eefb', MUTE = '#8fa3c7';
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#070c18'); bg.addColorStop(.5, '#0d1830'); bg.addColorStop(1, '#0a0f1d'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const glow = c.createRadialGradient(540, 640, 30, 540, 640, 720); glow.addColorStop(0, champ ? 'rgba(255,182,39,.34)' : 'rgba(255,107,44,.20)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, H);
    // faint half court in the background
    c.save(); c.globalAlpha = .07; c.strokeStyle = '#ffffff'; c.lineWidth = 4;
    c.beginPath(); c.arc(540, 1920, 520, Math.PI, 0); c.stroke(); c.strokeRect(340, 1340, 400, 580); c.beginPath(); c.arc(540, 1340, 200, Math.PI, 0); c.stroke(); c.restore();
    const txt = (t, x, y, size, col, w, al, font, sp) => {
      c.font = (w || 700) + ' ' + size + 'px ' + (font || FD); c.fillStyle = col; c.textAlign = al || 'left';
      if (sp && 'letterSpacing' in c) c.letterSpacing = sp + 'px'; c.fillText(t, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px';
    };
    const fit = (t, max, size, w, font) => { let z = size; c.font = (w || 700) + ' ' + z + 'px ' + (font || FD); while (z > 18 && c.measureText(t).width > max) { z -= 2; c.font = (w || 700) + ' ' + z + 'px ' + (font || FD); } return z; };
    const rr = (x, y, w, h, rad) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, rad); else c.rect(x, y, w, h); };

    // brand
    { // logo + wordmark, centered as one group whatever font the phone ends up using
      c.font = '800 46px ' + FD; if ('letterSpacing' in c) c.letterSpacing = '2px';
      const w1 = c.measureText('PERFECT').width, gap = 14, w2 = c.measureText('SEASON').width; if ('letterSpacing' in c) c.letterSpacing = '0px';
      const tot = 44 + 16 + w1 + gap + w2, x0 = 540 - tot / 2, bx = x0 + 22;
      c.fillStyle = AMB; c.beginPath(); c.arc(bx, 262, 22, 0, 7); c.fill(); c.strokeStyle = '#1a1100'; c.lineWidth = 3;
      c.beginPath(); c.arc(bx, 262, 22, 0, 7); c.moveTo(bx - 22, 262); c.lineTo(bx + 22, 262); c.moveTo(bx, 240); c.lineTo(bx, 284); c.stroke();
      txt('PERFECT', x0 + 60, 280, 46, AMB, 800, 'left', FD, 2); txt('SEASON', x0 + 60 + w1 + gap, 280, 46, TXT, 800, 'left', FD, 2);
    }
    txt([COMPS[S.comp] ? COMPS[S.comp].name : '', S.hard ? 'HARD MODE' : '', eraLabel()].filter(Boolean).join('  ·  ').toUpperCase(), 540, 336, 28, MUTE, 600, 'center', FD, 3);

    // team, record, result
    let y = 440;
    if (cup) { c.drawImage(cup, 480, 360, 120, 120); y = 520; }
    const tn = String(S.teamName || 'My Team').toUpperCase();
    txt(tn, 540, y, fit(tn, 920, 64, 800), TXT, 800, 'center', FD, 2);
    c.save(); c.shadowColor = champ ? 'rgba(255,182,39,.7)' : 'rgba(255,107,44,.45)'; c.shadowBlur = 60;
    const rec = r.w + '-' + r.l; txt(rec, 540, y + 290, fit(rec, 980, 300, 800), champ ? AMB : '#ffffff', 800, 'center'); c.restore();
    const rl = (champ ? 'Champions' : resultLabel(L)).replace(/<[^>]+>/g, '').toUpperCase();
    const rz = fit(rl, 860, 46, 800); c.font = '800 ' + rz + 'px ' + FD; const bw = Math.min(960, c.measureText(rl).width + 90);
    c.fillStyle = champ ? AMB : 'rgba(255,255,255,.09)'; rr(540 - bw / 2, y + 340, bw, 84, 42); c.fill();
    if (!champ) { c.strokeStyle = 'rgba(255,107,44,.6)'; c.lineWidth = 2; rr(540 - bw / 2, y + 340, bw, 84, 42); c.stroke(); }
    txt(rl, 540, y + 397, rz, champ ? '#1a1100' : TXT, 800, 'center', FD, 1);

    // numbers
    y += 440;
    const margin = (r.pf - r.pa) / G, pw = (L.poGames || []).filter(g => g.win).length, pl = (L.poGames || []).filter(g => !g.win).length;
    const kp = [['SCORE', Core.calcScore(L, S.hard)], ['BEST STREAK', L.longestW], ['AVG MARGIN', (margin > 0 ? '+' : '') + margin.toFixed(1)], ['PLAYOFFS', pw + '-' + pl]];
    kp.forEach((k, i) => {
      const x = 60 + i * 246; c.fillStyle = 'rgba(255,255,255,.05)'; rr(x, y, 226, 132, 16); c.fill(); c.fillStyle = AMB; c.fillRect(x, y + 22, 5, 88);
      txt(String(k[1]), x + 113, y + 78, fit(String(k[1]), 190, 60, 800), '#ffffff', 800, 'center'); txt(k[0], x + 113, y + 112, 22, MUTE, 700, 'center', FD, 2);
    });

    // starting five: jerseys
    y += 190;
    txt('STARTING FIVE', 540, y, 30, AMB, 800, 'center', FD, 4);
    five.forEach((p, i) => {
      const cx = 108 + i * 216, im = imgs[i];
      if (im) c.drawImage(im, cx - 80, y + 22, 160, 160);
      const nm = shortName(p.name).toUpperCase();
      txt(nm, cx, y + 222, fit(nm, 200, 34, 700), TXT, 700, 'center');
      txt((p.slot || '') + '  ' + (p.fromSeason || '') + ' ' + (p.fromTm || ''), cx, y + 258, 22, MUTE, 600, 'center', FD, 1);
      if (!S.hard || S.revealed) { const o = String(dp(p)); c.fillStyle = 'rgba(255,182,39,.14)'; rr(cx - 34, y + 274, 68, 40, 10); c.fill(); txt(o, cx, y + 304, 28, AMB, 800, 'center'); }
    });

    // bench
    y += 360;
    txt('BENCH', 540, y, 26, MUTE, 800, 'center', FD, 4);
    const bl = bench.map(p => shortName(p.name)).join('  ·  ');
    txt(bl, 540, y + 48, fit(bl, 960, 34, 600, FB), TXT, 600, 'center', FB);

    // call to action
    const cta = 'CAN YOU GO ' + GAMES + '-0?';
    const cy = Math.max(1640, y + 150);
    txt(cta, 540, cy, fit(cta, 900, 64, 800), AMB, 800, 'center', FD, 2);
    txt('Draft 10. Coach them. Chase the perfect season.', 540, cy + 50, 30, MUTE, 500, 'center', FB);
    return cv;
  }
  // Shot chart of the finished game: every shot at the spot it was taken, both teams' players on the sides, a click on a player filters his shots.
  function shotChart(G) {
    const me = mySide(), shots = [];
    G.log.forEach((e, idx) => { if (e && (e.k === 'make' || e.k === 'miss' || e.k === 'block')) shots.push({ t: e.t, p: e.p, made: e.k === 'make', is3: !!e.is3, xy: ctSpot(e.t, e, idx) }); });
    const col = t => ctColor(t).f;
    const side = t => {
      const P = G.teams[t].players, st = G.st[t];
      const rows = P.map((p, i) => ({ p, i, s: st[i] })).filter(r => r.s.sec > 0 || r.s.fga > 0).sort((a, b) => b.s.pts - a.s.pts);
      return `<div class="shcs"><div class="shct" style="--c:${col(t)}"><i></i>${t === me ? esc(S.teamName) : esc(G.teams[t].label)}</div>` +
        rows.map(r => `<button class="shcr" data-a="scp" data-v="${t}:${r.i}" style="--c:${col(t)}"><b>${esc(sn(r.p.name))}</b><span class="shq num"><u><i>PTS</i>${r.s.pts}</u><u><i>REB</i>${r.s.reb}</u><u><i>AST</i>${r.s.ast}</u></span><span class="shdt num">${[['MIN', Math.round(r.s.sec / 60)], ['FG', r.s.fgm + '/' + r.s.fga], ['3P', r.s.tpm + '/' + r.s.tpa], ['FT', r.s.ftm + '/' + r.s.fta], ['STL', r.s.stl], ['BLK', r.s.blk], ['TOV', r.s.tov || 0], ['PF', r.s.pf || 0]].map(([k, v]) => `<u><i>${k}</i>${v}</u>`).join('')}</span></button>`).join('') + '</div>';
    };
    // App: a compact box score per team. Five best scorers first, the rest behind "All players"; a tap still filters the shots and opens the full line.
    const sideApp = t => {
      const P = G.teams[t].players, st = G.st[t];
      const rows = P.map((p, i) => ({ p, i, s: st[i] })).filter(r => r.s.sec > 0 || r.s.fga > 0).sort((a, b) => b.s.pts - a.s.pts);
      const row = (r, k) => `<button class="bxr ${k >= 5 ? 'more' : ''}" data-a="scp" data-v="${t}:${r.i}" style="--c:${col(t)}"><span class="nm">${esc(sn(r.p.name))}</span><span class="num">${Math.round(r.s.sec / 60)}</span><b class="num">${r.s.pts}</b><span class="num">${r.s.reb}</span><span class="num">${r.s.ast}</span><span class="num bfg">${r.s.fgm}/${r.s.fga}</span>
        <span class="bxd">${[['FG', r.s.fgm, r.s.fga], ['3-PT', r.s.tpm, r.s.tpa], ['FT', r.s.ftm, r.s.fta]].map(([k2, m, at]) => `<span class="sl"><i>${k2}</i><b class="num">${m}/${at}</b><span class="br"><span style="width:${at ? Math.round(100 * m / at) : 0}%"></span></span><em class="num">${at ? Math.round(100 * m / at) + '%' : '&ndash;'}</em></span>`).join('')}<span class="ch">${[['STL', r.s.stl], ['BLK', r.s.blk], ['TOV', r.s.tov || 0], ['PF', r.s.pf || 0]].map(([k2, v]) => `<span><b class="num">${v}</b>${k2}</span>`).join('')}</span></span></button>`;
      return `<div class="bx" style="--c:${col(t)}"><div class="bxh"><span class="nm">Player</span><span>MIN</span><span>PTS</span><span>REB</span><span>AST</span><span>FG</span></div>${rows.map(row).join('')}${rows.length > 5 ? `<button class="bxall" data-a="bxall">All players (${rows.length})</button>` : ''}</div>`;
    };
    const marks = shots.map(x => {
      const c = col(x.t), px = Math.round(x.xy[0]), py = Math.round(x.xy[1]);
      return `<g class="mk ${x.made ? 'mkm' : 'mkx'}" data-k="${x.t}:${x.p}">` + (x.made ? `<circle cx="${px}" cy="${py}" r="7.5" fill="${c}" stroke="#fff" stroke-width="1.6"/>` : `<path d="M${px - 6} ${py - 6}l12 12m0 -12l-12 12" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`) + '</g>';
    }).join('');
    const sum = t => { const a = shots.filter(x => x.t === t), m = a.filter(x => x.made).length; return `${m}/${a.length}`; };
    {
      const nm = [S.teamName, G.teams[1 - me].label], tt = [me, 1 - me];
      return `<div class="shc app" id="shotchart" data-team="0"><div class="shcc"><div class="shcv">${courtSvg(true).replace('<g id="scMarks"></g>', `<g id="scMarks">${marks}</g>`)}</div><div class="shclg"><span><svg width="14" height="14"><circle cx="7" cy="7" r="5.5" fill="#9fb2d1" stroke="#fff" stroke-width="1.4"/></svg> Made</span><span><svg width="14" height="14"><path d="M2 2l10 10m0 -10l-10 10" stroke="#9fb2d1" stroke-width="2.4"/></svg> Missed</span></div></div>
        <div class="gteam">${[0, 1].map(k => `<button class="${k ? '' : 'on'}" data-a="scteam" data-v="${k}" style="--c:${col(tt[k])}">${tt[k] === me ? teamMono(S.teamName, 24) : crest(G.teams[tt[k]].tm, 24)}<span>${esc(nm[k])}</span></button>`).join('')}</div>
        <div class="note shnote">Tap a player to see his shots and full stats</div>
        <div class="shlist"><div class="shl0">${sideApp(me)}</div><div class="shl1">${sideApp(1 - me)}</div></div></div>`;
    }
    return `<div class="shc" id="shotchart"><div class="shcl">${side(1 - me)}</div><div class="shcc"><div class="shcc-h"><span>${esc(G.teams[1 - me].label)} <b class="num">${sum(1 - me)}</b></span><span class="note">Click a player to see his shots</span><span>${esc(S.teamName)} <b class="num">${sum(me)}</b></span></div><div class="shcv">${courtSvg(true).replace('<g id="scMarks"></g>', `<g id="scMarks">${marks}</g>`)}</div><div class="shclg"><span><svg width="14" height="14"><circle cx="7" cy="7" r="5.5" fill="#9fb2d1" stroke="#fff" stroke-width="1.4"/></svg> Made</span><span><svg width="14" height="14"><path d="M2 2l10 10m0 -10l-10 10" stroke="#9fb2d1" stroke-width="2.4"/></svg> Missed</span></div></div><div class="shcr-side">${side(me)}</div></div>`;
  }
  // App: the finished game as a sheet. Result and score by quarter on top, then Summary (player of the game, team comparison)
  // or the shot chart with every player's line. Continue stays at the bottom.
  function gameOverApp() {
    const G = S.G, L = S.L, side = mySide(), opp = 1 - side, us = G.score[side], them = G.score[opp], win = us > them, T = G.teams;
    const eff = s => s.pts + 1.2 * s.reb + 1.5 * s.ast + 2 * s.stl + 2 * s.blk - (s.fga - s.fgm) * 0.7 - (s.fta - s.ftm) * 0.5 - 1.2 * (s.tov || 0);
    let best = null;
    [side, opp].forEach(t => G.st[t].forEach((s, i) => { if (s.sec > 0 && (!best || eff(s) > best.e)) best = { t, i, s, e: eff(s) }; }));
    const oppTm = T[opp].tm || (L.teams[T[opp].idx] || {}).tm;
    // where this game sits: season record after it, or the series score in the playoffs
    let ey, ctx;
    if (G.playoff) {
      const s = LG.seriesOfUser(L), me0 = s && s.a === 0, w = s ? (me0 ? s.wa : s.wb) + (win ? 1 : 0) : 0, l = s ? (me0 ? s.wb : s.wa) + (win ? 0 : 1) : 0;
      ey = `${esc(LG.roundName(L.po.round, L.R))} &middot; Game ${s ? s.wa + s.wb + 1 : ''}`;
      ctx = s ? `<span>Series</span><b class="num">${w}-${l}</b><small>${w === l ? 'Tied' : w > l ? 'You lead' : 'You trail'}</small>` : '';
    } else {
      const r = L.rec[0], w = r.w + (win ? 1 : 0), l = r.l + (win ? 0 : 1);
      ey = `Game ${w + l} of ${L.R.games}`;
      let st = 0; for (let k = L.userGames.length - 1; k >= 0 && L.userGames[k].win === win; k--) st++; st++;
      ctx = `<span>Record</span><b class="num">${w}-${l}</b>${st >= 2 ? `<small>${win ? 'W' : 'L'}${st} streak</small>` : ''}`;
    }
    const nq = Math.max(G.qs[0].length, 4), qh = Array.from({ length: nq }, (_, k) => k < 4 ? 'Q' + (k + 1) : nq > 5 ? 'OT' + (k - 3) : 'OT');
    const qrow = (t, nm, cls) => `<div class="${cls}"><span class="tn">${nm}</span>${qh.map((_, k) => `<span>${G.qs[t][k] != null ? G.qs[t][k] : '&ndash;'}</span>`).join('')}<b>${G.score[t]}</b></div>`;
    const ab = n => esc(teamIni(n));
    const cmp = teamCmpRows(G, side, false);
    const bp = best && T[best.t].players[best.i];
    const potg = best ? `<div class="gpotg ${best.t === side ? 'me' : ''}"><span class="jw">${avatar(bp.name, bp.fromTm, 40, dp(bp), bp.pos, bp.fromSeason)}</span><div class="pn"><div class="k">${C4IC.trophy}Player of the game</div><b>${esc(sn(bp.name))}</b><small>${best.t === side ? esc(S.teamName) : esc(T[best.t].label)}</small></div>
      <div class="ps num">${[['pts', 'PTS'], ['reb', 'REB'], ['ast', 'AST']].map(([k, l]) => `<span><b>${best.s[k]}</b>${l}</span>`).join('')}</div></div>` : '';
    const IC = win ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    document.body.insertAdjacentHTML('beforeend', `<div class="modal gow"><div class="gos ${win ? 'win' : 'lose'}"><div class="grab"></div><div class="gosc">
      <div class="goh"><div class="hd"><span class="ri">${IC}</span><div><div class="ey">${ey}</div><h2>${win ? 'Win' : 'Loss'}${G.ot ? ' <em>OT</em>' : ''}</h2></div><div class="ctx">${ctx}</div></div>
        <div class="gsb"><div class="tm">${teamMono(S.teamName, 42)}<b>${esc(S.teamName)}</b></div><div class="sc num"><b class="${win ? 'w' : ''}">${us}</b><i>&ndash;</i><b class="${win ? '' : 'w'}">${them}</b></div><div class="tm">${crest(oppTm, 42)}<b>${esc(T[opp].label)}</b></div></div>
        <div class="qt num" style="--n:${nq}"><div class="qh"><span class="tn"></span>${qh.map(q => `<span>${q}</span>`).join('')}<b>T</b></div>${qrow(side, ab(S.teamName), 'me')}${qrow(opp, esc(T[opp].tm || teamIni(T[opp].label)), '')}</div></div>
      <div class="gotab"><button class="on" data-a="gotab" data-v="sum">Summary</button><button data-a="gotab" data-v="shots">Shot chart &amp; stats</button></div>
      <div class="gop" data-p="sum">${potg}<div class="gcmp"><div class="gch"><span class="me">${esc(S.teamName)}</span><span>Team stats</span><span>${esc(T[opp].label)}</span></div>${cmp}</div></div>
      <div class="gop" data-p="shots" hidden>${shotChart(G)}</div>
      </div><button class="cont" data-a="finish">Continue</button></div></div>`);
  }
  function gameOverModal() {
    if (APP) return gameOverApp();
    const G = S.G, side = mySide(), us = G.score[side], them = G.score[1 - side], win = us > them;
    const P = G.teams[side].players, st = G.st[side];
    const top = st.map((s, i) => [i, s]).sort((a, b) => b[1].pts - a[1].pts).slice(0, 3);
    // best player of the whole game, from either team: simple efficiency
    const eff = s => s.pts + 1.2 * s.reb + 1.5 * s.ast + 2 * s.stl + 2 * s.blk - (s.fga - s.fgm) * 0.7 - (s.fta - s.ftm) * 0.5 - 1.2 * (s.tov || 0);
    let best = null;
    [side, 1 - side].forEach(t => G.st[t].forEach((s, i) => { if (s.sec > 0 && (!best || eff(s) > best.e)) best = { t, i, s, e: eff(s) }; }));
    const bp = best && G.teams[best.t].players[best.i];
    const star = best ? `<div class="gostar"><div class="gos-l">Player of the game</div><div class="gos-n">${esc(sn(bp.name))}</div><div class="gos-t">${best.t === side ? esc(S.teamName) : esc(G.teams[best.t].label)}</div><div class="gos-s num"><span><b>${best.s.pts}</b>PTS</span><span><b>${best.s.reb}</b>REB</span><span><b>${best.s.ast}</b>AST</span><span><b>${best.s.stl}</b>STL</span><span><b>${best.s.blk}</b>BLK</span></div></div>` : '';
    document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="box gov"><div class="govh ${win ? 'w' : 'l'}"><div><div class="govr">${win ? 'Win' : 'Loss'}${G.ot ? ' (OT)' : ''}</div><p class="note">${G.playoff ? 'Playoffs' : 'Regular season'} vs ${esc(G.teams[1 - side].label)}</p></div><div class="govs num"><b>${us}</b><i>-</i><b>${them}</b></div></div>
      ${star || `<div class="govt">${top.map(([i, s]) => `<div class="ach"><div><b>${esc(sn(P[i].name))}</b><div class="note">${s.pts} pts, ${s.reb} reb, ${s.ast} ast</div></div></div>`).join('')}</div>`}
      <div class="eyebrow" style="margin:16px 0 8px">Shot chart</div>${shotChart(G)}
      <div class="ctrl"><button class="btn pri" data-a="finish">Continue</button></div></div></div>`);
  }
  // ---------- App dialogs (v6): icon, title, short text, full-width buttons ----------
  const sv6 = (d, f) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
  const D6 = {
    door: sv6('<path d="M14 3h5v18h-5M14 12H4M8 8l-4 4 4 4"/>'), redo: sv6('<path d="M4 12a8 8 0 1 1 2.3 5.6M4 20v-5h5"/>'),
    mail: sv6('<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>'), trash: sv6('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'), out: sv6('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>'),
    dl: sv6('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'), wifi: sv6('<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 20h.01"/>'),
    wave: sv6('<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5V4a1.5 1.5 0 0 1 3 0v6M13 9.5V5a1.5 1.5 0 0 1 3 0v6M16 10V7.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 7 7 0 0 1-6-3.4L3.8 13.6a1.5 1.5 0 0 1 2.5-1.6L7 13"/>'),
    coins: sv6('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'),
    info: sv6('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'), swap: sv6('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'), arrow: sv6('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    play: sv6('<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>', 1), x: sv6('<path d="M7 7l10 10M17 7 7 17"/>'),
    check: sv6('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), lock: sv6('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), tag: sv6('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>'),
    book: sv6('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'), bulb: sv6('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),
    shield: sv6('<path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/>'), ad: sv6('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 15l2.5-6 2.5 6M7.8 13.2h3.4M14.5 9v6h1.5a3 3 0 0 0 0-6z"/>'), pen: sv6('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'),
    cal: sv6('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), whistle: sv6('<path d="M4 12a5 5 0 0 0 9.9 1H21V9h-9.5A5 5 0 0 0 4 12z"/><path d="M14 9V6"/>'), bolt: sv6('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    medkit: sv6('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V4h6v3M12 10v7M8.5 13.5h7"/>'), bracket: sv6('<path d="M3 5h5v6H3M3 19h5v-6M8 8h4v8H8M12 12h4M16 12h5"/>'), save: sv6('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'),
    spin: sv6('<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>'), cup: sv6('<path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1.4 1.9A6 6 0 0 1 7 8V7zm11 0v1c0 .7-.1 1.3-.4 1.9A2 2 0 0 0 18 8V7z"/>', 1),
    dash: sv6('<path d="M7 12h10"/>'), fire: sv6('<path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 11 11c0-4 1-9 1-9z"/>', 1), ball: sv6('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M6 5.5c3 3 3 10 0 13M18 5.5c-3 3-3 10 0 13"/>'),
    google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>', chev: sv6('<path d="M9 6l6 6-6 6"/>'), star: sv6('<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>', 1)
  };
  function dlg6(o) {
    return `<div class="modal d6mod"><div class="d6box ${o.cls || ''}" role="dialog" aria-label="${esc(o.title.replace(/<[^>]+>/g, ''))}">${o.ic ? `<div class="ic ${o.tone || ''}">${o.ic}</div>` : ''}<h2>${o.title}</h2>${o.body ? `<p>${o.body}</p>` : ''}${o.extra || ''}<div class="acts">${o.acts}</div></div></div>`;
  }
  const btn6 = (cls, a, label, extra) => `<button class="d6btn ${cls}" data-a="${a}" ${extra || ''}>${label}</button>`;
  // The run a dialog is about (same facts as the Continue card on the home screen).
  function runCard6() {
    if (!resumable()) return '';
    const live = S.run && S.resume, st = S.stored || {}, rcomp = live ? S.runCfg && S.runCfg.comp : st.comp, stage = resumeStage();
    const nm = live ? S.teamName : st.name || S.teamName || 'My Team', from = live ? S.runCfg && S.runCfg.from : st.from, to = live ? S.runCfg && S.runCfg.to : st.to;
    const lg = COMPS[rcomp] ? COMPS[rcomp].name : '', L = live && S.L, r = L && L.rec && L.rec[0];
    const what = stage === 'draft' ? `Draft &middot; ${live && S.D ? S.D.picks.length : (st.d && st.d.round) || 0}/10 picked` : L && L.phase === 'playoffs' ? 'Playoffs' : r ? `Game ${r.w + r.l} of ${L.R.games}` : 'Season in progress';
    return `<div class="run">${teamMono(nm, 40)}<span><b>${esc(nm)}</b><span>${lg}${from ? ' &middot; ' + from + '&ndash;' + to : ''} &middot; ${what}</span></span>${r && stage !== 'draft' ? `<span class="rec num">${r.w}-${r.l}</span>` : ''}</div>`;
  }
  const closeModal = () => {
    document.querySelectorAll('.modal').forEach(m => {
      // The series card at the end of a season holds back the XP and coin reveal. Closing it any other way (Android Back) must release it too.
      if (m.querySelector('[data-a=seriesok]') && S.seriesGate) { const g = S.seriesGate; S.seriesGate = null; setTimeout(g, 0); }
      if (m.classList.contains('nmw')) S.nameSkip = true;   // the coach-name sheet closed with Back counts as "Not now"
      m.remove();
    });
    // A dialog that was open when the menu appeared (e.g. "Welcome back") held back the menu prompts; they may come now.
    if (S.screen === 'menu' && !S.prompted && S.acctReady) menuArrive();
  };
  function routeByPhase() {
    const ph = S.L.phase;
    if (['eliminated', 'champion', 'done'].includes(ph)) { S.saved = false; go('end'); } else if (ph === 'playoffs') { go('po'); seriesNews(); poSnapTake(); } else go('hub');
  }
  // Player totals at the start of the user's current playoff series, so the series card can show what each player did in it.
  // Taken only before the first game of the series (a run restored mid-series simply shows no leaders for that series).
  function poSnapTake() {
    const L = S.L, po = L.po; if (!po || L.phase !== 'playoffs') return;
    if (S.poSnap && S.poSnap.round === po.round) return;
    const s = LG.seriesOfUser(L); if (!s || s.wa + s.wb > 0) { S.poSnap = { round: po.round, agg: null }; return; }
    S.poSnap = { round: po.round, agg: L.agg.map(a => ({ g: a.g, pts: a.pts, reb: a.reb, ast: a.ast })) };
  }
  function seriesLeaders(L, ri) {
    const sn = S.poSnap; if (!sn || sn.round !== ri || !sn.agg) return '';
    const P = S.user.players, rows = L.agg.map((a, i) => { const b = sn.agg[i] || { g: 0, pts: 0, reb: 0, ast: 0 }, g = a.g - b.g; return { i, g, pts: a.pts - b.pts, reb: a.reb - b.reb, ast: a.ast - b.ast }; })
      .filter(r => r.g > 0 && P[r.i]).sort((x, y) => y.pts / y.g - x.pts / x.g).slice(0, 3);
    if (!rows.length) return '';
    const f = v => v.toFixed(1);
    return `<div class="srl"><div class="srlh"><span>Your leaders</span><span>PTS</span><span>REB</span><span>AST</span></div>${rows.map(r => `<div class="srlr"><span>${esc(shortName(P[r.i].name))}</span><b class="num">${f(r.pts / r.g)}</b><span class="num">${f(r.reb / r.g)}</span><span class="num">${f(r.ast / r.g)}</span></div>`).join('')}<div class="srln">Per game in this series</div></div>`;
  }
  // A playoff series the user just won: a short summary (games, result, who is next) before the next round.
  // Losing a series or winning the title ends the season, and the end screen tells that story.
  // After "Sim all playoffs" only the series that ended the season gets a sheet, not every round on the way.
  function markSeenPo() { const po = S.L.po; if (!po) return; const seen = S.poSeen || (S.poSeen = {}); for (let ri = 0; ri < po.round; ri++) seen[ri] = 1; }
  function seriesNews() {
    const L = S.L, po = L.po; if (!po || L.phase !== 'playoffs') return;
    const seen = S.poSeen || (S.poSeen = {}); let html = '';
    for (let ri = 0; ri < po.round; ri++) {
      if (seen[ri]) continue; seen[ri] = 1;
      const s = (po.rounds[ri] || []).find(x => x.a === 0 || x.b === 0); if (!s || !s.done || s.winner !== 0) continue;
      const nx = LG.seriesOfUser(L), nopp = nx ? (nx.a === 0 ? nx.b : nx.a) : null;
      html = seriesCard(L, s, ri, 'won', nopp != null ? `<div class="srnext">Next: <b>${LG.roundName(po.round, L.R)}</b> vs ${esc(L.teams[nopp].label)}</div>` : '', 'closemodal');
    }
    if (html) { closeModal(); document.body.insertAdjacentHTML('beforeend', html); }
  }
  // App: the series result as a bottom sheet. One row per game, the margin as a colored chip, and the series leaders with jerseys.
  const C4RS = {
    won: ['win', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', 'Series won', 'Continue'],
    lost: ['lose', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', 'Eliminated', 'See your season'],
    champ: ['champ', C4IC.trophy, 'Champions', 'Celebrate']
  };
  const C4UP = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5 9 7.5H1z" fill="currentColor"/></svg>', C4DN = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 8.5 1 2.5h8z" fill="currentColor"/></svg>';
  function seriesLeaders3(L, ri) {
    const sn = S.poSnap; if (!sn || sn.round !== ri || !sn.agg) return '';
    const P = S.user.players, rows = L.agg.map((a, i) => { const b = sn.agg[i] || { g: 0, pts: 0, reb: 0, ast: 0 }, g = a.g - b.g; return { i, g, pts: a.pts - b.pts, reb: a.reb - b.reb, ast: a.ast - b.ast }; }).filter(r => r.g > 0 && P[r.i]);
    if (!rows.length) return '';
    const cell = (k, l) => { const r = rows.slice().sort((x, y) => y[k] / y.g - x[k] / x.g)[0], p = P[r.i];
      return `<div><span class="jw">${avatar(p.name, p.fromTm, 26, dp(p), p.pos, p.fromSeason)}</span><em>${esc(g2Last(p.name))}</em><b class="num">${(r[k] / r.g).toFixed(1)}</b><span>${l}</span></div>`; };
    return `<div class="lh2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>Your leaders<small>Per game, this series</small></div><div class="ld">${cell('pts', 'Points')}${cell('reb', 'Rebounds')}${cell('ast', 'Assists')}</div>`;
  }
  function seriesSheet(L, s, ri, kind, act) {
    const opp = s.a === 0 ? s.b : s.a, w = s.a === 0 ? s.wa : s.wb, l = s.a === 0 ? s.wb : s.wa, K = C4RS[kind] || C4RS.won;
    const gl = (L.poGames || []).filter(g => g.round === ri).map((g, k) => { const m = g.us - g.them;
      return `<div class="${g.win ? 'W' : 'L'}"><span class="wl">${g.win ? 'W' : 'L'}</span><span class="g"><b>Game ${k + 1}</b><small>${s.neutral ? 'Neutral court' : g.home ? 'Home' : 'Away'}</small></span><span class="s num">${g.us}&ndash;${g.them}</span><span class="m num">${m >= 0 ? C4UP : C4DN}${Math.abs(m)}</span></div>`; }).join('');
    let nxt = '';
    if (kind === 'won') { const nx = LG.seriesOfUser(L), no = nx ? (nx.a === 0 ? nx.b : nx.a) : null;
      if (no != null) nxt = `<div class="nxt">${crest(L.teams[no].tm, 30)}<div><span>Next &middot; ${esc(LG.roundName(L.po.round, L.R))}</span><b>${clubName(L.teams[no])}</b></div></div>`; }
    return `<div class="modal c4rsw"><div class="c4rs ${K[0]}"><div class="grab"></div>
      <div class="top2"><span class="ri">${K[1]}</span><div class="tx"><div class="ey">${esc(LG.roundName(ri, L.R))}</div><h2>${K[2]}</h2><small>vs ${esc(L.teams[opp].label)}</small></div><div class="sc">${crest(L.teams[opp].tm, 30)}<b class="num">${w}<i>&ndash;</i>${l}</b></div></div>
      <div class="gr7">${gl}</div>${seriesLeaders3(L, ri)}${nxt}<button class="cont" data-a="${act}">${K[3]}</button></div></div>`;
  }
  // kind: 'won' (on to the next round), 'lost' (eliminated) or 'champ' (won the final)
  function seriesCard(L, s, ri, kind, extra, act) {
    if (APP) return seriesSheet(L, s, ri, kind, act);
    const opp = s.a === 0 ? s.b : s.a, w = s.a === 0 ? s.wa : s.wb, l = s.a === 0 ? s.wb : s.wa;
    const gl = (L.poGames || []).filter(g => g.round === ri).map((g, k) => `<div class="srg ${g.win ? 'w' : 'l'}"><span>Game ${k + 1}</span><span>${s.neutral ? 'Neutral' : g.home ? 'Home' : 'Away'}</span><b>${g.win ? 'W' : 'L'}</b><b class="num">${g.us}-${g.them}</b></div>`).join('');
    const title = kind === 'champ' ? 'Champions' : kind === 'lost' ? 'Series lost' : 'Series won';
    return `<div class="modal sresm"><div class="box sres ${kind}"><div class="eyebrow">${LG.roundName(ri, L.R)}</div>
        <div class="srt">${crest(L.teams[opp].tm, 40)}<div><h2>${title}</h2><div class="srs num">${w}-${l}</div><div class="muted">vs ${esc(L.teams[opp].label)}</div></div></div>
        <div class="srgl">${gl}</div>${seriesLeaders(L, ri)}${extra || ''}
        <div class="ctrl"><button class="btn pri" data-a="${act}">Continue</button></div></div></div>`;
  }
  // The series that ended the season (title won or knocked out), or null when the season ended without playoffs for the user.
  function lastSeries(L) {
    const po = L.po; if (!po) return null;
    if (L.phase === 'champion') { const ri = po.rounds.length - 1, s = (po.rounds[ri] || []).find(x => x.a === 0 || x.b === 0); return s ? { s, ri, kind: 'champ' } : null; }
    if (po.userOut && po.elimSeries) return { s: po.elimSeries, ri: po.elimRound, kind: 'lost' };
    return null;
  }
  const FACTS = [
    'Wilt Chamberlain scored 100 points in a single game on March 2, 1962.',
    'The 1995-96 Bulls won 72 games. The 2015-16 Warriors broke that with 73.',
    'Bill Russell won 11 championships in 13 seasons with the Celtics.',
    'Boston won eight straight titles from 1959 to 1966.',
    'Oscar Robertson averaged a triple-double for the whole 1961-62 season.',
    'The NBA added the three-point line in the 1979-80 season.',
    'The 24-second shot clock arrived in 1954 and saved the league from stalling.',
    'John Stockton leads all time in assists and steals, and it is not close.',
    'Dennis Rodman won seven straight rebounding titles from 1992 to 1998.',
    'Stephen Curry hit 402 threes in 2015-16, a record that stood far above the old one.',
    'Hakeem Olajuwon is the all-time leader in blocked shots.',
    'Kareem Abdul-Jabbar held the career scoring record for almost 39 years.',
    'Wilt Chamberlain grabbed 55 rebounds in a single game in 1960.',
    'Chamberlain averaged 50.4 points per game in 1961-62.'
  ];
  const FACTS_EL = [
    'The EuroLeague Final Four has decided the champion since 1988.',
    'Real Madrid holds the record for the most European club titles.',
    'EuroLeague games last 40 minutes, four quarters of ten.',
    'The EuroLeague three-point line sits 6.75 metres from the basket.',
    'Under FIBA rules a player fouls out on his fifth personal foul.',
    'The current format has 20 clubs and a 38-game regular season.',
    'Each club gets five team fouls per quarter before the opponent shoots bonus free throws.',
    'The game was called the European Champions Cup before it became the EuroLeague.',
    'A single bad quarter matters more in a 38-game season than in an 82-game one.'
  ];
  const simFact = { base: 0, t0: 0 };
  const SXIC = { bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1.3 1.7 1.5 2.5h5c.2-.8.7-1.7 1.5-2.5A6 6 0 0 0 12 3z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>' };
  function simPanel(L) {
    const g = L.userGames, n = g.length, r = L.rec[0], last = g.slice(-12), lg = g[n - 1];
    const pips = last.map(x => `<i class="pip ${x.win ? 'w' : 'l'}">${x.win ? 'W' : 'L'}</i>`).join('');
    const FL = S.comp === 'el' ? FACTS_EL : FACTS, fact = FL[(simFact.base + Math.floor((performance.now() - simFact.t0) / 6500)) % FL.length], opp = lg && L.teams[lg.opp];
    return `<div class="simp"><div class="simp-top"><span class="eyebrow">Simulating the season</span><span class="simp-n num">Game ${n} of ${L.R.games}</span></div>
      <div class="simp-rec led num">${r.w}<small>&ndash;</small>${r.l}</div>
      <div class="simp-bar"><div style="width:${Math.round(n / L.R.games * 100)}%"></div></div>
      <div class="simp-pips">${pips}</div>
      ${lg ? `<div class="simp-last ${lg.win ? 'w' : 'l'}"><b>${lg.win ? 'W' : 'L'}</b><span>${lg.home ? 'vs' : '@'} ${esc(opp ? opp.label : '')}</span><b class="num">${lg.us}-${lg.them}${lg.ot ? ' OT' : ''}</b></div>` : ''}
      <div class="simp-fact"><small>Did you know</small>${esc(fact)}</div></div>`;
  }
  // Phone layout: a live sim screen. It is drawn once and then only patched game by game, so the new result can slide in.
  const SIMX = { days: 0, n: 0, shown: 0, stop: false, fact: '' };
  const simFactNow = () => { const FL = S.comp === 'el' ? FACTS_EL : FACTS; return FL[(simFact.base + Math.floor((performance.now() - simFact.t0) / 6500)) % FL.length]; };
  const simPace = (r, N) => { const gp = r.w + r.l; if (!gp) return 'Tip-off'; const w = Math.round(r.w / gp * N); return `On pace for <b class="num">${w}&ndash;${N - w}</b>`; };
  const simDots = UG => { const l10 = UG.slice(-10); return Array.from({ length: 10 }, (_, j) => { const g = l10[j]; return g ? `<i class="${g.win ? 'W' : 'L'}">${g.win ? 'W' : 'L'}</i>` : '<i class="e"></i>'; }).join(''); };
  function simApp(L) {
    const r = L.rec[0], N = L.R.games, UG = L.userGames, X = SIMX; X.fact = simFactNow(); X.shown = UG.length;
    const label = X.days >= N ? 'Rest of season' : 'Next ' + X.days;
    return `<div class="c3 sx"><div class="c3sn sx-hd">
      <div class="r1"><div><div class="k">${esc(S.teamName)}</div><div class="rec num" id="sxRec">${r.w}<i>&ndash;</i>${r.l}</div></div>
        <div class="rt"><span class="sx-live"><i></i>Simulating</span><span class="gmn" id="sxGm">Game <b>${Math.min(UG.length, N)}</b> of ${N}</span></div></div>
      <div class="sx-pace" id="sxPace">${simPace(r, N)}</div>
      <div class="form"><span>Last 10</span><div class="dots" id="sxDots">${simDots(UG)}</div></div>
      <div class="sx-run"><div class="lb"><span>${label}</span><b class="num" id="sxCnt">${X.n} / ${X.days}</b></div><div class="prog"><i id="sxBar" style="width:${X.days ? 100 * X.n / X.days : 0}%"></i></div></div></div>
      <div class="sx-eb">Latest results</div>
      <div class="c3gl sx-feed" id="sxFeed">${UG.slice(-4).reverse().map(g => c3Row(L, g)).join('') || '<div class="sx-wait">First result coming up&hellip;</div>'}</div>
      <div class="sx-fact"><span class="ic">${SXIC.bulb}</span><div><small>Did you know</small><span id="sxFact">${esc(X.fact)}</span></div></div>
      <button class="d6btn sx-stop" data-a="simstop">${SXIC.stop}Stop here</button></div>`;
  }
  function simUpd(L) {
    const r = L.rec[0], N = L.R.games, UG = L.userGames, X = SIMX, $ = id => document.getElementById(id);
    if (!$('sxRec')) { app.innerHTML = simApp(L); return; }
    $('sxRec').innerHTML = `${r.w}<i>&ndash;</i>${r.l}`; $('sxGm').innerHTML = `Game <b>${Math.min(UG.length, N)}</b> of ${N}`;
    $('sxPace').innerHTML = simPace(r, N); $('sxDots').innerHTML = simDots(UG);
    $('sxCnt').textContent = `${X.n} / ${X.days}`; $('sxBar').style.width = (X.days ? 100 * X.n / X.days : 0) + '%';
    const feed = $('sxFeed');
    if (UG.length > X.shown) {
      const w = feed.querySelector('.sx-wait'); if (w) w.remove();
      UG.slice(X.shown).forEach(g => feed.insertAdjacentHTML('afterbegin', c3Row(L, g, 'sx-in')));
      X.shown = UG.length; while (feed.children.length > 4) feed.lastElementChild.remove();
    }
    const f = simFactNow(); if (f !== X.fact) { X.fact = f; $('sxFact').textContent = f; }
  }
  function chunkSim(days) {
    const L = S.L; let n = 0;
    simFact.base = Math.floor(Math.random() * FACTS.length); simFact.t0 = performance.now();
    SIMX.days = Math.min(days, L.R.games - L.day); SIMX.n = 0; SIMX.stop = false;
    const draw = () => { if (APP) { SIMX.n = n; simUpd(L); } else app.innerHTML = simPanel(L); };
    const step = () => {
      if (S.screen !== 'sim') return;
      if (SIMX.stop) { go('hub'); return; }
      if (n < days && L.phase === 'season') { Core.quick(S.SE); n++; }
      if (n < days && L.phase === 'season') { draw(); setTimeout(step, APP ? 95 : 85); } else { if (APP) { draw(); setTimeout(() => { if (S.screen === 'sim') go('hub'); }, 450); } else go('hub'); }
    };
    S.screen = 'sim'; if (APP) { app.innerHTML = ''; } draw(); window.scrollTo(0, 0); setTimeout(step, APP ? 200 : 85);
  }
  function locked() { if (APP) { toast('Locked. Call a timeout to make changes.'); return; } const el = document.getElementById('alerts'); if (el) { el.insertAdjacentHTML('beforeend', '<div class="banner">Locked. You can make changes at quarter breaks or by calling a timeout.</div>'); } }

  // ---------- actions ----------
  const ACTIONS = {
    bxall() { const root = document.getElementById('shotchart'); if (!root) return; const open = !root.classList.contains('bxopen'); root.classList.toggle('bxopen', open); root.querySelectorAll('.bxall').forEach(b => { const n = b.closest('.bx').querySelectorAll('.bxr').length; b.textContent = open ? 'Show fewer' : `All players (${n})`; }); },
    gotab(d) { const v = d.v; document.querySelectorAll('.gotab button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); document.querySelectorAll('.gop').forEach(p => { p.hidden = p.dataset.p !== v; }); const c = document.querySelector('.gosc'); if (c) c.scrollTop = 0; },
    nameskip() { S.nameSkip = true; closeModal(); },
    namechange() { nameSheet(false); },
    async namesave() {
      const inp = document.getElementById('nmIn'), b = document.getElementById('nmSave'), h = document.getElementById('nmHint'); if (!inp || !b) return;
      const c = nameLocal(inp.value); if (!c.ok) return;
      b.disabled = true; b.textContent = 'Saving...';
      const fail = m => { h.textContent = m; document.getElementById('nmHintW').classList.add('bad'); b.textContent = 'Save name'; b.disabled = false; };
      try {
        const r = await api('/api/me', { method: 'POST', body: JSON.stringify({ op: 'name', name: c.name }) });
        S.acct.name = r.name; S.acct.nameSet = true; closeModal(); ranksReset(); renderAcct(); render(); toast('Coach name saved');
      } catch (e) {
        const er = e && e.code;
        if (er === 'wait') return fail(`You can change your name again in ${Math.max(1, Math.ceil((e.body.wait || 3600) / 3600))} h.`);
        fail(NAME_ERR[er] || 'Could not save the name. Check your connection and try again.');
      }
    },
    home() {
      if (S.screen === 'loading' || S.screen === 'menu') return; if (S.screen === 'game') { locked(); return; }
      if (APP && ['draft', 'prep', 'coach', 'hub', 'trade', 'po'].includes(S.screen)) { askLeave(); return; }
      go('menu');
    },
    leaverun() { closeModal(); S.sheet = null; if (['draft', 'prep', 'coach', 'hub', 'trade', 'po'].includes(S.screen)) S.resume = S.screen === 'trade' ? 'hub' : S.screen; go('menu'); },
    async resumerun() {
      if (S.run && S.resume && S.D) {
        // the menu may have been switched to another league, era or mode since the run was left: put the run's own settings back
        const rc = S.runCfg, r = S.resume;
        if (rc && (rc.comp !== S.comp || rc.from !== S.from || rc.to !== S.to || rc.hard !== S.hard)) {
          if (S.restoring) return; S.restoring = true;
          try { S.comp = rc.comp; await ensureData(); } finally { S.restoring = false; }
          S.from = rc.from; S.to = rc.to; S.hard = rc.hard; setPool(); loadProfile(true);
        }
        S.resume = null; go(r); return;
      }
      if (storedUsable()) restoreRun();
    },
    profile() { if (S.screen === 'game') { locked(); return; } if (S.screen !== 'profile') S.back = S.screen; go('profile'); },
    ptab(d) { S.ptab = ['ach', 'mine'].includes(d.v) ? d.v : 'shop'; render(); window.scrollTo(0, 0); },
    atier(d) { S.atier = Math.max(1, Math.min(4, +d.v || 1)); render(); },
    profback() { go(S.back && S.back !== 'profile' ? S.back : 'menu'); },
    shopbuy(d) {
      const it = PG.byId[d.i], p = S.prog; if (!it || !p || it.price == null) return;
      closeModal();
      if (APP) {
        const slot = (PG.SLOTS || []).find(x => x.id === it.slot), what = slot ? slot.name + (slot.hint ? ' &middot; ' + esc(slot.hint) : '') : '';
        if (p.coins < it.price) { document.body.insertAdjacentHTML('beforeend', dlg6({ ic: D6.coins, tone: 'o', title: 'Not enough coins', body: `${esc(it.name)} costs <b>${it.price}</b>. You have <b>${p.coins}</b>, so you need <b>${it.price - p.coins}</b> more.`, extra: '<p class="sm">Every finished season pays coins. Hard mode, titles and achievements pay more.</p>', acts: btn6('pri', 'poorplay', D6.play + 'Play a season') + btn6('ghost', 'closemodal', 'Close') })); return; }
        document.body.insertAdjacentHTML('beforeend', dlg6({ title: `Buy ${esc(it.name)}?`, body: what, extra: `<div class="buypv">${shopCard6(it, 'pv')}</div><div class="ledger"><div><span>Your coins</span><b class="num">${COIN}${p.coins}</b></div><div class="neg"><span>Price</span><b class="num">&minus;${it.price}</b></div><div><span>Left after</span><b class="num">${COIN}${p.coins - it.price}</b></div></div>`, acts: btn6('pri', 'shopbuyok', 'Buy and equip', `data-i="${it.id}"`) + btn6('ghost', 'closemodal', 'Cancel') }));
        return;
      }
      document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="box buyc"><h2>Buy ${esc(it.name)}?</h2>
        <div class="buyprev">${itemPreview(it)}</div><p class="note">${esc(it.desc)}</p>
        <div class="buyline"><span>Price</span><b>${COIN}${it.price}</b></div><div class="buyline"><span>Coins after</span><b>${COIN}${p.coins - it.price}</b></div>
        <div class="ctrl"><button class="btn" data-a="closemodal">Cancel</button><button class="btn pri" data-a="shopbuyok" data-i="${it.id}">Buy</button></div></div></div>`);
    },
    async shopbuyok(d) { closeModal(); await shopOp('buy', d.i); },
    async shopequip(d) { await shopOp('equip', d.i); },
    // Android app: Google gives the app an ID token natively (the web redirect flow is not allowed inside a WebView); the server verifies it.
    async nativelogin() {
      try {
        const SL = window.Capacitor.registerPlugin('SocialLogin');
        const cfg = await (await fetch('/api/auth/native')).json();
        await SL.initialize({ google: { webClientId: cfg.clientId } });
        const r = await SL.login({ provider: 'google', options: {} });
        const idToken = r && r.result && r.result.idToken;
        if (!idToken) throw new Error('no token');
        const r2 = await api('/api/auth/native', { method: 'POST', body: JSON.stringify({ idToken }) });
        devKey(r2 && r2.device);
        await initAccount();
        // back to a clean home screen: close every sheet and overlay, whatever page the sign-in started from
        closeModal(); S.sheet = null;
        if (S.screen !== 'game' && S.screen !== 'draft') go('menu'); else refreshSheet();
      } catch (e) {
        // The header hint is hidden on phones, so say it in a dialog, with the reason when the plugin gives one.
        const why = String((e && (e.message || e.errorMessage || e.code)) || e || '').slice(0, 300);
        document.body.insertAdjacentHTML('beforeend', APP ? dlg6({ ic: D6.wifi, tone: 'r', title: 'Sign-in failed', body: 'Google sign-in did not complete. Check your connection and try again.', extra: why ? `<p class="why">${esc(why)}</p>` : '', acts: btn6('pri', 'nativelogin', 'Try again') + btn6('ghost', 'closemodal', 'Play as guest') })
          : `<div class="modal"><div class="box"><h2>Sign-in failed</h2><p class="note">Google sign-in did not complete. Try again in a moment.</p>${why ? '<p class="note">' + esc(why) + '</p>' : ''}<div class="ctrl"><button class="btn pri" data-a="closemodal">Close</button></div></div></div>`);
      }
    },
    ctab(d) { S.ctab = d.v; render(); window.scrollTo(0, 0); },
    htab(d) { S.htab = d.v; render(); window.scrollTo(0, 0); },
    hsheet(d) { if (!['hub', 'po', 'end'].includes(S.screen)) return; S.sheet = d.v ? 'h_' + d.v : null; refreshSheet(); renderTabs(); },
    lview(d) { S.lview = d.v; S.lsel = null; try { localStorage.setItem('ps_lview', d.v); } catch (e) { } render(); },
    lnsel(d) {
      const i = +d.i;
      if (S.lsel == null || S.lsel === i) { S.lsel = S.lsel === i ? null : i; render(); return; }
      const a = S.lsel; S.lsel = null;
      if (!lineupSwap(a, i)) S.lsel = i;   // two bench players: select the new one instead
      render();
    },
    pickstarter(d) { S.pickK = +d.k; S.sheet = 'starter'; refreshSheet(); },
    setstarter(d) {
      const k = S.pickK, v = +d.i, plan = S.plan, cur = plan.starters.indexOf(v);
      if (cur >= 0 && cur !== k) plan.starters[cur] = plan.starters[k];
      plan.starters[k] = v; S.sheet = null; render();
    },
    minstep(d, e) { if (S.holdSkip) { S.holdSkip = false; return; } stepMin(+d.i, +d.d); },
    navtab(d) { if (S.screen === 'game') return; go(d.v); },
    account() { S.sheet = 'account'; refreshSheet(); },
    traits() { S.sheet = 'traits'; refreshSheet(); },
    squad() { S.sheet = 'squad'; refreshSheet(); },
    sheetclose() { S.sheet = null; refreshSheet(); },
    noop() { },
    acctrules() { S.sheet = null; refreshSheet(); ACTIONS.rules(); },
    acctlogout() { S.sheet = null; refreshSheet(); if (APP) ACTIONS.asklogout(); else ACTIONS.logout(); },
    acctname() { S.sheet = null; refreshSheet(); ACTIONS.namechange(); },
    achopen() { S.sheet = null; refreshSheet(); if (S.screen !== 'ach') S.achBack = S.screen; go('ach'); window.scrollTo(0, 0); },
    achback() { go(S.achBack && S.achBack !== 'ach' ? S.achBack : 'menu'); },
    acctdel() { S.sheet = null; refreshSheet(); ACTIONS.delacct(); },
    rk(d) { S.rk = d.v; render(); window.scrollTo(0, 0); },
    lbfirst() { lbOf().err = false; lbLoad('first'); },
    lbmore() { lbLoad('more'); },
    // App: ten at a time; fetch the next page from the server only when the loaded rows run out.
    async lbnext() { const lb = lbOf(), show = S.lbShow || 10; if (lb.rows.length < show + 10 && lb.total != null && lb.start + lb.rows.length < lb.total) { S.lbShow = show + 10; await lbLoad('more'); } else { S.lbShow = show + 10; const y = window.scrollY; render(); window.scrollTo(0, y); } },
    lbprev() { lbLoad('prev'); },
    lbjump() { lbLoad('me'); },
    mymore() { const my = myOf(); my.err = false; myLoad(my.loaded); },
    msort(d) { S.msort = d.v === 'best' ? 'best' : 'recent'; render(); },
    rules() {
      if (APP) {
        const R = [[D6.spin, 'Draft', `Ten times, spin a random team and season from your chosen era and take one player from that roster. Every position (PG, SG, SF, PF, C) needs exactly two players. Versatile players can fill more than one position. You get 1 free re-spin${AD_BONUS ? ', and up to 2 more by watching an ad' : ''}. Hard mode hides stats and overalls, with one Scout to reveal a full roll.`],
          [D6.cal, 'Season', `${RL().games} games against ${RL().teams - 1} strong historical rosters from the same era${S.comp === 'el' ? ' (EuroLeague rules: 40-minute games, five fouls to foul out, one table of 20 clubs)' : ''}. You coach games possession by possession. Play pauses at the end of each quarter and when the opponent goes on a run or your player picks up a fifth foul.`],
          [D6.whistle, 'Coaching', 'Starting five, target minutes, tempo, offense and defense. During a game you can change things at quarter breaks and during timeouts: substitutions, tactics, feeding the ball to a player, doubling a star. Timeouts also restore energy and stop runs. Players tire and foul out.'],
          [D6.bolt, 'Moments', "When you coach a game step by step, play pauses a few times: a matchup duel in each half, and a coach's call in a close finish, in overtime, after a long scoring drought or when the opponent goes on a big run. A player on a hot streak or in early foul trouble also gets a decision. The right read is worth about a point a moment, a guess is worth nothing, and skipping costs nothing. Quick sims have no moments."],
          [D6.medkit, 'Injuries', 'Now and then one of your players is hurt for one to three games, never more than one at a time. He sits out in quick sims and coached games alike, and the rotation covers for him.'],
          [D6.swap, 'Trades', `Until game 55 you can make one trade from the hub${AD_BONUS ? ' (one more by watching an ad)' : ''}: choose a player to give up and pick one of three offers of similar quality from your era. The new player takes the old one's minutes and spot. A trade cannot be undone.`],
          [D6.bracket, 'Playoffs', S.comp === 'el' ? 'The top eight of the table play best-of-five quarterfinals, then the Final Four: two single-game semifinals and the final on neutral ground.' : 'Top eight in each conference, best-of-seven series up to the Finals.'],
          [D6.coins, 'Progress', 'Each finished season earns XP and coins. Levels give more coins, and coins buy cosmetics in the shop (court, card frame, title, name color). Cosmetics only change how the game looks.'],
          [D6.save, 'Saving', 'Results, achievements, XP and coins are saved only when you are signed in with Google. Guests play normally, but nothing is saved. We store your first name and last initial, your Google account ID, your finished seasons and your progress, nothing else.']];
        document.body.insertAdjacentHTML('beforeend', `<div class="modal d6mod bottom"><div class="d6sheet" role="dialog" aria-label="Rules"><div class="grab"></div><div class="hd"><h2>Rules</h2><button class="x" data-a="closemodal" aria-label="Close">${D6.x}</button></div>
          <div class="bd">${R.map(r => `<div class="d6rule"><span class="ic">${r[0]}</span><div><b>${r[1]}</b><p>${r[2]}</p></div></div>`).join('')}<p class="d6foot">Perfect Season is an independent fan game. It is not affiliated with, endorsed by or sponsored by the NBA, Euroleague Basketball, or any league, team or player.</p></div>
          <div class="ft"><button class="d6btn ghost" data-a="privacy">${D6.shield}Privacy</button><button class="d6btn pri" data-a="closemodal">Got it</button></div></div></div>`);
        return;
      }
      document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="box"><h2>Rules</h2>
      <p><b>Draft.</b> Ten times, spin a random team and season from your chosen era and take one player from that roster. Every position (PG, SG, SF, PF, C) needs exactly two players. Versatile players can fill more than one position. You get 1 free re-spin${AD_BONUS ? ', and up to 2 more by watching an ad' : ''}. Hard mode hides stats and overalls, with one Scout to reveal a full roll.</p>
      <p><b>Season.</b> ${RL().games} games against ${RL().teams - 1} strong historical rosters from the same era${S.comp === 'el' ? ' (EuroLeague rules: 40-minute games, five fouls to foul out, one table of 20 clubs)' : ''}. You coach games possession by possession. Play pauses at the end of each quarter and when the opponent goes on a run or your player picks up a fifth foul.</p>
      <p><b>Coaching.</b> Starting five, target minutes, tempo, offense and defense. During a game you can change things at quarter breaks and during timeouts: substitutions, tactics, feeding the ball to a player, doubling a star. Timeouts also restore energy and stop runs. Players tire and foul out.</p>
      <p><b>Moments.</b> When you coach a game step by step, play pauses a few times: a matchup duel in each half, and a coach's call in a close finish, in overtime, after a long scoring drought or when the opponent goes on a big run. A player on a hot streak or in early foul trouble also gets a decision: feed him or spread the ball, sit him or ride the risk. The right read is worth about a point a moment, a guess is worth nothing, and skipping costs nothing. Quick sims have no moments.</p>
      <p><b>Injuries.</b> Now and then one of your players is hurt for one to three games, never more than one at a time. He sits out in quick sims and coached games alike, and the rotation covers for him.</p>
      <p><b>Trades.</b> Until game 55 you can make one trade from the hub${AD_BONUS ? ' (one more by watching an ad)' : ''}: choose a player to give up and pick one of three offers of similar quality from your era. The new player takes the old one's minutes and spot. A trade cannot be undone.</p>
      <p><b>Playoffs.</b> ${S.comp === 'el' ? 'The top eight of the table play best-of-five quarterfinals, then the Final Four: two single-game semifinals and the final on neutral ground.' : 'Top eight in each conference, best-of-seven series up to the Finals.'}</p>
      <p><b>Progress.</b> Each finished season earns XP and coins. Levels give more coins, and coins buy cosmetics in the shop (court, card frame, title, name color). Cosmetics only change how the game looks.${AD_BONUS ? ' Two optional ads can give one extra re-spin in the draft and one extra trade in a season.' : ''}</p>
      <p><b>Saving.</b> Results, achievements, XP and coins are saved only when you are signed in with Google. Guests play normally, but nothing is saved. We store your first name and last initial, your Google account ID, your finished seasons and your progress, nothing else.</p>
      <p class="rulesnote">Perfect Season is an independent fan game. It is not affiliated with, endorsed by or sponsored by the NBA, Euroleague Basketball, or any league, team or player.</p>
      <div class="rulesacts">${APP ? '<button class="btn sm" data-a="tipsreset">Show tips again</button>' : ''}${window.Ads && Ads.privacyNeeded && Ads.privacyNeeded() ? '<button class="btn sm" data-a="adprivacy">Ad privacy choices</button>' : ''}<button class="btn sm" data-a="delacct">Delete my account and data</button>${APP?'<button class="plink" data-a="privacy">Privacy policy</button>':'<a href="/privacy" target="_blank" rel="noopener">Privacy policy</a>'}</div>
      <div class="ctrl"><button class="btn pri" data-a="closemodal">Close</button></div></div></div>`);
    },
    closemodal() { closeModal(); },
    seriesok() { closeModal(); const g = S.seriesGate; S.seriesGate = null; if (g) g(); },
    acctprivacy() { S.sheet = null; refreshSheet(); ACTIONS.privacy(); },
    async privacy() {
      if (document.querySelector('.modal')) closeModal();
      document.body.insertAdjacentHTML('beforeend', '<div class="modal"><div class="box pvbox"><div class="pvb"><p class="note">Loading...</p></div><div class="ctrl"><button class="btn pri" data-a="closemodal">Close</button></div></div></div>');
      let h = '<p class="note">Could not load the privacy policy. Check your connection and try again.</p>';
      try {
        const r = await fetch('/privacy.html', { cache: 'no-cache' });
        if (r.ok) {
          const m = (await r.text()).match(/<main>([\s\S]*?)<\/main>/i);
          if (m) h = m[1].replace(/<a class="back"[\s\S]*?<\/a>/i, '');
        }
      } catch (e) { }
      const el = document.querySelector('.pvb'); if (el) el.innerHTML = h;
    },
    preset(d) { S.from = +d.f; S.to = +d.t; setPool(); updateRangeUI(); const a = document.getElementById('rf'), b = document.getElementById('rt'); if (a) { a.value = S.from; b.value = S.to; } },
    async comp(d) {
      if (S.comp === d.v || S.starting || S.compBusy) return;
      // The tab lights up at once; the screen redraws when the league's players are ready, with the cached leaderboard (fresh data follows).
      document.querySelectorAll('#comps button').forEach(b => b.classList.toggle('on', b.dataset.v === d.v));
      S.compBusy = true;
      try { S.comp = d.v; await ensureData(); } finally { S.compBusy = false; }
      S.from = CF().from; S.to = CF().to; setPool(); S.board = []; S.runs = []; loadProfile(true); render();
    },
    hard(d) { S.hard = d.v === '1'; if (APP && document.querySelector('.am2')) setTimeout(updateRangeUI, 0); document.querySelectorAll('.mode').forEach((m, i) => m.classList.toggle('on', (i === 1) === S.hard)); if (APP) { S.modeShown = true; const el = document.getElementById('modeinfo'); if (el) el.textContent = MODE_TXT[S.hard ? 1 : 0]; } },
    async start(d) {
      setPool(); if (S.pool.length < MIN_POOL || S.starting) return;
      // The account check runs when the app opens. A draft started before it finished would be a guest draft (never saved,
      // no XP), so wait for it first (a few seconds at most).
      if (S.acctReady && !S.acctChecked) {
        S.starting = true; startBusy(true);
        await Promise.race([S.acctReady, new Promise(r => setTimeout(r, 8000))]);
        // App with a saved device key but no account yet (the first check failed on a weak connection): try once more.
        if (!S.acct && NATIVE && devKey()) await Promise.race([initAccount().catch(() => { }), new Promise(r => setTimeout(r, 8000))]);
        S.acctChecked = true; S.starting = false; startBusy(false);
        if (S.screen !== 'menu') return;
      }
      // A finished season that could not be sent earlier goes first, so the new draft never replaces it unsent.
      if (!S.run && !S.stored) readStored();
      if (S.stored && S.stored.done) { S.starting = true; startBusy(true); try { await flushDone(); } finally { S.starting = false; startBusy(false); } if (S.screen !== 'menu') return; }
      if (resumable() && !(d && d.force)) {
        if (!document.querySelector('.modal')) document.body.insertAdjacentHTML('beforeend', APP ? dlg6({ ic: D6.redo, tone: 'o', title: 'Start a new draft?', body: 'Your unfinished run will be <b>replaced</b> and cannot be resumed.', extra: runCard6(), acts: btn6('pri', 'closemodal', 'Keep my run') + btn6('ghost', 'start', 'Start new draft', 'data-force="1"') })
          : '<div class="modal"><div class="box"><h2>Start a new draft?</h2><p>Your unfinished run will be replaced and cannot be resumed.</p><div class="ctrl"><button class="btn pri" data-a="closemodal">Keep it</button><button class="btn" data-a="start" data-force="1">Start new</button></div></div></div>');
        return;
      }
      closeModal(); clearRun(); S.restoreMsg = null; newDraft(); S.D.refs = [];
      S.runCfg = { comp: S.comp, hard: S.hard, from: S.from, to: S.to };
      T('draft_start', { comp: S.comp, mode: S.hard ? 'hard' : 'normal', era: S.from + '-' + S.to });
      if (S.acct) {                               // signed in: the draft lives on the server so results can be verified
        S.starting = true; startBusy(true);
        try {
          const r = await api('/api/draft', { method: 'POST', body: JSON.stringify({ op: 'start', comp: S.comp, hard: S.hard, from: S.from, to: S.to, ver: Core.VERSION }) });
          S.D.id = r.id;
        } catch (e) {
          S.starting = false; startBusy(false); S.D = null;
          const msg = e && e.status === 409 ? 'A new version of the game is available. Reload the page to continue.' : e && e.status === 429 ? 'Too many drafts started. Try again in a little while.' : 'Could not start the draft. Try again.';
          const el = document.getElementById('startErr'); if (el) el.textContent = msg; else alert(msg);
          return;
        }
        S.starting = false; startBusy(false);
      }
      S.run = 'draft'; go('draft');
    },
    spin() { doSpin(false); },
    respin() { doSpin(true); },
    async bonusspin() {
      if (!AD_BONUS) return;
      const D = S.D; if (D.phase !== 'choose' || D.skips > 0 || (D.bonus || 0) >= Core.MAX_BONUS_SPINS || D.busy) return;
      D.busy = true;
      // The bonus is claimed from the server as soon as the ad reports the reward (it may still be on screen), so when the player
      // closes the ad the reel starts at once and the new team arrives while it turns.
      let bonusP = null;
      const earn = () => {
        if (bonusP) return;
        bonusP = D.id ? api('/api/draft', { method: 'POST', body: JSON.stringify({ op: 'bonus', id: D.id }) }).then(r => { D.skips = Core.MAX_SKIPS + (r.bonus || 0) - r.skips; D.bonus = r.bonus || 1; })
          : Promise.resolve().then(() => { D.skips++; D.bonus = (D.bonus || 0) + 1; });
        bonusP.catch(() => { });
      };
      let ok = false;
      try { ok = await Ads.rewarded('You get one extra re-spin when this ends.', earn); } catch (e) { ok = false; }
      D.busy = false;
      if (!ok) { render(); return; }
      earn();
      if (S.D !== D || D.phase !== 'choose') { render(); return; }
      doSpin(true, bonusP);   // the reward spins a new team right away
    },
    async bonustrade() {
      if (!AD_BONUS) return;
      if (S.adBusy) return; S.adBusy = true;
      try { if (await Ads.rewarded('You get one extra trade when this ends.')) Core.bonusTrade(S.SE); } catch (e) { }
      S.adBusy = false; render();
    },
    scout() { const D = S.D; if (D.scouts > 0 && D.cur) { D.scouts--; D.scoutedId = D.cur.id; render(); } },
    sel(d) {
      const D = S.D, p = D.cur.players[+d.i]; if (D.picks.some(x => x.name === p.name) || !E.canAdd(D.picks, p)) return;
      D.mv = null; D.sel = +d.i; const fp = fitPositions(p), main = String(p.elig || p.pos || '').split(',')[0];
      D.selPos = null; D.selSlot = null; render();
    },
    startplace() { const D = S.D; if (D.sel == null || D.phase !== 'choose') return; D.placing = true; render(); },
    cancelplace() { S.D.placing = false; render(); },
    lyrtoggle() { const D = S.D; if (D.phase !== 'choose') return; D.layerMin = !D.layerMin; render(); },
    pickat(d) { const D = S.D; if (D.sel == null || D.phase !== 'choose') return; if (fitPositions(D.cur.players[D.sel]).includes(d.v)) { D.selPos = d.v; D.selSlot = +d.k || 0; ACTIONS.confirm(); } },
    report() { S.sheet = 'report'; refreshSheet(); },
    mvsel(d) { const D = S.D, i = +d.i; if (!D.picks[i] || D.busy) return; D.mv = i; D.mvMsg = null; render(); },
    mvwhy(d) {
      const D = S.D, a = D.mv, b = +d.i; if (a == null || !D.picks[b]) return;
      const as = E.assign(D.picks), A = D.picks[a], B = D.picks[b];
      D.mvMsg = `<b>${esc(A.name)}</b> can play ${as[b]}, but <b>${esc(B.name)}</b> cannot play ${as[a]}, so they cannot swap. Move ${esc(sn(B.name))} somewhere else first, or ${APP ? 'tap' : 'click'} ${esc(sn(A.name))} again to cancel.`;
      render();
    },
    mvcancel() { S.D.mv = null; S.D.mvMsg = null; render(); },
    mvto(d) { if (S.D.mv != null) courtMove(S.D.mv, d.v, null, +d.k || 0); },
    mvswap(d) { if (S.D.mv != null) courtMove(S.D.mv, null, +d.i); },
    place(d) { const D = S.D; if (D.sel == null) return; if (fitPositions(D.cur.players[D.sel]).includes(d.v)) { D.selPos = d.v; D.selSlot = +d.k || 0; render(); } },
    async confirm() {
      const D = S.D; if (D.sel == null || D.phase !== 'choose' || D.busy) return;
      const i = D.sel, pos = D.selPos || null, np = Core.makePick(D.picks, D.cur, i, pos);
      if (!np) return;
      if (D.busy) return;
      let seed = null, spun = false;
      if (D.id) {
        D.busy = true; D.pend = { i, pos }; persist();
        const body = JSON.stringify({ op: 'pick', id: D.id, i, pos, ...(D.dirty ? { arr: E.assign(D.picks) } : {}) });
        // The player goes onto the court right away while the server confirms the pick (a "ghost" that the saved snapshot
        // ignores); the real pick below replaces it with exactly the same placement.
        const keep = D.slot ? D.slot.slice() : [], want0 = D.selPos ? (D.selSlot || 0) : 9;
        let settle; D.pickWait = new Promise(r => { settle = r; });
        D.ghost = { slot: keep }; normSlots(D); D.picks.push(np); D.slot.push(want0); normSlots(D);
        D.sel = null; D.placing = false; D.layerMin = false; D.phase = 'idle'; render();
        const undo = () => { D.picks.pop(); D.slot = keep; D.ghost = null; D.phase = 'choose'; D.sel = i; D.reel = D.cur; };
        try { const r = await api('/api/draft', { method: 'POST', body }); if (r.done) seed = r.seed; }
        catch (e) { undo(); D.pend = null; D.pickWait = null; settle(false); return draftError(e); }
        D.picks.pop(); D.slot = keep; D.ghost = null;
        D.busy = false; D.pend = null; D.pickWait = null;
        spun = D.phase === 'spinning';   // the next spin already started while this pick was confirmed
        setTimeout(() => settle(true), 0);   // let the pick below land first
      }
      (D.refs || (D.refs = [])).push([D.cur.id, i]);
      const want = D.selPos ? (D.selSlot || 0) : 9;   // the spot he was put on (court or bench); none chosen: the first free one
      normSlots(D); D.picks.push(np); D.slot.push(want); normSlots(D); D.selPos = null; D.selSlot = null; D.dirty = false; D.mv = null; D.placing = false; D.layerMin = false;
      D.round++; D.sel = null; D.cur = null;
      if (!spun) { D.phase = 'idle'; D.reel = null; }
      if (D.round >= 10) {
        S.revealed = true; S.seed = D.id ? seed : newSeed();
        S.user = E.userTeam(D.picks, S.teamName); S.plan = E.defaultPlan(S.user, RL()); S.plan.starters = (D.arranged && courtFive(D)) || appBestFive(S.user.players);
        S.run = 'prep'; go('prep'); T('draft_done', { comp: S.comp });
      } else render();
    },
    async logout() { closeModal(); devKey(null); try { await api('/api/auth/logout', { method: 'POST', body: '{}' }); } catch (e) { } if ((S.D && S.D.id && S.run) || (S.stored && S.stored.d.id)) { clearRun(); S.D = null; } S.acct = null; S.prog = null; S.runs = []; applyCosmetics(); renderAcct(); render(); },
    poorplay() { closeModal(); go('menu'); },
    asklogout() { closeModal(); document.body.insertAdjacentHTML('beforeend', dlg6({ ic: D6.out, tone: 'b', title: 'Sign out?', body: 'Your seasons stay saved on your account. Sign in again any time to pick up where you left off.', acts: btn6('pri', 'logout', 'Sign out') + btn6('ghost', 'closemodal', 'Cancel') })); },
    // App: two steps before anything is deleted.
    delacct1() { if (!S.acct) return; closeModal(); document.body.insertAdjacentHTML('beforeend', dlg6({ ic: D6.trash, tone: 'r', title: 'Delete your account?', body: 'This removes your coach name, <b>every saved season</b>, your XP, coins, items and achievements.', extra: `<div class="note r">${D6.info}This cannot be undone.</div>`, acts: btn6('dang', 'delacct2', 'Delete everything') + btn6('ghost', 'closemodal', 'Cancel') })); },
    delacct2() { if (!S.acct) return; closeModal(); document.body.insertAdjacentHTML('beforeend', dlg6({ ic: D6.trash, tone: 'r', title: 'Are you sure?', body: 'Last check. Your account and everything in it will be <b>gone for good</b>. We cannot bring it back.', extra: `<div class="typed"><small>Account to delete</small>${esc(S.acct.name)}</div>`, acts: btn6('dang', 'delacct', 'Yes, delete my account', 'data-ok="1"') + btn6('', 'closemodal', 'Keep my account') })); },
    async delacct(d) {
      if (!S.acct) return;
      if (APP && !(d && d.ok)) return ACTIONS.delacct1();
      closeModal();
      if (!APP && !window.confirm('Delete your account and all saved seasons? This cannot be undone.')) return;
      try { await api('/api/me', { method: 'DELETE' }); } catch (e) { return; }
      devKey(null);
      if ((S.D && S.D.id && S.run) || (S.stored && S.stored.d.id)) { clearRun(); S.D = null; }
      S.acct = null; S.prog = null; S.runs = []; ranksReset(); applyCosmetics(); renderAcct(); render();
    },
    stand(d) { S.standAll = d.v === '1'; render(); },
    statsort(d) { S.statSort = d.v; refreshSheet(); },
    tempo(d) { if (S.screen === 'game' && !canCoach()) return locked(); S.plan.tempo = d.v; refreshCoach(); },
    off(d) { if (S.screen === 'game' && !canCoach()) return locked(); S.plan.off = d.v; refreshCoach(); },
    def(d) { if (S.screen === 'game' && !canCoach()) return locked(); S.plan.def = d.v; refreshCoach(); },
    auto(d) { if (S.screen === 'game' && !canCoach()) return locked(); S.plan.auto = d.v; refreshCoach(); },
    applyrec() {
      if (S.screen === 'game' && !canCoach()) return locked();
      const F = fitOf(); if (!F) return;
      if (F.best.off) S.plan.off = F.best.off; else if (F.fit[S.plan.off] && F.fit[S.plan.off].gain < 0) S.plan.off = 'balanced';
      if (F.best.def) S.plan.def = F.best.def; else if (F.fit[S.plan.def] && F.fit[S.plan.def].gain < 0) S.plan.def = 'man';
      refreshCoach();
    },
    resetplan() { const k = { t: S.plan.tempo, o: S.plan.off, d: S.plan.def, a: S.plan.auto }; const np = E.defaultPlan(S.user, RL()); np.tempo = k.t; np.off = k.o; np.def = k.d; np.auto = k.a; if (APP) np.starters = appBestFive(S.user.players); Object.assign(S.plan, np); refreshCoach(); },
    beginSeason() {
      const nm = document.getElementById('tname'); if (nm && nm.value.trim()) S.teamName = nm.value.trim();
      const SE = Core.createSeason({ picks: S.D.picks, pool: S.pool, seed: S.seed, hard: S.hard, name: S.teamName, comp: S.comp });
      Object.assign(SE.plan, { starters: S.plan.starters.slice(), mins: S.plan.mins.slice(), tempo: S.plan.tempo, off: S.plan.off, def: S.plan.def, auto: S.plan.auto });
      SE.user.name = SE.user.label = S.teamName;
      S.SE = SE; S.L = SE.L; S.user = SE.user; S.plan = SE.plan; S.saved = false; S.lastRun = null; S.verdict = null;
      S.run = 'season'; S.poSeen = {}; S.poSnap = null; go('hub');
    },
    gotrade() { S.tr = { give: null }; go('trade'); },
    tback() { S.tr = null; go('hub'); },
    // Website: the next step is further down the page, so it scrolls into view.
    tcand(d) { S.tr = { give: null, cand: S.tr && S.tr.cand === +d.i ? null : +d.i }; render(); },
    tsel(d) { if (S.tr) { S.tr.sel = +d.i; render(); } },
    tgive(d) { S.tr = { give: +d.i, pos: null }; render(); if (APP) window.scrollTo(0, 0); else scrollToEl('trPos'); },
    tpos(d) { S.tr.pos = d.p; S.tr.sel = 0; render(); if (APP) window.scrollTo(0, 0); else scrollToEl('trOff'); },
    tstep(d) { if (d.v === '0') return ACTIONS.tback(); if (d.v === '1') S.tr = { give: null, pos: null, cand: S.tr ? S.tr.give : null }; else S.tr.pos = null; render(); window.scrollTo(0, 0); },
    toffer(d) {
      const out = S.user.players[S.tr.give], np = Core.tradeOffers(S.SE, S.tr.give, S.tr.pos)[+d.i], vis = !S.hard || S.revealed;
      if (!np) return;
      if (APP) {
        const card = (p, cls, k, base) => `<div class="p ${cls}"><div class="k">${k}</div><span class="jw">${avatar(p.name, p.fromTm, 52, vis ? dp(p) : null, p.pos, p.fromSeason)}<span class="pos">${esc(cls === 'in' ? S.tr.pos : p.slot)}</span></span><div class="nm">${esc(sn(p.name))}</div><div class="s">${p.fromSeason} ${esc(p.fromTm)}</div>${vis ? `<span class="ovr ${ovrCls(dp(p))}">${dp(p)}</span><div class="stx">${TST.slice(0, 3).map(([l, kk, m]) => { const dd = (p[kk] || 0) * m - (out[kk] || 0) * m; return `<div><div class="l">${l}</div><div class="v num ${base || Math.abs(dd) < 0.05 ? '' : dd > 0 ? 'up' : 'dn'}">${sval(p, kk, m)}</div></div>`; }).join('')}</div>` : ''}</div>`;
        const left = Math.max(0, Core.tradeState(S.SE).left - 1);
        document.body.insertAdjacentHTML('beforeend', dlg6({ cls: 'wide', title: 'Confirm trade', extra: `<div class="swap2">${card(out, 'out', 'You give', true)}<span class="ar">${D6.arrow}</span>${card(np, 'in', 'You get')}</div><p class="what">${esc(sn(np.name))} takes the minutes and spot of ${esc(sn(out.name))}. Trades left after this: <b>${left}</b></p><div class="note r">${D6.info}A trade cannot be undone.</div>`, acts: btn6('pri', 'tconfirm', D6.swap + 'Make the trade', `data-i="${d.i}"`) + btn6('ghost', 'closemodal', 'Cancel') }));
        return;
      }
      document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="box"><h2>Confirm trade</h2><p>You give <b>${esc(out.name)}</b>${vis ? ' (' + dp(out) + ')' : ''} and get <b>${esc(np.name)}</b>${vis ? ' (' + dp(np) + ')' : ''}, ${np.fromSeason} ${esc(np.fromTm)}.</p><p class="note">${esc(np.name)} joins at ${esc(S.tr.pos)} and takes over the minutes of ${esc(out.name)} or of whoever shifts. This cannot be undone.</p>
        <div class="ctrl"><button class="btn pri" data-a="tconfirm" data-i="${d.i}">Make the trade</button><button class="btn" data-a="closemodal">Cancel</button></div></div></div>`);
    },
    tconfirm(d) { closeModal(); if (Core.doTrade(S.SE, S.tr.give, +d.i, S.tr.pos)) { S.tr = null; go('hub'); } },
    scp(d) {
      const root = document.getElementById('shotchart'); if (!root) return;
      const was = root.dataset.f === d.v, v = was ? '' : d.v; root.dataset.f = v;
      root.querySelectorAll('.shcr, .bxr').forEach(b => b.classList.toggle('on', !!v && b.dataset.v === v));
      root.querySelectorAll('.mk').forEach(m => m.classList.toggle('dim', !!v && m.dataset.k !== v));
      root.classList.toggle('filt', !!v);
    },
    ctoggle() { const ct = S.live && S.live.ct; if (!ct) return; ct.on = !ct.on; try { localStorage.setItem('ps_court', ct.on ? '1' : '0'); } catch (e) { } const b = document.getElementById('court'); if (b) b.classList.toggle('off', !ct.on); if (ct.on) { ctSync(); ctApply(ctLay(S.G, ct.off), 0, null); } },
    gocoach() { S.coachBack = S.screen; go('coach'); },
    coachBack() { go(S.coachBack || 'hub'); },
    play() { beginGame(Core.beginLive(S.SE, false)); },
    quick() { Core.quick(S.SE); go('hub'); },
    sim10() { chunkSim(10); },
    simstop() { SIMX.stop = true; },
    simall() { chunkSim(S.L.R.games); },
    startpo() { Core.startPlayoffs(S.SE); S.saved = false; routeByPhase(); },
    playpo() { beginGame(Core.beginLive(S.SE, true)); },
    quickpo() { Core.quickPo(S.SE); routeByPhase(); },
    simseries() { const s = LG.seriesOfUser(S.L); let n = 0; poSnapTake(); while (s && !s.done && S.L.phase === 'playoffs' && n++ < 8) Core.quickPo(S.SE); routeByPhase(); },
    // Every remaining playoff game, until the title or elimination (a run has at most 28 user games).
    simallpo() { let n = 0; while (S.L.phase === 'playoffs' && n++ < 40) { poSnapTake(); Core.quickPo(S.SE); } markSeenPo(); routeByPhase(); },
    mochoice(d) { const i = +d.i, ok = Core.answerMoment(S.SE, S.G, i); if (!ok) return; showMoment(Object.assign({ idx: i }, S.G.mo.res)); },
    mocont() { momentDone(); },
    moauto() { Core.skipMoment(S.G); momentDone(); },
    resume() { if (S.sheet && S.sheet.startsWith('g_')) { S.sheet = null; refreshSheet(); } const live = S.live; live.card = null; live.pop = null; if (S.G.over || live.playing) return; if (S.G.mo && S.G.mo.pending) { showMoment(); return; } live.playing = true; live.window = false; live.alert = ''; live.sel = null; live.timer = setTimeout(loop, 50); updateGame(); },
    pause() { S.live.playing = false; stopLive(); updateGame(); },
    speed(d) { setSpeed(+d.v); try { localStorage.setItem('ps_speed', String(+d.v)); } catch (e) { } updateGame(); },
    skipq() { const q = S.G.q; S.live.playing = false; stopLive(); simUntil(() => S.G.q !== q); },
    skipg() { S.live.playing = false; stopLive(); simUntil(() => false); },
    tab(d) { S.live.tab = d.v; renderSide(); },
    xpnext() { const X = S.xp; if (!X) return; X.stage = 2; xpOv(undefined); },
    xpclose() { const el = document.getElementById('xpov'); if (el) el.remove(); xpDone(); },
    tipok() { const seen = tipsSeen(); if (S.tipShown) seen[S.tipShown] = 1; tipsSave(seen); tipHide(); },
    adprivacy() { closeModal(); window.Ads && Ads.privacyOptions && Ads.privacyOptions(); },
    tipsreset() { tipsSave({ again: 1 }); closeModal(); toast('Tips will show again on your next draft.'); },
    async resubmit() {
      if (S.resubmitting || !S.verdict || S.verdict.state !== 'error' || !S.SE) return;
      S.resubmitting = true;
      const ov = document.getElementById('xpov'); if (ov) ov.innerHTML = '<div class="xpc"><div class="xps">Saving your result...</div></div>';
      const el = document.getElementById('saveInfo'); if (el) el.textContent = 'Saving your result...';
      const rt = document.getElementById('retryBtn'); if (rt) rt.disabled = true;
      let v; try { v = await submitRun(); } finally { S.resubmitting = false; }
      S.verdict = v;
      if (v.state !== 'error' && S.D && S.D.id) dropDone(S.D.id);
      showVerdict(v);
      if (APP && S.acct) {
        if (v.reward) { S.xp = { stage: 2, rw: null }; xpOv(v.reward); }
        else { const o = document.getElementById('xpov'); if (o) { if (v.state === 'error') xpOv('error'); else { o.remove(); xpDone(); } } }
      }
    },
    scteam(d) {
      const root = document.getElementById('shotchart'); if (!root) return;
      root.dataset.team = d.v; root.dataset.f = ''; root.classList.remove('filt');
      root.querySelectorAll('.bxtabs button, .gteam button').forEach(b => b.classList.toggle('on', b.dataset.v === d.v));
      root.querySelectorAll('.shcr, .bxr').forEach(b => b.classList.remove('on')); root.querySelectorAll('.mk').forEach(m => m.classList.remove('dim'));
    },
    boxteam(d) { S.boxT = +d.v; renderSide(); },
    gsheet(d) { S.sheet = 'g_' + d.v; if (d.v !== 'skip') S.live.tab = d.v; refreshSheet(); renderSide(); },
    g2tab(d) { const live = S.live; if (!live) return; live.gt = d.v; live.card = null; live.pop = null; if (d.v !== 'rot') live.sel = null; g2Render(); const m = document.getElementById('gmid'); if (m) m.scrollTop = 0; },
    g2speed() { const live = S.live, k = G2SP.indexOf(live.speed); ACTIONS.speed({ v: G2SP[(k + 1) % G2SP.length] }); },
    g2pop(d) { const live = S.live; live.card = null; live.pop = live.pop === d.v ? null : d.v; g2Render(); },
    g2close() { const live = S.live; if (!live) return; live.pop = null; live.card = null; g2Render(); },
    g2skip(d) {
      const live = S.live, G = S.G; live.pop = null;
      if (d.v === 'q') return ACTIONS.skipq();
      if (d.v === 'g') return ACTIONS.skipg();
      if (G.q > 4 || (G.q === 4 && G.clock <= 120)) return g2Render();
      live.playing = false; stopLive();
      simUntil(() => S.G.q > 4 || (S.G.q === 4 && S.G.clock <= 120));
      if (!S.G.over && !S.G.coachOpen) { S.live.window = false; updateGame(); }
    },
    g2kmp() { const live = S.live; live.kmp = !live.kmp; try { localStorage.setItem('ps_kmp', live.kmp ? '1' : '0'); } catch (e) { } g2Render(); },
    g2dism(d) { S.live.dism[d.k] = 1; g2Render(); },
    g2sub(d) { if (!canSub()) { if (S.live.playing && !S.G.over) ACTIONS.pause(); else return locked(); } const live = S.live; live.gt = 'rot'; live.sel = +d.i; live.card = null; g2Render(); },
    g2feed(d) {
      const G = S.G, side = mySide(), i = +d.i, live = S.live;
      if (!canFeedNow() || !Core.feed(S.SE, G, i)) return ACTIONS.feed(d);
      const tok = live.kmDone = { i }; live.card = null; updateGame();
      const later = (ms, f) => setTimeout(() => { if (S.live === live && live.kmDone === tok) { f(); if (S.screen === 'game') g2Render(); } }, ms);
      later(1600, () => { tok.fade = true; });
      later(2100, () => { live.dism['h' + i] = 1; live.kmDone = null; });
    },
    g2to(d) { ACTIONS.timeout(); if (!canCoach()) return; const live = S.live; if (d.v === 'g2sub') { live.gt = 'rot'; live.sel = +d.i; } else if (d.v === 'g2feed') live.gt = 'tac'; g2Render(); },
    g2cardsub(d) { ACTIONS.g2sub(d); },
    g2stv(d) { S.live.stv = d.v; g2Render(); },
    g2pf(d) { S.live.pf = d.v; g2Render(); },
    gskip(d) { S.sheet = null; refreshSheet(); renderSide(); if (d.v === 'q') ACTIONS.skipq(); else ACTIONS.skipg(); },
    pl(d) {
      if (!canSub()) { if (APP && S.live.playing && !S.G.over) ACTIONS.pause(); else return locked(); }
      const G = S.G, live = S.live, side = mySide(), i = +d.i, on = G.on[side];
      if (G.st[side][i].pf >= G.R.fo) return;
      if (live.sel == null) { live.sel = i; renderSide(); return; }
      if (live.sel === i) { live.sel = null; renderSide(); return; }
      const a = live.sel, aOn = on.includes(a), bOn = on.includes(i);
      if (APP) return g2Sub(a, i);
      if (aOn === bOn) { live.sel = i; renderSide(); return; }
      const outP = aOn ? a : i, inP = aOn ? i : a;
      Core.lineup(S.SE, G, on.map(x => x === outP ? inP : x), !canCoach());
      live.sel = null; updateGame();
    },
    timeout() {
      const G = S.G, live = S.live;
      if (G.over || G.to[mySide()] <= 0) return;
      live.playing = false; stopLive();
      if (Core.timeout(S.SE, G)) { live.run = { t: -1, pts: 0 }; live.alert = ''; openWindow('timeout'); updateGame(); }
    },
    feed(d) {
      const G = S.G, side = mySide(), i = +d.i;
      if (!canFeedNow()) { if (APP && !G.over && G.feedLeft[side] > 0) { const f = G.teams[side].players[G.feed[side]]; return toast((f ? g2Last(f.name) : 'He') + ' already gets the ball: ' + G.feedLeft[side] + ' possessions left.'); } return locked(); }
      if (!Core.feed(S.SE, G, i)) return;
      if (APP) S.live.card = null;
      updateGame();
    },
    dbl(d) { if (!canCoach()) return locked(); Core.double(S.SE, S.G, +d.i); updateGame(); },
    finish() {
      closeModal();
      const G = S.G; if (!G || !G.over) return;
      Core.finishLive(S.SE, G);
      S.G = null; routeByPhase();
    },
    newgame() {
      S.saved = false;
      if (!S.run && S.verdict) {
        if (S.verdict.state === 'error') { S.resume = null; readStored(); flushDone(); }   // keep the unsent season and try again in the background
        else clearRun();
      }
      go('menu');
    },
    // Account > Rate: the Play Store page of the app (Google asks for a store link here, not the in-app rating card).
    rateapp() { const U = nativePlugin('AppUpdate'); if (!U) return; T('rate_click'); try { U.openAppStore().catch(() => { }); } catch (e) { } },
    appupdate() {
      closeModal(); const U = nativePlugin('AppUpdate'), i = S.updInfo || {}; if (!U) return; T('update_click');
      (i.immediateUpdateAllowed ? U.performImmediateUpdate() : U.openAppStore()).catch(() => { try { U.openAppStore().catch(() => { }); } catch (e) { } });
    },
    async share() {
      const f = t => { const el = document.getElementById('saveInfo'); if (el) el.textContent = t; };
      const btn = document.querySelector('[data-a=share]');
      try {
        const ready = S.shareP && S.shareP.L === S.L && S.shareP.done;
        if (!ready) { f('Preparing the image...'); if (btn) btn.disabled = true; }
        const { blob, uri } = await sharePrep();
        if (btn) btn.disabled = false; if (!ready) f('');
        const text = 'My Perfect Season: ' + S.L.rec[0].w + '-' + S.L.rec[0].l;
        const SH = nativePlugin('Share');
        if (APP && SH && uri) { await SH.share({ title: 'Perfect Season', text, files: [uri], dialogTitle: 'Share your season' }); return; }
        const file = new File([blob], 'perfect-season.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
        if (NATIVE) {
          const url = URL.createObjectURL(blob);
          closeModal();
          document.body.insertAdjacentHTML('beforeend', `<div class="modal sharefull" data-a="closemodal"><img class="shareimg" alt="Share card" src="${url}"><div class="sharehint">Take a screenshot to share it. Tap to close.</div></div>`);
          setTimeout(() => { const h = document.querySelector('.sharehint'); if (h) h.classList.add('gone'); }, 2500);
          return;
        }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'perfect-season.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); f('Image saved.');
      } catch (e) {
        if (btn) btn.disabled = false;
        const m = String((e && (e.message || e.errorMessage)) || '');
        if (e && e.name === 'AbortError' || /cancel/i.test(m)) { f(''); return; }       // the player closed the share menu
        f('Could not create the image.');
      }
    },
    copy() {
      const L = S.L, r = L.rec[0];
      const txt = `Perfect Season: ${r.w}-${r.l}, ${resultLabel(L)} (${S.hard ? 'Hard' : 'Normal'}, ${eraLabel()}). Roster: ${S.user.players.map(p => p.name).join(', ')}.`;
      const f = t => { const el = document.getElementById('saveInfo'); if (el) el.textContent = t; };
      try { navigator.clipboard.writeText(txt).then(() => f('Copied to clipboard.')).catch(() => f(txt)); } catch (e) { f(txt); }
    }
  };
  function refreshCoach() { if (S.screen === 'game') updateGame(); else render(); }

  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || S.screen !== 'game' || !S.G || e.target.closest('input,select,textarea,button')) return;
    e.preventDefault();
    if (S.G.over) return;
    if (S.live.playing) ACTIONS.pause(); else ACTIONS.resume();
  });
  // Drag and drop for players (draft court and lineup court). A short tap stays a tap; a drag of 10px or more picks the player up.
  let drag = null, dragJust = 0;
  const dropAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('[data-drop]') : null; };
  function dragEnd(e, ok) {
    document.querySelectorAll('.pressed').forEach(x => x.classList.remove('pressed'));
    const d = drag; drag = null; if (!d || !d.on) return;
    document.body.classList.remove('dragging'); document.querySelectorAll('.dragsrc').forEach(x => x.classList.remove('dragsrc')); if (d.gh) d.gh.remove();
    document.querySelectorAll('.dropov').forEach(x => x.classList.remove('dropov'));
    dragJust = Date.now();
    const t = ok ? dropAt(e.clientX, e.clientY) : null, [k, a] = d.key.split(':');
    if (!t || t === d.el) {   // dropped nowhere (or back on himself): just turn the highlight off
      if (k === 'dc' && S.D) { S.D.mv = null; S.D.mvMsg = null; render(); } else if (k === 'ln') { S.lsel = null; render(); } else if (k === 'gl' && S.live) { S.live.sel = null; g2Render(); }
      return;
    }
    const [k2, b, kk] = t.dataset.drop.split(':');
    if (k === 'dc' && S.screen === 'draft' && S.D) {
      if (k2 === 'dc' && t.classList.contains('elig')) { S.D.mv = +a; ACTIONS.mvwhy({ i: b }); return; }   // he can play there, the other one cannot swap: say why
      S.D.mv = null; if (k2 === 'dc') courtMove(+a, null, +b); else if (k2 === 'dp') courtMove(+a, b, null, +kk || 0);
    }
    else if (k === 'ln' && k2 === 'ln' && S.plan) { S.lsel = null; lineupSwap(+a, +b); render(); }
    else if (k === 'gl' && k2 === 'gl' && S.G && S.screen === 'game') { g2Swap(+a, +b); }
  }
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('[data-drag]'); if (!el || (e.button != null && e.button > 0)) return;
    drag = { el, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
    el.classList.add('pressed');   // lights up as soon as the finger is on him, before the drag starts
  });
  document.addEventListener('pointermove', e => {
    const d = drag; if (!d || e.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return;
      d.on = true; const r = d.el.getBoundingClientRect(); d.w = r.width; d.h = r.height;
      d.gh = d.el.cloneNode(true); d.gh.className += ' dragghost'; d.gh.removeAttribute('style'); d.gh.removeAttribute('data-drop');
      Object.assign(d.gh.style, { position: 'fixed', left: '0', top: '0', width: r.width + 'px', margin: '0', zIndex: 80, pointerEvents: 'none', transform: 'none' });
      document.body.appendChild(d.gh); document.body.classList.add('dragging');
      // light up where he can go, the same as after a tap; the redraw replaces the dragged element, so find it again
      d.key = d.el.dataset.drag; const [k, a] = d.key.split(':');
      if (k === 'dc' && S.D && S.D.mv !== +a) { S.D.mv = +a; S.D.mvMsg = null; render(); }
      else if (k === 'ln' && S.lsel !== +a) { S.lsel = +a; render(); }
      else if (k === 'gl' && S.live && S.live.sel !== +a) { S.live.sel = +a; g2Render(); }
      d.el = document.querySelector(`[data-drag="${d.key}"]`) || d.el; d.el.classList.add('dragsrc');
    }
    d.gh.style.transform = `translate(${Math.round(e.clientX - d.w / 2)}px,${Math.round(e.clientY - d.h / 2)}px) scale(1.08)`;
    const t = dropAt(e.clientX, e.clientY);
    document.querySelectorAll('.dropov').forEach(x => { if (x !== t) x.classList.remove('dropov'); });
    if (t && t !== d.el) t.classList.add('dropov');
  });
  document.addEventListener('pointerup', e => dragEnd(e, true));
  document.addEventListener('pointercancel', e => dragEnd(e, false));
  // A pending swap is cancelled by a tap anywhere that is not a player.
  document.addEventListener('click', e => {
    if (!APP || S.screen !== 'game' || !S.live || S.live.sel == null) return;
    if (e.target.closest && e.target.closest('.g2pj, .g2sheet, .g2skipm, .modal')) return;
    S.live.sel = null; g2Render();
  });
  // In a coached game, holding a player for half a second opens his card.
  let g2h = null;
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('[data-hold]'); if (!el || S.screen !== 'game' || !S.live || (e.button != null && e.button > 0)) return;
    clearTimeout(g2h && g2h.t);
    g2h = { x: e.clientX, y: e.clientY, i: +el.dataset.hold, t: setTimeout(() => { if (drag && drag.on) return; drag = null; dragJust = Date.now(); const live = S.live; if (!live) return; live.sel = null; live.card = g2h.i; live.pop = null; g2Render(); }, 450) };
  });
  document.addEventListener('pointermove', e => { if (g2h && Math.hypot(e.clientX - g2h.x, e.clientY - g2h.y) > 10) { clearTimeout(g2h.t); g2h = null; } });
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { if (g2h) { clearTimeout(g2h.t); g2h = null; } }));
  document.addEventListener('contextmenu', e => { if (S.screen === 'game' && e.target.closest && e.target.closest('[data-hold]')) e.preventDefault(); });
  document.addEventListener('click', e => {
    if (Date.now() - dragJust < 300) { e.preventDefault(); e.stopPropagation(); return; }
    const b = e.target.closest('[data-a]');
    if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
    const f = ACTIONS[b.dataset.a]; if (f) f(b.dataset, e);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset && t.dataset.a === 'starter') {
      const k = +t.dataset.k, v = +t.value, plan = S.plan, cur = plan.starters.indexOf(v);
      if (cur >= 0 && cur !== k) plan.starters[cur] = plan.starters[k];
      plan.starters[k] = v; render();
    }
  });
  // The team plays RL().mins minutes in total (240 NBA, 200 EuroLeague), so targets cannot add up to more: a player can get at most what is left.
  const minRoom = i => RL().mins - S.plan.mins.reduce((a, c, k) => a + (k === i ? 0 : c), 0);
  function stepMin(i, d) {
    const mx = RL().maxMin, cap = Math.max(S.plan.mins[i], Math.min(mx, minRoom(i)));
    S.plan.mins[i] = Math.max(0, Math.min(cap, S.plan.mins[i] + d));
    minPaint(i);
  }
  // Repaint one player's minutes and the totals without re-rendering the screen (keeps a slider drag smooth).
  function minPaint(i) {
    const R = RL(), mx = R.maxMin, v = S.plan.mins[i], $ = id => document.getElementById(id);
    const m = $('m' + i), b = $('mb' + i), r = $('mr' + i), tot = S.plan.mins.reduce((a, c) => a + c, 0);
    if (m) { if (APP && $('mr' + i)) m.innerHTML = v + '<small>min</small>'; else m.textContent = v + (APP ? ' min' : ''); }
    if (b) b.style.width = Math.round(100 * v / mx) + '%';
    if (r) { if (+r.value !== v) r.value = v; r.style.setProperty('--p', Math.round(100 * v / mx) + '%'); }
    const tt = $('mtot'), bx = $('mtotbox');
    if (tt) tt.textContent = tot; if (bx) { bx.classList.toggle('ok', tot === R.mins); bx.classList.toggle('over', tot > R.mins); }
    if ($('mst')) { const sm = S.plan.starters.reduce((a, k) => a + S.plan.mins[k], 0); $('mst').textContent = sm; $('mbn').textContent = tot - sm; $('msb').style.width = 100 * sm / R.mins + '%'; $('mbb').style.width = 100 * (tot - sm) / R.mins + '%'; }
  }
  let sdrag = null;
  document.addEventListener('touchstart', e => {
    const sh = e.target.closest && e.target.closest('#sheet .sh');
    let sc = false; if (sh && !e.target.closest('.shg')) for (let n = e.target; n && n !== sh.parentNode; n = n.parentNode) if (n.scrollTop > 0) { sc = true; break; }
    if (!sh || sc) { sdrag = null; return; }
    sdrag = { y: e.touches[0].clientY, sh, dy: 0 };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!sdrag) return;
    const dy = e.touches[0].clientY - sdrag.y;
    if (dy > 0 && sdrag.sh.scrollTop <= 0) { sdrag.dy = dy; sdrag.sh.style.transition = 'none'; sdrag.sh.style.transform = 'translateY(' + dy + 'px)'; if (dy > 6 && e.cancelable) e.preventDefault(); }
    else if (sdrag.dy) { sdrag.dy = 0; sdrag.sh.style.transform = ''; }
  }, { passive: false });
  const sdEnd = () => {
    if (!sdrag) return; const d = sdrag; sdrag = null;
    if (d.dy > 90) { S.sheet = null; refreshSheet(); renderTabs(); }
    else { d.sh.style.transition = 'transform .15s'; d.sh.style.transform = ''; }
  };
  document.addEventListener('touchend', sdEnd); document.addEventListener('touchcancel', sdEnd);
  let holdT = null, holdI = null;
  const holdStop = () => { clearTimeout(holdT); clearInterval(holdI); holdT = holdI = null; };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('[data-a="minstep"]'); if (!b) return;
    holdStop(); S.holdSkip = false;
    holdT = setTimeout(() => { S.holdSkip = true; holdI = setInterval(() => stepMin(+b.dataset.i, +b.dataset.d), 80); }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave', 'contextmenu'].forEach(n => document.addEventListener(n, holdStop, true));
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'tname') { if (t.value.trim()) { S.teamName = t.value; try { localStorage.setItem('ps_tname', t.value.trim()); } catch (e) { } } }
    else if (t.dataset && t.dataset.a === 'mins') {
      const i = +t.dataset.i, v = Math.max(0, Math.min(+t.value, Math.max(S.plan.mins[i], minRoom(i))));
      if (v !== +t.value) t.value = v;
      S.plan.mins[i] = v;
      if (APP) minPaint(i);
      else { document.getElementById('m' + t.dataset.i).textContent = v; document.getElementById('mtot').textContent = S.plan.mins.reduce((a, b) => a + b, 0); }
    } else if (t.id === 'rf' || t.id === 'rt') {
      let f = +document.getElementById('rf').value, to = +document.getElementById('rt').value;
      if (t.id === 'rf' && f > to - 4) { f = to - 4; t.value = f; }
      if (t.id === 'rt' && to < f + 4) { to = f + 4; t.value = to; }
      S.from = f; S.to = to; setPool(); updateRangeUI();
    }
  });

  async function ensureData() {
    const c = S.comp;
    if (!S.cache[c]) { const res = await fetch(CF().file); if (!res.ok) throw new Error('http ' + res.status); const D = await res.json(); S.cache[c] = Core.mkTeams(D); }
    S.teams = S.cache[c]; S.byId = new Map(S.teams.map(t => [t.id, t]));
  }
  // First load: a weak connection gets one more try before the player sees an error screen with a Try again button.
  function loadFailed(err) {
    app.innerHTML = `<div class="loadfail"><h2>Could not load the game</h2><p>Check your internet connection and try again.</p><button class="btn pri" id="loadRetry">Try again</button><small>${esc(err && err.message || '')}</small></div>`;
    const b = document.getElementById('loadRetry'); if (b) b.onclick = () => location.reload();
    window.addEventListener('online', () => location.reload(), { once: true });
    const ld = document.getElementById('appload'); if (ld) ld.remove();
  }
  ensureData().catch(() => new Promise(r => setTimeout(r, 1500)).then(ensureData)).then(() => {
    Report.setCore(Core, E);
    try { S.lview = localStorage.getItem('ps_lview') === 'court' ? 'court' : 'list'; } catch (e) { }
    setPool(); readStored(); S.screen = 'menu'; render(); T('app_open', { comp: S.comp }); S.acctReady = initAccount().catch(() => { }); S.acctReady.then(() => flushDone());
    if (APP) setInterval(tipTick, 400);
    if (APP) setTimeout(menuArrive, 2500);
    if (FRAMED) setTimeout(tellFrame, 500);
    setTimeout(() => { Object.values(COMPS).forEach(c => { if (!S.cache[c.id]) fetch(c.file).then(r => r.json()).then(D => { if (!S.cache[c.id]) S.cache[c.id] = Core.mkTeams(D); }).catch(() => { }); }); }, 2500);
  }).catch(loadFailed);
  window.__S = S; window.__dp = dp; window.__xpov = xpOv; window.__render = render; window.__setProg = setProg; window.__celebrate = celebrate;
})();
