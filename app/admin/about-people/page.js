import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { createPerson } from '../about-actions';
import PhotoPicker from '@/components/AboutPersonUpload';

export const dynamic = 'force-dynamic';

const OK = { deleted: 'Person deleted.' };
const face = { width: 64, height: 64, borderRadius: 14, objectFit: 'cover', flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--panel2)', fontWeight: 700, fontSize: '1.4rem' };

export default async function AdminAboutPeople({ searchParams }) {
  const { data } = await supabaseServer().from('about_people')
    .select('id,name,role,photo_url,published,sort_order,since_year,about_people_photos(id)')
    .order('sort_order').order('created_at');
  const list = data || [];
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/about">← About section</Link> · <Link href="/about?tab=people">View on the site</Link></p>
      <h1>People directory</h1>
      <p className="muted">Everyone added here appears as a card in the People tab. Tap a card on the site to open that person&apos;s own page with all their photos.</p>
      {searchParams.err && <div className="err">{searchParams.err}</div>}
      {searchParams.saved && <div className="warn">{OK[searchParams.saved] || 'Saved.'}</div>}

      <form action={createPerson} className="panel">
        <h3>Add a person</h3>
        <label htmlFor="np-name">Name</label><input id="np-name" name="name" required />
        <label htmlFor="np-role">Role (optional)</label><input id="np-role" name="role" placeholder="e.g. Opening batter" />
        <PhotoPicker id="np-photo" label="Photo from your phone (optional)" />
        <p><button type="submit">Add and open</button></p>
        <p className="muted" style={{ margin: 0 }}>After adding, the next page lets you fill the year, style, bio and more photos.</p>
      </form>

      <h3>{list.length} people</h3>
      {list.length === 0 && <p className="muted">No one added yet.</p>}
      {list.map((p) => (
        <div key={p.id} className="panel" style={{ display: 'flex', gap: '.8rem', alignItems: 'center', marginTop: '.6rem' }}>
          {p.photo_url ? <img src={p.photo_url} alt="" style={face} /> : <span style={face}>{p.name[0]}</span>}
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ overflowWrap: 'anywhere' }}>{p.name}</b>
            <div className="muted">{[p.role, p.since_year ? `since ${p.since_year}` : null, `${(p.about_people_photos || []).length} photos`, p.published ? null : 'Hidden'].filter(Boolean).join(' · ')}</div>
          </div>
          <Link className="btn" href={`/admin/about-people/${p.id}`} style={{ padding: '.4rem 1rem' }}>Edit</Link>
        </div>
      ))}
    </main>
  );
}
