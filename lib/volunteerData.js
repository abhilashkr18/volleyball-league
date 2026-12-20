import { cookies } from 'next/headers';

export const COOKIE = 'gz_vol'; // secret session token (httpOnly)
export const CODE_COOKIE = 'gz_volcode'; // not secret: only the ID like V-003, so the nav icon can show

export const getToken = () => cookies().get(COOKIE)?.value || null;
export const getCode = () => {
  const v = String(cookies().get(CODE_COOKIE)?.value || '').toUpperCase();
  return /^(V|VP)-\d{3,6}$/.test(v) ? v : '';
};
export const safeCode = (v) => {
  const s = String(v || '').trim().toUpperCase();
  return /^(V|VP)-\d{3,6}$/.test(s) ? s : '';
};
export const kindOf = (code) => (String(code || '').toUpperCase().startsWith('VP') ? 'VP' : 'V');
export const label = (kind) => (kind === 'VP' ? 'V+' : 'V');

// The logged in volunteer, or null.
export async function getVol(sb) {
  const t = getToken();
  if (!t) return null;
  const { data } = await sb.rpc('gz_vol_me', { p_token: t });
  return data && data.ok ? data : null;
}
export async function getLimits(sb) {
  const { data } = await sb.rpc('gz_vol_limits');
  return data || { v: { max: 0, used: 0 }, vp: { max: 0, used: 0 } };
}

// What each kind of volunteer can do (shown on the profile page).
export const CAN = {
  profile: 'Edit your own photo and bio',
  diary: 'Write Ground Diary lines (text only)',
  status: 'Change the ground status',
  equipment: 'Issue and return equipment',
  khabar: 'Write and edit Kasigoda Khabar stories',
  events: 'Add upcoming events',
  score: 'Score cricket and volleyball matches that the admin has made live',
};
export const CANT = 'Everything else (creating matches, tournaments, auction, players) stays with the admin.';
