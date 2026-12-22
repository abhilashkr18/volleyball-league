'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

const S = (fd, k) => String(fd.get(k) || '').trim();
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = () => { revalidatePath('/', 'layout'); revalidatePath('/admin/festivals'); };

export async function festivalSave(fd) {
  const sb = await guard();
  const id = S(fd, 'id');
  const start = S(fd, 'start_date');
  const end = S(fd, 'end_date') || start;
  const name = S(fd, 'name_en');
  if (name.length < 2 || name.length > 60) redirect('/admin/festivals?err=name');
  if (!DATE.test(start) || !DATE.test(end) || end < start) redirect('/admin/festivals?err=date');
  const col = (k, d) => (HEX.test(S(fd, k)) ? S(fd, k) : d);
  const row = {
    name_en: name,
    name_hi: S(fd, 'name_hi').slice(0, 60) || null,
    greet_en: S(fd, 'greet_en').slice(0, 120) || null,
    greet_hi: S(fd, 'greet_hi').slice(0, 120) || null,
    emoji: (Array.from(S(fd, 'emoji')).slice(0, 4).join('') || '🎉'),
    start_date: start,
    end_date: end,
    yearly: fd.get('yearly') === 'on',
    lead_days: Math.max(0, Math.min(14, parseInt(S(fd, 'lead_days'), 10) || 0)),
    c1: col('c1', '#F59E0B'), c2: col('c2', '#EC4899'), c3: col('c3', '#22D3EE'),
    particles: fd.get('particles') === 'on',
    enabled: fd.get('enabled') === 'on',
  };
  const q = id ? sb.from('gz_festivals').update(row).eq('id', Number(id)) : sb.from('gz_festivals').insert(row);
  const { error } = await q;
  if (error) redirect(`/admin/festivals?err=${/duplicate|unique/i.test(error.message) ? 'dup' : 'save'}`);
  done();
  redirect('/admin/festivals?ok=1');
}

export async function festivalDelete(fd) {
  const sb = await guard();
  await sb.from('gz_festivals').delete().eq('id', Number(S(fd, 'id')));
  done();
  redirect('/admin/festivals?ok=1');
}
