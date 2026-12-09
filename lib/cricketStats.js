// Extra cricket statistics built from the saved balls (cricket_balls rows).
// Pure functions, used by the Match Center tabs and the PDFs.
import { isLegal, ballTotal, ballLabel, oversText, replayInnings } from './cricket.js';

const S = (x) => (x == null ? '' : String(x));
const inn = (balls, n) => balls.filter((b) => b.innings === n).sort((a, b) => a.seq - b.seq);

// Runs and wickets of every over of one innings, with the cumulative score.
export function overByOver(match, balls, innings) {
  const rows = [];
  let legal = 0, runs = 0, wk = 0;
  for (const b of inn(balls, innings)) {
    const i = Math.floor(legal / 6);
    if (!rows[i]) rows[i] = { over: i + 1, runs: 0, wickets: 0, balls: [], bowler_id: b.bowler_id, total: 0, wicketsTotal: 0 };
    const r = rows[i];
    const t = ballTotal(match, b);
    r.runs += t; r.balls.push(ballLabel(match, b)); runs += t;
    if (b.is_wicket) { r.wickets += 1; wk += 1; }
    r.total = runs; r.wicketsTotal = wk;
    if (isLegal(b)) legal += 1;
  }
  return rows.filter(Boolean);
}

// Every partnership of one innings. A wicket ends a partnership.
export function partnerships(match, balls, innings) {
  const list = [];
  let cur = null;
  const start = (a, b) => ({ a, b, runs: 0, balls: 0, byA: 0, byB: 0, ballsA: 0, ballsB: 0 });
  for (const b of inn(balls, innings)) {
    if (!cur || (![S(cur.a), S(cur.b)].includes(S(b.striker_id)) && ![S(cur.a), S(cur.b)].includes(S(b.non_striker_id)))) {
      cur = start(b.striker_id, b.non_striker_id);
    }
    if (S(cur.b) === S(b.striker_id) && S(cur.a) !== S(b.striker_id)) [cur.a, cur.b, cur.byA, cur.byB, cur.ballsA, cur.ballsB] = [cur.b, cur.a, cur.byB, cur.byA, cur.ballsB, cur.ballsA];
    const t = ballTotal(match, b);
    cur.runs += t;
    if (isLegal(b)) cur.balls += 1;
    if (S(b.striker_id) === S(cur.a)) { cur.byA += b.runs_bat || 0; if (b.extra_type !== 'wide') cur.ballsA += 1; }
    else { cur.byB += b.runs_bat || 0; if (b.extra_type !== 'wide') cur.ballsB += 1; }
    if (b.is_wicket) { list.push({ ...cur, wicket: list.length + 1, ended: true }); cur = null; }
  }
  if (cur) list.push({ ...cur, wicket: list.length + 1, ended: false });
  return list;
}

// How the runs of one innings were made.
export function runBreakdown(match, balls, innings) {
  const o = { dots: 0, ones: 0, twos: 0, threes: 0, fours: 0, sixes: 0, boundaryRuns: 0, legal: 0, runs: 0 };
  for (const b of inn(balls, innings)) {
    const t = ballTotal(match, b);
    o.runs += t;
    if (isLegal(b)) { o.legal += 1; if (t === 0) o.dots += 1; }
    const r = b.runs_bat || 0;
    if (b.extra_type == null || b.extra_type === 'noball') {
      if (r === 1) o.ones += 1; else if (r === 2) o.twos += 1; else if (r === 3) o.threes += 1;
      else if (r === 4) { o.fours += 1; o.boundaryRuns += 4; } else if (r === 6) { o.sixes += 1; o.boundaryRuns += 6; }
    }
  }
  o.boundaryPct = o.runs ? Math.round((o.boundaryRuns * 100) / o.runs) : 0;
  return o;
}

