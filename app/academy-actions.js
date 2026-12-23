'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol } from '@/lib/volunteerData';
import { PLAY_SPORTS } from '@/lib/academy';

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
const fresh = () => { revalidatePath('/academy', 'layout'); revalidatePath('/admin/academy'); revalidatePath('/volunteer/academy'); };

export async function batchSave(fd) {
  const { sb, back } = await guard(fd);
  const bid = id(S(fd, 'id'));
  const name = S(fd, 'name');
  if (name.length < 2) redirect(url(back, 'err=name'));
  const a1 = Math.max(3, Math.min(25, parseInt(S(fd, 'age_min'), 10) || 6));
  const a2 = Math.max(a1, Math.min(25, parseInt(S(fd, 'age_max'), 10) || 14));
  const row = {
    name: name.slice(0, 60), sport: S(fd, 'sport').slice(0, 30) || 'Football', age_min: a1, age_max: a2,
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

// Add a kid: either with a GZM ID (name is taken from the player's profile) or as a guest / foreign kid.
export async function kidSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  if (!b) redirect(url(back, 'err=save'));
  const code = S(fd, 'gzm').toUpperCase().replace(/\s+/g, '');
  let first = S(fd, 'first_name').slice(0, 30);
  let last = Array.from(S(fd, 'last_name'))[0] || '';
  let player_code = null;
  if (code) {
    const { data: p } = await sb.from('players').select('player_code,full_name').eq('player_code', code).maybeSingle();
    if (!p) redirect(url(back, `b=${b}&err=gzm`));
    const parts = String(p.full_name || '').trim().split(/\s+/).filter(Boolean);
    first = (parts[0] || 'Player').slice(0, 30);
    last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '';
    player_code = p.player_code;
  }
  if (!first) redirect(url(back, `b=${b}&err=kid`));
  const age = parseInt(S(fd, 'age'), 10);
  const { error } = await sb.from('gz_ac_kids').insert({
    batch_id: b, first_name: first, last_initial: /[\p{L}]/u.test(last) ? last.toUpperCase() : '', player_code,
    age: Number.isInteger(age) && age >= 3 && age <= 25 ? age : null,
  });
  if (error) redirect(url(back, `b=${b}&err=${/duplicate|unique/i.test(error.message) ? 'dupkid' : 'save'}`));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function kidToggle(fd) {
  const { sb, back } = await guard(fd);
  await sb.from('gz_ac_kids').update({ active: S(fd, 'to') === '1' }).eq('id', id(S(fd, 'id')));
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

// Attendance + the skills taught in this class, saved together
export async function attendanceSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const s = id(S(fd, 'session_id'));
  if (!s) redirect(url(back, `b=${b}&err=save`));
  const [{ data: kids }, { data: defs }] = await Promise.all([
    sb.from('gz_ac_kids').select('id').eq('batch_id', b).eq('active', true),
    sb.from('gz_ac_skilldefs').select('id,name').eq('active', true),
  ]);
  const rows = (kids || []).map((k) => ({ session_id: s, kid_id: k.id, present: fd.get(`p_${k.id}`) === 'on' }));
  if (rows.length) {
    const { error } = await sb.from('gz_ac_att').upsert(rows, { onConflict: 'session_id,kid_id' });
    if (error) redirect(url(back, `b=${b}&s=${s}&err=save`));
  }
  const names = (defs || []).filter((d) => fd.get(`t_${d.id}`) === 'on').map((d) => d.name);
  const extra = S(fd, 'new_skill').slice(0, 40);
  if (extra.length >= 2 && !names.includes(extra)) names.push(extra);
  if (names.includes(extra)) {
    await sb.from('gz_ac_skilldefs').upsert({ sport: S(fd, 'new_sport').slice(0, 30) || 'Football', name: extra, icon: '⭐' }, { onConflict: 'name', ignoreDuplicates: true });
  }
  await sb.from('gz_ac_taught').delete().eq('session_id', s);
  if (names.length) {
    const { error } = await sb.from('gz_ac_taught').insert(names.map((skill) => ({ session_id: s, skill })));
    if (error) redirect(url(back, `b=${b}&s=${s}&err=save`));
  }
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

export async function skillsSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const k = id(S(fd, 'kid_id'));
  if (!k) redirect(url(back, `b=${b}&err=save`));
  const { data: defs } = await sb.from('gz_ac_skilldefs').select('id,name');
  const now = new Date().toISOString();
  const rows = (defs || [])
    .filter((d) => fd.has(`s_${d.id}`))
    .map((d) => ({ kid_id: k, skill: d.name, level: Math.max(0, Math.min(5, parseInt(S(fd, `s_${d.id}`), 10) || 0)), updated_at: now }));
  if (rows.length) {
    const { error } = await sb.from('gz_ac_skills').upsert(rows, { onConflict: 'kid_id,skill' });
    if (error) redirect(url(back, `b=${b}&k=${k}&err=save`));
  }
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}

// Add a new skill to the catalogue (any day)
export async function skillDefSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const name = S(fd, 'name').slice(0, 40);
  const sport = S(fd, 'sport').slice(0, 30) || 'Football';
  const icon = Array.from(S(fd, 'icon')).slice(0, 2).join('') || '⭐';
  const to = b ? `b=${b}&` : '';
  if (name.length < 2) redirect(url(back, `${to}c=1&err=skillname`));
  const { error } = await sb.from('gz_ac_skilldefs').insert({ sport, name, icon });
  if (error) redirect(url(back, `${to}c=1&err=${/duplicate|unique/i.test(error.message) ? 'dupskill' : 'save'}`));
  fresh();
  redirect(url(back, `${to}c=1&ok=1`));
}

export async function skillDefToggle(fd) {
  const { sb, back } = await guard(fd);
  await sb.from('gz_ac_skilldefs').update({ active: S(fd, 'to') === '1' }).eq('id', id(S(fd, 'id')));
  fresh();
  redirect(url(back, 'c=1&ok=1'));
}

// Timed run results from the stopwatch: payload = JSON [{k: kidId, s: seconds}]
export async function runSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const label = S(fd, 'label').slice(0, 20);
  const date = DATE.test(S(fd, 'run_date')) ? S(fd, 'run_date') : new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  let list = [];
  try { list = JSON.parse(S(fd, 'payload')); } catch { list = []; }
  const { data: kids } = await sb.from('gz_ac_kids').select('id').eq('batch_id', b);
  const mine = new Set((kids || []).map((k) => k.id));
  const rows = (Array.isArray(list) ? list : []).slice(0, 60)
    .map((x) => ({ kid_id: Number(x?.k), seconds: Math.round(Number(x?.s) * 100) / 100 }))
    .filter((x) => mine.has(x.kid_id) && Number.isFinite(x.seconds) && x.seconds > 0 && x.seconds < 7200)
    .map((x) => ({ ...x, label, run_date: date }));
  if (label.length < 2 || !rows.length) redirect(url(back, `b=${b}&err=run`));
  const { error } = await sb.from('gz_ac_runs').insert(rows);
  if (error) redirect(url(back, `b=${b}&err=save`));
  fresh();
  redirect(url(back, `b=${b}&ok=runs`));
}

