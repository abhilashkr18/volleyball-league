// Cricket scoring engine for Ground Zero Muri.
// Pure functions: replay saved balls (cricket_balls rows) into the current state.
// A ball row: { innings, seq, batting_team_id, striker_id, non_striker_id, bowler_id,
//   runs_bat, extra_type: null|'wide'|'noball'|'bye'|'legbye', extra_runs,
//   is_wicket, wicket_kind, out_player_id, fielder_id }
// extra_runs = runs the batsmen ran (or boundary) on a wide, bye, leg bye or no-ball bye.
// The 1-run penalty for a wide or no-ball comes from the match settings
// (cr_wide_run, cr_noball_run), so it is not stored on the ball.

export const WICKET_KINDS = ['bowled', 'caught', 'lbw', 'run out', 'stumped', 'hit wicket', 'retired out'];
const NOT_BOWLER = ['run out', 'retired out'];

export const isLegal = (b) => b.extra_type !== 'wide' && b.extra_type !== 'noball';

export function penaltyOf(match, b) {
  if (b.extra_type === 'wide') return match.cr_wide_run ? 1 : 0;
  if (b.extra_type === 'noball') return match.cr_noball_run ? 1 : 0;
  return 0;
}

export const ballTotal = (match, b) => (b.runs_bat || 0) + (b.extra_runs || 0) + penaltyOf(match, b);

export const oversText = (legal) => `${Math.floor(legal / 6)}.${legal % 6}`;

export function ballLabel(match, b) {
  const r = (b.runs_bat || 0) + (b.extra_runs || 0);
  let t;
  if (b.extra_type === 'wide') t = r ? `Wd+${r}` : 'Wd';
  else if (b.extra_type === 'noball') t = r ? `NB+${r}` : 'NB';
  else if (b.extra_type === 'bye') t = `${r}B`;
  else if (b.extra_type === 'legbye') t = `${r}LB`;
  else t = String(r);
  if (b.is_wicket) t = t === '0' ? 'W' : `${t}W`;
  return t;
}

function bat(map, id) {
  if (!map[id]) map[id] = { player_id: id, runs: 0, balls: 0, fours: 0, sixes: 0, out: false, how: null, bowler_id: null, fielder_id: null, order: Object.keys(map).length + 1 };
  return map[id];
}
function bowl(map, id) {
  if (!map[id]) map[id] = { player_id: id, legal: 0, runs: 0, wickets: 0, wides: 0, noballs: 0, dots: 0, maidens: 0, order: Object.keys(map).length + 1 };
  return map[id];
}

