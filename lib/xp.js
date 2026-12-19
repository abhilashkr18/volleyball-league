// XP, levels and badges, all worked out from the player's real stats (nothing to store).
import { factsOf } from '@/lib/characters';

export const LEVELS = [
  [0, 'ROOKIE', '🌱', '#94a3b8'], [300, 'GULLY BOY', '🏏', '#22c55e'], [800, 'STREET FIGHTER', '🥊', '#38bdf8'],
  [1600, 'CLUB STAR', '⭐', '#818cf8'], [3000, 'GROUND HERO', '🛡️', '#a855f7'], [5000, 'MATCH WINNER', '🏆', '#ec4899'],
  [8000, 'CHAMPION', '👑', '#f59e0b'], [12000, 'WARLORD', '⚔️', '#ef4444'], [18000, 'LEGEND', '🔥', '#f97316'],
  [26000, 'MYTHIC', '💎', '#22d3ee'], [40000, 'IMMORTAL', '⚡', '#facc15'],
];

export function xpOf(career) {
  const x = factsOf(career);
  const bonus = Math.max(0, Math.round(Number(career?.card?.xp_bonus) || 0));
  const parts = [
    ['Matches', x.M * 10], ['Runs', x.runs], ['Wickets', x.wk * 25], ['Sixes', x.sixes * 3], ['Fours', x.fours],
    ['Catches', x.catches * 8], ['Run-outs', x.ro * 10], ['Man of the Match', x.potm * 60],
    ['Volleyball', x.vbM * 10 + x.vbPow * 2], ['Football', x.fbM * 10 + x.goals * 20 + x.assists * 12], ['Bonus', bonus],
  ].filter((p) => p[1] > 0);
  return { xp: parts.reduce((t, p) => t + p[1], 0), parts: parts.sort((a, b) => b[1] - a[1]), x };
}

export function levelOf(xp) {
  let i = 0;
  LEVELS.forEach((l, k) => { if (xp >= l[0]) i = k; });
  const cur = LEVELS[i]; const next = LEVELS[i + 1] || null;
  const pct = next ? Math.min(100, Math.round(((xp - cur[0]) / (next[0] - cur[0])) * 100)) : 100;
  return { n: i + 1, title: cur[1], e: cur[2], c: cur[3], from: cur[0], next, pct, toNext: next ? next[0] - xp : 0 };
}

const FAMILY = [
  ['runs', '🏏', [500, 2000, 5000], ['RUN SCORER', 'RUN MACHINE', 'RUN MOUNTAIN'], 'run'],
  ['wk', '🎯', [25, 100, 250], ['WICKET TAKER', 'WICKET HUNTER', 'WICKET LORD'], 'wicket'],
  ['sixes', '💥', [25, 100, 300], ['SIXER', 'SIX MACHINE', 'SIX GOD'], 'chhakke'],
  ['hs', '💯', [50, 100, 150], ['FIFTY STAR', '100 CLUB', '150 BEAST'], 'best score'],
  ['catches', '🧤', [20, 50, 120], ['SAFE HANDS', 'SPIDER HANDS', 'WALL OF STEEL'], 'catch'],
  ['potm', '⭐', [5, 25, 75], ['MATCH HERO', 'MOTM KING', 'MR. CLUTCH'], 'Man of the Match'],
  ['M', '🛡️', [50, 200, 500], ['REGULAR', 'VETERAN', 'IRON MAN'], 'match'],
  ['vbPow', '🏐', [100, 500, 1500], ['SPIKER', 'SPIKE KING', 'SMASH LEGEND'], 'volleyball points'],
  ['goals', '⚽', [10, 30, 100], ['STRIKER', 'GOLDEN BOOT', 'GOAL MACHINE'], 'goal'],
];
const TIER = ['#cd7f32', '#cbd5e1', '#facc15'];

export function badgesOf(x) {
  const have = []; const next = [];
  FAMILY.forEach(([k, e, need, names, unit]) => {
    const v = x[k] || 0;
    let t = -1; need.forEach((n, i) => { if (v >= n) t = i; });
    if (t >= 0) have.push({ id: k + t, e, name: names[t], c: TIER[t], tier: t });
    if (t < 2) { const tgt = need[t + 1]; next.push({ id: k, e, name: names[t + 1], need: tgt, v, unit, pct: Math.min(99, Math.round((v / tgt) * 100)) }); }
  });
  if (x.runs >= 1000 && x.wk >= 50) have.push({ id: 'allr', e: '🧩', name: 'ALL-ROUNDER', c: '#a855f7', tier: 2 });
  have.sort((a, b) => b.tier - a.tier);
  next.sort((a, b) => b.pct - a.pct);
  return { have, next: next.filter((n) => n.v > 0).slice(0, 3) };
}
