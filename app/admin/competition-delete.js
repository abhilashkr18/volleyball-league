'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

// Deletes a whole competition (teams, matches, players list, auctions go with it).
// Unlike the old delete, it checks the result and tells the admin what went wrong.
export async function cDeleteCompetition(formData) {
  const sb = supabaseServer();
  const id = String(formData.get('id') || '');
  const name = String(formData.get('name') || '');
  const fail = (msg) => redirect(`/admin/competitions?delerr=${encodeURIComponent(msg)}&delname=${encodeURIComponent(name)}`);
  if (formData.get('sure') !== 'on') fail('Tick "Yes, delete" first.');
  const { data, error } = await sb.from('competitions').delete().eq('id', id).select('id');
  if (error) {
    const m = String(error.message || '');
    if (/timeout/i.test(m)) fail('This competition has a lot of data and the database timed out. Try again once. If it repeats, tell your developer. (' + m + ')');
    fail(m || 'The database refused the delete.');
  }
  if (!data || data.length === 0) fail('Nothing was deleted. The admin permission may be missing, or it was already deleted.');
  revalidatePath('/admin/competitions');
  revalidatePath('/competitions');
  revalidatePath('/');
  redirect(`/admin/competitions?deleted=${encodeURIComponent(name)}`);
}
