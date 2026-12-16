// Character engine: stats -> Marvel / GoT / Dark ... characters. Text + emoji + colours only.
const n = (v) => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const f = (x, k) => (x <= 0 ? 0 : x / (x + k));
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h; };

// id, name, universe, emoji, colour1, colour2, trait weights
const R = (id, name, uni, e, c1, c2, w) => ({ id, name, uni, e, c1, c2, w });
export const CHARS = [
  // Marvel
  R('thor', 'THOR', 'Marvel', '⚡', '#38bdf8', '#1e3a8a', { power: 3, vet: 1, big: 1 }),
  R('ironman', 'IRON MAN', 'Marvel', '🤖', '#ef4444', '#f59e0b', { bat: 3, star: 2, big: 1 }),
  R('hulk', 'HULK', 'Marvel', '💚', '#22c55e', '#14532d', { power: 3, big: 2 }),
  R('cap', 'CAPTAIN AMERICA', 'Marvel', '🛡️', '#3b82f6', '#dc2626', { vet: 3, field: 1, bat: 1 }),
  R('widow', 'BLACK WIDOW', 'Marvel', '🕷️', '#e11d48', '#111827', { field: 3, bowl: 1 }),
  R('hawkeye', 'HAWKEYE', 'Marvel', '🏹', '#a855f7', '#4c1d95', { bowl: 3, field: 1 }),
  R('spiderman', 'SPIDER-MAN', 'Marvel', '🕸️', '#ef4444', '#1d4ed8', { field: 3, bound: 1 }),
  R('strange', 'DOCTOR STRANGE', 'Marvel', '🔮', '#f97316', '#7c3aed', { bowl: 2, star: 2 }),
  R('panther', 'BLACK PANTHER', 'Marvel', '🐆', '#a78bfa', '#0f0f1a', { bat: 2, bowl: 2, vet: 1 }),
  R('thanos', 'THANOS', 'Marvel', '🟣', '#a855f7', '#f59e0b', { star: 3, power: 2, vet: 2 }),
  R('loki', 'LOKI', 'Marvel', '🐍', '#22c55e', '#facc15', { bowl: 2, star: 2, bound: 1 }),
  R('deadpool', 'DEADPOOL', 'Marvel', '💀', '#dc2626', '#0a0a0a', { power: 2, star: 2, bound: 1 }),
  // X-Men
  R('wolverine', 'WOLVERINE', 'X-Men', '🐺', '#facc15', '#1e40af', { vet: 3, bat: 1, field: 1 }),
  R('magneto', 'MAGNETO', 'X-Men', '🧲', '#dc2626', '#7f1d1d', { star: 3, vet: 2 }),
  R('storm', 'STORM', 'X-Men', '⛈️', '#e2e8f0', '#0ea5e9', { power: 2, bound: 2 }),
  R('profx', 'PROFESSOR X', 'X-Men', '🧠', '#facc15', '#1e3a8a', { vet: 2, star: 2, bowl: 1 }),
  R('cyclops', 'CYCLOPS', 'X-Men', '🔴', '#ef4444', '#1e3a8a', { bowl: 3, big: 1 }),
  R('quicksilver', 'QUICKSILVER', 'X-Men', '💨', '#cbd5e1', '#64748b', { field: 3, bound: 2 }),
  // Fantastic Four
  R('mrfantastic', 'MR. FANTASTIC', 'Fantastic Four', '🧪', '#3b82f6', '#1e3a8a', { bat: 2, bowl: 2, vet: 1 }),
  R('torch', 'HUMAN TORCH', 'Fantastic Four', '🔥', '#fb923c', '#dc2626', { bound: 3, power: 1 }),
  R('thing', 'THE THING', 'Fantastic Four', '🪨', '#f97316', '#78350f', { vet: 3, field: 2 }),
  R('invisible', 'INVISIBLE WOMAN', 'Fantastic Four', '🫥', '#60a5fa', '#312e81', { field: 2, bowl: 2 }),
  // Game of Thrones
  R('jonsnow', 'JON SNOW', 'Game of Thrones', '❄️', '#e2e8f0', '#334155', { bat: 2, vet: 2, big: 1 }),
  R('tyrion', 'TYRION LANNISTER', 'Game of Thrones', '🍷', '#b91c1c', '#facc15', { star: 3, bowl: 1, vet: 1 }),
  R('daenerys', 'DAENERYS', 'Game of Thrones', '🐉', '#f97316', '#7f1d1d', { power: 3, star: 2 }),
  R('arya', 'ARYA STARK', 'Game of Thrones', '🗡️', '#94a3b8', '#1e293b', { field: 3, bowl: 2 }),
  R('hound', 'THE HOUND', 'Game of Thrones', '🐕', '#a8a29e', '#292524', { power: 2, field: 2 }),
  R('nightking', 'NIGHT KING', 'Game of Thrones', '🧊', '#67e8f9', '#0c4a6e', { star: 2, vet: 2, power: 1 }),
  // Sopranos / crime
  R('tony', 'TONY SOPRANO', 'The Sopranos', '🍝', '#f59e0b', '#451a03', { star: 3, vet: 2, power: 1 }),
  R('paulie', 'PAULIE WALNUTS', 'The Sopranos', '🧥', '#a3a3a3', '#262626', { vet: 3, field: 1 }),
  R('tommy', 'TOMMY SHELBY', 'Peaky Blinders', '🎩', '#d4d4d4', '#44403c', { bat: 3, star: 2, vet: 1 }),
  R('walter', 'HEISENBERG', 'Breaking Bad', '⚗️', '#22c55e', '#facc15', { star: 3, bowl: 2, vet: 1 }),
  // Dark
  R('jonas', 'JONAS', 'Dark', '⏳', '#fde047', '#1c1917', { bat: 2, big: 2, star: 1 }),
  R('adam', 'ADAM', 'Dark', '🌀', '#fb923c', '#18181b', { star: 3, power: 1, vet: 1 }),
  R('martha', 'MARTHA', 'Dark', '🌫️', '#e5e7eb', '#1f2937', { bowl: 2, field: 2 }),
  R('ulrich', 'ULRICH', 'Dark', '🕯️', '#a1a1aa', '#27272a', { vet: 3, bowl: 1 }),
  // Harry Potter
  R('harry', 'HARRY POTTER', 'Harry Potter', '⚡', '#f59e0b', '#7f1d1d', { star: 2, big: 2, field: 1 }),
  R('hermione', 'HERMIONE', 'Harry Potter', '📚', '#fbbf24', '#7c2d12', { bat: 2, bowl: 2, field: 1 }),
  R('ron', 'RON WEASLEY', 'Harry Potter', '♟️', '#f97316', '#7c2d12', { field: 2, vet: 2 }),
  R('dumbledore', 'DUMBLEDORE', 'Harry Potter', '🧙', '#c084fc', '#1e1b4b', { vet: 3, star: 2 }),
  R('draco', 'DRACO MALFOY', 'Harry Potter', '🐍', '#34d399', '#064e3b', { bound: 2, bat: 1, star: 1 }),
  R('voldemort', 'VOLDEMORT', 'Harry Potter', '☠️', '#a3e635', '#052e16', { power: 2, star: 2, big: 2 }),
  // Stranger Things
  R('eleven', 'ELEVEN', 'Stranger Things', '🧠', '#ef4444', '#450a0a', { power: 2, big: 2, star: 1 }),
  R('hopper', 'JIM HOPPER', 'Stranger Things', '🚔', '#fb923c', '#292524', { vet: 3, field: 2 }),
  R('steve', 'STEVE HARRINGTON', 'Stranger Things', '🏏', '#f472b6', '#1e1b4b', { field: 3, bound: 1 }),
  R('dustin', 'DUSTIN', 'Stranger Things', '🧢', '#38bdf8', '#7f1d1d', { bowl: 2, field: 1, star: 1 }),
  R('vecna', 'VECNA', 'Stranger Things', '🕷️', '#dc2626', '#0a0a0a', { power: 2, bowl: 2, star: 1 }),
  // All of Us Are Dead
  R('onjo', 'NAM ON-JO', 'All of Us Are Dead', '🧟', '#22c55e', '#14532d', { bat: 2, bowl: 1, field: 2 }),
  R('cheongsan', 'LEE CHEONG-SAN', 'All of Us Are Dead', '💪', '#84cc16', '#1a2e05', { power: 2, field: 1, vet: 1 }),
  R('suhyeok', 'LEE SU-HYEOK', 'All of Us Are Dead', '🥶', '#67e8f9', '#164e63', { bowl: 2, bat: 1 }),
  // Squid Game
  R('gihun', 'SEONG GI-HUN', 'Squid Game', '🦑', '#f43f5e', '#065f46', { vet: 3, star: 1 }),
  R('saebyeok', 'KANG SAE-BYEOK', 'Squid Game', '🗡️', '#f43f5e', '#1e1b4b', { field: 3, bowl: 1 }),
  R('sangwoo', 'CHO SANG-WOO', 'Squid Game', '♟️', '#ec4899', '#4a044e', { bat: 2, star: 2 }),
  R('frontman', 'THE FRONT MAN', 'Squid Game', '🎭', '#ec4899', '#0a0a0a', { star: 3, big: 1, vet: 1 }),
  // Alice in Borderland
  R('arisu', 'ARISU', 'Alice in Borderland', '🃏', '#f43f5e', '#1e3a8a', { bat: 2, bowl: 2, big: 1 }),
  R('usagi', 'USAGI', 'Alice in Borderland', '🐇', '#f472b6', '#831843', { field: 2, bound: 1, bowl: 1 }),
  R('chishiya', 'CHISHIYA', 'Alice in Borderland', '♠️', '#a5b4fc', '#1e1b4b', { star: 3, bowl: 2 }),
  R('niragi', 'NIRAGI', 'Alice in Borderland', '🔪', '#ef4444', '#111827', { power: 2, bound: 2 }),
  // Money Heist
  R('professor', 'THE PROFESSOR', 'Money Heist', '🧩', '#ef4444', '#1c1917', { bowl: 2, star: 2, vet: 1 }),
  R('berlin', 'BERLIN', 'Money Heist', '💎', '#f43f5e', '#27272a', { star: 3, power: 1, bat: 1 }),
  R('tokyo', 'TOKYO', 'Money Heist', '🔫', '#ef4444', '#450a0a', { bound: 2, power: 2 }),
  // DC / movies
  R('batman', 'BATMAN', 'DC', '🦇', '#facc15', '#0a0a0a', { field: 2, bat: 2, vet: 2 }),
  R('joker', 'JOKER', 'DC', '🃏', '#a3e635', '#6d28d9', { power: 2, star: 3 }),
  R('johnwick', 'JOHN WICK', 'John Wick', '🎯', '#94a3b8', '#0a0a0a', { bowl: 3, bat: 1, big: 1 }),
  // Football / volleyball flavoured
  R('goku', 'GOKU', 'Dragon Ball', '🔶', '#f97316', '#1d4ed8', { spike: 3, power: 1, goal: 2 }),
  R('naruto', 'NARUTO', 'Naruto', '🍥', '#fb923c', '#1d4ed8', { spike: 2, goal: 2, bound: 1 }),
];
const BY_ID = Object.fromEntries(CHARS.map((c) => [c.id, c]));
export const UNIVERSES = [...new Set(CHARS.map((c) => c.uni))];

