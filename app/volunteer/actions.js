'use server';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { COOKIE, CODE_COOKIE, getToken, safeCode } from '@/lib/volunteerData';

const S = (fd, k) => String(fd.get(k) || '');
const secure = process.env.NODE_ENV === 'production';
const YEAR = 60 * 60 * 24 * 365;

function device() {
  try { return String(headers().get('user-agent') || '').slice(0, 120); } catch { return ''; }
}

// Ask to become a volunteer. The admin gives the PIN later, so there is nothing to log in with yet.
export async function volRegister(prev, fd) {
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_vol_register', {
    p_kind: S(fd, 'kind'), p_name: S(fd, 'name'), p_mobile: S(fd, 'mobile'), p_village: S(fd, 'village'), p_ref: S(fd, 'ref'),
  });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  cookies().set(CODE_COOKIE, data.code, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: YEAR, secure });
  return { ok: true, code: data.code };
}

export async function volLogin(prev, fd) {
  const code = safeCode(S(fd, 'code'));
  if (!code) return { error: 'login' };
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_vol_login', { p_code: code, p_pin: S(fd, 'pin').replace(/\s/g, ''), p_device: device() });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  cookies().set(COOKIE, data.token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30, secure });
  cookies().set(CODE_COOKIE, data.code, { httpOnly: false, sameSite: 'lax', path: '/', maxAge: YEAR, secure });
  revalidatePath('/volunteer');
  redirect('/volunteer');
}

export async function volLogout() {
  const t = getToken();
  if (t) { try { await supabaseServer().rpc('gz_vol_logout', { p_token: t }); } catch {} }
  cookies().delete(COOKIE);
  revalidatePath('/volunteer');
  redirect('/volunteer/login?msg=out');
}

export async function volSaveProfile(prev, fd) {
  const t = getToken();
  if (!t) return { error: 'auth' };
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('gz_vol_update_profile', { p_token: t, p_display: S(fd, 'display'), p_bio: S(fd, 'bio'), p_photo: S(fd, 'photo') });
  if (error || !data || !data.ok) return { error: data && data.error ? data.error : 'fail' };
  revalidatePath('/volunteer');
  return { ok: true, photo: S(fd, 'photo') || null };
}
