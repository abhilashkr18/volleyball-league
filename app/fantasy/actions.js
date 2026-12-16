'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { COOKIE, getToken } from '@/lib/fantasyData';

const back = (next, q) => redirect(`${next}${next.includes('?') ? '&' : '?'}${q}`);
const safeNext = (v) => { const s = String(v || ''); return /^\/fantasy(\/[A-Za-z0-9-]+)?$/.test(s) ? s : '/fantasy'; };

export async function fantasyJoin(fd) {
  const next = safeNext(fd.get('next'));
  const isNew = fd.get('mode') === 'new';
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_fantasy_join', { p_name: String(fd.get('name') || ''), p_pin: String(fd.get('pin') || ''), p_new: isNew });
  if (error || !data || !data.ok) back(next, `msg=${data && data.error ? data.error : 'fail'}`);
  cookies().set(COOKIE, data.token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365, secure: process.env.NODE_ENV === 'production' });
  revalidatePath('/fantasy');
  back(next, isNew ? 'msg=welcome' : 'msg=back');
}

export async function fantasyLogout() {
  cookies().delete(COOKIE);
  revalidatePath('/fantasy');
  redirect('/fantasy');
}

export async function fantasySave(input) {
  const t = getToken();
  if (!t) return { ok: false, error: 'auth' };
  const sb = supabaseServer();
  const picks = Array.isArray(input && input.picks) ? input.picks.map(String).slice(0, 20) : [];
  const { data, error } = await sb.rpc('gz_fantasy_save', { p_token: t, p_match: String((input && input.matchId) || ''), p_picks: picks, p_cap: String((input && input.captain) || ''), p_vice: String((input && input.vice) || '') });
  if (error || !data) return { ok: false, error: 'fail' };
  if (data.ok) { revalidatePath('/fantasy'); revalidatePath(`/fantasy/${input.matchId}`); }
  return data;
}
