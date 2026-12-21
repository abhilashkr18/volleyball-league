'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export async function setScoringAccess(fd) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) throw new Error('Not an admin');
  const id = String(fd.get('id') || '');
  const open = String(fd.get('open') || '') === '1';
  await sb.rpc('gz_vs_admin_open', { p_match: id, p_open: open });
  revalidatePath('/admin/live-scoring');
  revalidatePath('/volunteer/score');
}
