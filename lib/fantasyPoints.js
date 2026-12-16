// Fantasy points for Ground Zero Muri. Pure functions: saved match data in, points per player out.
// pts[playerId] = { total, lines: [[label, points], ...] }

export const CRICKET_RULES = [
  ['In the playing XI', '+4'],
  ['Each run', '+1'],
  ['Each four / six (bonus)', '+1 / +2'],
  ['30 / 50 / 100 runs', '+4 / +8 / +16'],
  ['Out for a duck (0 runs)', '-2'],
  ['Each wicket', '+25'],
  ['Bowled or LBW (bonus)', '+8'],
  ['3 / 5 wickets in the match', '+8 / +16'],
  ['Maiden over', '+8'],
  ['Catch / stumping / run out', '+8 / +12 / +10'],
];
export const VOLLEY_RULES = [
  ['Played in the match', '+2'],
  ['Attack kill', '+2'],
  ['Block point', '+3'],
  ['Service ace', '+4'],
  ['Own error', '-1'],
  ['Team wins the match', '+3'],
];
export const MULT = { captain: 2, vice: 1.5 };

function bag() {
  const P = {};
  const add = (id, label, v) => {
    if (id == null || id === '' || !v) return;
    const k = String(id);
    if (!P[k]) P[k] = { total: 0, lines: [] };
    P[k].total += v; P[k].lines.push([label, v]);
  };
  const touch = (id) => { if (id != null && id !== '' && !P[String(id)]) P[String(id)] = { total: 0, lines: [] }; };
  return { P, add, touch };
}

export function cricketPoints(match, balls, xiIds = []) {
  const { P, add, touch } = bag();
  const bat = {}, bowl = {}, field = {};
  const B = (id) => (bat[id] = bat[id] || { runs: 0, balls: 0, fours: 0, sixes: 0, out: false });
  const W = (id) => (bowl[id] = bowl[id] || { wk: 0, lbwb: 0, maidens: 0 });
  const F = (id) => (field[id] = field[id] || { c: 0, st: 0, ro: 0 });
  const sorted = [...(balls || [])].sort((a, b) => a.innings - b.innings || a.seq - b.seq);
  const legalCount = {}; const overs = {};
  sorted.forEach((b) => {
    const s = String(b.striker_id), bw = String(b.bowler_id);
    touch(s); touch(bw); if (b.non_striker_id != null) touch(b.non_striker_id);
    const x = B(s);
    if (b.extra_type !== 'wide') x.balls++;
    const r = b.runs_bat || 0;
    x.runs += r; if (r === 4) x.fours++; if (r === 6) x.sixes++;
    if (b.is_wicket) {
      if (b.out_player_id != null) B(String(b.out_player_id)).out = true;
      const kind = b.wicket_kind;
      if (kind !== 'run out' && kind !== 'retired out') { const w = W(bw); w.wk++; if (kind === 'bowled' || kind === 'lbw') w.lbwb++; }
      if (b.fielder_id != null) {
        touch(b.fielder_id);
        if (kind === 'caught') F(String(b.fielder_id)).c++;
        else if (kind === 'stumped') F(String(b.fielder_id)).st++;
        else if (kind === 'run out') F(String(b.fielder_id)).ro++;
      }
    }
    // maiden tracking: group balls by innings and over
    const before = legalCount[b.innings] || 0;
    const key = `${b.innings}:${Math.floor(before / 6)}`;
    const o = overs[key] || (overs[key] = { bowlers: new Set(), runs: 0, legal: 0 });
    o.bowlers.add(bw);
    let conceded = r;
    if (b.extra_type === 'wide' || b.extra_type === 'noball') conceded += (b.extra_runs || 0) + (b.extra_type === 'wide' ? (match.cr_wide_run ? 1 : 0) : (match.cr_noball_run ? 1 : 0));
    o.runs += conceded;
    if (b.extra_type !== 'wide' && b.extra_type !== 'noball') { o.legal++; legalCount[b.innings] = before + 1; }
  });
  Object.values(overs).forEach((o) => { if (o.legal === 6 && o.runs === 0 && o.bowlers.size === 1) W([...o.bowlers][0]).maidens++; });

  (xiIds || []).forEach((id) => { touch(id); add(id, 'In the playing XI', 4); });
  Object.entries(bat).forEach(([id, x]) => {
    if (x.runs) add(id, `${x.runs} runs`, x.runs);
    if (x.fours) add(id, `${x.fours} four${x.fours > 1 ? 's' : ''}`, x.fours);
    if (x.sixes) add(id, `${x.sixes} six${x.sixes > 1 ? 'es' : ''}`, x.sixes * 2);
    if (x.runs >= 100) add(id, 'Century bonus', 16); else if (x.runs >= 50) add(id, 'Fifty bonus', 8); else if (x.runs >= 30) add(id, '30+ bonus', 4);
    if (x.out && x.runs === 0 && x.balls >= 1) add(id, 'Duck', -2);
  });
  Object.entries(bowl).forEach(([id, w]) => {
    if (w.wk) add(id, `${w.wk} wicket${w.wk > 1 ? 's' : ''}`, w.wk * 25);
    if (w.lbwb) add(id, 'Bowled/LBW bonus', w.lbwb * 8);
    if (w.wk >= 5) add(id, '5-wicket haul', 16); else if (w.wk >= 3) add(id, '3-wicket haul', 8);
    if (w.maidens) add(id, `${w.maidens} maiden${w.maidens > 1 ? 's' : ''}`, w.maidens * 8);
  });
  Object.entries(field).forEach(([id, f]) => {
    if (f.c) add(id, `${f.c} catch${f.c > 1 ? 'es' : ''}`, f.c * 8);
    if (f.st) add(id, `${f.st} stumping${f.st > 1 ? 's' : ''}`, f.st * 12);
    if (f.ro) add(id, `${f.ro} run out${f.ro > 1 ? 's' : ''}`, f.ro * 10);
  });
  return P;
}

