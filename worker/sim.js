// Cloudflare Workers version of lib/sim.js (same exports). Workers do not allow new Function / eval, so the shared simulation
// files are bundled as modules by scripts/build-worker.mjs, and the player databases come in as text, parsed on first use
// (not at startup) so the Worker starts fast and only loads the competition it needs.
import Engine from '../public/engine.js';
import League from '../public/league.js';
import Core from '../public/core.js';
import Progress from '../public/progress.js';
import NBA_TEXT from '../public/data.json';
import EL_TEXT from '../public/data-el.json';

const TEXT = { nba: NBA_TEXT, el: EL_TEXT };
export const DATA = { nba: 'data.json', el: 'data-el.json' };
const shared = { Engine, League, Core };
const bySim = {};

export function loadProgress() { return Progress; }
export function fileHash() { throw new Error('fileHash is only available in Node (tests and scripts)'); }

export function loadSim(comp = 'nba') {
  if (!DATA[comp]) throw new Error('unknown competition ' + comp);
  if (bySim[comp]) return bySim[comp];
  const data = JSON.parse(TEXT[comp]);
  const teams = Core.mkTeams(data);
  const byId = new Map(teams.map(t => [t.id, t]));
  const yrs = teams.map(t => t.season);
  return (bySim[comp] = { ...shared, comp, teams, byId, version: Core.VERSION, minY: Math.min(...yrs), maxY: Math.max(...yrs) });
}
