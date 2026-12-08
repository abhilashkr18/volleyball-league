'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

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
