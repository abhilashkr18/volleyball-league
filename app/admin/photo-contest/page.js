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
const monday = (s) => {
  const d = s ? new Date(s + 'T00:00:00Z') : new Date(Date.now() + 5.5 * 3600 * 1000);
  if (Number.isNaN(d.getTime())) return monday('');
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const shift = (w, days) => { const d = new Date(w + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const wl = (w) => 'Week of ' + new Date(w + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

async function saveEntries(fd) {
  'use server';
  const sb = await guard();
  const week = monday(String(fd.get('week')));
  const ids = fd.getAll('photo').map(String).filter(Boolean);
  await sb.from('photo_contest_entries').delete().eq('week_start', week);
  if (ids.length) await sb.from('photo_contest_entries').insert(ids.map((photo_id) => ({ week_start: week, photo_id })));
  revalidatePath('/photo-vote');
  redirect(`/admin/photo-contest?week=${week}&saved=1`);
}
async function resetVotes(fd) {
  'use server';
  const sb = await guard();
  const week = monday(String(fd.get('week')));
  await sb.from('photo_votes').delete().eq('week_start', week);
  revalidatePath('/photo-vote');
  redirect(`/admin/photo-contest?week=${week}&saved=1`);
}

export default async function AdminContest({ searchParams }) {
  const sb = await guard();
  const week = monday(searchParams?.week);
  const [{ data: photos }, { data: entries }, { data: counts }] = await Promise.all([
    sb.from('photos').select('id,image_url,caption').order('created_at', { ascending: false }).limit(120),
    sb.from('photo_contest_entries').select('photo_id').eq('week_start', week),
    sb.from('photo_vote_counts').select('photo_id,votes').eq('week_start', week),
  ]);
  const chosen = new Set((entries || []).map((e) => String(e.photo_id)));
  const votes = new Map((counts || []).map((c) => [String(c.photo_id), c.votes]));
  return (
    <main className="wrap" style={{ maxWidth: 900 }}>
      <Link href="/photo-vote" className="muted">← Photo of the Week</Link>
      <h1>Manage Photo Contest</h1>
      <div style={{ display: 'flex', gap: '.6rem', alignItems: 'center', flexWrap: 'wrap', margin: '.6rem 0' }}>
        <Link className="btn btn-line" href={`/admin/photo-contest?week=${shift(week, -7)}`}>← Previous</Link>
        <b>{wl(week)}</b>
        <Link className="btn btn-line" href={`/admin/photo-contest?week=${shift(week, 7)}`}>Next →</Link>
      </div>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      <p className="muted">Tick the photos that people can vote on this week (4 to 8 works best), then save. Voting happens on the Photo Vote page.</p>
      <form action={saveEntries}>
        <input type="hidden" name="week" value={week} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: '.6rem' }}>
          {(photos || []).map((p) => (
            <label key={p.id} style={{ display: 'block', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,.14)', background: '#101014', cursor: 'pointer' }}>
              <img src={p.image_url} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} />
              <span style={{ display: 'flex', alignItems: 'center', gap: '.4rem', padding: '.4rem .5rem', fontSize: '.85rem' }}>
                <input type="checkbox" name="photo" value={p.id} defaultChecked={chosen.has(String(p.id))} style={{ width: 20, height: 20 }} />
                {chosen.has(String(p.id)) ? `${votes.get(String(p.id)) || 0} votes` : 'Select'}
              </span>
            </label>
          ))}
        </div>
        <p style={{ marginTop: '1rem' }}><button className="btn" type="submit">Save this week&apos;s photos</button></p>
      </form>
      <form action={resetVotes} style={{ marginTop: '1.4rem' }}>
        <input type="hidden" name="week" value={week} />
        <button className="btn btn-line" type="submit">Reset votes for this week</button>
      </form>
    </main>
  );
}
