// Win probability for live matches. Pure maths, no database. Used by the WinBar on live pages.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// ---------- Volleyball ----------
// Chance that team A wins a set from score a-b (first to `target`, win by 2) when A wins each rally with chance p.
function setProb(a, b, target, p) {
  const q = 1 - p;
  const D0 = (p * p) / (p * p + q * q);
  const memo = new Map();
  const f = (x, y) => {
    if (x >= target && x - y >= 2) return 1;
    if (y >= target && y - x >= 2) return 0;
    if (x >= target - 1 && y >= target - 1) {
      const d = x - y;
      return d >= 1 ? p + q * D0 : d <= -1 ? p * D0 : D0;
    }
    const k = x * 100 + y;
    if (memo.has(k)) return memo.get(k);
    const v = p * f(x + 1, y) + q * f(x, y + 1);
    memo.set(k, v);
    return v;
  };
  return f(a, b);
}

// input: { bestOf, setNo, winsA, winsB, pointsA, pointsB (current set, or null between sets), totalA, totalB (all rally points so far), targetFor }
export function volleyWin(inp) {
  const { bestOf, winsA, winsB, targetFor } = inp;
  const need = Math.ceil(bestOf / 2);
  if (winsA >= need || winsB >= need) return { pctA: winsA >= need ? 100 : 0, kind: 'final' };
  // Each team starts at 50%, nudged by how many points they have actually won so far (shrunk so early points do not swing it).
  const tA = inp.totalA || 0, tB = inp.totalB || 0;
  const p = clamp((tA + 12) / (tA + tB + 24), 0.35, 0.65);
  const fresh = (wa, wb, setNo) => {
    if (wa >= need) return 1;
    if (wb >= need) return 0;
    const s = setProb(0, 0, targetFor(setNo, bestOf), p);
    return s * fresh(wa + 1, wb, setNo + 1) + (1 - s) * fresh(wa, wb + 1, setNo + 1);
  };
  let pr;
  if (inp.pointsA == null) pr = fresh(winsA, winsB, inp.setNo);
  else {
    const s = setProb(inp.pointsA, inp.pointsB, targetFor(inp.setNo, bestOf), p);
    pr = s * fresh(winsA + 1, winsB, inp.setNo + 1) + (1 - s) * fresh(winsA, winsB + 1, inp.setNo + 1);
  }
  return { pctA: clamp(Math.round(pr * 100), 1, 99), kind: 'live' };
}

// ---------- Cricket ----------
function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

// st = matchState(match, balls). Returns null when there is not enough to say.
export function cricketWin(match, st) {
  const players = match.cr_players || 11;
  const maxBalls = (match.cr_overs || 0) * 6;
  const i1 = st.innings1, i2 = st.innings2;
  if (!i1 || !maxBalls) return null;
  // second innings: chase probability
  if (i1.done && i2) {
    if (st.result) return { kind: 'final', chasePct: st.result.winner != null && st.result.by === 'wickets' ? 100 : st.result.by === 'tie' ? 50 : 0 };
    const need = st.need, left = st.ballsLeft;
    const inHand = players - 1 - i2.wickets;
    if (need <= 0) return { kind: 'chase', chasePct: 100 };
    if (left <= 0 || inHand <= 0) return { kind: 'chase', chasePct: 0 };
    const r1 = i1.legal ? i1.runs / i1.legal : 1.1;
    const cur = i2.legal ? i2.runs / i2.legal : r1;
    const base = i2.legal >= 6 ? 0.5 * cur + 0.5 * r1 : r1;
    const wf = Math.pow(inHand / (players - 1), 0.35);
    const exp = left * base * wf;
    const sd = Math.sqrt(left * 2.5);
    const z = (exp - need + 0.5) / sd;
    return { kind: 'chase', chasePct: clamp(Math.round(Phi(z) * 100), 1, 99), need, left };
  }
  // first innings: projected score
  if (!i1.done && i1.legal >= 6) {
    const left = Math.max(0, maxBalls - i1.legal);
    const inHand = players - 1 - i1.wickets;
    const cur = i1.runs / i1.legal;
    const wf = Math.pow(Math.max(inHand, 0) / (players - 1), 0.35);
    return { kind: 'proj', projected: Math.round(i1.runs + left * cur * wf * 1.05), runs: i1.runs };
  }
  return null;
}
