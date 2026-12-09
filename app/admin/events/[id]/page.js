import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { updateEvent } from '../../event-actions';
import { KINDS, factsToText, fetchPages } from '@/lib/events';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Title and date are required.',
  2: 'Image must be 3 MB or smaller.',
  3: 'Image upload failed. Try a smaller image.',
  4: 'Could not save. Please try again (did you run the events SQL step?).',
  5: 'Only admins can edit events.',
};

// datetime-local value in IST
const toLocal = (d) => {
  const x = new Date(new Date(d).getTime() + 5.5 * 3600 * 1000);
  return x.toISOString().slice(0, 16);
};

export default async function EditEvent({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: e } = await sb.from('events').select('id,title,description,venue,starts_at,image_url,sport_id').eq('id', params.id).maybeSingle();
  if (!e) notFound();
  const { data: sports } = await sb.from('sports').select('id,name').eq('is_active', true).order('id');
  const p = (await fetchPages(sb, [e.id]))[String(e.id)] || {};
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/events">← All events</Link> · <Link href={`/events/${e.id}`}>View public page</Link></p>
      <h1>Edit event</h1>
      {searchParams.saved && <div className="warn">Saved ✓</div>}
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      <form action={updateEvent} className="panel">
        <input type="hidden" name="id" value={e.id} />
        <label htmlFor="title">Headline</label><input id="title" name="title" defaultValue={e.title} required />
        <div className="row">
          <div><label htmlFor="starts_at">Date and time</label><input id="starts_at" name="starts_at" type="datetime-local" defaultValue={toLocal(e.starts_at)} required /></div>
          <div><label htmlFor="sport_id">Sport</label>
            <select id="sport_id" name="sport_id" defaultValue={e.sport_id ?? ''}><option value="">All sports</option>{(sports || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        </div>
        <div className="row">
          <div><label htmlFor="kind">Type</label>
            <select id="kind" name="kind" defaultValue={p.kind || ''}><option value="">(none)</option>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
          <div><label htmlFor="date_label">Date text shown (optional)</label><input id="date_label" name="date_label" defaultValue={p.date_label || ''} placeholder="e.g. 2006 · Monsoon" /></div>
        </div>
        <label htmlFor="venue">Venue</label><input id="venue" name="venue" defaultValue={e.venue || ''} />
        <label htmlFor="description">Short summary (shown on the card)</label><textarea id="description" name="description" rows={3} defaultValue={e.description || ''} />
        <label htmlFor="body">Full story (leave a blank line between paragraphs)</label><textarea id="body" name="body" rows={8} defaultValue={p.body || ''} />
        <label htmlFor="facts">Key facts (one per line, like: Champion | Barun&apos;s team)</label><textarea id="facts" name="facts" rows={5} defaultValue={factsToText(p.facts)} />
        <label htmlFor="archive_no">Archive match number (optional, links to the scorecard)</label><input id="archive_no" name="archive_no" type="number" min="1" defaultValue={p.archive_no || ''} />
        <label htmlFor="note">Small note at the bottom (optional)</label><textarea id="note" name="note" rows={2} defaultValue={p.note || ''} />
        {e.image_url && <p><img src={e.image_url} alt="" style={{ width: 140, borderRadius: 8 }} /><br /><label><input type="checkbox" name="remove_image" /> Remove this image</label></p>}
        <label htmlFor="image">{e.image_url ? 'Replace image' : 'Add image'} (max 3 MB)</label><input id="image" name="image" type="file" accept="image/*" />
        <p><button type="submit">Save changes</button></p>
      </form>
    </main>
  );
}