// Replay one innings. target = runs needed to win (innings 2) or null.
export function replayInnings(match, balls, target = null) {
  const s = {
    runs: 0, wickets: 0, legal: 0,
    extras: { wide: 0, noball: 0, bye: 0, legbye: 0, total: 0 },
    batters: {}, bowlers: {}, partnership: { runs: 0, balls: 0 },
    striker: null, nonStriker: null, bowler: null, lastBowler: null,
    overBalls: [], overRuns: 0, fallOfWickets: [], batting_team_id: null,
    done: false, reason: null,
  };
  const maxLegal = (match.cr_overs || 0) * 6;
  const maxWickets = Math.max(1, (match.cr_players || 11) - 1);

  for (const b of balls) {
    s.batting_team_id = b.batting_team_id ?? s.batting_team_id;
    const legal = isLegal(b);
    const pen = penaltyOf(match, b);
    const total = ballTotal(match, b);
    const st = bat(s.batters, b.striker_id);
    if (b.non_striker_id) bat(s.batters, b.non_striker_id);
    const bw = bowl(s.bowlers, b.bowler_id);

    s.runs += total;
    s.partnership.runs += total;
    s.overRuns += total;

    // batsman
    if (b.extra_type !== 'wide') st.balls += 1;
    st.runs += b.runs_bat || 0;
    if ((b.runs_bat || 0) === 4) st.fours += 1;
    if ((b.runs_bat || 0) === 6) st.sixes += 1;

    // extras and bowler
    if (b.extra_type === 'wide') { s.extras.wide += pen + (b.extra_runs || 0); bw.wides += 1; bw.runs += pen + (b.extra_runs || 0); }
    else if (b.extra_type === 'noball') { s.extras.noball += pen; s.extras.bye += b.extra_runs || 0; bw.noballs += 1; bw.runs += pen + (b.runs_bat || 0); }
    else if (b.extra_type === 'bye') s.extras.bye += b.extra_runs || 0;
    else if (b.extra_type === 'legbye') s.extras.legbye += b.extra_runs || 0;
    else bw.runs += b.runs_bat || 0;
    s.extras.total = s.extras.wide + s.extras.noball + s.extras.bye + s.extras.legbye;

    if (legal) {
      s.legal += 1; bw.legal += 1; s.partnership.balls += 1;
      if (total === 0) bw.dots += 1;
    }

    // who is where after the runs
    let striker = b.striker_id, non = b.non_striker_id;
    const ran = (b.extra_type === 'wide' || b.extra_type === 'bye' || b.extra_type === 'legbye') ? (b.extra_runs || 0) : (b.runs_bat || 0) + (b.extra_runs || 0);
    const boundary = b.extra_type == null && ((b.runs_bat || 0) === 4 || (b.runs_bat || 0) === 6);
    if (ran % 2 === 1 && !boundary) [striker, non] = [non, striker];

    if (b.is_wicket) {
      const outId = b.out_player_id || b.striker_id;
      const o = bat(s.batters, outId);
      o.out = true; o.how = b.wicket_kind || 'out'; o.bowler_id = b.bowler_id; o.fielder_id = b.fielder_id || null;
      if (!NOT_BOWLER.includes(b.wicket_kind)) bw.wickets += 1;
      s.wickets += 1;
      s.fallOfWickets.push({ wicket: s.wickets, runs: s.runs, overs: oversText(s.legal), player_id: outId });
      s.partnership = { runs: 0, balls: 0 };
      if (striker === outId) striker = null;
      if (non === outId) non = null;
    }

    s.overBalls.push(ballLabel(match, b));
    s.bowler = b.bowler_id;

    if (legal && s.legal % 6 === 0) {
      if (s.overRuns === 0 && s.overBalls.length === 6) bw.maidens += 1;
      [striker, non] = [non, striker];
      s.lastBowler = b.bowler_id;
      s.bowler = null;
      s.overBalls = []; s.overRuns = 0;
    }
    s.striker = striker; s.nonStriker = non;

    if (target != null && s.runs >= target) { s.done = true; s.reason = 'target'; break; }
    if (s.wickets >= maxWickets) { s.done = true; s.reason = 'all out'; break; }
    if (maxLegal && s.legal >= maxLegal) { s.done = true; s.reason = 'overs'; break; }
  }

  s.overs = oversText(s.legal);
  s.runRate = s.legal ? +(s.runs * 6 / s.legal).toFixed(2) : 0;
  s.needNewBatsman = !s.done && (s.striker == null || s.nonStriker == null) && balls.length > 0;
  s.needNewBowler = !s.done && s.bowler == null && balls.length > 0;
  return s;
}

// Whole match. Returns both innings, target and result.
export function matchState(match, balls) {
  const sorted = [...balls].sort((a, b) => a.innings - b.innings || a.seq - b.seq);
  const i1 = replayInnings(match, sorted.filter((b) => b.innings === 1));
  const second = sorted.filter((b) => b.innings === 2);
  const target = i1.runs + 1;
  const i2 = second.length || i1.done ? replayInnings(match, second, target) : null;
  const out = { innings1: i1, innings2: i2, target: i1.done ? target : null, current: 1, result: null };
  if (i1.done) out.current = 2;
  if (i2) {
    const ballsLeft = (match.cr_overs || 0) * 6 - i2.legal;
    out.need = Math.max(0, target - i2.runs);
    out.ballsLeft = Math.max(0, ballsLeft);
    out.requiredRate = ballsLeft > 0 ? +(out.need * 6 / ballsLeft).toFixed(2) : null;
    if (i2.done) {
      const maxW = Math.max(1, (match.cr_players || 11) - 1);
      if (i2.runs >= target) out.result = { winner: i2.batting_team_id, by: 'wickets', margin: maxW - i2.wickets };
      else if (i2.runs === i1.runs) out.result = { winner: null, by: 'tie', margin: 0 };
      else out.result = { winner: i1.batting_team_id, by: 'runs', margin: i1.runs - i2.runs };
    }
  }
  return out;
}

// Next seq for a new ball in an innings.
export const nextSeq = (balls, innings) => balls.filter((b) => b.innings === innings).reduce((m, b) => Math.max(m, b.seq), 0) + 1;
