'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { getToken } from '@/lib/volunteerData';

const S = (fd, k) => String(fd.get(k) || '');

async function call(name, args) {
  const t = getToken();
  if (!t) return { error: 'auth' };
  const { data, error } = await supabaseServer().rpc(name, { p_token: t, ...args });
  if (error || !data) return { error: 'fail' };
  if (!data.ok) return { error: data.error || 'fail' };
  return { ...data, ok: true, n: Date.now() };
}
const freshStories = (key) => { revalidatePath('/khabar'); if (key) revalidatePath(`/khabar/${key}`); revalidatePath('/volunteer/khabar'); };
const freshEvents = () => { revalidatePath('/'); revalidatePath('/events'); revalidatePath('/volunteer/events'); };

export async function vStorySave(prev, fd) {
  const r = await call('gz_vol_story_save', {
    p_key: S(fd, 'key') || null, p_kind: S(fd, 'kind'), p_sport: S(fd, 'sport'), p_date: S(fd, 'date') || null,
    p_h_en: S(fd, 'h_en'), p_h_hi: S(fd, 'h_hi'), p_s_en: S(fd, 's_en'), p_s_hi: S(fd, 's_hi'), p_b_en: S(fd, 'b_en'), p_b_hi: S(fd, 'b_hi'),
  });
  if (r.ok) freshStories(r.key);
  return r;
}
export async function vStoryDelete(fd) {
  const key = S(fd, 'key');
  const r = await call('gz_vol_story_delete', { p_key: key });
  if (r.ok) freshStories(key);
}

// The time box is in Indian time.
const toIso = (when) => { const d = new Date(`${when}:00+05:30`); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };
export async function vEventSave(prev, fd) {
  const iso = toIso(S(fd, 'starts'));
  if (!iso) return { error: 'date' };
  const sport = S(fd, 'sport') ? Number(S(fd, 'sport')) : null;
  const id = S(fd, 'id');
  const r = id
    ? await call('gz_vol_event_update', { p_id: id, p_title: S(fd, 'title'), p_starts: iso, p_sport: sport, p_venue: S(fd, 'venue'), p_desc: S(fd, 'desc') })
    : await call('gz_vol_event_add', { p_title: S(fd, 'title'), p_starts: iso, p_sport: sport, p_venue: S(fd, 'venue'), p_desc: S(fd, 'desc') });
  if (r.ok) freshEvents();
  return r;
}
export async function vEventDelete(fd) {
  const r = await call('gz_vol_event_delete', { p_id: S(fd, 'id') });
  if (r.ok) freshEvents();
}
