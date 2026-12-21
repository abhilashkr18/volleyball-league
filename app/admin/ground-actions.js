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
const done = () => { revalidatePath('/ground'); revalidatePath('/admin/ground'); revalidatePath('/volunteer/ground'); };

export async function adminStatus(fd) {
  const sb = await guard();
  await sb.rpc('gz_ground_admin_status', { p_state: S(fd, 'state'), p_note: S(fd, 'note') });
  done();
}
export async function adminDiaryAdd(fd) {
  const sb = await guard();
  await sb.rpc('gz_ground_admin_diary', { p_body: S(fd, 'body') });
  done();
}
export async function adminDiarySet(fd) {
  const sb = await guard();
  await sb.rpc('gz_ground_admin_diary_set', { p_id: Number(S(fd, 'id')), p_action: S(fd, 'action') });
  done();
}
export async function adminEquipSave(fd) {
  const sb = await guard();
  const id = S(fd, 'id');
  await sb.rpc('gz_equip_admin_save', { p_id: id ? Number(id) : null, p_name: S(fd, 'name'), p_qty: parseInt(S(fd, 'qty'), 10) || 0, p_note: S(fd, 'note') });
  done();
}
export async function adminEquipRemove(fd) {
  const sb = await guard();
  await sb.rpc('gz_equip_admin_remove', { p_id: Number(S(fd, 'id')) });
  done();
}
