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
