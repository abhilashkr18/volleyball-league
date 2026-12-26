import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import GzMapAdmin from '@/components/GzMapAdmin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mohalla Map | Admin' };

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = () => { revalidatePath('/mohalla'); revalidatePath('/admin/mohalla'); };

async function save(fd) {
  'use server';
  const sb = await guard();
  const code = String(fd.get('code') || '').trim();
  const lat = Number(fd.get('lat')), lng = Number(fd.get('lng'));
  const note = String(fd.get('note') || '').trim().slice(0, 80);
  if (!code || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
  const { data: ex } = await sb.from('gz_map_pins').select('id').eq('player_code', code).maybeSingle();
  if (ex) await sb.from('gz_map_pins').update({ lat, lng, note, visible: true }).eq('player_code', code);
  else await sb.from('gz_map_pins').insert({ player_code: code, lat, lng, note, visible: true });
  done();
}
async function hide(fd) {
  'use server';
  const sb = await guard();
  const code = String(fd.get('code') || '');
  await sb.from('gz_map_pins').update({ visible: String(fd.get('to')) === '1' }).eq('player_code', code);
  done();
}
async function del(fd) {
  'use server';
  const sb = await guard();
  await sb.from('gz_map_pins').delete().eq('player_code', String(fd.get('code') || ''));
  done();
}

async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 500) {
    const { data, error } = await make().range(from, from + 499);
    if (error) break;
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out;
}

export default async function Page() {
  const sb = await guard();
  const [players, pins] = await Promise.all([
    allRows(() => sb.from('players').select('player_code,full_name,photo_url').order('full_name')),
    allRows(() => sb.from('gz_map_pins').select('player_code,lat,lng,note,visible').order('id')),
  ]);
  return (
    <main className="wrap">
      <h1>📍 Mohalla Map</h1>
      <p><Link href="/mohalla">Public map dekho</Link></p>
      <GzMapAdmin
        players={players.map((p) => ({ code: p.player_code, name: p.full_name || p.player_code, photo: p.photo_url || null }))}
        pins={pins.map((p) => ({ code: p.player_code, lat: p.lat, lng: p.lng, note: p.note || '', visible: p.visible }))}
        save={save} hide={hide} del={del} />
    </main>
  );
}
