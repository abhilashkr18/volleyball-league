// Ground Zero Muri: OVR rating (40-99), tier and rank for every player.
// Each attribute is a percentile against all players in player_career,
// so ratings adjust by themselves as new data is added.
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export const ATTRS = [
  ['BAT', 'Batting'], ['BOWL', 'Bowling'], ['FIELD', 'Fielding'],
  ['POW', 'Power'], ['EXP', 'Experience'], ['IMP', 'Impact'],
];

// [minimum OVR, name, colour, icon]
export const TIERS = [
  [90, 'GOAT', '#F472B6', '🐐'],
  [80, 'Legend', '#FB923C', '🔥'],
  [68, 'Star', '#C084FC', '💫'],
  [55, 'Pro', '#4ADE80', '💪'],
  [0, 'Rookie', '#60A5FA', '🌱'],
];
export const tierOf = (ovr) => TIERS.find(([min]) => (ovr ?? 0) >= min);

function raw(c) {
  const s = c.stats || {};
  const a = c.archive || {};
  const others = Object.values(c.other || {});
  const sum = (k) => others.reduce((t, x) => t + n(x?.[k]), 0);
  return {
    BAT: Math.max(n(s.Runs), n(a.runs)) + 20 * Math.max(n(s['Highest score']), n(a.highest)),
    BOWL: Math.max(n(s.Wickets), n(a.wkts)),
    FIELD: n(s.Catches) + 2 * n(s['Run-outs']),
    POW: 2 * Math.max(n(s.Sixes), n(a.sixes)) + Math.max(n(s.Fours), n(a.fours)),
    EXP: Math.max(n(s.Matches), n(a.matches)) + sum('Matches'),
    IMP: n(a.potm) + sum('Player of Match') + sum('Goals') + sum('Wins'),
  };
}

export function computeRatings(rows) {
  const list = (rows || []).filter((c) => c?.player_code).map((c) => ({ code: c.player_code, r: raw(c) }));
  const cols = Object.fromEntries(ATTRS.map(([k]) => [k, list.map((x) => x.r[k])]));
  const pct = (k, v) => {
    if (v <= 0) return null;
    const arr = cols[k];
    if (arr.length <= 1) return 1;
    const below = arr.filter((x) => x < v).length;
    const equal = arr.filter((x) => x === v).length;
    return Math.min(1, (below + (equal - 1) / 2) / (arr.length - 1));
  };
  const out = new Map();
  list.forEach(({ code, r }) => {
    const attrs = {};
    ATTRS.forEach(([k]) => {
      const p = pct(k, r[k]);
      attrs[k] = p == null ? 30 : Math.round(45 + 54 * p);
    });
    const rated = ATTRS.some(([k]) => r[k] > 0);
    const vals = Object.values(attrs).sort((x, y) => y - x);
    const mean = (arr) => arr.reduce((t, x) => t + x, 0) / arr.length;
    const ovr = rated ? Math.max(40, Math.min(99, Math.round(0.6 * mean(vals.slice(0, 3)) + 0.4 * mean(vals)))) : null;
    out.set(code, { ovr, attrs });
  });
  const ranked = [...out.values()].filter((x) => x.ovr != null);
  out.forEach((x) => {
    if (x.ovr == null) return;
    x.rank = 1 + ranked.filter((y) => y.ovr > x.ovr).length;
    x.total = ranked.length;
  });
  return out;
}
