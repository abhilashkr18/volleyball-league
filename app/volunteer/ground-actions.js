'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { getToken } from '@/lib/volunteerData';

const S = (fd, k) => String(fd.get(k) || '');
const done = () => { revalidatePath('/ground'); revalidatePath('/volunteer/ground'); };

async function call(name, args) {
  const t = getToken();
  if (!t) return { error: 'auth' };
  const { data, error } = await supabaseServer().rpc(name, { p_token: t, ...args });
  if (error || !data) return { error: 'fail' };
  if (!data.ok) return { error: data.error || 'fail', left: data.left };
  done();
  return { ok: true, n: Date.now() };
}

export async function gDiaryAdd(prev, fd) { return call('gz_vol_diary_add', { p_body: S(fd, 'body') }); }
export async function gDiaryDelete(fd) { await call('gz_vol_diary_delete', { p_id: Number(S(fd, 'id')) }); }
export async function gStatus(prev, fd) { return call('gz_vol_set_status', { p_state: S(fd, 'state'), p_note: S(fd, 'note') }); }
export async function gIssue(prev, fd) {
  return call('gz_vol_equip_issue', {
    p_equipment: Number(S(fd, 'equipment')), p_qty: parseInt(S(fd, 'qty'), 10) || 0, p_borrower: S(fd, 'borrower'),
    p_due: S(fd, 'due') || null, p_note: S(fd, 'note'),
  });
}
export async function gReturn(prev, fd) {
  return call('gz_vol_equip_return', { p_loan: Number(S(fd, 'loan')), p_condition: S(fd, 'condition') || 'ok', p_note: S(fd, 'note') });
}
