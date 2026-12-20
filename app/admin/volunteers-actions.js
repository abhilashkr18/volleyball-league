'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) throw new Error('Not an admin');
  return sb;
}
const S = (fd, k) => String(fd.get(k) || '');

// Gives (or resets) the PIN. Leave the box empty to get a random one. The PIN is shown once and is never saved in plain text.
export async function volAdminPin(prev, fd) {
  const sb = await guard();
  const { data, error } = await sb.rpc('gz_vol_admin_pin', { p_id: S(fd, 'id'), p_pin: S(fd, 'pin').replace(/\s/g, '') || null });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail', need: data && data.need };
  revalidatePath('/admin/volunteers');
  return { ok: true, pin: data.pin, code: data.code };
}
export async function volAdminSet(fd) {
  const sb = await guard();
  await sb.rpc('gz_vol_admin_set', { p_id: S(fd, 'id'), p_status: S(fd, 'status') });
  revalidatePath('/admin/volunteers');
}
export async function volAdminLogout(fd) {
  const sb = await guard();
  await sb.rpc('gz_vol_admin_logout', { p_id: S(fd, 'id') });
  revalidatePath('/admin/volunteers');
}
export async function volAdminRemove(fd) {
  const sb = await guard();
  await sb.rpc('gz_vol_admin_remove', { p_id: S(fd, 'id') });
  revalidatePath('/admin/volunteers');
}
export async function volAdminLimit(fd) {
  const sb = await guard();
  const n = parseInt(S(fd, 'max'), 10);
  if (!Number.isFinite(n)) return;
  await sb.rpc('gz_vol_admin_limit', { p_kind: S(fd, 'kind'), p_max: n });
  revalidatePath('/admin/volunteers');
}
