import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchFeed, kindOf } from '@/lib/khabar';
import { toggleFlag } from '../khabar-actions';

export const dynamic = 'force-dynamic';

const ERRORS = { 4: 'Could not save. Did you run the Khabar SQL step?', 5: 'Only admins can do this.' };

export default async function AdminKhabar({ searchParams }) {
  const sb = supabaseServer();
  const feed = await fetchFeed(sb, { includeHidden: true });
  const f = searchParams?.f || 'all';
  const q = String(searchParams?.q || '').toLowerCase();
  const n = Math.min(Math.max(Number(searchParams?.n) || 40, 40), 600);
  const list = feed.filter((p) => (f === 'all' || (f === 'edited' && p.edited && !p.manual) || (f === 'manual' && p.manual) || (f === 'hidden' && p.hidden) || (f === 'pinned' && p.pinned))
    && (!q || `${p.headline.en} ${p.headline.hi} ${p.key}`.toLowerCase().includes(q)));
  const chip = (k, label) => <Link key={k} className={f === k ? 'btn' : 'btn btn-line'} href={`/admin/khabar?f=${k}`}>{label}</Link>;
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/khabar">View the newspaper</Link></p>
      <h1>Kasigoda Khabar</h1>
      <p className="muted">Stories appear here by themselves from KPL, events, matches, auctions and the archive. Edit any story, hide it, pin it, or add your own.</p>
      {searchParams?.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      <p><Link className="btn" href="/admin/khabar/new">➕ Add a new story</Link></p>
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginBottom: '.8rem' }}>
        {chip('all', `All (${feed.length})`)}{chip('edited', 'Edited')}{chip('manual', 'Written by me')}{chip('pinned', 'Pinned')}{chip('hidden', 'Hidden')}
      </div>
      <form action="/admin/khabar" style={{ display: 'flex', gap: '.4rem', marginBottom: '1rem' }}>
        <input type="hidden" name="f" value={f} /><input name="q" defaultValue={searchParams?.q || ''} placeholder="Search a headline or player" style={{ flex: 1 }} /><button type="submit">Search</button>
      </form>
      {list.slice(0, n).map((p) => (
        <div className="panel" key={p.key} style={{ display: 'flex', gap: '.7rem', alignItems: 'center', opacity: p.hidden ? 0.55 : 1 }}>
          {p.image ? <img src={p.image} alt="" style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6 }} /> : <span style={{ width: 64, textAlign: 'center', fontSize: '1.8rem' }}>{kindOf(p.kind).icon}</span>}
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ overflowWrap: 'anywhere' }}>{p.headline.en || p.headline.hi}</b><br />
            <span className="muted">{p.dateLabel.en || p.date || 'No date'} · {p.sport || 'general'} · {p.manual ? 'Written by me' : 'Automatic'}{p.edited && !p.manual ? ' · Edited' : ''}{p.pinned ? ' · 📌 Pinned' : ''}{p.hidden ? ' · Hidden' : ''}</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: '.3rem' }}>
            <Link className="btn btn-line" href={`/admin/khabar/${p.key}`}>Edit</Link>
            <form action={toggleFlag}><input type="hidden" name="key" value={p.key} /><input type="hidden" name="flag" value="hidden" /><input type="hidden" name="value" value={p.hidden ? '1' : '0'} /><button className="btn-line">{p.hidden ? 'Show' : 'Hide'}</button></form>
            <form action={toggleFlag}><input type="hidden" name="key" value={p.key} /><input type="hidden" name="flag" value="pinned" /><input type="hidden" name="value" value={p.pinned ? '1' : '0'} /><button className="btn-line">{p.pinned ? 'Unpin' : 'Pin'}</button></form>
          </span>
        </div>
      ))}
      {list.length === 0 && <p className="muted">Nothing here.</p>}
      {list.length > n && <p><Link className="btn btn-line" href={`/admin/khabar?f=${f}&q=${encodeURIComponent(searchParams?.q || '')}&n=${n + 40}`}>Show more</Link></p>}
    </main>
  );
}
