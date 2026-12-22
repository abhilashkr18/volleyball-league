import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function admin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/admin');
  return sb;
}
const back = (m) => { revalidatePath('/admin/seva'); redirect(`/admin/seva?m=${encodeURIComponent(m)}`); };

async function award(fd) {
  'use server';
  const sb = await admin();
  const code = String(fd.get('code') || '').trim().toUpperCase();
  const { data: p } = await sb.from('players').select('full_name').eq('player_code', code).maybeSingle();
  if (!p) back('Ye GZM ID nahi mili');
  const { error } = await sb.from('gz_seva_log').insert({ player_code: code, type_id: Number(fd.get('type')), note: String(fd.get('note') || '').trim().slice(0, 200) || null });
  revalidatePath(`/players/${code}`);
  back(error ? 'Coin nahi mila, dobara try karo' : `✅ ${p.full_name} ko coin mil gaya`);
}
async function saveType(fd) {
  'use server';
  const sb = await admin();
  const name = String(fd.get('name') || '').trim().slice(0, 60);
  const { error } = await sb.from('gz_seva_types').upsert({ name, coins: Number(fd.get('coins')) }, { onConflict: 'name' });
  back(error || !name ? 'Kaam save nahi hua' : '✅ Rate save ho gaya');
}
async function undo(fd) {
  'use server';
  const sb = await admin();
  const { data } = await sb.from('gz_seva_log').delete().eq('id', Number(fd.get('id'))).is('moved_at', null).select('id');
  back(data?.length ? 'Entry hata di' : 'Ye coin fantasy me ja chuka hai, hat nahi sakta');
}

export default async function Seva({ searchParams }) {
  const sb = await admin();
  const [{ data: types }, { data: log }, { data: players }] = await Promise.all([
    sb.from('gz_seva_types').select('*').order('coins'),
    sb.from('gz_seva_log').select('*').order('created_at', { ascending: false }).limit(30),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name').limit(1000),
  ]);
  const nameOf = Object.fromEntries((players || []).map((p) => [p.player_code, p.full_name]));
  const box = { border: '1px solid #444', borderRadius: 12, padding: '.8rem', marginBottom: '1rem' };
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <p><Link href="/admin">← Admin</Link></p>
      <h1>Seva coin</h1>
      {searchParams.m && <p><b>{searchParams.m}</b></p>}
      <form action={award} style={box}>
        <label>Player</label>
        <select name="code" required defaultValue="">
          <option value="" disabled>Player chuno</option>
          {(players || []).map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name} · {p.player_code}</option>)}
        </select>
        <label>Kaun sa kaam</label>
        <select name="type" required>{(types || []).map((t) => <option key={t.id} value={t.id}>{t.name} · {t.coins} coin</option>)}</select>
        <label>Kyu diya (sabko dikhega)</label>
        <input name="note" required maxLength={200} placeholder="Jaise: Sunday ko pitch roll ki" />
        <button type="submit" style={{ marginTop: '.8rem' }}>Coin do</button>
      </form>
      <form action={saveType} style={box}>
        <b>Naya kaam ya rate badlo</b> <small>(same naam likhoge to rate badlega)</small>
        <input name="name" required placeholder="Kaam ka naam" />
        <input name="coins" type="number" min="1" max="1000" required placeholder="Coin" />
        <button type="submit" style={{ marginTop: '.8rem' }}>Save</button>
      </form>
      <h2>Haal ki entries</h2>
      {(log || []).map((l) => (
        <form key={l.id} action={undo} style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', marginBottom: '.4rem' }}>
          <input type="hidden" name="id" value={l.id} />
          <span>{nameOf[l.player_code] || l.player_code} · {l.work} · +{l.coins}{l.moved_at ? ' · fantasy me gaya' : ''}</span>
          <button type="submit">Hatao</button>
        </form>
      ))}
    </main>
  );
}