// Ball-by-ball commentary lines, newest first.
export function commentary(match, balls, name) {
  const out = [];
  const legalCount = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const sorted = [...balls].sort((a, b) => a.innings - b.innings || a.seq - b.seq);
  for (const b of sorted) {
    const l = legalCount[b.innings] || 0;
    const over = `${Math.floor(l / 6)}.${(l % 6) + 1}`;
    const t = ballTotal(match, b);
    const who = `${name(b.bowler_id)} to ${name(b.striker_id)}`;
    let text;
    if (b.extra_type === 'wide') text = `Wide${t > 1 ? `, ${t} runs` : t === 1 ? ', 1 run' : ', no run'}`;
    else if (b.extra_type === 'noball') text = `No ball${(b.runs_bat || 0) ? `, ${b.runs_bat} off the bat` : ''}${t ? `, ${t} run${t === 1 ? '' : 's'}` : ''}`;
    else if (b.extra_type === 'bye') text = `${b.extra_runs} bye${b.extra_runs === 1 ? '' : 's'}`;
    else if (b.extra_type === 'legbye') text = `${b.extra_runs} leg bye${b.extra_runs === 1 ? '' : 's'}`;
    else if (b.runs_bat === 6) text = 'SIX!';
    else if (b.runs_bat === 4) text = 'FOUR!';
    else text = b.runs_bat ? `${b.runs_bat} run${b.runs_bat === 1 ? '' : 's'}` : 'no run';
    if (b.is_wicket) {
      const f = b.fielder_id ? name(b.fielder_id) : null;
      text = `OUT! ${name(b.out_player_id || b.striker_id)} ${b.wicket_kind}${f && b.wicket_kind !== 'bowled' && b.wicket_kind !== 'lbw' ? ` (${f})` : ''}${t ? `, ${text}` : ''}`;
    }
    out.push({ innings: b.innings, seq: b.seq, over, who, text, label: ballLabel(match, b), runs: t, wicket: !!b.is_wicket, four: b.runs_bat === 4, six: b.runs_bat === 6, extra: !!b.extra_type });
    if (isLegal(b)) legalCount[b.innings] = l + 1;
  }
  return out.reverse();
}

// Points for every player and the Player of the Match.
export function superstar(match, balls, name = (x) => x) {
  const pts = {};
  const P = (id) => (pts[S(id)] ||= { id: S(id), runs: 0, balls: 0, fours: 0, sixes: 0, wickets: 0, bowlRuns: 0, bowlBalls: 0, maidens: 0, catches: 0, runouts: 0, stumpings: 0, batPts: 0, bowlPts: 0, fieldPts: 0, total: 0 });
  for (const n of [1, 2, 3, 4]) {
    const list = inn(balls, n);
    if (!list.length) continue;
    const s = replayInnings(match, list);
    for (const b of Object.values(s.batters)) { const p = P(b.player_id); p.runs += b.runs; p.balls += b.balls; p.fours += b.fours; p.sixes += b.sixes; }
    for (const b of Object.values(s.bowlers)) { const p = P(b.player_id); p.wickets += b.wickets; p.bowlRuns += b.runs; p.bowlBalls += b.legal; p.maidens += b.maidens; }
    for (const b of list) {
      if (!b.is_wicket || !b.fielder_id) continue;
      const p = P(b.fielder_id);
      if (b.wicket_kind === 'caught') p.catches += 1; else if (b.wicket_kind === 'run out') p.runouts += 1; else if (b.wicket_kind === 'stumped') p.stumpings += 1;
    }
  }
  for (const p of Object.values(pts)) {
    p.batPts = p.runs + p.fours + p.sixes * 2 + (p.runs >= 50 ? 10 : p.runs >= 30 ? 5 : 0) + (p.balls >= 6 && p.runs === 0 ? 0 : 0);
    const econ = p.bowlBalls ? (p.bowlRuns * 6) / p.bowlBalls : 0;
    p.bowlPts = p.wickets * 25 + p.maidens * 10 + (p.wickets >= 3 ? 10 : 0) + (p.bowlBalls >= 6 && econ <= 6 ? 5 : 0);
    p.fieldPts = p.catches * 8 + p.runouts * 10 + p.stumpings * 10;
    p.total = p.batPts + p.bowlPts + p.fieldPts;
    p.name = name(p.id);
    p.economy = p.bowlBalls ? +econ.toFixed(2) : null;
    p.strikeRate = p.balls ? +((p.runs * 100) / p.balls).toFixed(1) : null;
  }
  const all = Object.values(pts).sort((a, b) => b.total - a.total || b.runs - a.runs);
  const best = (key, f = (p) => p[key], min = 1) => all.filter((p) => f(p) >= min).sort((a, b) => f(b) - f(a))[0] || null;
  return {
    all,
    playerOfMatch: all[0] && all[0].total > 0 ? all[0] : null,
    topBatter: best('runs'),
    topBowler: all.filter((p) => p.wickets > 0).sort((a, b) => b.wickets - a.wickets || a.bowlRuns - b.bowlRuns)[0] || null,
    mostSixes: best('sixes'),
    mostFours: best('fours'),
    bestEconomy: all.filter((p) => p.bowlBalls >= 6).sort((a, b) => a.economy - b.economy)[0] || null,
    bestFielder: all.filter((p) => p.catches + p.runouts + p.stumpings > 0).sort((a, b) => (b.catches + b.runouts + b.stumpings) - (a.catches + a.runouts + a.stumpings))[0] || null,
  };
}

export { oversText };
