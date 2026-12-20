import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { addCalendarEvent, bulkAddCalendar, setCalendarStatus, deleteCalendarEvent } from '../calendar-actions';
import { SPORTS, LEVELS, sportIcon, levelInfo, monthShort, dayOf } from '@/lib/eventsCal';

export const dynamic = 'force-dynamic';

const TA = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };
const EXAMPLE = `12/01/2027 | Cricket | District | Muri Premier League | Muri ground
15/02/2027 to 17/02/2027 | Volleyball | Panchayat | Gaon Cup
01/05/2027 yearly | Hockey | State | Jharkhand Hockey Day | Ranchi`;

export default async function AdminCalendar({ searchParams }) {
  const { data } = await supabaseServer().from('events_calendar').select('*').order('start_date');
  const all = data || [];
  const pending = all.filter((e) => e.status === 'pending');
  const approved = all.filter((e) => e.status === 'approved');
  const row = (e, actions) => (
    <div key={e.id} className="panel" style={{ marginTop: '.6rem' }}>
      <b style={{ overflowWrap: 'anywhere' }}>{sportIcon(e.sport)} {e.title}</b>
      <div className="muted">{dayOf(e.start_date)} {monthShort(e.start_date)} {e.start_date.slice(0, 4)}{e.end_date ? ` to ${dayOf(e.end_date)} ${monthShort(e.end_date)}` : ''}{e.yearly ? ' · every year' : ''} · <span style={{ color: levelInfo(e.level)[2] }}>{levelInfo(e.level)[1]}</span>{e.venue ? ` · ${e.venue}` : ''}{e.district ? ` · ${e.district}` : ''}</div>
      {e.note && <div className="muted">{e.note}</div>}
      {e.link && <div className="muted" style={{ overflowWrap: 'anywhere' }}>{e.link}</div>}
      {e.contact && <div className="muted">Bhejne wala: {e.contact}</div>}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginTop: '.5rem' }}>{actions}</div>
    </div>
  );
  const st = (id, status, label, primary) => (
    <form key={status} action={setCalendarStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button className={primary ? '' : 'btn-line'} style={{ padding: '.4rem 1rem' }}>{label}</button></form>
  );
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/today#coming-up">Site pe dekho</Link></p>
      <h1>Events calendar</h1>
      <p className="muted">Yahan jo events judenge wo Today page ke <b>Coming up</b> mein dikhenge.</p>
      {searchParams.err && <div className="err">{searchParams.err}</div>}
      {searchParams.bulk && <div className="warn">{searchParams.bulk}</div>}
      {searchParams.ok && <div className="warn">{searchParams.ok}</div>}

      {pending.length > 0 && (
        <section>
          <h3>Gaon walon ne bheje ({pending.length})</h3>
          {pending.map((e) => row(e, [st(e.id, 'approved', 'Approve', true), st(e.id, 'rejected', 'Reject', false)]))}
        </section>
      )}

      <form action={bulkAddCalendar} className="panel">
        <h3>Ek saath bahut saare jodo</h3>
        <p className="muted">Har line mein ek event: <b>tareekh | khel | level | naam | jagah</b> (jagah na ho to chhod do). Range ke liye <b>12/01/2027 to 15/01/2027</b>, har saal ke liye tareekh ke baad <b>yearly</b>. WhatsApp se copy karke seedha paste kar sakte ho.</p>
        <textarea name="lines" rows={7} style={TA} placeholder={EXAMPLE} />
        <p className="muted" style={{ margin: '.4rem 0' }}>Khel: {SPORTS.map((s) => s[0]).join(', ')}. Level: {LEVELS.map((l) => l[0]).join(', ')}.</p>
        <p><button type="submit">Sab jodo</button></p>
      </form>

      <form action={addCalendarEvent} className="panel">
        <h3>Ek event jodo</h3>
        <label htmlFor="c-title">Naam</label><input id="c-title" name="title" required maxLength={140} />
        <div className="row">
          <div><label htmlFor="c-sport">Khel</label><select id="c-sport" name="sport" required defaultValue="cricket">{SPORTS.map((s) => <option key={s[0]} value={s[0]}>{s[2]} {s[1]}</option>)}</select></div>
          <div><label htmlFor="c-level">Level</label><select id="c-level" name="level" required defaultValue="district">{LEVELS.map((l) => <option key={l[0]} value={l[0]}>{l[1]}</option>)}</select></div>
        </div>
        <div className="row">
          <div><label htmlFor="c-start">Shuru</label><input id="c-start" name="start_date" type="date" required /></div>
          <div><label htmlFor="c-end">Aakhri (optional)</label><input id="c-end" name="end_date" type="date" /></div>
        </div>
        <div className="row">
          <div><label htmlFor="c-venue">Jagah</label><input id="c-venue" name="venue" maxLength={120} /></div>
          <div><label htmlFor="c-district">Zila</label><input id="c-district" name="district" maxLength={60} /></div>
        </div>
        <label htmlFor="c-link">Link (optional)</label><input id="c-link" name="link" type="url" placeholder="https://" />
        <label htmlFor="c-note">Note (optional)</label><input id="c-note" name="note" maxLength={400} />
        <p><label style={{ fontWeight: 400 }}><input type="checkbox" name="yearly" style={{ width: 'auto' }} /> Har saal isi tareekh ko hota hai</label></p>
        <p><button type="submit">Jodo</button></p>
      </form>

      <h3>Sab events ({approved.length})</h3>
      {approved.length === 0 && <p className="muted">Abhi koi nahi.</p>}
      {approved.map((e) => row(e, [
        <form key="d" action={deleteCalendarEvent}><input type="hidden" name="id" value={e.id} /><button className="btn-line" style={{ padding: '.4rem 1rem' }}>Delete</button></form>,
      ]))}
    </main>
  );
}
