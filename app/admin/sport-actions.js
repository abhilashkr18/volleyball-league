'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { engineFor, minuteNow, sportKeyOf, validateEvent, SPORT_ON } from '@/lib/sportEngine';

const int = (v, lo, hi, d) => { const n = Number(v); return Number.isInteger(n) && n >= lo && n <= hi ? n : d; };

// Creates a Badminton, Football or Kabaddi match. The match options are saved as the first event of its log.
export async function createSportMatch(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const back = (q) => redirect(`/admin/competitions/${cid}/matches?${q}`);
  const a = String(formData.get('team_a') || '');
  const b = String(formData.get('team_b') || '');
  if (!a || !b) back('error=1');
  if (a === b) back('error=2');
  const { data: comp } = await sb.from('competitions').select('id,sports(name)').eq('id', cid).maybeSingle();
  const sport = sportKeyOf(comp?.sports?.name);
  if (!comp || !SPORT_ON.includes(sport)) back('error=4');
  const { data: ok } = await sb.from('teams').select('id').eq('competition_id', cid).in('id', [a, b]);
  if ((ok || []).length !== 2) back('error=3');
  let cfg = { sport };
  if (sport === 'badminton') cfg = { ...cfg, games: [1, 3, 5].includes(Number(formData.get('games'))) ? Number(formData.get('games')) : 3, server: formData.get('server') === 'b' ? 'b' : 'a' };
  if (sport === 'football') cfg = { ...cfg, halfMin: int(formData.get('half_min'), 5, 45, 20), knockout: formData.get('knockout') === 'on' };
  if (sport === 'kabaddi') cfg = { ...cfg, halfMin: int(formData.get('half_min'), 5, 25, 20), first: formData.get('first') === 'b' ? 'b' : 'a' };
  const when = String(formData.get('scheduled_at') || '');
  const { data: row, error } = await sb.from('matches').insert({
    competition_id: cid,
    team_a_id: a,
    team_b_id: b,
    round_label: String(formData.get('round_label') || '').trim() || null,
    scheduled_at: when ? new Date(`${when}:00+05:30`).toISOString() : null,
    venue: String(formData.get('venue') || '').trim() || null,
    best_of: sport === 'badminton' ? cfg.games : 1,
  }).select('id').single();
  if (error || !row) back('error=4');
  const { error: e2 } = await sb.from('sport_events').insert({ match_id: row.id, seq: 0, kind: 'cfg', note: JSON.stringify(cfg) });
  if (e2) {
    await sb.from('matches').delete().eq('id', row.id);
    back('error=4');
  }
  revalidatePath(`/admin/competitions/${cid}/matches`);
  revalidatePath(`/competitions/${cid}`);
  back('ok=1');
}

async function load(sb, matchId) {
  const { data: m } = await sb.from('matches').select('id,status,team_a_id,team_b_id,competition_id,competitions(sports(name))').eq('id', matchId).maybeSingle();
  if (!m) return {};
  const { data: events } = await sb.from('sport_events').select('*').eq('match_id', m.id).order('seq');
  return { m, events: events || [], sport: sportKeyOf(m.competitions?.sports?.name) };
}

function refresh(m) {
  revalidatePath(`/admin/matches/${m.id}/sport-score`);
  revalidatePath(`/matches/${m.id}`);
  revalidatePath(`/competitions/${m.competition_id}`);
}

// One scoring tap. Rules are checked here again, so a stale or double tap can never break the score.
export async function addSportEvent(input) {
  const sb = supabaseServer();
  const { m, events, sport } = await load(sb, input.matchId);
  if (!m) return { error: 'Match not found.' };
  const engine = engineFor(sport);
  if (!engine || !SPORT_ON.includes(sport)) return { error: 'This sport is not available yet.' };
  const ev = { kind: String(input.kind || ''), side: input.side === 'a' || input.side === 'b' ? input.side : null, note: input.note ? String(input.note).slice(0, 20) : null, player_id: input.playerId || null, value: 0 };
  if (sport === 'badminton' && !ev.kind) ev.kind = 'point';
  const before = engine(events);
  const bad = validateEvent(sport, before, ev);
  if (bad) return { error: bad };
  if (ev.player_id) {
    if (!ev.side) return { error: 'Choose a team for the player.' };
    const teamOfPlayer = ev.note === 'og' ? (ev.side === 'a' ? m.team_b_id : m.team_a_id) : (ev.side === 'a' ? m.team_a_id : m.team_b_id);
    const { data: reg } = await sb.from('competition_players').select('player_id').eq('competition_id', m.competition_id).eq('team_id', teamOfPlayer).eq('player_id', ev.player_id).maybeSingle();
    if (!reg) return { error: 'That player is not in this team.' };
  }
  if (sport === 'badminton') ev.value = 1;
  if (sport === 'football') {
    if (ev.kind === 'goal' || ev.kind === 'card') ev.value = minuteNow(before, Date.now());
    if (ev.kind === 'pso') ev.value = Number(input.value) === 1 ? 1 : 0;
    if (ev.kind === 'goal' && !['pen', 'og'].includes(ev.note)) ev.note = null;
    if (ev.kind === 'card') ev.note = ev.note === 'r' ? 'r' : 'y';
  }
  if (sport === 'kabaddi') {
    if (ev.kind === 'raid') { ev.value = int(input.value, 0, 7, 0); ev.note = ev.note === 'bonus' ? 'bonus' : null; }
    if (ev.kind === 'tackle') ev.value = Number(input.value) === 2 ? 2 : 1;
    if (ev.kind === 'allout') ev.value = 2;
    if (ev.kind === 'tech') ev.value = 1;
  }
  const seq = Math.max(0, ...events.map((e) => e.seq)) + 1;
  const row = { match_id: m.id, seq, ...ev };
  const { error } = await sb.from('sport_events').insert(row);
  if (error) return { error: error.code === '23505' ? 'Another tap just saved. Please look at the score and try again.' : 'Could not save. Please try again.' };
  const after = engine([...events, { ...row, created_at: new Date().toISOString() }]);
  if (m.status === 'scheduled') await sb.from('matches').update({ status: 'live', started_at: new Date().toISOString() }).eq('id', m.id);
  if (after.done) {
    const winnerId = after.winner === 'a' ? m.team_a_id : after.winner === 'b' ? m.team_b_id : null;
    await sb.from('matches').update({ status: 'completed', winner_team_id: winnerId, ended_at: new Date().toISOString() }).eq('id', m.id);
  }
  refresh(m);
  return { ok: true, seq };
}

export async function undoSportEvent(input) {
  const sb = supabaseServer();
  const { m, events } = await load(sb, input.matchId);
  if (!m) return { error: 'Match not found.' };
  const last = [...events].filter((e) => e.kind !== 'cfg').sort((x, y) => y.seq - x.seq)[0];
  if (!last) return { error: 'Nothing to undo.' };
  const { error } = await sb.from('sport_events').delete().eq('id', last.id);
  if (error) return { error: 'Could not undo. Please try again.' };
  const left = events.filter((e) => e.kind !== 'cfg' && e.id !== last.id);
  if (left.length === 0) await sb.from('matches').update({ status: 'scheduled', winner_team_id: null, started_at: null, ended_at: null }).eq('id', m.id);
  else if (m.status === 'completed') await sb.from('matches').update({ status: 'live', winner_team_id: null, ended_at: null }).eq('id', m.id);
  refresh(m);
  return { ok: true };
}
