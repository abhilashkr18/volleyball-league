'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { COOKIE, getToken, safeNext } from '@/lib/fantasyData';

const S = (fd, k) => String(fd.get(k) || '');
const go = (next, q) => redirect(`${next}${next.includes('?') ? '&' : '?'}${q}`);
function setSession(token) {
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365, secure: process.env.NODE_ENV === 'production' });
}

// Log in with gamer tag, GZM ID, email or phone, plus the PIN.
export async function fantasyLogin(prev, fd) {
  const next = safeNext(fd.get('next'));
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_fantasy_login', { p_id: S(fd, 'id'), p_pin: S(fd, 'pin') });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  setSession(data.token);
  revalidatePath('/fantasy');
  go(next, 'msg=back');
}

// A GZM player proves who they are with the GZM ID and date of birth.
export async function fantasyRegisterGzm(prev, fd) {
  const next = safeNext(fd.get('next'));
  if (S(fd, 'pin') !== S(fd, 'pin2')) return { error: 'pin2' };
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_fantasy_register_gzm', { p_code: S(fd, 'code'), p_dob: S(fd, 'dob'), p_tag: S(fd, 'tag'), p_pin: S(fd, 'pin'), p_avatar: S(fd, 'avatar') });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  setSession(data.token);
  revalidatePath('/fantasy');
  go(next, 'msg=welcome');
}

// Everybody else gives real contact details. The admin approves them later.
export async function fantasyRegisterGuest(prev, fd) {
  const next = safeNext(fd.get('next'));
  if (S(fd, 'pin') !== S(fd, 'pin2')) return { error: 'pin2' };
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_fantasy_register_guest', {
    p_name: S(fd, 'name'), p_phone: S(fd, 'phone'), p_email: S(fd, 'email'), p_village: S(fd, 'village'), p_ref: S(fd, 'ref'),
    p_tag: S(fd, 'tag'), p_pin: S(fd, 'pin'), p_avatar: S(fd, 'avatar'),
  });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  setSession(data.token);
  revalidatePath('/fantasy');
  go(next, 'msg=welcome');
}

export async function fantasyLogout() {
  cookies().delete(COOKIE);
  revalidatePath('/fantasy');
  redirect('/fantasy?msg=out');
}

// Once a day, grows with the streak.
export async function fantasyDaily() {
  const t = getToken();
  if (!t) redirect('/fantasy/login?next=/fantasy');
  const sb = supabaseServer();
  const { data } = await sb.rpc('gz_fantasy_daily', { p_token: t });
  revalidatePath('/fantasy');
  revalidatePath('/fantasy/me');
  if (data && data.ok && data.claimed) redirect(`/fantasy?msg=daily&n=${data.bonus}&s=${data.streak}`);
  redirect('/fantasy?msg=daily0');
}

export async function fantasySave(input) {
  const t = getToken();
  if (!t) return { ok: false, error: 'auth' };
  const sb = supabaseServer();
  const picks = Array.isArray(input && input.picks) ? input.picks.map(String).slice(0, 20) : [];
  const { data, error } = await sb.rpc('gz_fantasy_save', { p_token: t, p_match: String((input && input.matchId) || ''), p_picks: picks, p_cap: String((input && input.captain) || ''), p_vice: String((input && input.vice) || '') });
  if (error || !data) return { ok: false, error: 'fail' };
  if (data.ok) { revalidatePath('/fantasy'); revalidatePath('/fantasy/me'); revalidatePath(`/fantasy/${input.matchId}`); }
  return data;
}

// Predict the winner of a match before it starts (+30 coins; +100 more when the pick wins).
export async function fantasyPredict(input) {
  const t = getToken();
  if (!t) return { ok: false, error: 'auth' };
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_fantasy_predict', { p_token: t, p_match: String((input && input.matchId) || ''), p_team: String((input && input.teamId) || '') });
  if (error || !data) return { ok: false, error: 'fail' };
  if (data.ok) { revalidatePath('/fantasy'); revalidatePath('/fantasy/me'); revalidatePath(`/fantasy/${input.matchId}`); }
  return data;
}
