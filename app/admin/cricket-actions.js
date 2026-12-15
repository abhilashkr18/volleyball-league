'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { matchState, nextSeq, isLegal, WICKET_KINDS } from '@/lib/cricket';
import { notifyFast } from '@/lib/push';

export async function createCricketMatch(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const back = (q) => redirect(`/admin/competitions/${cid}/matches?${q}`);
  const a = String(formData.get('team_a') || '');
  const b = String(formData.get('team_b') || '');
  if (!a || !b) back('error=1');
  if (a === b) back('error=2');
  const { data: ok } = await sb.from('teams').select('id').eq('competition_id', cid).in('id', [a, b]);
  if ((ok || []).length !== 2) back('error=3');
  const overs = Number(formData.get('cr_overs'));
  const players = Number(formData.get('cr_players'));
  if (!Number.isInteger(overs) || overs < 1 || overs > 50) back('error=5');
  if (!Number.isInteger(players) || players < 2 || players > 15) back('error=6');
  const when = String(formData.get('scheduled_at') || '');
  const { error } = await sb.from('matches').insert({
    competition_id: cid,
    team_a_id: a,
    team_b_id: b,
    round_label: String(formData.get('round_label') || '').trim() || null,
    scheduled_at: when ? new Date(`${when}:00+05:30`).toISOString() : null,
    venue: String(formData.get('venue') || '').trim() || null,
    best_of: 1,
    cr_overs: overs,
    cr_players: players,
    cr_wide_run: formData.get('cr_wide_run') === 'on',
    cr_noball_run: formData.get('cr_noball_run') === 'on',
  });
  if (error) back('error=4');
  revalidatePath(`/admin/competitions/${cid}/matches`);
  revalidatePath(`/competitions/${cid}`);
  back('ok=1');
}

export async function saveCricketSetup(formData) {
  const sb = supabaseServer();
  const mid = String(formData.get('match_id'));
  const back = (q) => redirect(`/admin/matches/${mid}/cricket-setup?${q}`);
  const { data: m } = await sb.from('matches').select('id,status,team_a_id,team_b_id,competition_id,cr_players').eq('id', mid).maybeSingle();
  if (!m) back('error=1');
  if (m.status !== 'scheduled') back('error=2');
  const { data: regs } = await sb.from('competition_players').select('player_id,team_id').eq('competition_id', m.competition_id).in('team_id', [m.team_a_id, m.team_b_id]);
  const pick = (key, tid) => {
    const ok = new Set((regs || []).filter((r) => r.team_id === tid).map((r) => String(r.player_id)));
    return [...new Set(formData.getAll(key).map(String))].filter((id) => ok.has(id));
  };
  const xiA = pick('xi_a', m.team_a_id);
  const xiB = pick('xi_b', m.team_b_id);
  const max = m.cr_players || 11;
  if (xiA.length > max || xiB.length > max) back('error=3');
  if (xiA.some((id) => xiB.includes(id))) back('error=4');
  const toss = String(formData.get('toss_winner') || '');
  const tossOk = [String(m.team_a_id), String(m.team_b_id)].includes(toss);
  const choice = String(formData.get('toss_choice') || '');
  const { error } = await sb.from('matches').update({
    cr_xi_a: xiA,
    cr_xi_b: xiB,
    toss_winner_team_id: tossOk ? toss : null,
    cr_toss_choice: tossOk && ['bat', 'bowl'].includes(choice) ? choice : null,
  }).eq('id', mid);
  if (error) back('error=5');
  revalidatePath(`/admin/matches/${mid}/cricket-setup`);
  back('ok=1');
}

// ---------- Cricket live scoring ----------
const S = (x) => (x == null ? '' : String(x));
function battingTeams(m) {
  const tw = S(m.toss_winner_team_id);
  const other = tw === S(m.team_a_id) ? m.team_b_id : m.team_a_id;
  const first = m.cr_toss_choice === 'bat' ? m.toss_winner_team_id : other;
  const second = S(first) === S(m.team_a_id) ? m.team_b_id : m.team_a_id;
  return { first, second };
}
const xiOf = (m, tid) => ((S(tid) === S(m.team_a_id) ? m.cr_xi_a : m.cr_xi_b) || []).map(String);

