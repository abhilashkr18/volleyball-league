// Player RPG: XP, level, class, skills, titles and the next quest.
// Everything is worked out from the numbers already in player_career, so it grows by itself.
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const mx = (...a) => Math.max(...a.map(n));

export function totals(c) {
  const s = (c && c.stats) || {};
  const a = (c && c.archive) || {};
  const others = Object.entries((c && c.other) || {});
  const sum = (k) => others.reduce((t, [, x]) => t + n(x && x[k]), 0);
  const cricketMatches = mx(s.Matches, a.matches);
  const sports = (cricketMatches > 0 ? 1 : 0) + others.filter(([, x]) => n(x && x.Matches) > 0).length;
  return {
    matches: cricketMatches + sum('Matches'),
    runs: mx(s.Runs, a.runs),
    wkts: mx(s.Wickets, a.wkts),
    hs: mx(s['Highest score'], a.highest),
    sixes: mx(s.Sixes, a.sixes),
    fours: mx(s.Fours, a.fours),
    catches: n(s.Catches),
    runouts: n(s['Run-outs']),
    potm: n(a.potm) + sum('Player of Match'),
    goals: sum('Goals'),
    wins: sum('Wins'),
    sports,
  };
}

export function xpOf(t) {
  return Math.round(t.matches * 10 + t.runs + t.wkts * 25 + t.catches * 10 + t.runouts * 15 + t.sixes * 4 + t.fours * 2 + t.hs * 2 + t.potm * 100 + t.goals * 20 + t.wins * 15);
}

const STEP = 30; // level L starts at STEP * (L-1)^2 xp
export function levelOf(xp) {
  const lvl = Math.min(99, Math.floor(Math.sqrt(Math.max(0, xp) / STEP)) + 1);
  const from = STEP * (lvl - 1) ** 2;
  const to = STEP * lvl ** 2;
  return { level: lvl, from, to, pct: lvl >= 99 ? 100 : Math.max(0, Math.min(100, Math.round(((xp - from) / (to - from)) * 100))), need: Math.max(0, to - xp) };
}

export const RANKS = [
  [40, 'Mythic', '#F472B6'],
  [25, 'Legend', '#FB923C'],
  [15, 'Elite', '#C084FC'],
  [10, 'Pro', '#4ADE80'],
  [5, 'Rising', '#22D3EE'],
  [1, 'Rookie', '#60A5FA'],
];
export const rankOf = (level) => RANKS.find(([min]) => level >= min);

// [id, icon, name, what it takes, weight (bigger = more special), current, target]
export function titlesOf(t) {
  return [
    ['debut', '⚡', 'Debut', 'Play your first match', 1, t.matches, 1],
    ['regular', '🔁', 'Regular', 'Play 25 matches', 3, t.matches, 25],
    ['veteran', '🏛️', 'Ground Veteran', 'Play 100 matches', 8, t.matches, 100],
    ['fifty', '🏏', 'Half-Century Hero', 'Score 50 in one innings', 4, t.hs, 50],
    ['century', '💯', 'Century Maker', 'Score 100 in one innings', 9, t.hs, 100],
    ['runs500', '⚙️', 'Run Machine', 'Score 500 career runs', 5, t.runs, 500],
    ['runs2000', '🚀', 'Run Legend', 'Score 2000 career runs', 10, t.runs, 2000],
    ['sixes', '💥', 'Six Machine', 'Hit 25 sixes', 6, t.sixes, 25],
    ['fours', '🏹', 'Boundary King', 'Hit 100 fours', 6, t.fours, 100],
    ['wkts25', '🎯', 'Wicket Hunter', 'Take 25 wickets', 6, t.wkts, 25],
    ['wkts100', '🔱', 'Wicket Lord', 'Take 100 wickets', 10, t.wkts, 100],
    ['hands', '🧤', 'Safe Hands', 'Take 15 catches', 5, t.catches, 15],
    ['direct', '🎳', 'Direct Hit', 'Make 5 run-outs', 5, t.runouts, 5],
    ['motm', '👑', 'Match Winner', 'Win Player of the Match', 7, t.potm, 1],
    ['motm5', '🏆', 'Big-Match Player', 'Win Player of the Match 5 times', 11, t.potm, 5],
    ['goals', '⚽', 'Goal Machine', 'Score 10 goals', 6, t.goals, 10],
    ['multi', '🌟', 'Multi-Sport Star', 'Play 2 different sports', 5, t.sports, 2],
    ['allround', '🛡️', 'All-Rounder', '250 runs and 15 wickets', 7, Math.min(t.runs / 250, t.wkts / 15), 1],
  ].map(([id, icon, name, need, weight, cur, target]) => {
    const current = Math.round(cur * 100) / 100;
    return { id, icon, name, need, weight, current, target, unlocked: current >= target, pct: Math.max(0, Math.min(100, Math.round((current / target) * 100))) };
  });
}

const CLASS = {
  BAT: ['Batter', '🏏', 'Scores the runs'],
  BOWL: ['Bowler', '🎯', 'Takes the wickets'],
  FIELD: ['Guardian', '🧤', 'Catches everything'],
  POW: ['Power Hitter', '💥', 'Clears the ropes'],
  EXP: ['Veteran', '🏛️', 'Has seen it all'],
  IMP: ['Game Changer', '👑', 'Wins the big moments'],
};
export function classOf(attrs, rated) {
  if (!rated || !attrs) return { name: 'Newcomer', icon: '🌱', line: 'Just starting the journey' };
  if (attrs.BAT >= 70 && attrs.BOWL >= 70) return { name: 'All-Rounder', icon: '🛡️', line: 'Does it all' };
  const top = Object.keys(CLASS).sort((x, y) => attrs[y] - attrs[x])[0];
  const [name, icon, line] = CLASS[top];
  return { name, icon, line };
}

// One player's whole RPG sheet. `rating` is the entry from computeRatings(); `allXp` = every player's xp.
export function buildRpg(career, rating, allXp = []) {
  const t = totals(career);
  const xp = xpOf(t);
  const lv = levelOf(xp);
  const rank = rankOf(lv.level);
  const titles = titlesOf(t);
  const unlocked = titles.filter((x) => x.unlocked).sort((a, b) => b.weight - a.weight);
  const locked = titles.filter((x) => !x.unlocked).sort((a, b) => b.pct - a.pct || a.weight - b.weight);
  const position = allXp.length ? 1 + allXp.filter((v) => v > xp).length : null;
  return {
    t, xp, ...lv, rankName: rank[1], rankColor: rank[2],
    cls: classOf(rating && rating.attrs, rating && rating.ovr != null),
    attrs: rating && rating.attrs ? rating.attrs : null,
    ovr: rating ? rating.ovr : null,
    titles, unlocked, locked,
    active: unlocked[0] || null,
    quest: locked[0] || null,
    position, total: allXp.length,
  };
}
