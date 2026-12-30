// Coach names: the name a signed-in player picks for the leaderboard (instead of the first name + last initial from Google).
// Pure checks only; api/me.js stores the result. The same rules run in the browser (public/app.js) for instant hints,
// but only this file decides.
export const NAME_MIN = 3, NAME_MAX = 16;
export const NAME_COOLDOWN_SEC = 86400;   // a chosen name can be changed again after a day

// Names that would look official or are used by the game itself.
const RESERVED = ['admin', 'administrator', 'moderator', 'mod', 'official', 'support', 'staff', 'system', 'perfectseason', 'coach', 'guest', 'null', 'undefined', 'anonymous'];
// Insults and slurs (English and Serbian/Croatian/Bosnian). Long ones are found anywhere in the name, even with spaces, dots or
// digits in place of letters; short ones only as a whole word, so ordinary names that contain them are not refused.
const ANYWHERE = ['fuck', 'shit', 'cunt', 'nigg', 'bitch', 'whore', 'asshole', 'hitler', 'pussy', 'retard', 'faggot', 'rapist',
  'picka', 'pizd', 'kurac', 'kurc', 'jebem', 'jebe', 'jebi', 'jebo', 'jeba', 'peder', 'kurva', 'govno', 'sranje', 'drolj'];
const WORD = ['fag', 'rape', 'nazi', 'porn', 'dick', 'cock', 'slut', 'sex', 'cum', 'ass', 'kkk', 'isis', 'jeb', 'sisa', 'sise'];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i' };
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's', й: 'j', ы: 'i', э: 'e', ю: 'ju', я: 'ja', ь: '', ъ: '' };
const fold = s => s.toLowerCase().replace(/[\u0400-\u04ff]/g, c => CYR[c] ?? c).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'dj').replace(/Đ/g, 'Dj').toLowerCase().replace(/[0-9@$!]/g, c => LEET[c] || c);

// Letters of any language, digits, spaces and . _ - ' ; at least two letters; no runs of punctuation.
const ALLOWED = /^[\p{L}\p{M}0-9 ._'-]+$/u;

export function checkName(raw) {
  if (typeof raw !== 'string') return { ok: false, error: 'chars' };
  const name = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  const len = [...name].length;
  if (len < NAME_MIN || len > NAME_MAX) return { ok: false, error: 'length' };
  if (!ALLOWED.test(name) || !/^[\p{L}0-9]/u.test(name) || /[._'-]{2,}|[._'-] [._'-]/.test(name)) return { ok: false, error: 'chars' };
  if ((name.match(/\p{L}/gu) || []).length < 2) return { ok: false, error: 'chars' };
  const f = fold(name), squashed = f.replace(/[^a-z]/g, ''), words = f.split(/[^a-z]+/).filter(Boolean);
  if (RESERVED.includes(squashed)) return { ok: false, error: 'blocked' };
  if (ANYWHERE.some(w => squashed.includes(w)) || words.some(w => WORD.includes(w))) return { ok: false, error: 'blocked' };
  return { ok: true, name };
}