async function loadCricket(sb, mid) {
  const { data: m } = await sb.from('matches')
    .select('id,status,competition_id,team_a_id,team_b_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice')
    .eq('id', mid).maybeSingle();
  const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', mid).order('innings').order('seq');
  return { m, balls: balls || [] };
}

function refreshCricket(m) {
  revalidatePath(`/admin/matches/${m.id}/cricket-score`);
  revalidatePath(`/admin/matches/${m.id}/cricket-setup`);
  revalidatePath(`/matches/${m.id}`);
  revalidatePath(`/competitions/${m.competition_id}`);
}

const small = (v) => { const n = Number(v) || 0; return Number.isInteger(n) && n >= 0 && n <= 7 ? n : -1; };

export async function addCricketBall(input) {
  const sb = supabaseServer();
  const { m, balls } = await loadCricket(sb, String(input?.matchId || ''));
  if (!m || !m.cr_overs) return { error: 'Match not found.' };
  if (m.status === 'completed') return { error: 'This match is already finished.' };
  if (!m.toss_winner_team_id || !m.cr_toss_choice) return { error: 'Save the toss in Set up first.' };
  const st = matchState(m, balls);
  if (st.result) return { error: 'This match is already finished.' };
  const inn = st.current;
  const { first, second } = battingTeams(m);
  const batTeam = inn === 1 ? first : second;
  const bowlTeam = inn === 1 ? second : first;
  const batXI = xiOf(m, batTeam);
  const bowlXI = xiOf(m, bowlTeam);
  if (!batXI.length || !bowlXI.length) return { error: 'Pick the playing XI for both teams in Set up first.' };
  const striker = S(input.striker), non = S(input.nonStriker), bowler = S(input.bowler);
  if (!striker || !non || !bowler) return { error: 'Choose both batsmen and the bowler.' };
  if (striker === non) return { error: 'The two batsmen must be different players.' };
  if (!batXI.includes(striker) || !batXI.includes(non)) return { error: 'Batsmen must be in the batting team playing XI.' };
  if (!bowlXI.includes(bowler)) return { error: 'The bowler must be in the fielding team playing XI.' };
  const cur = inn === 1 ? st.innings1 : st.innings2;
  if (cur && (cur.batters[striker]?.out || cur.batters[non]?.out)) return { error: 'That batsman is already out.' };
  if (cur && cur.bowler == null && cur.lastBowler != null && S(cur.lastBowler) === bowler) return { error: 'The same bowler cannot bowl two overs in a row.' };
  const extra = input.extra_type || null;
  if (extra && !['wide', 'noball', 'bye', 'legbye'].includes(extra)) return { error: 'Unknown extra.' };
  let runsBat = small(input.runs_bat), extraRuns = small(input.extra_runs);
  if (runsBat < 0 || extraRuns < 0) return { error: 'Runs must be from 0 to 7.' };
  if (extra === 'wide' || extra === 'bye' || extra === 'legbye') runsBat = 0;
  const row = {
    match_id: m.id, innings: inn, seq: nextSeq(balls, inn), batting_team_id: batTeam,
    striker_id: striker, non_striker_id: non, bowler_id: bowler,
    runs_bat: runsBat, extra_type: extra, extra_runs: extraRuns,
    is_wicket: !!input.is_wicket, wicket_kind: null, out_player_id: null, fielder_id: null,
  };
  if (row.is_wicket) {
    if (!WICKET_KINDS.includes(input.wicket_kind)) return { error: 'Choose how the batsman got out.' };
    const outId = S(input.out_player_id) || striker;
    if (![striker, non].includes(outId)) return { error: 'The out batsman must be one of the two at the crease.' };
    const fielder = S(input.fielder_id);
    if (fielder && !bowlXI.includes(fielder)) return { error: 'The fielder must be in the fielding team.' };
    row.wicket_kind = input.wicket_kind; row.out_player_id = outId; row.fielder_id = fielder || null;
  }
  // Optional shot position for the wagon wheel (x and y between -1 and 1). Needs the wagon_x and wagon_y columns.
  if (input.wagon_x != null && input.wagon_y != null && extra !== 'wide') {
    const wx = Number(input.wagon_x), wy = Number(input.wagon_y);
    if (Number.isFinite(wx) && Number.isFinite(wy) && Math.abs(wx) <= 1 && Math.abs(wy) <= 1) {
      row.wagon_x = Math.round(wx * 1000) / 1000;
      row.wagon_y = Math.round(wy * 1000) / 1000;
    }
  }
  const { error } = await sb.from('cricket_balls').insert(row);
  if (error) return { error: row.wagon_x != null ? 'Could not save the ball. Run the wagon wheel SQL once, or clear the marked shot and try again.' : 'Could not save the ball. Please try again.' };
  const after = matchState(m, [...balls, row]);
  if (after.result) {
    await sb.from('matches').update({ status: 'completed', winner_team_id: after.result.winner, ended_at: new Date().toISOString() }).eq('id', m.id);
  } else if (m.status === 'scheduled') {
    await sb.from('matches').update({ status: 'live', started_at: new Date().toISOString() }).eq('id', m.id);
  }
  // ---- phone notifications: first ball, wicket, end of over, innings break, result ----
  try {
    const sum = inn === 1 ? after.innings1 : after.innings2;
    const first = balls.length === 0;
    const overEnd = isLegal(row) && sum && sum.legal > 0 && sum.legal % 6 === 0;
    const inningsEnd = inn === 1 && sum && sum.done;
    if (sum && (first || row.is_wicket || overEnd || inningsEnd || after.result)) {
      const { data: tn } = await sb.from('teams').select('id,name').in('id', [m.team_a_id, m.team_b_id]);
      const nameOf = (id) => (tn || []).find((t) => S(t.id) === S(id))?.name || 'Team';
      const ovs = `${Math.floor(sum.legal / 6)}.${sum.legal % 6}`;
      const rr = sum.legal ? (sum.runs * 6 / sum.legal).toFixed(2) : '0.00';
      const score = `${nameOf(batTeam)} ${sum.runs}/${sum.wickets} (${ovs} ov)`;
      const chase = inn === 2 && after.need != null && !after.result ? ` · ${after.need} chahiye ${after.ballsLeft} gend me` : '';
      let title, body, renotify = true;
      if (after.result) {
        const r = after.result;
        title = r.by === 'tie' ? '🤝 Match TIE!' : `🏆 ${nameOf(r.winner)} jeet gaye!`;
        body = r.by === 'tie' ? score : `${r.margin} ${r.by === 'runs' ? 'run' : 'wicket'} se jeete`;
      } else if (inningsEnd) {
        title = '🏏 Innings break'; body = `${score} · Target ${after.target}`;
      } else if (row.is_wicket) {
        const { data: pl } = await sb.from('players').select('full_name').eq('id', row.out_player_id).maybeSingle();
        title = `☝️ WICKET! ${pl?.full_name || 'Batsman'} out`; body = score + chase;
      } else if (first) {
        title = `🔴 LIVE: ${nameOf(m.team_a_id)} vs ${nameOf(m.team_b_id)}`; body = `${m.cr_overs} over ka match shuru ho gaya!`;
      } else {
        title = `🏏 ${score}`; body = `Over khatam · RR ${rr}${chase}`; renotify = false;
      }
      await notifyFast(sb, { title, body, url: `/matches/${m.id}`, tag: `match-${m.id}`, renotify, ttl: 900 });
    }
  } catch {}
  refreshCricket(m);
  return { ok: true };
}

export async function undoCricketBall(input) {
  const sb = supabaseServer();
  const { m, balls } = await loadCricket(sb, String(input?.matchId || ''));
  if (!m) return { error: 'Match not found.' };
  const last = balls[balls.length - 1];
  if (!last) return { error: 'There is no ball to undo.' };
  const { error } = await sb.from('cricket_balls').delete().eq('id', last.id);
  if (error) return { error: 'Could not undo. Please try again.' };
  if (balls.length === 1) await sb.from('matches').update({ status: 'scheduled', winner_team_id: null, ended_at: null }).eq('id', m.id);
  else if (m.status === 'completed') await sb.from('matches').update({ status: 'live', winner_team_id: null, ended_at: null }).eq('id', m.id);
  refreshCricket(m);
  return { ok: true };
}
