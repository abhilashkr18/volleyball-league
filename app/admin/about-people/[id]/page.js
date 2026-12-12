import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { savePerson, deletePerson, addPersonPhoto, savePersonPhoto, deletePersonPhoto, movePersonPhoto } from '../../about-actions';
import PhotoPicker from '@/components/AboutPersonUpload';

export const dynamic = 'force-dynamic';

const OK = { created: 'Person added. Now fill in the details below.', details: 'Details saved.', photo: 'Photo added.', caption: 'Caption saved.', removed: 'Photo removed.', moved: 'Order changed.' };
const TA = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };

export default async function EditAboutPerson({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: p } = await sb.from('about_people').select('*').eq('id', params.id).maybeSingle();
  if (!p) notFound();
  const { data: ph } = await sb.from('about_people_photos').select('*').eq('person_id', p.id).order('sort_order').order('created_at');
  const photos = ph || [];
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/about-people">← People directory</Link> · <Link href={`/about/people/${p.id}`}>View profile</Link></p>
      <h1>{p.name}</h1>
      {searchParams.err && <div className="err">{searchParams.err}</div>}
      {searchParams.saved && <div className="warn">{OK[searchParams.saved] || 'Saved.'}</div>}

      <form action={savePerson} className="panel">
        <h3>Details</h3>
        <input type="hidden" name="id" value={p.id} />
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {p.photo_url ? <img src={p.photo_url} alt="" style={{ width: 96, height: 120, objectFit: 'cover', borderRadius: 12, flex: 'none' }} /> : <span style={{ width: 96, height: 120, borderRadius: 12, background: 'var(--panel2)', display: 'grid', placeItems: 'center', flex: 'none' }}>No photo</span>}
          <div style={{ flex: 1 }}><PhotoPicker id="ep-photo" label="Main photo (choose to change it)" /></div>
        </div>
        <label htmlFor="ep-name">Name</label><input id="ep-name" name="name" defaultValue={p.name} required />
        <div className="row">
          <div><label htmlFor="ep-role">Role</label><input id="ep-role" name="role" defaultValue={p.role ?? ''} placeholder="e.g. Opening batter" /></div>
          <div><label htmlFor="ep-since">Playing since (year)</label><input id="ep-since" name="since_year" type="number" min="1990" max="2100" defaultValue={p.since_year ?? ''} placeholder="e.g. 2012" /></div>
        </div>
        <label htmlFor="ep-style">Batting / bowling style</label>
        <input id="ep-style" name="play_style" defaultValue={p.play_style ?? ''} placeholder="e.g. Right-hand opener, off-spin" />
        <label htmlFor="ep-bio-en">Short bio (English)</label>
        <textarea id="ep-bio-en" name="bio_en" rows={5} defaultValue={p.bio_en ?? ''} style={TA} />
        <label htmlFor="ep-bio-hi">Short bio (Hindi)</label>
        <textarea id="ep-bio-hi" name="bio_hi" rows={5} defaultValue={p.bio_hi ?? ''} style={TA} />
        <div className="row">
          <div><label htmlFor="ep-order">Order (smaller shows first)</label><input id="ep-order" name="sort_order" type="number" defaultValue={p.sort_order} /></div>
          <div><label style={{ marginTop: '1.6rem' }}><input type="checkbox" name="published" defaultChecked={p.published} style={{ width: 'auto' }} /> Show on the site</label></div>
        </div>
        <p><button type="submit">Save details</button></p>
      </form>

      <section className="panel" id="photos">
        <h3>More photos ({photos.length})</h3>
        <p className="muted">These show on this person&apos;s own page, each with its caption.</p>
        {photos.map((x, i) => (
          <div key={x.id} style={{ borderTop: '1px solid var(--line)', paddingTop: '.8rem', marginTop: '.8rem' }}>
            <img src={x.src} alt="" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 12 }} />
            <form action={savePersonPhoto} style={{ marginTop: '.5rem' }}>
              <input type="hidden" name="person_id" value={p.id} />
              <input type="hidden" name="id" value={x.id} />
              <input name="cap_en" defaultValue={x.cap_en ?? ''} placeholder="Caption / description (English)" aria-label="Caption English" />
              <input name="cap_hi" defaultValue={x.cap_hi ?? ''} placeholder="Caption / description (Hindi)" aria-label="Caption Hindi" style={{ marginTop: '.4rem' }} />
              <p style={{ margin: '.5rem 0 0' }}><button type="submit">Save caption</button></p>
            </form>
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginTop: '.5rem' }}>
              {i > 0 && <form action={movePersonPhoto}><input type="hidden" name="person_id" value={p.id} /><input type="hidden" name="id" value={x.id} /><input type="hidden" name="dir" value="up" /><button className="btn-line" style={{ padding: '.35rem .9rem' }}>Move up</button></form>}
              {i < photos.length - 1 && <form action={movePersonPhoto}><input type="hidden" name="person_id" value={p.id} /><input type="hidden" name="id" value={x.id} /><input type="hidden" name="dir" value="down" /><button className="btn-line" style={{ padding: '.35rem .9rem' }}>Move down</button></form>}
              <form action={deletePersonPhoto} style={{ marginLeft: 'auto' }}><input type="hidden" name="person_id" value={p.id} /><input type="hidden" name="id" value={x.id} /><button className="btn-line" style={{ padding: '.35rem .9rem' }}>Remove photo</button></form>
            </div>
          </div>
        ))}
        <form action={addPersonPhoto} style={{ borderTop: '1px solid var(--line)', paddingTop: '.8rem', marginTop: '1rem' }}>
          <h4 style={{ margin: '0 0 .4rem' }}>Add a photo</h4>
          <input type="hidden" name="person_id" value={p.id} />
          <PhotoPicker id="ap-photo" label="Photo from your phone" />
          <label htmlFor="ap-en">Description (English)</label><input id="ap-en" name="cap_en" placeholder="What is in this photo?" />
          <label htmlFor="ap-hi">Description (Hindi)</label><input id="ap-hi" name="cap_hi" />
          <p><button type="submit">Add photo</button></p>
        </form>
      </section>

      <form action={deletePerson} className="panel">
        <h3>Delete this person</h3>
        <input type="hidden" name="id" value={p.id} />
        <p className="muted">This also deletes all their extra photos. It cannot be undone.</p>
        <label style={{ fontWeight: 400 }}><input type="checkbox" name="sure" style={{ width: 'auto' }} /> Yes, delete {p.name}</label>
        <p><button className="btn-line">Delete</button></p>
      </form>
    </main>
  );
}
