'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Rotation on/off for one match. Needs the column matches.rotation_enabled (a small SQL, run once).
export async function getRotation(matchId) {
  const { data, error } = await supabaseServer().from('matches').select('rotation_enabled').eq('id', matchId).maybeSingle();
  if (error || !data) return { ok: false };
  return { ok: true, on: data.rotation_enabled !== false };
}

export async function setRotation(matchId, on) {
  const sb = supabaseServer();
  const { data, error } = await sb.from('matches').update({ rotation_enabled: !!on }).eq('id', matchId).select('id');
  if (error || !data || !data.length) return { error: 'Could not change rotation. Check that you are signed in as admin.' };
  revalidatePath(`/matches/${matchId}`);
  revalidatePath(`/admin/matches/${matchId}/score`);
  return { ok: true, on: !!on };
}
