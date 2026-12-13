'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Add a guest (foreign) player straight from the match setup page.
// A guest gets a GUEST- code, so no GZM number is used up.
export async function addMatchGuest(formData) {
  const sb = supabaseServer();
  const mid = String(formData.get('match_id'));
  const tid = String(formData.get('team_id'));
  const back = (q) => redirect(`/admin/matches/${mid}/setup?${q}`);
  const name = String(formData.get('name') || '').trim().replace(/\s+/g, ' ');
  if (!name) back('error=8');
  const { data: m } = await sb.from('matches').select('id,status,team_a_id,team_b_id,competition_id').eq('id', mid).maybeSingle();
  if (!m) back('error=1');
  if (m.status !== 'scheduled') back('error=2');
  if (![m.team_a_id, m.team_b_id].includes(tid)) back('error=9');
  const code = `GUEST-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
  const { data: p, error } = await sb.from('players').insert({ full_name: name, player_code: code, status: 'archived', is_guest: true }).select('id').single();
  if (error || !p) back('error=9');
  const { error: e2 } = await sb.from('competition_players').insert({ competition_id: m.competition_id, player_id: p.id, team_id: tid, jersey_number: null });
  if (e2) { await sb.from('players').delete().eq('id', p.id); back('error=9'); }
  revalidatePath(`/admin/matches/${mid}/setup`);
  revalidatePath(`/admin/competitions/${m.competition_id}`);
  back('guest=1');
}
