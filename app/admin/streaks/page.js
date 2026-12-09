import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const SPORTS = ['cricket', 'volleyball'];
const num = (v) => {
  const n = Number.parseInt(String(v ?? '').trim(), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}

// Changes only the three streak numbers. Milestones and everything else in extras stay as they were.
async function save(fd) {
  'use server';
  const sb = await guard();
  const code = String(fd.get('code') || '');
  const sport = SPORTS.includes(String(fd.get('sport'))) ? String(fd.get('sport')) : 'cricket';
  const cur = num(fd.get('current'));
  const best = num(fd.get('best'));
  const end = String(fd.get('end') || '').trim();
  const { data: row } = await sb.from('player_career').select('extras').eq('player_code', code).maybeSingle();
  const extras = { ...(row?.extras || {}) };
  const e = { ...(extras[sport] || {}) };
  if (cur != null) e.current_win_streak = cur;
  if (best != null) e.best_win_streak = best;
  if ((e.current_win_streak || 0) > (e.best_win_streak || 0)) e.best_win_streak = e.current_win_streak;
  if (end) e.best_win_streak_end = end; else delete e.best_win_streak_end;
  extras[sport] = e;
  const { error } = row
    ? await sb.from('player_career').update({ extras }).eq('player_code', code)
    : await sb.from('player_career').insert({ player_code: code, stats: {}, other: {}, extras });
  revalidatePath('/streaks');
  revalidatePath(`/players/${code}`);
  redirect(`/admin/streaks?sport=${sport}&${error ? `error=${encodeURIComponent(error.message)}` : `saved=${code}`}#p-${code}`);
}

const CSS = `
.as-tabs{display:flex;gap:.6rem;margin:.8rem 0 1rem}
.as-tabs a{padding:.55rem 1.2rem;border-radius:999px;font-weight:800;text-decoration:none;color:var(--ch);border:2px solid var(--ch)}
.as-tabs a.on{background:var(--ch);color:#04121C}
.as-row{padding:.8rem;margin:.6rem 0;border-radius:16px;border:1.5px solid rgba(103,232,249,.35);border-left:6px solid var(--ch);background:#081423;scroll-margin-top:1rem}
.as-row.ok{border-color:#4ADE80;box-shadow:0 0 18px rgba(74,222,128,.35)}
.as-row h3{margin:0 0 .5rem;font-size:1.05rem}
.as-grid{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.as-grid label{font-size:.78rem;font-weight:700;color:#8FB8D0}
.as-grid input{width:100%;margin-top:.2rem}
.as-wide{grid-column:1/-1}
`;

export default async function AdminStreaks({ searchParams }) {
  const sb = await guard();
  const sport = searchParams?.sport === 'volleyball' ? 'volleyball' : 'cricket';
  const color = sport === 'cricket' ? '#4ADE80' : '#FB923C';
  const [{ data: players }, { data: careers }] = await Promise.all([
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
    sb.from('player_career').select('player_code,extras'),
  ]);
  const ex = new Map((careers || []).map((c) => [c.player_code, c.extras?.[sport] || {}]));
  const list = (players || [])
    .map((p) => ({ ...p, e: ex.get(p.player_code) || {} }))
    .sort((a, b) => (b.e.best_win_streak || 0) - (a.e.best_win_streak || 0) || a.full_name.localeCompare(b.full_name));
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href={`/streaks?sport=${sport}`} className="muted">← Streaks</Link>
      <h1>Edit streaks</h1>
      <p className="muted">Winning streak numbers for each player. If the current streak is higher than the best, the best is raised to match. Milestones are not touched.</p>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#4ADE80' }}>✅ Saved {searchParams.saved}</p>}
      {searchParams?.error && <p className="err">Could not save: {searchParams.error}</p>}
      <nav className="as-tabs">
        <Link href="/admin/streaks?sport=cricket" className={sport === 'cricket' ? 'on' : ''} style={{ '--ch': '#4ADE80' }}>🏏 Cricket</Link>
        <Link href="/admin/streaks?sport=volleyball" className={sport === 'volleyball' ? 'on' : ''} style={{ '--ch': '#FB923C' }}>🏐 Volleyball</Link>
      </nav>
      {list.map((p) => (
        <form key={p.player_code} action={save} id={`p-${p.player_code}`} className={`as-row${searchParams?.saved === p.player_code ? ' ok' : ''}`} style={{ '--ch': color }}>
          <input type="hidden" name="code" value={p.player_code} />
          <input type="hidden" name="sport" value={sport} />
          <h3>{p.full_name} <span className="muted">· {p.player_code}</span></h3>
          <div className="as-grid">
            <label>Current streak<input name="current" type="number" min="0" step="1" inputMode="numeric" defaultValue={p.e.current_win_streak ?? ''} /></label>
            <label>Best streak<input name="best" type="number" min="0" step="1" inputMode="numeric" defaultValue={p.e.best_win_streak ?? ''} /></label>
            <label className="as-wide">Best streak ended on (text, e.g. 2025-11-03)<input name="end" defaultValue={p.e.best_win_streak_end ?? ''} /></label>
          </div>
          <button className="btn" type="submit" style={{ marginTop: '.6rem' }}>Save {p.full_name}</button>
        </form>
      ))}
    </main>
  );
}