// How each kid played a sport after training
export async function perfSave(fd) {
  const { sb, back } = await guard(fd);
  const b = id(S(fd, 'batch_id'));
  const sport = PLAY_SPORTS.includes(S(fd, 'sport')) ? S(fd, 'sport') : 'Football';
  const date = DATE.test(S(fd, 'perf_date')) ? S(fd, 'perf_date') : new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const { data: kids } = await sb.from('gz_ac_kids').select('id').eq('batch_id', b).eq('active', true);
  const note = S(fd, 'note').slice(0, 120) || null;
  const rows = (kids || [])
    .map((k) => ({ kid_id: k.id, perf_date: date, sport, rating: parseInt(S(fd, `r_${k.id}`), 10) || 0, points: Math.max(0, Math.min(999, parseInt(S(fd, `g_${k.id}`), 10) || 0)), note }))
    .filter((r) => r.rating >= 1 && r.rating <= 5);
  if (!rows.length) redirect(url(back, `b=${b}&p=1&err=perf`));
  const { error } = await sb.from('gz_ac_perf').upsert(rows, { onConflict: 'kid_id,perf_date,sport' });
  if (error) redirect(url(back, `b=${b}&p=1&err=save`));
  fresh();
  redirect(url(back, `b=${b}&ok=1`));
}
