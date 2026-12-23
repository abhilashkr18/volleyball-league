'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol } from '@/lib/volunteerData';
import { SKILLS } from '@/lib/academy';

const S = (fd, k) => String(fd.get(k) || '').trim();
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const BASES = ['/admin/academy', '/volunteer/academy'];
const base = (fd) => (BASES.includes(S(fd, 'back')) ? S(fd, 'back') : '/admin/academy');
const id = (v) => { const x = Number(v); return Number.isInteger(x) && x > 0 ? x : 0; };

// Admin, or a signed-in V+. The database repeats this check, so this is only the friendly part.
async function guard(fd) {
  const sb = supabaseServer();
  const { data: admin } = await sb.rpc('is_admin');
  if (admin) return { sb, admin: true, back: base(fd) };
  const me = await getVol(sb);
  if (me && me.kind === 'VP') return { sb, admin: false, back: '/volunteer/academy' };
  redirect('/login');
}
const url = (back, q) => `${back}${q ? '?' + q : ''}`;
const fresh = () => { revalidatePath('/academy'); revalidatePath('/admin/academy'); revalidatePath('/volunteer/academy'); };

export async function batchSave(fd) {
  const { sb, back } = await guard(fd);
  const bid = id(S(fd, 'id'));
  const name = S(fd, 'name');
  if (name.length < 2) redirect(url(back, 'err=name'));
  const a1 = Math.max(3, Math.min(25, parseInt(S(fd, 'age_min'), 10) || 6));
  const a2 = Math.max(a1, Math.min(25, parseInt(S(fd, 'age_max'), 10) || 14));
  const row = {
    name: name.slice(0, 60), sport: S(fd, 'sport').slice(0, 30) || 'Cricket', age_min: a1, age_max: a2,
    days: S(fd, 'days').slice(0, 60) || null, time_text: S(fd, 'time_text').slice(0, 40) || null,
    coach: S(fd, 'coach').slice(0, 60) || null, about: S(fd, 'about').slice(0, 300) || null,
    active: fd.get('active') === 'on' || !bid,
  };
  const q = bid ? sb.from('gz_ac_batches').update(row).eq('id', bid).select('id') : sb.from('gz_ac_batches').insert(row).select('id');
  const { data, error } = await q;
  if (error || !data?.length) redirect(url(back, 'err=save'));
  fresh();
  redirect(url(back, `b=${data[0].id}&ok=1`));
}

export async function batchDelete(fd) {
  const { sb, admin, back } = await guard(fd);
  if (!admin) redirect(url(back, 'err=admin'));
  await sb.from('gz_ac_batches').delete().eq('id', id(S(fd, 'id')));
  fresh();
  redirect(url(back, 'ok=1'));
}

export async function kidSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const first = S(fd, 'first_name').slice(0, 30);
  if (!b || !first) redirect(url(back, `b=${b}&err=kid`));
  const last = Array.from(S(fd, 'last_name'))[0] || '';
  const age = parseInt(S(fd, 'age'), 10);
  const { error } = await sb.from('gz_ac_kids').insert({
    batch_id: b, first_name: first, last_initial: /[\p{L}]/u.test(last) ? last.toUpperCase() : '',
    age: Number.isInteger(age) && age >= 3 && age <= 25 ? age : null,
  });
  if (error) redirect(url(back, `b=${b}&err=save`));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function kidToggle(fd) {
  const { sb, back } = await guard(fd);
  const k = id(S(fd, 'id'));
  await sb.from('gz_ac_kids').update({ active: S(fd, 'to') === '1' }).eq('id', k);
  fresh();
  redirect(url(back, `b=${id(S(fd, 'batch_id'))}&ok=1`));
}

export async function kidDelete(fd) {
  const { sb, admin, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  if (!admin) redirect(url(back, `b=${b}&err=admin`));
  await sb.from('gz_ac_kids').delete().eq('id', id(S(fd, 'id')));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function sessionSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const d = S(fd, 'session_date');
  if (!b || !DATE.test(d)) redirect(url(back, `b=${b}&err=date`));
  const { data, error } = await sb.from('gz_ac_sessions')
    .upsert({ batch_id: b, session_date: d, topic: S(fd, 'topic').slice(0, 100) || null }, { onConflict: 'batch_id,session_date' }).select('id');
  if (error || !data?.length) redirect(url(back, `b=${b}&err=save`));
  fresh();
  redirect(url(back, `b=${b}&s=${data[0].id}`));
}

export async function sessionDelete(fd) {
  const { sb, admin, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  if (!admin) redirect(url(back, `b=${b}&err=admin`));
  await sb.from('gz_ac_sessions').delete().eq('id', id(S(fd, 'id')));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function attendanceSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const s = id(S(fd, 'session_id'));
  const { data: kids } = await sb.from('gz_ac_kids').select('id').eq('batch_id', b).eq('active', true);
  const rows = (kids || []).map((k) => ({ session_id: s, kid_id: k.id, present: fd.get(`p_${k.id}`) === 'on' }));
  if (!s || !rows.length) redirect(url(back, `b=${b}&err=save`));
  const { error } = await sb.from('gz_ac_att').upsert(rows, { onConflict: 'session_id,kid_id' });
  if (error) redirect(url(back, `b=${b}&s=${s}&err=save`));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function skillsSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const k = id(S(fd, 'kid_id'));
  const rows = SKILLS.map((sk) => ({ kid_id: k, skill: sk, level: Math.max(0, Math.min(5, parseInt(S(fd, `s_${sk}`), 10) || 0)), updated_at: new Date().toISOString() }));
  if (!k) redirect(url(back, `b=${b}&err=save`));
  const { error } = await sb.from('gz_ac_skills').upsert(rows, { onConflict: 'kid_id,skill' });
  if (error) redirect(url(back, `b=${b}&k=${k}&err=save`));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}
