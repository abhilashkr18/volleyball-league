import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchFeed, KINDS, SPORTS } from '@/lib/khabar';
import { factsToText } from '@/lib/events';
import { saveStory, resetStory } from '../../khabar-actions';

export const dynamic = 'force-dynamic';

const ERRORS = { 1: 'Please write at least one headline (English or Hindi).', 2: 'A photo must be 3 MB or smaller.', 3: 'Photo upload failed. Try a smaller photo.', 4: 'Could not save. Did you run the Khabar SQL step?', 5: 'Only admins can edit stories.' };

export default async function EditStory({ params, searchParams }) {
  const key = decodeURIComponent(params.key);
  const isNew = key === 'new';
  let p = null;
  if (!isNew) {
    const feed = await fetchFeed(supabaseServer(), { includeHidden: true });
    p = feed.find((x) => x.key === key);
    if (!p) notFound();
  }
  const auto = p ? (p.auto || p) : null;
  const manual = isNew || p.manual;
  const v = (o, f) => (o ? o[f] || '' : '');
  const a = auto; // original automatic values, used so untouched fields keep updating by themselves
  const H = (name, val) => (!manual && a ? <input type="hidden" name={`a_${name}`} value={val || ''} /> : null);
  const L = ({ id, label, children }) => <><label htmlFor={id}>{label}</label>{children}</>;
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/khabar">← All stories</Link>{!isNew && <> · <Link href={`/khabar/${key}`}>View story</Link></>}</p>
      <h1>{isNew ? 'Add a new story' : 'Edit story'}</h1>
      {!manual && <p className="muted">This story was written automatically from your data. Change only what you want; everything you leave as it is keeps updating by itself.</p>}
      {searchParams?.saved && <div className="warn">Saved ✓</div>}
      {searchParams?.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      <form action={saveStory} className="panel">
        <input type="hidden" name="key" value={key} />
        {manual && <input type="hidden" name="manual" value="1" />}
        <input type="hidden" name="gallery_old" value={JSON.stringify(p?.gallery || [])} />
        {H('kind', a?.kind)}{H('sport', a?.sport)}{H('date_label', a?.dateLabel.en)}{H('headline_en', a?.headline.en)}{H('headline_hi', a?.headline.hi)}
        {H('summary_en', a?.summary.en)}{H('summary_hi', a?.summary.hi)}{H('body_en', a?.body.en)}{H('body_hi', a?.body.hi)}
        {H('hero_name', a?.hero.name)}{H('hero_code', a?.hero.code)}{H('hero_line_en', a?.hero.line.en)}{H('hero_line_hi', a?.hero.line.hi)}
        {H('link_href', a?.href)}{H('happened_on', a?.date)}{H('facts', a ? factsToText(a.facts) : '')}

        <h3>Headline</h3>
        <L id="headline_en" label="Headline (English)"><input id="headline_en" name="headline_en" defaultValue={v(p?.headline, 'en')} placeholder="KPL SEASON 6 | THE BIGGEST AUCTION YET 🔥" /></L>
        <L id="headline_hi" label="Headline (Hindi)"><input id="headline_hi" name="headline_hi" defaultValue={v(p?.headline, 'hi')} placeholder="KPL सीज़न 6 | अब तक की सबसे बड़ी नीलामी 🔥" /></L>
        <div className="row">
          <div><L id="kind" label="Type"><select id="kind" name="kind" defaultValue={p?.kind || 'feature'}>{Object.entries(KINDS).map(([k, x]) => <option key={k} value={k}>{x.icon} {x.en}</option>)}</select></L></div>
          <div><L id="sport" label="Sport"><select id="sport" name="sport" defaultValue={p?.sport || ''}><option value="">General</option>{Object.entries(SPORTS).map(([k, x]) => <option key={k} value={k}>{x.en}</option>)}</select></L></div>
        </div>
        <div className="row">
          <div><L id="happened_on" label="Date"><input id="happened_on" name="happened_on" type="date" defaultValue={p?.date || ''} /></L></div>
          <div><L id="date_label" label="Date text shown (optional)"><input id="date_label" name="date_label" defaultValue={v(p?.dateLabel, 'en')} placeholder="e.g. 2006 · Monsoon" /></L></div>
        </div>
        <h3>Hero player</h3>
        <div className="row">
          <div><L id="hero_name" label="Hero name"><input id="hero_name" name="hero_name" defaultValue={p?.hero.name || ''} /></L></div>
          <div><L id="hero_code" label="Ground Zero ID (opens profile)"><input id="hero_code" name="hero_code" defaultValue={p?.hero.code || ''} placeholder="GZM0001" /></L></div>
        </div>
        <L id="hero_line_en" label="Hero line (English)"><input id="hero_line_en" name="hero_line_en" defaultValue={v(p?.hero.line, 'en')} placeholder="Player of the Match" /></L>
        <L id="hero_line_hi" label="Hero line (Hindi)"><input id="hero_line_hi" name="hero_line_hi" defaultValue={v(p?.hero.line, 'hi')} placeholder="मैन ऑफ़ द मैच" /></L>
        <h3>Story</h3>
        <L id="summary_en" label="Short summary (English)"><textarea id="summary_en" name="summary_en" rows={2} defaultValue={v(p?.summary, 'en')} /></L>
        <L id="summary_hi" label="Short summary (Hindi)"><textarea id="summary_hi" name="summary_hi" rows={2} defaultValue={v(p?.summary, 'hi')} /></L>
        <L id="body_en" label="Full story (English). Leave a blank line between paragraphs."><textarea id="body_en" name="body_en" rows={8} defaultValue={v(p?.body, 'en')} /></L>
        <L id="body_hi" label="Full story (Hindi)"><textarea id="body_hi" name="body_hi" rows={8} defaultValue={v(p?.body, 'hi')} /></L>
        <L id="facts" label="Key facts, one per line like: Champion | Raj (Chutu)'s team"><textarea id="facts" name="facts" rows={5} defaultValue={factsToText(p?.facts)} /></L>
        <L id="link_href" label="Link to another page (optional), like /kpl?s=5 or /events/3"><input id="link_href" name="link_href" defaultValue={p?.href || ''} /></L>
        <h3>Photos</h3>
        {p?.image && <p><img src={p.image} alt="" style={{ width: 160, borderRadius: 8 }} />{manual && <><br /><label><input type="checkbox" name="remove_image" /> Remove this photo</label></>}</p>}
        <L id="image" label={`${p?.image ? 'Replace the main photo' : 'Main photo'} (max 3 MB)`}><input id="image" name="image" type="file" accept="image/*" /></L>
        {(p?.gallery || []).length > 0 && <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>{p.gallery.map((g) => <label key={g} style={{ width: 90 }}><img src={g} alt="" style={{ width: 90, height: 70, objectFit: 'cover', borderRadius: 6 }} /><br /><input type="checkbox" name="rm_g" value={g} /> remove</label>)}</div>}
        <L id="gallery" label="More photos (you can pick several, max 3 MB each)"><input id="gallery" name="gallery" type="file" accept="image/*" multiple /></L>
        <h3>Show on the newspaper</h3>
        <label><input type="checkbox" name="pinned" defaultChecked={!!p?.pinned} /> Pin to the top</label>
        <label><input type="checkbox" name="hidden" defaultChecked={!!p?.hidden} /> Hide this story</label>
        <p><button type="submit">{isNew ? 'Publish story' : 'Save changes'}</button></p>
      </form>
      {!isNew && (
        <form action={resetStory} className="panel">
          <input type="hidden" name="key" value={key} />
          <p className="muted">{manual ? 'Delete this story for good.' : 'Throw away all your edits and go back to the automatic version.'}</p>
          <button className="btn-line">{manual ? 'Delete story' : 'Reset to automatic'}</button>
        </form>
      )}
    </main>
  );
}
