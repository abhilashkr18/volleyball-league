// Live win probability for a cricket match, worked out from the ball-by-ball data. Pure maths, no packages.
import { matchState } from '@/lib/cricket';

const erf = (x) => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
const cdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const clamp = (p, lo, hi) => Math.min(hi, Math.max(lo, p));

const PRIOR_RPO = 7;   // typical run rate in your matches (runs per over)
const PRIOR_BALLS = 18; // how strongly that prior counts at the start

// chance (0..1) that the team batting second chases the target down
function chaseProb(need, ballsLeft, wkLost, maxW, faced, runs, baseRpo) {
  if (need <= 0) return 1;
  const left = maxW - wkLost;
  if (ballsLeft <= 0 || left <= 0) return 0;
  const rpo = ((runs + (baseRpo * PRIOR_BALLS) / 6) / (faced + PRIOR_BALLS)) * 6;
  const g = Math.pow(left / maxW, 0.55);          // fewer wickets in hand, slower scoring
  const exp = (ballsLeft / 6) * rpo * g;
  const sd = 1.55 * Math.sqrt(ballsLeft) + 0.8;
  return clamp(cdf((exp - need + 0.4) / sd), 0.01, 0.99);
}

// chance (0..1) that the team batting first wins, while its innings is on
function firstProb(runs, faced, wk, total, maxW, ov) {
  const bl = Math.max(0, total - faced);
  const rpo = ((runs + (PRIOR_RPO * PRIOR_BALLS) / 6) / (faced + PRIOR_BALLS)) * 6;
  const g = Math.pow(Math.max(0, maxW - wk) / maxW, 0.55);
  const proj = runs + (bl / 6) * rpo * g;
  const par = ov * 6.8;
  const raw = cdf((proj - par) / (0.3 * par));
  const progress = total ? faced / total : 0;
  return clamp(0.5 + (raw - 0.5) * (0.35 + 0.4 * progress), 0.15, 0.85);
}

// returns { a, b } = percent chance for team A / team B, plus a little context for the screen
export function winNow(match, balls) {
  const ov = match.cr_overs || 0, total = ov * 6;
  const maxW = Math.max(1, (match.cr_players || 11) - 1);
  if (!ov || !balls.length) return { a: 50, b: 50, phase: 'pre' };
  const st = matchState(match, balls);
  const A = String(match.team_a_id);

  if (st.result) {
    const w = st.result.winner;
    if (!w) return { a: 50, b: 50, phase: 'done', tie: true };
    const aWon = String(w) === A;
    return { a: aWon ? 100 : 0, b: aWon ? 0 : 100, phase: 'done' };
  }
  const i1 = st.innings1, i2 = st.innings2;
  const baseRpo = i1.legal ? (i1.runs * 6) / i1.legal : PRIOR_RPO;

  if (st.current === 2) {
    const chaserIsA = String((i2 && i2.batting_team_id) || (String(i1.batting_team_id) === A ? match.team_b_id : match.team_a_id)) === A;
    const need = i2 ? st.need : i1.runs + 1;
    const bl = i2 ? st.ballsLeft : total;
    const p = chaseProb(need, bl, i2 ? i2.wickets : 0, maxW, i2 ? i2.legal : 0, i2 ? i2.runs : 0, baseRpo);
    const pa = chaserIsA ? p : 1 - p;
    return { a: Math.round(pa * 100), b: 100 - Math.round(pa * 100), phase: 'chase', chaserIsA, need, ballsLeft: bl, wk: i2 ? i2.wickets : 0, target: st.target };
  }
  const p1 = firstProb(i1.runs, i1.legal, i1.wickets, total, maxW, ov);
  const firstIsA = String(i1.batting_team_id) === A;
  const pa = firstIsA ? p1 : 1 - p1;
  return { a: Math.round(pa * 100), b: 100 - Math.round(pa * 100), phase: 'first', firstIsA, runs: i1.runs, wk: i1.wickets, overs: i1.overs };
}

// win% of team A after every few balls, for the graph (kept to ~60 points)
export function winHistory(match, balls) {
  const sorted = [...balls].sort((x, y) => x.innings - y.innings || x.seq - y.seq);
  const n = sorted.length;
  if (!n) return [];
  const step = Math.max(1, Math.ceil(n / 60));
  const out = [{ i: 0, a: 50 }];
  for (let k = step; k < n; k += step) out.push({ i: k, a: winNow(match, sorted.slice(0, k)).a });
  out.push({ i: n, a: winNow(match, sorted).a });
  return out;
}
