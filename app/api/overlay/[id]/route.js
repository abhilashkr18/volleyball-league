import { supabaseServer } from '@/lib/supabase/server';
import { matchState, ballLabel, oversText } from '@/lib/cricket';

export const dynamic = 'force-dynamic';

const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const short = (n) => String(n || '').trim().split(/\s+/).map((w, i, a) => (i === 0 && a.length > 1 ? w[0] + '.' : w)).join(' ');

export async function GET(_req, { params }) {
  const id = String(params.id || '');
  if (!/^[0-9a-zA-Z-]{1,40}$/.test(id)) return J({ ok: false }, 400);
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches').select('*').eq('id', id).maybeSingle();
  if (!m) return J({ ok: false }, 404);
  const { data: tn } = await sb.from('teams').select('id,name,team_code').in('id', [m.team_a_id, m.team_b_id].filter(Boolean));
  const team = (tid) => { const t = (tn || []).find((x) => String(x.id) === String(tid)); return t ? { name: t.name, code: (t.team_code || t.name || '').toString().slice(0, 4).toUpperCase() } : { name: 'Team', code: 'TEAM' }; };
  const A = team(m.team_a_id); const B = team(m.team_b_id);
  const base = { ok: true, status: m.status, ov: m.cr_overs || 0, a: A, b: B };
  if (!m.cr_overs) return J({ ...base, idle: true });

  const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', id).order('innings').order('seq');
  if (!balls || balls.length === 0) return J({ ...base, idle: true });
  const st = matchState(m, balls);
  const inn = st.current === 2 && st.innings2 ? 2 : 1;
  const s = inn === 2 ? st.innings2 : st.innings1;
  const batId = s.batting_team_id;
  const bat = String(batId) === String(m.team_a_id) ? A : B;
  const bowl = bat === A ? B : A;

  const ids = [...new Set([s.striker, s.nonStriker, s.bowler || s.lastBowler, balls[balls.length - 1].out_player_id].filter(Boolean))];
  const { data: pl } = ids.length ? await sb.from('players').select('id,full_name').in('id', ids) : { data: [] };
  const nm = (pid) => short((pl || []).find((p) => String(p.id) === String(pid))?.full_name || '');
  const bt = (pid) => { const b = s.batters[pid]; return pid && b ? { n: nm(pid), r: b.runs, b: b.balls } : null; };
  const bwId = s.bowler || s.lastBowler;
  const bw = bwId && s.bowlers[bwId] ? { n: nm(bwId), o: oversText(s.bowlers[bwId].legal), r: s.bowlers[bwId].runs, w: s.bowlers[bwId].wickets } : null;

  const last = balls[balls.length - 1];
  let kind = null;
  if (last.is_wicket) kind = 'wicket'; else if (last.extra_type == null && last.runs_bat === 6) kind = 'six'; else if (last.extra_type == null && last.runs_bat === 4) kind = 'four'; else if (last.extra_type === 'wide') kind = 'wide'; else if (last.extra_type === 'noball') kind = 'noball';
  const lastEv = { k: `${last.innings}-${last.seq}`, kind, who: last.is_wicket ? nm(last.out_player_id) : nm(last.striker_id), t: ballLabel(m, last) };

  let result = null;
  if (st.result) {
    const r = st.result;
    result = r.by === 'tie' ? 'MATCH TIE!' : `${team(r.winner).name} jeet gaye · ${r.margin} ${r.by === 'runs' ? 'run' : 'wicket'} se`;
  }
  const i1 = st.innings1;
  return J({
    ...base, inn, bat, bowl,
    score: { runs: s.runs, wk: s.wickets, overs: s.overs, rr: s.runRate },
    target: st.target, need: inn === 2 ? st.need : null, ballsLeft: inn === 2 ? st.ballsLeft : null, rrr: inn === 2 ? st.requiredRate : null,
    striker: bt(s.striker), non: bt(s.nonStriker), bowler: bw, over: s.overBalls, last: lastEv,
    part: s.partnership, result,
    i1: inn === 2 ? { code: (String(i1.batting_team_id) === String(m.team_a_id) ? A : B).code, runs: i1.runs, wk: i1.wickets, overs: i1.overs } : null,
    brk: inn === 2 && st.innings2 && st.innings2.legal === 0 && balls.every((b) => b.innings === 1),
  });
}
