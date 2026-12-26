// Coins a fantasy team earns from what its players really did in the match.
// Works on the "lines" of lib/fantasyPoints.js, e.g. ['3 sixes', 6], ['2 wickets', 50].
export const COIN_RATES = [
  ['six', 10, 'Six'], ['four', 5, 'Four'], ['wicket', 15, 'Wicket'], ['catch', 10, 'Catch'],
  ['stumping', 15, 'Stumping'], ['run out', 10, 'Run out'], ['maiden', 10, 'Maiden over'],
  ['kill', 2, 'Kill'], ['block', 4, 'Block'], ['ace', 5, 'Ace'],
];
export const COIN_BONUS = [['Fifty bonus', 30, 'Fifty'], ['Century bonus', 100, 'Century']];
export const CAPTAIN_MASTERSTROKE = 100;
export const PERF_CAP = 600;

// lines of ONE player -> { coins, parts: [[label, coins], ...] }
export function playerCoins(lines) {
  const parts = [];
  (lines || []).forEach(([label]) => {
    const l = String(label);
    const b = COIN_BONUS.find((x) => x[0] === l);
    if (b) { parts.push([b[2], b[1]]); return; }
    const m = l.match(/^(\d+)\s+(.+)$/);
    if (!m) return;
    const n = Number(m[1]);
    const w = m[2].toLowerCase();
    const r = COIN_RATES.find(([k]) => w === k || w === `${k}s` || w === `${k}es` || (k === 'run out' && w === 'run outs') || (k === 'six' && w === 'sixes'));
    if (r) parts.push([l, n * r[1]]);
  });
  return { coins: parts.reduce((s, p) => s + p[1], 0), parts };
}

// entry: { picks, captain, vice }, pts: { playerId: { total, lines } }
export function teamCoins(entry, pts) {
  let sum = 0;
  (entry.picks || []).forEach((id) => {
    const p = pts && pts[String(id)];
    if (!p) return;
    const mult = String(id) === String(entry.captain) ? 2 : String(id) === String(entry.vice) ? 1.5 : 1;
    sum += playerCoins(p.lines).coins * mult;
  });
  const perf = Math.min(PERF_CAP, Math.round(sum));
  const all = Object.values(pts || {}).map((v) => v.total);
  const best = all.length ? Math.max(...all) : 0;
  const cp = pts && pts[String(entry.captain)];
  const cm = best > 0 && cp && cp.total === best ? CAPTAIN_MASTERSTROKE : 0;
  return { perf, cm };
}
