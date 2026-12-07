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
// week -> Monday of that week, month -> first day of that month (kept as plain dates, no timezone shifts)
function normalise(kind, s) {
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (kind === 'month') dt.setUTCDate(1);
  else dt.setUTCDate(dt.getUTCDate() - ((dt.getUTCDay() + 6) % 7));
  return dt.toISOString().slice(0, 10);
}
async function save(fd) {
  'use server';
  const sb = await guard();
  const kind = fd.get('kind') === 'month' ? 'month' : 'week';
  const raw = String(fd.get('date') || '');
  const code = String(fd.get('player_code') || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || !code) redirect('/admin/awards?error=1');
  const row = {
    kind,
    starts_on: normalise(kind, raw),
    player_code: code,
    highlight: String(fd.get('highlight') || '').trim() || null,
    reason: String(fd.get('reason') || '').trim() || null,
  };
  const { error } = await sb.from('player_awards').upsert(row, { onConflict: 'kind,starts_on' });
  revalidatePath('/awards');
  redirect(`/admin/awards?${error ? 'error=1' : 'saved=1'}`);
}
async function remove(fd) {
  'use server';
  const sb = await guard();
  await sb.from('player_awards').delete().eq('id', fd.get('id'));
  revalidatePath('/awards');
  redirect('/admin/awards?saved=1');
}
const lab = (a) => (a.kind === 'month'
  ? new Date(a.starts_on + 'T00:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  : 'Week of ' + new Date(a.starts_on + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }));

export default async function AdminAwards({ searchParams }) {
  const sb = await guard();
  const [{ data: rows }, { data: players }] = await Promise.all([
    sb.from('player_awards').select('*').order('starts_on', { ascending: false }).limit(60),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
  ]);
  const by = new Map((players || []).map((p) => [p.player_code, p.full_name]));
  const today = new Date().toISOString().slice(0, 10);
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <Link href="/awards" className="muted">← Awards</Link>
      <h1>Manage Player Awards</h1>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      {searchParams?.error && <p className="err">Could not save. Choose a date and a player.</p>}
      <form action={save} className="panel">
        <h2>Add or change an award</h2>
        <p className="muted">Pick any date inside the week or month. If that week or month already has a winner, it is replaced.</p>
        <div className="grid">
          <label>Award
            <select name="kind" defaultValue="week">
              <option value="week">Player of the Week</option>
              <option value="month">Player of the Month</option>
            </select>
          </label>
          <label>Date in that week or month<input type="date" name="date" defaultValue={today} required /></label>
          <label>Player
            <select name="player_code" required defaultValue="">
              <option value="" disabled>Select player</option>
              {(players || []).map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
            </select>
          </label>
          <label>Highlight (e.g. 182 runs, 9 wickets)<input name="highlight" /></label>
        </div>
        <label>Why (optional)<textarea name="reason" rows={2} /></label>
        <button className="btn" type="submit">Save award</button>
      </form>
      <h2>Announced awards</h2>
      {(rows || []).length === 0 && <p className="muted">Nothing announced yet.</p>}
      {(rows || []).map((a) => (
        <form key={a.id} action={remove} className="panel" style={{ display: 'flex', gap: '.8rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <input type="hidden" name="id" value={a.id} />
          <span><b>{a.kind === 'month' ? '🏅 Month' : '🥇 Week'}: {by.get(a.player_code) || a.player_code}</b><br /><span className="muted">{lab(a)}{a.highlight ? ` · ${a.highlight}` : ''}</span></span>
          <button className="btn btn-line" type="submit">Delete</button>
        </form>
      ))}
    </main>
  );
}
