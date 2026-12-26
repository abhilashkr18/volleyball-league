'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { CAT_KEYS } from '@/lib/alumni';

const S = (fd, k) => String(fd.get(k) || '').trim();
const id = (v) => { const x = Number(v); return Number.isInteger(x) && x > 0 ? x : 0; };
const back = (q) => redirect(`/admin/alumni${q ? '?' + q : ''}`);
const fresh = () => { revalidatePath('/alumni'); revalidatePath('/admin/alumni'); };

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}

export async function alumniSave(fd) {
  const sb = await guard();
  const aid = id(S(fd, 'id'));
  let name = S(fd, 'name').slice(0, 60);
  const code = S(fd, 'player_code').toUpperCase().replace(/\s+/g, '');
  let player_code = null;
  if (code) {
    const { data: p } = await sb.from('players').select('player_code,full_name').eq('player_code', code).maybeSingle();
    if (!p) back(`err=gzm${aid ? `&e=${aid}` : ''}`);
    player_code = p.player_code;
    if (name.length < 2) name = String(p.full_name || '').slice(0, 60);
  }
  if (name.length < 2) back(`err=name${aid ? `&e=${aid}` : ''}`);
  const yr = parseInt(S(fd, 'batch_year'), 10);
  const photo = S(fd, 'photo_url');
  const row = {
    name, player_code,
    batch_year: Number.isInteger(yr) && yr >= 1990 && yr <= 2100 ? yr : null,
    cat: CAT_KEYS.includes(S(fd, 'cat')) ? S(fd, 'cat') : 'other',
    role_title: S(fd, 'role_title').slice(0, 80) || null,
    place: S(fd, 'place').slice(0, 60) || null,
    story: S(fd, 'story').slice(0, 1200) || null,
    photo_url: /^https?:\/\/\S+$/i.test(photo) ? photo.slice(0, 300) : null,
    mentor: fd.get('mentor') === 'on',
    mentor_note: S(fd, 'mentor_note').slice(0, 200) || null,
    active: aid ? fd.get('active') === 'on' : true,
  };
  const q = aid ? sb.from('gz_alumni').update(row).eq('id', aid).select('id') : sb.from('gz_alumni').insert(row).select('id');
  const { data, error } = await q;
  if (error || !data?.length) back(`err=${/duplicate|unique/i.test(error?.message || '') ? 'dup' : 'save'}${aid ? `&e=${aid}` : ''}`);
  fresh();
  back('ok=1');
}

export async function alumniToggle(fd) {
  const sb = await guard();
  await sb.from('gz_alumni').update({ active: S(fd, 'to') === '1' }).eq('id', id(S(fd, 'id')));
  fresh(); back('ok=1');
}

export async function alumniDelete(fd) {
  const sb = await guard();
  await sb.from('gz_alumni').delete().eq('id', id(S(fd, 'id')));
  fresh(); back('ok=1');
}

export async function askStatus(fd) {
  const sb = await guard();
  const aid = id(S(fd, 'id'));
  if (S(fd, 'do') === 'delete') await sb.from('gz_alumni_asks').delete().eq('id', aid);
  else await sb.from('gz_alumni_asks').update({ status: S(fd, 'do') === 'new' ? 'new' : 'done' }).eq('id', aid);
  fresh(); back('ok=1');
}