export function factsOf(career) {
  const s = career?.stats || {}; const a = career?.archive || {};
  const vb = career?.other?.Volleyball || {}; const fb = career?.other?.Football || {};
  const M = Math.max(n(s.Matches), n(a.matches));
  const o = {
    M, runs: Math.max(n(s.Runs), n(a.runs)), wk: Math.max(n(s.Wickets), n(a.wkts)),
    sixes: Math.max(n(s.Sixes), n(a.sixes)), fours: Math.max(n(s.Fours), n(a.fours)),
    catches: n(s.Catches), ro: n(s['Run-outs']), hs: Math.max(n(s['Highest score']), n(a.highest)),
    potm: Math.max(n(a.potm), n(vb['Player of Match'])),
    vbM: n(vb.Matches), vbPow: n(vb['Smash points']) + n(vb['Service aces']) + n(vb.Blocks),
    fbM: n(fb.Matches), goals: n(fb.Goals), assists: n(fb.Assists),
  };
  o.has = M > 0 || o.vbM > 0 || o.fbM > 0;
  return o;
}
export function metricsOf(x) {
  return {
    power: f(x.sixes / (x.M + 8), 0.25), bat: f(x.runs / (x.M + 5), 14), bowl: f(x.wk / (x.M + 5), 0.7),
    field: f((x.catches + x.ro) / (x.M + 5), 0.35), vet: f(x.M, 120), star: f(x.potm, 12),
    big: f(x.hs, 70), bound: f(x.fours / (x.M + 8), 1), spike: f(x.vbPow / (x.vbM + 5), 3),
    goal: f((x.goals + x.assists) / (x.fbM + 3), 1),
  };
}
const WHY = {
  power: (x) => `${x.sixes} chhakke · power hitter`, bat: (x) => `${x.runs} run · batting machine`,
  bowl: (x) => `${x.wk} wicket · gend ka jaadugar`, field: (x) => `${x.catches + x.ro} catch/run-out · bijli si fielding`,
  vet: (x) => `${x.M} match · purana khiladi`, star: (x) => `${x.potm} baar Man of the Match`,
  big: (x) => `Best score ${x.hs}`, bound: (x) => `${x.fours} chauke`, spike: () => 'Volleyball smash & ace power',
  goal: (x) => `Football me ${x.goals + x.assists} goal+assist`,
};
const wsum = (c) => Object.values(c.w).reduce((a, b) => a + b, 0);
function why(c, m, x, skip = new Set()) {
  if (!x.has) return 'Abhi stats aa rahe hain, tab tak mystery!';
  const ks = Object.keys(c.w).filter((k) => m[k] > 0).sort((a, b) => c.w[b] * m[b] - c.w[a] * m[a]);
  const best = ks.find((k) => !skip.has(k)) || ks[0];
  if (!best) return 'Abhi stats aa rahe hain, tab tak mystery!';
  skip.add(best);
  return WHY[best](x);
}
export function rarityOf(m, has) {
  if (!has) return { name: 'COMMON', c: '#94a3b8' };
  const o = (m.bat + m.bowl + m.power + m.field + m.vet + m.star) / 6;
  if (o > 0.55) return { name: 'MYTHIC', c: '#f43f5e' };
  if (o > 0.42) return { name: 'LEGENDARY', c: '#facc15' };
  if (o > 0.3) return { name: 'EPIC', c: '#a855f7' };
  if (o > 0.18) return { name: 'RARE', c: '#38bdf8' };
  return { name: 'COMMON', c: '#94a3b8' };
}
export function autoPick(code, career) {
  const x = factsOf(career); const m = metricsOf(x);
  // Match the player's DOMINANT traits (share of own best), softened by the raw level.
  const m2 = { ...m, vet: m.vet * 0.6, bound: m.bound * 0.7 };
  const top = Math.max(0.0001, ...Object.values(m2));
  const val = (k) => 0.7 * (m2[k] / top) + 0.3 * m2[k];
  const scored = CHARS.map((c) => ({ c, s: x.has ? Object.entries(c.w).reduce((t, [k, w]) => t + w * val(k), 0) / wsum(c) + (hash(code + c.id) % 100) / 100 * 0.18 : (hash(code + c.id) % 1000) / 1000 }))
    .sort((a, b) => b.s - a.s);
  const out = []; const seen = new Set();
  for (const r of scored) { if (out.length < 3 && !seen.has(r.c.uni)) { out.push(r.c); seen.add(r.c.uni); } }
  return { picks: out, x, m };
}
// Final 3 characters: admin choices (card.chars, '' = auto) fill first, auto fills the rest.
export function resolveChars(code, career) {
  const { picks, x, m } = autoPick(code, career);
  const manual = Array.isArray(career?.card?.chars) ? career.card.chars : [];
  const used = new Set(); const res = []; const skip = new Set();
  for (let i = 0; i < 3; i++) { const c = BY_ID[manual[i]]; if (c && !used.has(c.id)) { used.add(c.id); res.push({ ...c, manual: true }); } else res.push(null); }
  let k = 0;
  for (let i = 0; i < 3; i++) if (!res[i]) { while (k < picks.length && used.has(picks[k].id)) k++; const c = picks[k++] || CHARS[i]; used.add(c.id); res[i] = { ...c, manual: false }; }
  res.forEach((c) => { c.reason = why(c, m, x, skip); });
  return { chars: res, rarity: rarityOf(m, x.has), x, auto: picks };
}
export const charById = (id) => BY_ID[id];
