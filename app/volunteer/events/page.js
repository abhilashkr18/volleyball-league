import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, getToken } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import { EventForm } from '@/components/VolPlus';
import { Sure } from '@/components/VolAdmin';
import { vEventDelete } from '../plus-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add events | Ground Zero Muri' };

const when = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function VolunteerEvents() {
  const sb = supabaseServer();
  const me = await getVol(sb);
  if (!me) redirect('/volunteer/login');
  if (!me.perms.includes('events')) redirect('/volunteer');
  const [{ data }, { data: sports }] = await Promise.all([
    sb.rpc('gz_vol_event_mine', { p_token: getToken() }),
    sb.from('sports').select('id,name').eq('is_active', true).order('id'),
  ]);
  const mine = data || [];
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero"><h1>Add events</h1><p className="muted" style={{ margin: '.5rem 0 0' }}>Upcoming events for the Events page</p></section>
      <p><Link href="/volunteer" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>← My profile</Link></p>
      <section className="vl-box y"><h3>📅 New event</h3><EventForm sports={sports || []} /></section>
      <section className="vl-box g">
        <h3>My events ({mine.length})</h3>
        {mine.length === 0 && <p className="muted">You have not added an event yet.</p>}
        {mine.map((e) => (
          <div key={e.id} className="vl-box" style={{ marginBottom: '.7rem' }}>
            <b>{e.title}</b>
            <div className="muted" style={{ fontSize: '.82rem' }}>{when(e.starts_at)}{e.venue ? ` · ${e.venue}` : ''}</div>
            <div style={{ display: 'flex', gap: '.5rem', margin: '.5rem 0', flexWrap: 'wrap' }}>
              <Link href={`/events/${e.id}`} className="vl-btn line" style={{ width: 'auto', padding: '.4rem .8rem', fontSize: '.75rem' }}>View</Link>
              <form action={vEventDelete}><input type="hidden" name="id" value={e.id} /><Sure text="Delete this event?" className="vl-btn line">Delete</Sure></form>
            </div>
            <details><summary style={{ cursor: 'pointer', fontWeight: 800 }}>✏️ Edit</summary><EventForm ev={e} sports={sports || []} /></details>
          </div>
        ))}
      </section>
    </main>
  );
}
