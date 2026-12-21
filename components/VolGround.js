'use client';
import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { gDiaryAdd, gStatus, gIssue, gReturn } from '@/app/volunteer/ground-actions';
import { STATES } from '@/lib/groundStates';

const MSG = {
  short: 'Write a little more (at least 3 letters).', many: 'You wrote many lines today. Please try tomorrow.', same: 'You just wrote this same line.',
  perm: 'You are not allowed to do this.', auth: 'You are logged out. Please log in again.', state: 'Choose a status.', who: 'Write who is taking it.',
  qty: 'Enter how many (1 or more).', stock: 'Not that many are left.', none: 'This item was not found.', condition: 'Choose the condition.', fail: 'Something went wrong. Try again.',
};
function Go({ children, alt, line }) {
  const { pending } = useFormStatus();
  return <button className={`vl-btn${alt ? ' alt' : ''}${line ? ' line' : ''}`} disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}
const Err = ({ s }) => (s && s.error ? <div className="vl-msg bad">{MSG[s.error] || MSG.fail}{s.error === 'stock' && s.left != null ? ` Only ${s.left} left.` : ''}</div> : null);
const Ok = ({ s, text }) => (s && s.ok ? <div className="vl-msg">{text}</div> : null);

export function DiaryForm() {
  const [st, act] = useFormState(gDiaryAdd, null);
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => { if (st && st.ok && ref.current) { ref.current.reset(); setN(0); } }, [st]);
  return (
    <form ref={ref} action={act} className="vl-form">
      <Ok s={st} text="Posted on the Ground Diary. ✅" /><Err s={st} />
      <label>Today at the ground <small>(text only, up to 280 letters)</small></label>
      <textarea name="body" rows={3} maxLength={280} required onChange={(e) => setN(e.target.value.length)} placeholder="e.g. Net fixed, ground cleaned, practice at 5 PM" />
      <div className="muted" style={{ textAlign: 'right', fontSize: '.75rem', marginTop: '-.5rem', marginBottom: '.5rem' }}>{n}/280</div>
      <Go>Post line</Go>
    </form>
  );
}

export function StatusForm({ current }) {
  const [st, act] = useFormState(gStatus, null);
  const [pick, setPick] = useState(current && STATES[current.state] ? current.state : 'open');
  return (
    <form action={act} className="vl-form">
      <Ok s={st} text="Ground status changed. ✅" /><Err s={st} />
      <div style={{ display: 'grid', gap: '.5rem', marginBottom: '.7rem' }}>
        {Object.entries(STATES).map(([k, s]) => (
          <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', padding: '.7rem .8rem', borderRadius: 14, cursor: 'pointer', margin: 0,
            border: `2px solid ${pick === k ? s.color : 'rgba(255,255,255,.18)'}`, background: pick === k ? 'rgba(255,255,255,.08)' : 'transparent', boxShadow: pick === k ? `0 0 16px ${s.color}66` : 'none' }}>
            <input type="radio" name="state" value={k} checked={pick === k} onChange={() => setPick(k)} style={{ width: 'auto', margin: 0 }} />
            <span style={{ fontSize: '1.4rem' }}>{s.icon}</span><b>{s.text}</b>
          </label>
        ))}
      </div>
      <label>Small note <small>(optional, e.g. "open till 6 PM")</small></label>
      <input type="text" name="note" maxLength={120} defaultValue={(current && current.note) || ''} placeholder="Optional" />
      <Go alt>Update status</Go>
    </form>
  );
}

export function IssueForm({ item }) {
  const [st, act] = useFormState(gIssue, null);
  const ref = useRef(null);
  const left = Math.max(0, item.qty - item.out);
  useEffect(() => { if (st && st.ok && ref.current) ref.current.reset(); }, [st]);
  return (
    <form ref={ref} action={act} className="vl-form" style={{ marginTop: '.5rem' }}>
      <input type="hidden" name="equipment" value={item.id} />
      <Ok s={st} text="Given out. ✅" /><Err s={st} />
      <label>How many <small>({left} available)</small></label>
      <input type="text" name="qty" inputMode="numeric" defaultValue="1" maxLength={3} />
      <label>Who is taking it?</label>
      <input type="text" name="borrower" required maxLength={60} placeholder="Name" />
      <label>Bring back by <small>(optional)</small></label>
      <input type="text" name="due" placeholder="YYYY-MM-DD" maxLength={10} inputMode="numeric" pattern="\d{4}-\d{2}-\d{2}|" />
      <label>Note <small>(optional)</small></label>
      <input type="text" name="note" maxLength={120} placeholder="e.g. for evening practice" />
      <Go alt>Give out</Go>
    </form>
  );
}

export function ReturnForm({ loan }) {
  const [st, act] = useFormState(gReturn, null);
  return (
    <form action={act} className="vl-form" style={{ marginTop: '.4rem' }}>
      <input type="hidden" name="loan" value={loan.id} />
      <Err s={st} />
      <label>Condition when it came back</label>
      <select name="condition" defaultValue="ok" style={{ width: '100%', padding: '.7rem', borderRadius: 12, background: '#0b1220', color: '#fff', border: '2px solid rgba(255,255,255,.2)', marginBottom: '.6rem' }}>
        <option value="ok">✅ Fine</option><option value="damaged">⚠️ Damaged</option><option value="lost">❌ Lost</option>
      </select>
      <input type="text" name="note" maxLength={120} placeholder="Note (optional)" />
      <Go>Mark as returned</Go>
    </form>
  );
}
