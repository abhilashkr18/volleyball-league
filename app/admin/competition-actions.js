'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Actions for the split competition pages (details, teams, players).
// Same rules as the old ones in actions.js, but each returns to its own page.

function refresh(cid) {
  for (const p of ['', '/details', '/teams', '/players', '/matches']) revalidatePath(`/admin/competitions/${cid}${p}`);
  revalidatePath(`/competitions/${cid}`);
}

export async function cUpdateCompetition(formData) {
  const sb = supabaseServer();
  const id = String(formData.get('id'));
  const back = (q) => redirect(`/admin/competitions/${id}/details?${q}`);
  const name = String(formData.get('name') || '').trim();
  const start = String(formData.get('start_date') || '');
  const end = String(formData.get('end_date') || '');
  if (!name) back('error=1');
  if (start && end && end < start) back('error=2');
  const { error } = await sb.from('competitions').update({
    name,
    format: String(formData.get('format') || 'knockout'),
    status: String(formData.get('status') || 'upcoming'),
    venue: String(formData.get('venue') || '').trim() || null,
    description: String(formData.get('description') || '').trim() || null,
    start_date: start || null,
    end_date: end || null,
  }).eq('id', id);
  if (error) back('error=3');
  revalidatePath('/');
  revalidatePath('/competitions');
  refresh(id);
  redirect(`/admin/competitions/${id}/teams?ok=details`);
}

export async function cAddTeam(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const back = (q) => redirect(`/admin/competitions/${cid}/teams?${q}`);
  const name = String(formData.get('name') || '').trim();
  if (!name) back('error=1');
  const { error } = await sb.from('teams').insert({ competition_id: cid, name });
  if (error) back('error=2');
  refresh(cid);
  back('ok=added');
}

export async function cDeleteTeam(formData) {
  const cid = String(formData.get('competition_id'));
  const { error } = await supabaseServer().from('teams').delete().eq('id', String(formData.get('id')));
  refresh(cid);
  redirect(`/admin/competitions/${cid}/teams?${error ? 'error=3' : 'ok=deleted'}`);
}

export async function cSetTeamLogo(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const back = (q) => redirect(`/admin/competitions/${cid}/teams?${q}`);
  const id = String(formData.get('id'));
  const img = formData.get('photo');
  if (!img || img.size === 0) back('error=4');
  if (img.size > 3.5 * 1024 * 1024) back('error=5');
  const ext = (img.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `teams/${id}-${Date.now()}.${ext}`;
  const up = await sb.storage.from('media').upload(path, img, { contentType: img.type });
  if (up.error) back('error=6');
  const { error } = await sb.from('teams').update({ logo_url: sb.storage.from('media').getPublicUrl(path).data.publicUrl }).eq('id', id);
  if (error) back('error=6');
  refresh(cid);
  back('ok=logo');
}

export async function cSetCaptain(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const back = (q) => redirect(`/admin/competitions/${cid}/teams?${q}`);
  const teamId = String(formData.get('team_id'));
  const playerId = String(formData.get('captain') || '');
  if (playerId) {
    const { data: ok } = await sb.from('competition_players').select('id').eq('team_id', teamId).eq('player_id', playerId).maybeSingle();
    if (!ok) back('error=7');
  }
  const { error } = await sb.from('teams').update({ captain_player_id: playerId || null }).eq('id', teamId);
  if (error) back('error=3');
  refresh(cid);
  back('ok=captain');
}

export async function cRegisterPlayer(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const team = String(formData.get('team_id') || '');
  const back = (q) => redirect(`/admin/competitions/${cid}/players?${team ? `team=${team}&` : ''}${q}`);
  const code = String(formData.get('code') || '').trim().toUpperCase();
  if (!code) back('error=1');
  const { data: comp } = await sb.from('competitions').select('sport_id').eq('id', cid).maybeSingle();
  const { data: p } = await sb.from('players').select('id,status').eq('player_code', code).maybeSingle();
  if (!comp || !p || p.status !== 'active') back('error=2');
  const { data: ps } = await sb.from('player_sports').select('player_id').eq('player_id', p.id).eq('sport_id', comp.sport_id).maybeSingle();
  if (!ps) back('error=3');
  const j = String(formData.get('jersey') || '');
  const { error } = await sb.from('competition_players').insert({
    competition_id: cid,
    player_id: p.id,
    team_id: team || null,
    jersey_number: j === '' ? null : Number(j),
  });
  if (error) back(error.message.includes('team_jersey') ? 'error=5' : error.code === '23505' ? 'error=4' : 'error=6');
  refresh(cid);
  back('ok=added');
}

export async function cUpdateRegistration(formData) {
  const sb = supabaseServer();
  const cid = String(formData.get('competition_id'));
  const team = String(formData.get('team_id') || '');
  const j = String(formData.get('jersey') || '');
  const { error } = await sb.from('competition_players').update({
    team_id: team || null,
    jersey_number: j === '' ? null : Number(j),
  }).eq('id', String(formData.get('id')));
  refresh(cid);
  redirect(`/admin/competitions/${cid}/players?${error ? `error=${error.message.includes('team_jersey') ? 5 : 6}` : 'ok=saved'}`);
}

export async function cRemoveRegistration(formData) {
  const cid = String(formData.get('competition_id'));
  const { error } = await supabaseServer().from('competition_players').delete().eq('id', String(formData.get('id')));
  refresh(cid);
  redirect(`/admin/competitions/${cid}/players?${error ? 'error=6' : 'ok=removed'}`);
}
