import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const clean = (fd) => ({
  title: String(fd.get('title') || '').trim(),
  player_code: String(fd.get('player_code') || '').trim() || null,
  player_name: String(fd.get('player_name') || '').trim() || null,
  value: String(fd.get('value') || '').trim() || null,
  note: String(fd.get('note') || '').trim() || null,
  sort_order: Number.parseInt(String(fd.get('sort_order') || '0'), 10) || 0,
});
async function save(fd) {
  'use server';
  const sb = await guard();
  const row = clean(fd);
  if (!row.title) redirect('/admin/hall-of-fame?error=1');
  const id = fd.get('id');
  const { error } = id ? await sb.from('hall_of_fame').update(row).eq('id', id) : await sb.from('hall_of_fame').insert(row);
  revalidatePath('/hall-of-fame');
  redirect(`/admin/hall-of-fame?${error ? `error=${encodeURIComponent(error.message)}` : 'saved=1'}`);
}
async function remove(fd) {
  'use server';
  const sb = await guard();
  await sb.from('hall_of_fame').delete().eq('id', fd.get('id'));
  revalidatePath('/hall-of-fame');
  redirect('/admin/hall-of-fame?saved=1');
}

function Form({ row, players }) {
  return (
    <form action={save} className="panel" style={{ marginBottom: '1rem' }}>
      {row && <input type="hidden" name="id" value={row.id} />}
      <div className="grid">
        <label>Title (e.g. Highest team total)<input name="title" defaultValue={row?.title || ''} required /></label>
        <label>Value (e.g. 212/3)<input name="value" defaultValue={row?.value || ''} /></label>
        <label>Player (from site)
          <select name="player_code" defaultValue={row?.player_code || ''}>
            <option value="">None</option>
            {players.map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
          </select>
        </label>
        <label>Or name (outside player / team)<input name="player_name" defaultValue={row?.player_name || ''} /></label>
        <label>Order (small number shows first)<input name="sort_order" type="number" defaultValue={row?.sort_order ?? 0} /></label>
      </div>
      <label>Note<textarea name="note" rows={2} defaultValue={row?.note || ''} /></label>
      <button className="btn" type="submit">{row ? 'Save changes' : 'Add record'}</button>
    </form>
  );
}

export default async function AdminHof({ searchParams }) {
  const sb = await guard();
  const [{ data: rows }, { data: players }] = await Promise.all([
    sb.from('hall_of_fame').select('*').order('sort_order').order('id'),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
  ]);
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <Link href="/hall-of-fame" className="muted">← Hall of Fame</Link>
      <h1>Manage Hall of Fame</h1>
      <p className="muted">All-time records (runs, wickets, etc.) come from player stats automatically. Add special records here.</p>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      {searchParams?.error && <p className="err">Could not save: {searchParams.error === '1' ? 'Title is required.' : searchParams.error}</p>}
      <p><a className="btn btn-line" href="#existing">⬇ Jump to existing records (edit / delete)</a></p>
      <h2>Add new record</h2>
      <Form players={players || []} />
      <h2 id="existing">Existing records</h2>
      {(rows || []).length === 0 && <p className="muted">No special records yet.</p>}
      {(rows || []).map((r) => (
        <div key={r.id} id={`rec-${r.id}`} style={{ scrollMarginTop: '1rem' }}>
          <Form row={r} players={players || []} />
          <form action={remove} style={{ marginTop: '-.6rem', marginBottom: '1.2rem' }}>
            <input type="hidden" name="id" value={r.id} />
            <button className="btn btn-line" type="submit">Delete "{r.title}"</button>
          </form>
        </div>
      ))}
    </main>
  );
}