// rallies: rows of the rallies table. played: ids that were in a lineup or came on as a substitute.
// teamOf: { playerId: teamId }. winnerTeamId: winning team or null while the match is on.
export function volleyPoints({ rallies, played, teamOf, winnerTeamId }) {
  const { P, add, touch } = bag();
  (played || []).forEach((id) => { touch(id); add(id, 'Played in the match', 2); });
  const n = {};
  const N = (id) => (n[id] = n[id] || { kill: 0, block: 0, ace: 0, err: 0 });
  (rallies || []).forEach((r) => {
    if (r.scorer_player_id != null && (r.action === 'kill' || r.action === 'block' || r.action === 'ace')) N(String(r.scorer_player_id))[r.action]++;
    if (r.action === 'opp_error' && r.error_player_id != null) N(String(r.error_player_id)).err++;
  });
  Object.entries(n).forEach(([id, x]) => {
    touch(id);
    if (x.kill) add(id, `${x.kill} kill${x.kill > 1 ? 's' : ''}`, x.kill * 2);
    if (x.block) add(id, `${x.block} block${x.block > 1 ? 's' : ''}`, x.block * 3);
    if (x.ace) add(id, `${x.ace} ace${x.ace > 1 ? 's' : ''}`, x.ace * 4);
    if (x.err) add(id, `${x.err} error${x.err > 1 ? 's' : ''}`, -x.err);
  });
  if (winnerTeamId) (played || []).forEach((id) => { if (teamOf && String(teamOf[String(id)]) === String(winnerTeamId)) add(id, 'Team won', 3); });
  return P;
}

// One fantasy team's total, with every pick's contribution.
export function teamScore(entry, pts) {
  const rows = (entry.picks || []).map((id) => {
    const base = pts && pts[String(id)] ? pts[String(id)].total : 0;
    const m = String(id) === String(entry.captain) ? MULT.captain : String(id) === String(entry.vice) ? MULT.vice : 1;
    return { id: String(id), base, mult: m, pts: Math.round(base * m * 10) / 10 };
  });
  const total = Math.round(rows.reduce((s, r) => s + r.pts, 0) * 10) / 10;
  return { total, rows };
}
