'use client';
import { useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { vStorySave, vEventSave } from '@/app/volunteer/plus-actions';

export const KIND_OPTS = [['community', 'Village / community'], ['match', 'Match report'], ['tournament', 'Tournament'], ['record', 'Record'], ['milestone', 'Milestone'], ['award', 'Award'], ['feature', 'Feature'], ['archive', 'From the archive'], ['auction', 'Auction']];
export const SPORT_OPTS = [['', 'General'], ['cricket', 'Cricket'], ['football', 'Football'], ['volleyball', 'Volleyball'], ['badminton', 'Badminton']];

const MSG = {
  headline: 'Write a headline (English or Hindi).', body: 'Write a short summary or the full story.', title: 'Write the event name (at least 3 letters).',
  date: 'Choose a date and time that is not in the past.', mine: 'You can change only the things you wrote yourself.', many: 'You added many today. Please try tomorrow.',
  perm: 'You are not allowed to do this.', auth: 'You are logged out. Please log in again.', fail: 'Something went wrong. Try again.',
};
const field = { width: '100%', boxSizing: 'border-box', padding: '.7rem', borderRadius: 12, background: '#0b1220', color: '#fff', border: '2px solid rgba(255,255,255,.2)', fontFamily: 'inherit', fontSize: '1rem', margin: '.2rem 0 .7rem' };
function Go({ children, alt }) {
  const { pending } = useFormStatus();
  return <button className={`vl-btn${alt ? ' alt' : ''}`} disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}
const Err = ({ s }) => (s && s.error ? <div className="vl-msg bad">{MSG[s.error] || MSG.fail}</div> : null);

export function StoryForm({ story }) {
  const [st, act] = useFormState(vStorySave, null);
  const ref = useRef(null);
  useEffect(() => { if (st && st.ok && !story && ref.current) ref.current.reset(); }, [st, story]);
  const s = story || {};
  return (
    <form ref={ref} action={act} className="vl-form">
      <input type="hidden" name="key" value={s.key || ''} />
      {st && st.ok ? <div className="vl-msg">Saved. ✅ <a href={`/khabar/${st.key}`} style={{ color: '#7dd3fc' }}>See it in the newspaper</a></div> : null}
      <Err s={st} />
      <label>Headline in English</label>
      <input style={field} type="text" name="h_en" maxLength={140} defaultValue={s.headline_en || ''} placeholder="e.g. New nets for Ground Zero" />
      <label>Headline in Hindi <small>(optional)</small></label>
      <input style={field} type="text" name="h_hi" maxLength={140} defaultValue={s.headline_hi || ''} placeholder="हिंदी में शीर्षक" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}>
        <div><label>Type</label><select style={field} name="kind" defaultValue={s.kind || 'community'}>{KIND_OPTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label>Sport</label><select style={field} name="sport" defaultValue={s.sport || ''}>{SPORT_OPTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      </div>
      <label>Date <small>(optional, today if empty)</small></label>
      <input style={field} type="date" name="date" defaultValue={s.happened_on || ''} />
      <label>Short summary in English <small>(optional)</small></label>
      <textarea style={field} name="s_en" rows={2} maxLength={300} defaultValue={s.summary_en || ''} />
      <label>Short summary in Hindi <small>(optional)</small></label>
      <textarea style={field} name="s_hi" rows={2} maxLength={300} defaultValue={s.summary_hi || ''} />
      <label>Full story in English <small>(leave a blank line between paragraphs)</small></label>
      <textarea style={field} name="b_en" rows={6} maxLength={6000} defaultValue={s.body_en || ''} />
      <label>Full story in Hindi <small>(optional)</small></label>
      <textarea style={field} name="b_hi" rows={6} maxLength={6000} defaultValue={s.body_hi || ''} />
      <p className="muted" style={{ fontSize: '.8rem', marginTop: 0 }}>Text only. The admin can add photos later.</p>
      <Go alt={!story}>{story ? 'Save changes' : 'Publish story'}</Go>
    </form>
  );
}

export function EventForm({ ev, sports }) {
  const [st, act] = useFormState(vEventSave, null);
  const ref = useRef(null);
  useEffect(() => { if (st && st.ok && !ev && ref.current) ref.current.reset(); }, [st, ev]);
  const e = ev || {};
  let when = '';
  try { if (e.starts_at) when = new Date(new Date(e.starts_at).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 16); } catch {}
  return (
    <form ref={ref} action={act} className="vl-form">
      <input type="hidden" name="id" value={e.id || ''} />
      {st && st.ok ? <div className="vl-msg">Saved. ✅</div> : null}
      <Err s={st} />
      <label>Event name</label>
      <input style={field} type="text" name="title" required maxLength={120} defaultValue={e.title || ''} placeholder="e.g. Muri Volleyball Cup" />
      <label>Date and time <small>(Indian time)</small></label>
      <input style={field} type="datetime-local" name="starts" required defaultValue={when} />
      <label>Sport</label>
      <select style={field} name="sport" defaultValue={e.sport_id || ''}><option value="">All sports</option>{(sports || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <label>Place</label>
      <input style={field} type="text" name="venue" maxLength={80} defaultValue={e.venue || ''} placeholder="Muri, Jharkhand" />
      <label>About the event <small>(optional)</small></label>
      <textarea style={field} name="desc" rows={3} maxLength={600} defaultValue={e.description || ''} />
      <Go alt={!ev}>{ev ? 'Save changes' : 'Add event'}</Go>
    </form>
  );
}
